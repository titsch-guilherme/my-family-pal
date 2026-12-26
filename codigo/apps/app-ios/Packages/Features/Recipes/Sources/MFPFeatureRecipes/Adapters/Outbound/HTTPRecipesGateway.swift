import Foundation
import MFPCommon
import MFPContracts
import MFPNetworking

/// HTTP adapter of `RecipesGateway` over `MFPNetworking`: servico-alimentacao (slug nutrition); the family and the role
/// come from the identity service (QRY-GetMyContext), as the foods module reads them.
public actor HTTPRecipesGateway: RecipesGateway {
    private let client: APIClient
    private let encoder = JSONEncoder()
    /// Language of the base items' names (ADR-0075 option D): the device language, as the nutrition catalogs.
    private let locale: String

    public init(client: APIClient, locale: String = nutritionPortuguese() ? "pt-BR" : "en-US") {
        self.client = client
        self.locale = locale
    }

    // MARK: Transport

    private func mapped<T>(_ block: () async throws -> T) async throws -> T {
        do { return try await block() } catch let error as APIError { throw Self.domainError(error) }
    }

    static func domainError(_ error: APIError) -> RecipesError {
        switch error {
        case .problem(let p):
            let kind: RecipesError.Kind = switch p.status {
            case 403: .forbidden
            case 404: .notFound
            case 409: .conflict
            case 400, 422: .validation
            default: .network
            }
            return RecipesError(kind, p.code)
        case .unexpectedStatus(403): return RecipesError(.forbidden)
        case .unexpectedStatus(404): return RecipesError(.notFound)
        case .unexpectedStatus(409): return RecipesError(.conflict)
        default: return RecipesError(.network)
        }
    }

    /// A query waits for what this run wrote (ADR-0078): of `aggregateId`, when it has one; else, of the kinds of nutrition
    /// document it reads.
    private func query<T: Decodable & Sendable>(_ path: String, _ params: [String: String], of aggregateId: String? = nil) async throws -> T {
        try await mapped {
            guard let aggregateId else { return try await client.queryNutrition(path, params) }
            return try await client.written.read(aggregateId) { [client] minVersion in
                try await client.send(.query(path, queryItems: params.withMinVersion(minVersion).sorted { $0.key < $1.key }.map { URLQueryItem(name: $0.key, value: $0.value) }))
            }
        }
    }

    @discardableResult
    private func command<B: Encodable>(_ path: String, _ body: B) async throws -> Data {
        let data = try encoder.encode(body)
        return try await mapped { try await client.commandNutrition(path, body: data) }
    }

    // MARK: Context

    public func context() async throws -> RecipesContext? {
        let me: MyContextDTO
        do { me = try await query(FamilyContracts.getMyContextPath, [:]) } catch let e as RecipesError where e.kind == .notFound { return nil }
        guard let family = me.family else { return nil }
        // The name only decorates the restriction warnings; the screens work without it.
        let members = ((try? await query(FamilyContracts.listFamilyMembersPath, ["familyId": family.familyId, "limit": "100"],
                                          of: family.familyId) as ListFamilyMembersResponse)?.items) ?? []
        return RecipesContext(familyId: family.familyId, memberId: family.memberId,
                              displayName: members.first { $0.memberId == family.memberId }?.displayName ?? "",
                              canEdit: family.kind != "dependent" && family.role != nil)
    }

    // MARK: Recipes

    /// The service answers 50 recipes a page, and the lists filter by meal and favorite on the device: they need them all.
    private func allPages<Item>(_ params: [String: String], _ read: ([String: String]) async throws -> (items: [Item], nextCursor: String?)) async throws -> [Item] {
        var out: [Item] = []
        var params = params
        while true {
            let page = try await read(params)
            out += page.items
            guard let next = page.nextCursor, next != params["cursor"] else { return out }
            params["cursor"] = next
        }
    }

    public func searchRecipes(familyId: String, text: String?) async throws -> [RecipeSummary] {
        var p = ["familyId": familyId]
        if let text, !text.isEmpty { p["text"] = text }
        return try await allPages(p) { p in
            let page: RecipePageDTO = try await query(NutritionContracts.searchRecipes, p)
            return (page.items, page.nextCursor)
        }.map {
            RecipeSummary(recipeId: $0.recipeId, name: $0.name, perServing: Self.macros($0.perServing), servings: $0.servings,
                          meals: Self.meals($0.meals), prepMinutes: $0.prepMinutes, allergens: $0.allergens ?? [])
        }
    }

    public func recipe(familyId: String, recipeId: String) async throws -> RecipeDetail {
        let r: RecipeDetailDTO = try await query(NutritionContracts.getRecipe, ["familyId": familyId, "recipeId": recipeId])
        return RecipeDetail(
            recipeId: r.recipeId, name: r.name, servings: r.servings, meals: Self.meals(r.meals),
            ingredients: Self.ingredients(r.ingredients),
            perServing: Self.macros(r.perServing), nutrientsPerServing: r.nutrientsPerServing ?? [:], partialNutrients: r.partialNutrients ?? [],
            instructions: r.instructions, prepMinutes: r.prepMinutes, allergens: r.allergens ?? [], notForDiets: r.notForDiets ?? [],
            createdBy: r.createdBy, menuWeeks: r.menuWeeks ?? [])
    }

    public func createRecipe(familyId: String, input: RecipeInput) async throws -> String {
        let body = CreateRecipeBody(familyId: familyId, name: input.name, servings: input.servings, meals: input.meals.map(\.rawValue),
                                    ingredients: input.ingredients.map(Self.ingredient), instructions: input.instructions, prepMinutes: input.prepMinutes, locale: locale)
        let data = try await command(NutritionContracts.createRecipe, body)
        guard let r = try? JSONDecoder().decode(CommandReply<RecipeIdResult>.self, from: data) else { throw RecipesError(.network, "invalid-response") }
        return r.result.recipeId
    }

    /// Envelope of a command reply: the service answers `{ commandId, status, aggregateId, result }`.
    private struct CommandReply<T: Decodable>: Decodable { let result: T }

    public func updateRecipe(familyId: String, recipeId: String, input: RecipeInput) async throws {
        // An empty method clears it (the update keeps the fields it does not receive).
        try await command(NutritionContracts.updateRecipe, UpdateRecipeBody(
            familyId: familyId, recipeId: recipeId, name: input.name, servings: input.servings, meals: input.meals.map(\.rawValue),
            ingredients: input.ingredients.map(Self.ingredient), instructions: input.instructions ?? "", prepMinutes: input.prepMinutes, locale: locale))
    }

    public func deleteRecipe(familyId: String, recipeId: String) async throws {
        try await command(NutritionContracts.deleteRecipe, RecipeRefBody(familyId: familyId, recipeId: recipeId))
    }

    // MARK: Recipes of the app

    public func searchAppRecipes(familyId: String, text: String?) async throws -> [AppRecipeSummary] {
        var p = ["familyId": familyId, "locale": locale]
        if let text, !text.isEmpty { p["text"] = text }
        return try await allPages(p) { p in
            let page: BaseRecipePageDTO = try await query(NutritionContracts.searchBaseRecipes, p)
            return (page.items, page.nextCursor)
        }.map {
            AppRecipeSummary(recipe: RecipeSummary(recipeId: $0.baseRecipeId, name: $0.name, perServing: Self.macros($0.perServing), servings: $0.servings,
                                                   meals: Self.meals($0.meals), allergens: $0.allergens ?? []),
                             familyRecipeId: $0.familyRecipeId)
        }
    }

    public func appRecipe(familyId: String, baseRecipeId: String) async throws -> AppRecipe {
        let r: BaseRecipeDetailDTO = try await query(NutritionContracts.getBaseRecipe, ["familyId": familyId, "baseRecipeId": baseRecipeId, "locale": locale])
        return AppRecipe(recipe: RecipeDetail(recipeId: r.baseRecipeId, name: r.name, servings: r.servings, meals: Self.meals(r.meals),
                                              ingredients: Self.ingredients(r.ingredients), perServing: Self.macros(r.perServing),
                                              allergens: r.allergens ?? [], notForDiets: r.notForDiets ?? []),
                         familyRecipeId: r.familyRecipeId)
    }

    public func addAppRecipeToFamily(familyId: String, baseRecipeId: String) async throws -> String {
        let data = try await command(NutritionContracts.addRecipeToFamily, AddRecipeToFamilyBody(familyId: familyId, baseRecipeId: baseRecipeId, locale: locale))
        guard let r = try? JSONDecoder().decode(CommandReply<RecipeIdResult>.self, from: data) else { throw RecipesError(.network, "invalid-response") }
        return r.result.recipeId
    }

    // MARK: Foods of the ingredients

    public func searchFoods(familyId: String, text: String) async throws -> [FoodSummary] {
        let page: FoodPageDTO = try await query(NutritionContracts.searchFoods, ["familyId": familyId, "text": text, "locale": locale])
        return page.items.map {
            FoodSummary(foodId: $0.foodId, family: $0.source == "family", name: $0.name, verified: $0.verified == true,
                        perDefault: Self.macros($0.perDefault), baseAmount: $0.baseAmount ?? 100, liquid: $0.baseUnit == "mL")
        }
    }

    public func food(familyId: String, foodId: String) async throws -> FoodDetail {
        let f: FoodDetailDTO = try await query(NutritionContracts.getFood, ["familyId": familyId, "foodId": foodId, "locale": locale])
        return FoodDetail(foodId: f.foodId, family: f.source == "family", name: f.name, liquid: f.state == "liquid", per100: Self.macros(f.per100),
                          measures: (f.measures ?? []).map { Measure($0.measureId, kind: $0.kind, name: $0.name, baseAmount: $0.baseAmount) },
                          verified: f.verified == true, defaultMeasureId: f.defaultMeasureId, allergens: f.allergens ?? [],
                          nutrientsPer100: f.nutrientsPer100 ?? [:])
    }

    // MARK: Member

    public func favoriteRecipes(familyId: String, memberId: String) async throws -> [String] {
        let r: RecentAndFavoritesDTO = try await query(NutritionContracts.listRecentAndFavoriteItems, ["familyId": familyId, "memberId": memberId])
        return (r.favorites ?? []).filter { $0.itemKind == "recipe" }.map(\.itemId)
    }

    public func setFavoriteRecipe(familyId: String, memberId: String, recipeId: String, favorite: Bool) async throws {
        try await command(NutritionContracts.setFavoriteItem,
                          SetFavoriteItemBody(familyId: familyId, memberId: memberId, itemKind: "recipe", itemId: recipeId, favorite: favorite))
    }

    public func restrictions(familyId: String, memberId: String) async throws -> MemberRestrictions {
        let r: DietaryRestrictionsDTO = try await query(NutritionContracts.getDietaryRestrictions, ["familyId": familyId, "memberId": memberId])
        return MemberRestrictions(diet: r.diet, restrictions: r.restrictions ?? [], excludedAllergens: r.excludedAllergens ?? [])
    }

    // MARK: Mapping

    static func macros(_ m: MacrosDTO) -> Macros { Macros(m.kcal, m.proteinG, m.carbsG, m.fatG) }
    static func meals(_ list: [String]?) -> [Meal] { (list ?? []).compactMap(Meal.init(rawValue:)) }
    static func ingredients(_ list: [RecipeIngredientDTO]?) -> [RecipeIngredient] {
        (list ?? []).map {
            RecipeIngredient(foodId: $0.foodId, name: $0.name, quantity: $0.quantity, values: macros($0.values), measureId: $0.measureId,
                             measureName: $0.measureName, baseAmount: $0.baseAmount, liquid: $0.baseUnit == "mL", allergens: $0.allergens ?? [],
                             flexible: $0.flexible == true)
        }
    }
    static func ingredient(_ i: IngredientInput) -> IngredientInputDTO {
        IngredientInputDTO(foodId: i.foodId, measureId: i.measureId, quantity: i.quantity, flexible: i.flexible)
    }
}
