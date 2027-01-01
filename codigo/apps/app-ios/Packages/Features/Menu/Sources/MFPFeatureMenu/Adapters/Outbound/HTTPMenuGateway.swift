import Foundation
import MFPCommon
import MFPContracts
import MFPNetworking

/// HTTP adapter of `MenuGateway` over `MFPNetworking`: servico-alimentacao (slug nutrition); the family, the role and the
/// members come from the identity service (QRY-GetMyContext, QRY-ListFamilyMembers), as the web's `http-menu-gateway.ts`
/// and the Android `HttpMenuGateway`.
public actor HTTPMenuGateway: MenuGateway {
    private let client: APIClient
    private let encoder = JSONEncoder()

    /// Language of the base items' names in the menu (DEC-1565): the device language, as the foods.
    private let locale: String

    public init(client: APIClient, locale: String = nutritionPortuguese() ? "pt-BR" : "en-US") {
        self.client = client
        self.locale = locale
    }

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

    /// A query waits for what this run wrote (ADR-0078): of `aggregateId`, when it has one; else, of the kinds of nutrition
    /// document it reads.
    func query<T: Decodable & Sendable>(_ path: String, _ params: [String: String], of aggregateId: String? = nil) async throws -> T {
        try await mapped {
            guard let aggregateId else { return try await client.queryNutrition(path, params) }
            return try await client.written.read(aggregateId) { [client] minVersion in
                try await client.send(.query(path, queryItems: params.withMinVersion(minVersion).sorted { $0.key < $1.key }.map { URLQueryItem(name: $0.key, value: $0.value) }))
            }
        }
    }

    @discardableResult
    func command<B: Encodable>(_ path: String, _ body: B) async throws -> Data {
        let data = try encoder.encode(body)
        return try await mapped { try await client.commandNutrition(path, body: data) }
    }

    // MARK: Context

    public func context() async throws -> MenuContext? {
        let me: MyContextDTO
        do { me = try await mapped { try await client.myContext() } } catch let e as MenuError where e.kind == .notFound { return nil }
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

    public func generateMenu(familyId: String, weekStart: MenuDay, replaceExisting: Bool, includeLateSnack: Bool, choices: [MealChoice]?) async throws -> [String] {
        let data = try await command(NutritionContracts.generateWeeklyMenu,
                                     GenerateWeeklyMenuBody(familyId: familyId, weekStart: weekStart.iso, replaceExisting: replaceExisting,
                                                            options: GenerateMenuOptionsDTO(includeLateSnack: includeLateSnack), locale: locale,
                                                            plan: choices.map { MenuPlanDTO(choices: $0.map(Self.choice)) }))
        return (try? JSONDecoder().decode(CommandReply<GenerateWeeklyMenuResult>.self, from: data))?.result.warnings ?? []
    }

    /// Envelope of a command reply: the service answers `{ commandId, status, aggregateId, result }`.
    struct CommandReply<T: Decodable>: Decodable { let result: T }

    public func updateMeal(familyId: String, menuId: String, change: MealChange) async throws {
        let hand = Self.hand(change.changes)
        try await command(NutritionContracts.updateMenuMeal, UpdateMenuMealBody(
            familyId: familyId, menuId: menuId, date: change.slot.date.iso, meal: change.slot.meal.rawValue, recipeId: change.recipeId, items: Self.items(change.content),
            servings: hand.servings, itemAmounts: hand.items, ingredientAmounts: hand.ingredients,
            recalculate: change.recalculate.isEmpty ? nil : change.recalculate, locale: locale))
    }

    public func clearDay(familyId: String, menuId: String, date: MenuDay) async throws {
        try await command(NutritionContracts.clearMenuDay, ClearMenuDayBody(familyId: familyId, menuId: menuId, date: date.iso))
    }

    public func discardMenu(familyId: String, menuId: String) async throws {
        try await command(NutritionContracts.discardWeeklyMenu, DiscardWeeklyMenuBody(familyId: familyId, menuId: menuId))
    }

    /// The only read by POST (ADR-0092). It reads the write table, so it waits for nothing this run wrote (ADR-0078).
    public func previewDay(familyId: String, _ input: PreviewInput) async throws -> DayPreview {
        let body = try encoder.encode(PreviewMenuDayBody(
            familyId: familyId, date: input.date.iso, choices: input.choices.map(Self.choice), includeLateSnack: input.includeLateSnack,
            suggestFor: input.suggestFor?.rawValue, listDishes: input.listDishes ? true : nil, complete: input.complete ? true : nil,
            adjust: input.adjust.map { a in
                let hand = Self.hand(a.changes)
                return .init(meal: a.meal.rawValue, recipeId: a.recipeId, items: Self.items(a.content), servings: hand.servings, itemAmounts: hand.items,
                             ingredientAmounts: hand.ingredients, recalculate: a.recalculate.isEmpty ? nil : a.recalculate)
            }, locale: locale))
        let dto: MenuPreviewDTO = try await mapped { try await client.send(.queryByPost(NutritionContracts.previewMenuDay, body: body)) }
        guard let preview = Self.preview(dto) else { throw MenuError(.network) }
        return preview
    }

    public func targets(familyId: String, memberId: String) async throws -> MacroTargets? {
        let r: MemberTargetsDTO = try await query(NutritionContracts.getMemberMacroTargets, ["familyId": familyId, "memberId": memberId])
        return r.targets.map { MacroTargets(kcal: $0.kcal, proteinG: $0.proteinG, carbsG: $0.carbsG, fatG: $0.fatG) }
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

    public func recipe(familyId: String, recipeId: String) async throws -> RecipeInfo {
        let r: RecipeDetailDTO = try await query(NutritionContracts.getRecipe, ["familyId": familyId, "recipeId": recipeId])
        var sources: [String: [String]] = [:]
        for i in r.ingredients ?? [] { for a in i.allergens ?? [] { sources[a, default: []].append(i.name) } }
        return RecipeInfo(recipeId: r.recipeId, name: r.name, meals: Self.meals(r.meals), allergens: r.allergens ?? [], notForDiets: r.notForDiets ?? [],
                          allergenSources: sources)
    }

    public func food(familyId: String, foodId: String) async throws -> RecipeInfo {
        let f: FoodDetailDTO = try await query(NutritionContracts.getFood, ["familyId": familyId, "foodId": foodId, "locale": locale])
        return RecipeInfo(recipeId: f.foodId, name: f.name, meals: Self.meals(f.menuMeals), allergens: f.allergens ?? [], notForDiets: f.notForDiets ?? [], allergenSources: [:])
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

    public func dismissWarnings(familyId: String, menuId: String, codes: [String]) async throws {
        try await command(NutritionContracts.dismissMenuWarnings, DismissMenuWarningsBody(familyId: familyId, menuId: menuId, warnings: codes))
    }

    // MARK: Mapping

    static func meals(_ list: [String]?) -> [Meal] { (list ?? []).compactMap(Meal.init(rawValue:)) }
    static func slot(_ s: Slot) -> MenuSlotDTO { MenuSlotDTO(date: s.date.iso, meal: s.meal.rawValue) }

    static func items(_ content: MealContent?) -> [MealItemDTO]? {
        guard let items = content?.items, !items.isEmpty else { return nil }
        return items.map { MealItemDTO(itemKind: $0.food ? "food" : "recipe", itemId: $0.itemId, measureId: $0.measureId, quantity: $0.quantity) }
    }
    /// The service tells what was not said from an empty list.
    static func hand(_ c: HandChanges) -> (servings: [ServingChangeDTO]?, items: [ItemAmountDTO]?, ingredients: [IngredientAmountDTO]?) {
        (c.servings.isEmpty ? nil : c.servings.map { ServingChangeDTO(memberId: $0.memberId, servings: $0.servings) },
         c.itemAmounts.isEmpty ? nil : c.itemAmounts.map { ItemAmountDTO(memberId: $0.memberId, itemId: $0.itemId, quantity: $0.quantity) },
         c.ingredientAmounts.isEmpty ? nil : c.ingredientAmounts.map { IngredientAmountDTO(memberId: $0.memberId, foodId: $0.foodId, amount: $0.amount, itemId: $0.itemId) })
    }
    static func choice(_ c: MealChoice) -> MealChoiceDTO { MealChoiceDTO(date: c.date.iso, meal: c.meal.rawValue, recipeId: c.recipeId, items: items(c.content)) }
    static func choice(_ c: MealChoiceDTO) -> MealChoice? {
        guard let date = MenuDay(iso: c.date), let meal = Meal(rawValue: c.meal) else { return nil }
        guard let items = c.items, !items.isEmpty else { return MealChoice(date, meal, c.recipeId) }
        return MealChoice(date, meal, content: .items(items.map { PickedItem(food: $0.itemKind == "food", $0.itemId, measureId: $0.measureId, quantity: $0.quantity) }))
    }
    static func serving(_ s: FoodServingDTO?) -> FoodServing? { s.map { FoodServing($0.quantity, $0.measureName, measureId: $0.measureId) } }
    static func flexible(_ list: [FlexibleIngredientDTO]?) -> [FlexibleIngredient] {
        (list ?? []).map { i in
            FlexibleIngredient(foodId: i.foodId, name: i.name, liquid: i.unit == "mL", measure: measure(i.measure), amountPerServing: i.amountPerServing,
                               members: i.members.map { .init($0.memberId, $0.amount, adjusted: $0.adjusted, manual: $0.manual) })
        }
    }
    static func flexible(_ list: [MenuPreviewDTO.Flexible]?) -> [FlexibleIngredient] {
        (list ?? []).map { i in
            FlexibleIngredient(foodId: i.foodId, name: i.name, liquid: i.unit == "mL", measure: measure(i.measure), amountPerServing: i.amountPerServing,
                               members: i.members.map { .init($0.memberId, $0.amount) })
        }
    }
    static func ingredients(_ list: [MenuIngredientDTO]?) -> [MenuIngredient] {
        (list ?? []).map { i in
            MenuIngredient(foodId: i.foodId, name: i.name, liquid: i.unit == "mL", measure: measure(i.measure), flexible: i.flexible,
                           amountPerServing: i.amountPerServing, values: macros(i.values))
        }
    }
    static func members(_ list: [MenuItemDTO.Member]) -> [MenuItem.Share] { list.map { .init($0.memberId, $0.quantity, manual: $0.manual) } }
    static func macros(_ m: MacrosDTO) -> Macros { Macros(m.kcal, m.proteinG, m.carbsG, m.fatG) }
    static func measure(_ m: IngredientMeasureDTO?) -> IngredientMeasure? {
        m.map { IngredientMeasure(measureId: $0.measureId, measureName: $0.measureName, baseAmount: $0.baseAmount) }
    }
    static func dayTotals(_ list: [DayTotalDTO]?) -> [DayTotal] {
        (list ?? []).compactMap { t in MenuDay(iso: t.date).map { DayTotal(t.memberId, $0, macros(t.values)) } }
    }
    static func coverage(_ list: [CoverageDTO]?) -> [Coverage] {
        (list ?? []).compactMap { c in
            MenuDay(iso: c.date).map { Coverage(c.memberId, $0, kcal: c.percent.kcal ?? 0, protein: c.percent.protein, carbs: c.percent.carbs, fat: c.percent.fat) }
        }
    }

    static func meal(_ x: MenuMealDTO) -> MenuMeal? {
        guard let date = MenuDay(iso: x.date), let meal = Meal(rawValue: x.meal) else { return nil }
        return MenuMeal(date: date, meal: meal, recipeId: x.recipeId, recipeName: x.recipeName,
                        servings: (x.servings ?? []).map { MenuServing($0.memberId, $0.servings, manual: $0.manual == true) }, perServing: macros(x.perServing),
                        flexible: flexible(x.flexibleIngredients), ingredients: ingredients(x.ingredients), serving: x.itemKind == "food" ? serving(x.serving) : nil,
                        items: (x.items ?? []).map { i in
                            MenuItem(food: i.itemKind == "food", i.itemId, i.name, quantity: i.quantity, serving: serving(i.serving), perServing: macros(i.perServing),
                                     members: members(i.members), flexible: flexible(i.flexibleIngredients), ingredients: ingredients(i.ingredients))
                        })
    }

    static func menu(_ m: WeeklyMenuDTO) -> WeeklyMenu? {
        guard let weekStart = MenuDay(iso: m.weekStart) else { return nil }
        return WeeklyMenu(menuId: m.menuId, weekStart: weekStart, status: m.status == "approved" ? .approved : .draft, includeLateSnack: m.includeLateSnack == true,
                          meals: (m.meals ?? []).compactMap(meal), coverage: coverage(m.coverage), warnings: m.warnings ?? [], dayTotals: dayTotals(m.dayTotals))
    }

    static func preview(_ p: MenuPreviewDTO) -> DayPreview? {
        guard let date = MenuDay(iso: p.date) else { return nil }
        return DayPreview(
            date: date,
            meals: p.meals.compactMap { x in
                Meal(rawValue: x.meal).map { meal in
                    MenuMeal(date: date, meal: meal, recipeId: x.recipeId, recipeName: x.recipeName, servings: x.servings.map { MenuServing($0.memberId, $0.servings) },
                             perServing: macros(x.perServing), flexible: flexible(x.flexibleIngredients), serving: x.itemKind == "food" ? serving(x.serving) : nil,
                             items: (x.items ?? []).map { i in
                                 MenuItem(food: i.itemKind == "food", i.itemId, i.name, quantity: i.quantity, serving: serving(i.serving), perServing: macros(i.perServing),
                                          members: members(i.members), flexible: flexible(i.flexibleIngredients))
                             }, warnings: x.warnings)
                }
            },
            coverage: coverage(p.coverage),
            suggestions: p.suggestions.map { Suggestion(recipeId: $0.recipeId, name: $0.name, perServing: macros($0.perServing)) },
            dishes: (p.dishes ?? []).map { Dish(recipeId: $0.recipeId, food: $0.itemKind == "food", name: $0.name, meals: meals($0.meals), perServing: macros($0.perServing), warnings: $0.warnings) },
            completed: (p.completed ?? []).compactMap { choice($0) },
            adjusted: p.adjusted.flatMap { a in meal(a.meal).map { .init(meal: $0, dayTotals: dayTotals(a.dayTotals)) } },
            unavailable: p.unavailable.compactMap { u in MenuDay(iso: u.date).flatMap { d in Meal(rawValue: u.meal).map { LostChoice(Slot(d, $0), itemIds: u.itemIds ?? []) } } })
    }
}
