import Foundation
import MFPContracts
import MFPNetworking

/// HTTP adapter of `MenuGateway` over `MFPNetworking`: servico-alimentacao (slug nutrition); the family, the role and the
/// members come from the identity service (QRY-GetMyContext, QRY-ListFamilyMembers), as the web's `http-menu-gateway.ts`
/// and the Android `HttpMenuGateway`.
public actor HTTPMenuGateway: MenuGateway {
    private let client: APIClient
    private let encoder = JSONEncoder()

    public init(client: APIClient) { self.client = client }

    // MARK: Transport

    private func mapped<T>(_ block: () async throws -> T) async throws -> T {
        do { return try await block() } catch let error as APIError { throw Self.domainError(error) }
    }

    static func domainError(_ error: APIError) -> MenuError {
        switch error {
        case .problem(let p):
            let kind: MenuError.Kind = switch p.status {
            case 403: .forbidden
            case 404: .notFound
            case 409: .conflict
            case 400, 422: .validation
            default: .network
            }
            return MenuError(kind, p.code)
        case .unexpectedStatus(403): return MenuError(.forbidden)
        case .unexpectedStatus(404): return MenuError(.notFound)
        case .unexpectedStatus(409): return MenuError(.conflict)
        default: return MenuError(.network)
        }
    }

    /// A query of `aggregateId`, when it has one, waits for the version this run wrote of it (ADR-0078). A query of nutrition
    /// waits for the documents of the kinds it reads that a command of this run wrote (DEC-900): the week just generated
    /// shows on the read after "Gerar", not the empty week the projection still has.
    private func query<T: Decodable & Sendable>(_ path: String, _ params: [String: String], of aggregateId: String? = nil) async throws -> T {
        let client = client
        let items: @Sendable ([String: String]) -> [URLQueryItem] = { $0.sorted { $0.key < $1.key }.map { URLQueryItem(name: $0.key, value: $0.value) } }
        if aggregateId == nil, path.contains("/nutrition/") {
            let kinds = NutritionReadScopes.kinds(of: String(path.split(separator: "/").last ?? ""))
            return try await mapped {
                try await client.written.readMany({ id in kinds.contains { id.hasPrefix("\($0)/") } }) { pending in
                    var all = params
                    if !pending.isEmpty { all["versions"] = ReadYourWrites.versionsParam(pending) }
                    return try await client.send(.query(path, queryItems: items(all)))
                }
            }
        }
        return try await mapped {
            try await client.written.read(aggregateId) { minVersion in
                try await client.send(.query(path, queryItems: items(params.withMinVersion(minVersion))))
            }
        }
    }

    @discardableResult
    private func command<B: Encodable>(_ path: String, _ body: B) async throws -> Data {
        let data = try encoder.encode(body)
        let reply = try await mapped { try await client.sendRaw(.command(path, body: data, idempotencyKey: UUID().uuidString.lowercased())) }
        // The versions it wrote, for the reads that follow (ADR-0078).
        if let written = try? JSONDecoder().decode(WrittenVersions.self, from: reply) { await client.written.record(written.versions) }
        return reply
    }

    /// What a command reply says about the documents it wrote.
    private struct WrittenVersions: Decodable { let versions: [AggregateVersion]? }

    // MARK: Context

    public func context() async throws -> MenuContext? {
        let me: MyContextDTO
        do { me = try await query(FamilyContracts.getMyContextPath, [:]) } catch let e as MenuError where e.kind == .notFound { return nil }
        guard let family = me.family else { return nil }
        // Names decorate the servings and the coverage; the menu works without them.
        let members = ((try? await query(FamilyContracts.listFamilyMembersPath, ["familyId": family.familyId, "limit": "100"],
                                          of: family.familyId) as ListFamilyMembersResponse)?.items) ?? []
        return MenuContext(familyId: family.familyId, memberId: family.memberId, canEdit: family.kind != "dependent" && family.role != nil,
                           members: members.filter { $0.status == "active" }.map { Member($0.memberId, $0.displayName, dependent: $0.kind == "dependent") })
    }

    // MARK: Menu

    public func weeklyMenu(familyId: String, weekStart: MenuDay) async throws -> WeeklyMenu? {
        let r: WeeklyMenuResponse = try await query(NutritionContracts.getWeeklyMenu, ["familyId": familyId, "weekStart": weekStart.iso])
        return r.menu.flatMap(Self.menu)
    }

    public func generateMenu(familyId: String, weekStart: MenuDay, replaceExisting: Bool, includeLateSnack: Bool) async throws -> [String] {
        let data = try await command(NutritionContracts.generateWeeklyMenu,
                                     GenerateWeeklyMenuBody(familyId: familyId, weekStart: weekStart.iso, replaceExisting: replaceExisting,
                                                            options: GenerateMenuOptionsDTO(includeLateSnack: includeLateSnack)))
        return (try? JSONDecoder().decode(CommandReply<GenerateWeeklyMenuResult>.self, from: data))?.result.warnings ?? []
    }

    /// Envelope of a command reply: the service answers `{ commandId, status, aggregateId, result }`.
    private struct CommandReply<T: Decodable>: Decodable { let result: T }

    public func updateMeal(familyId: String, menuId: String, slot: Slot, recipeId: String?, servings: [ServingChange]) async throws {
        try await command(NutritionContracts.updateMenuMeal, UpdateMenuMealBody(
            familyId: familyId, menuId: menuId, date: slot.date.iso, meal: slot.meal.rawValue, recipeId: recipeId,
            servings: servings.isEmpty ? nil : servings.map { ServingChangeDTO(memberId: $0.memberId, servings: $0.servings) }))
    }

    public func approveMenu(familyId: String, menuId: String) async throws {
        try await command(NutritionContracts.approveWeeklyMenu, ApproveWeeklyMenuBody(familyId: familyId, menuId: menuId))
    }

    public func duplicateMeal(familyId: String, menuId: String, from: Slot, to: [Slot]) async throws {
        try await command(NutritionContracts.duplicateMeal, DuplicateMealBody(familyId: familyId, menuId: menuId, from: Self.slot(from), to: to.map(Self.slot)))
    }

    public func duplicateWeek(familyId: String, sourceWeekStart: MenuDay, targetWeekStart: MenuDay, replaceExisting: Bool) async throws {
        try await command(NutritionContracts.duplicateWeeklyMenu, DuplicateWeeklyMenuBody(
            familyId: familyId, sourceWeekStart: sourceWeekStart.iso, targetWeekStart: targetWeekStart.iso, replaceExisting: replaceExisting))
    }

    // MARK: Recipes and restrictions

    public func listRecipes(familyId: String) async throws -> [RecipeOption] {
        var out: [RecipeOption] = []
        var cursor: String?
        repeat {
            var p = ["familyId": familyId]
            if let cursor { p["cursor"] = cursor }
            let page: RecipePageDTO = try await query(NutritionContracts.searchRecipes, p)
            out += page.items.map { RecipeOption(recipeId: $0.recipeId, name: $0.name, meals: Self.meals($0.meals), kcal: $0.perServing.kcal) }
            cursor = page.nextCursor
        } while cursor != nil && out.count < 500
        return out
    }

    public func recipe(familyId: String, recipeId: String) async throws -> RecipeInfo {
        let r: RecipeDetailDTO = try await query(NutritionContracts.getRecipe, ["familyId": familyId, "recipeId": recipeId])
        var sources: [String: [String]] = [:]
        for i in r.ingredients ?? [] { for a in i.allergens ?? [] { sources[a, default: []].append(i.name) } }
        return RecipeInfo(recipeId: r.recipeId, name: r.name, meals: Self.meals(r.meals), allergens: r.allergens ?? [], notForDiets: r.notForDiets ?? [],
                          allergenSources: sources)
    }

    public func restrictions(familyId: String, memberId: String) async throws -> MemberRestrictions? {
        let r: DietaryRestrictionsDTO = try await query(NutritionContracts.getDietaryRestrictions, ["familyId": familyId, "memberId": memberId])
        return MemberRestrictions(memberId, diet: r.diet, restrictions: r.restrictions ?? [], excludedAllergens: r.excludedAllergens ?? [])
    }

    public func setupGuide(familyId: String) async throws -> MenuGuide {
        let g: MenuSetupGuideDTO = try await query(NutritionContracts.getMenuSetupGuide, ["familyId": familyId])
        return MenuGuide(visible: g.visible, steps: (g.steps ?? []).compactMap { s in
            MenuGuideStep.Kind(rawValue: s.step).map { MenuGuideStep($0, done: s.done, count: s.count, required: s.required, memberId: s.memberId) }
        })
    }

    public func dismissSetupGuide(familyId: String) async throws {
        try await command(NutritionContracts.dismissMenuSetupGuide, DismissMenuSetupGuideBody(familyId: familyId))
    }

    // MARK: Mapping

    static func meals(_ list: [String]?) -> [Meal] { (list ?? []).compactMap(Meal.init(rawValue:)) }
    static func slot(_ s: Slot) -> MenuSlotDTO { MenuSlotDTO(date: s.date.iso, meal: s.meal.rawValue) }

    static func menu(_ m: WeeklyMenuDTO) -> WeeklyMenu? {
        guard let weekStart = MenuDay(iso: m.weekStart) else { return nil }
        return WeeklyMenu(
            menuId: m.menuId, weekStart: weekStart, status: m.status == "approved" ? .approved : .draft, includeLateSnack: m.includeLateSnack == true,
            meals: (m.meals ?? []).compactMap { x in
                guard let date = MenuDay(iso: x.date), let meal = Meal(rawValue: x.meal) else { return nil }
                return MenuMeal(date: date, meal: meal, recipeId: x.recipeId, recipeName: x.recipeName,
                                servings: (x.servings ?? []).map { MenuServing($0.memberId, $0.servings, manual: $0.manual == true) },
                                perServing: Macros(x.perServing.kcal, x.perServing.proteinG, x.perServing.carbsG, x.perServing.fatG))
            },
            coverage: (m.coverage ?? []).compactMap { c in
                MenuDay(iso: c.date).map { Coverage(c.memberId, $0, kcal: c.percent.kcal ?? 0, protein: c.percent.protein, carbs: c.percent.carbs, fat: c.percent.fat) }
            },
            warnings: m.warnings ?? [])
    }
}
