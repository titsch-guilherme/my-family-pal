import Foundation
import MFPCommon
import MFPContracts
import MFPNetworking

/// HTTP adapter of `FoodsGateway` over `MFPNetworking`: servico-alimentacao (slug nutrition); the family and the role
/// come from the identity service (QRY-GetMyContext), as the account module reads them.
public actor HTTPFoodsGateway: FoodsGateway {
    private let client: APIClient
    private let encoder = JSONEncoder()
    /// Language of the base items' names (ADR-0075 option D): the device language, as the nutrition catalogs.
    private let locale: String
    /// The member list as last read, for the person in the family it was read for (DIV-2123).
    private var lastList: (familyId: String, memberId: String, items: [FamilyMemberDTO])?

    public init(client: APIClient, locale: String = nutritionPortuguese() ? "pt-BR" : "en-US") {
        self.client = client
        self.locale = locale
    }

    // MARK: Transport

    private func mapped<T>(_ block: () async throws -> T) async throws -> T {
        do { return try await block() } catch let error as APIError { throw Self.domainError(error) }
    }

    static func domainError(_ error: APIError) -> FoodsError {
        switch error {
        case .problem(let p):
            let kind: FoodsError.Kind = switch p.status {
            case 403: .forbidden
            case 404: .notFound
            case 409: .conflict
            case 400, 422: .validation
            default: .network
            }
            // A conflict lists what it is about in `errors[].detail` (`food-in-recipe`: the recipes' names).
            return FoodsError(kind, p.code, details: kind == .conflict ? (p.errors ?? []).map(\.detail) : [])
        case .unexpectedStatus(403): return FoodsError(.forbidden)
        case .unexpectedStatus(404): return FoodsError(.notFound)
        case .unexpectedStatus(409): return FoodsError(.conflict)
        default: return FoodsError(.network)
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

    private func command<B: Encodable, R: Decodable>(_ path: String, _ body: B, as: R.Type) async throws -> R {
        let data = try await command(path, body)
        guard let r = try? JSONDecoder().decode(CommandReply<R>.self, from: data) else { throw FoodsError(.network, "invalid-response") }
        return r.result
    }

    /// Envelope of a command reply: the service answers `{ commandId, status, aggregateId, result }`.
    private struct CommandReply<T: Decodable>: Decodable { let result: T }

    // MARK: Context

    public func context() async throws -> FoodsContext? {
        let me: MyContextDTO
        do { me = try await mapped { try await client.myContext() } } catch let e as FoodsError where e.kind == .notFound { return nil }
        guard let family = me.family else { return nil }
        let dependent = family.kind == "dependent"
        // When the list cannot be read, the last one stands. Without one, the person's own screens still work, and the ones
        // of another member say they could not load (`FoodsUseCases.member`, DIV-2123).
        let read = try? await query(FamilyContracts.listFamilyMembersPath, ["familyId": family.familyId, "limit": "100"],
                                       of: family.familyId) as ListFamilyMembersResponse
        if let read { lastList = (family.familyId, family.memberId, read.items) }
        let list = lastList.flatMap { $0.familyId == family.familyId && $0.memberId == family.memberId ? $0.items : nil }
        let members = list ?? []
        let active = members.filter { $0.status == "active" && (!dependent || $0.memberId == family.memberId) }
        return FoodsContext(familyId: family.familyId, memberId: family.memberId, canEdit: !dependent && family.role != nil,
                            memberNames: Dictionary(members.map { ($0.memberId, $0.displayName) }, uniquingKeysWith: { a, _ in a }),
                            members: active.map { FamilyMember($0.memberId, $0.displayName, dependent: $0.kind == "dependent") },
                            // A dependent opens only their own, with or without the list (DEC-101).
                            membersKnown: dependent || read != nil)
    }

    // MARK: Catalog

    public func searchFoods(familyId: String, text: String?, category: String?, cursor: String?) async throws -> FoodPage {
        var p = ["familyId": familyId]
        if let text, !text.isEmpty { p["text"] = text }
        if let category, !category.isEmpty { p["category"] = category }
        if let cursor, !cursor.isEmpty { p["cursor"] = cursor }
        p["locale"] = locale
        let page: FoodPageDTO = try await query(NutritionContracts.searchFoods, p)
        return FoodPage(items: page.items.map(Self.summary), nextCursor: page.nextCursor)
    }

    public func food(familyId: String, foodId: String) async throws -> FoodDetail {
        Self.detail(try await query(NutritionContracts.getFood, ["familyId": familyId, "foodId": foodId, "locale": locale]))
    }

    public func lookupFood(familyId: String, barcode: String) async throws -> BarcodeLookup {
        let r: BarcodeLookupDTO = try await query(NutritionContracts.lookupFoodByBarcode, ["familyId": familyId, "barcode": barcode])
        return BarcodeLookup(foodId: r.foodId, canCreate: r.canCreate)
    }

    public func createFood(familyId: String, input: FoodInput) async throws -> String {
        let body = CreateFoodBody(
            familyId: familyId, name: input.name, state: input.liquid ? "liquid" : "solid",
            basis: input.servingAmount.map { FoodBasisDTO(kind: "perServing", servingAmount: $0) } ?? FoodBasisDTO(kind: "per100"),
            values: Self.dto(input.values), brand: input.brand, barcode: input.barcode, category: input.category,
            nutrients: input.nutrients.isEmpty ? nil : input.nutrients, measures: input.measures.isEmpty ? nil : input.measures.map(Self.dto),
            allergens: input.allergens.isEmpty ? nil : input.allergens, notForDiets: input.notForDiets.isEmpty ? nil : input.notForDiets)
        return try await command(NutritionContracts.createFood, body, as: FoodIdResult.self).foodId
    }

    public func addFoodToFamily(familyId: String, baseFoodId: String, defaultMeasure: NewMeasure?) async throws -> String {
        try await command(NutritionContracts.addFoodToFamilyCatalog,
                          AddFoodToFamilyCatalogBody(familyId: familyId, baseFoodId: baseFoodId, defaultMeasure: defaultMeasure.map(Self.dto), locale: locale),
                          as: FoodIdResult.self).foodId
    }

    public func updateFood(familyId: String, foodId: String, changes: FoodChanges) async throws {
        try await command(NutritionContracts.updateFood, UpdateFoodBody(familyId: familyId, foodId: foodId, name: changes.name, category: changes.category,
                                                                          values: changes.values.map(Self.dto), nutrients: changes.nutrients))
    }

    public func deleteFood(familyId: String, foodId: String) async throws {
        try await command(NutritionContracts.deleteFood, FoodRefBody(familyId: familyId, foodId: foodId))
    }

    public func addFoodMeasure(familyId: String, foodId: String, measure: NewMeasure) async throws {
        try await command(NutritionContracts.addFoodMeasure, AddFoodMeasureBody(familyId: familyId, foodId: foodId, measure: Self.dto(measure)))
    }

    public func setFoodAllergens(familyId: String, foodId: String, allergens: [String], notForDiets: [String]) async throws {
        try await command(NutritionContracts.setFoodAllergens, SetFoodAllergensBody(familyId: familyId, foodId: foodId, allergens: allergens, notForDiets: notForDiets))
    }

    public func createCompositeFood(familyId: String, input: CompositeFoodInput) async throws -> String {
        let body = CreateCompositeFoodBody(familyId: familyId, name: input.name, servingName: input.servingName, servings: input.servings,
                                           ingredients: input.ingredients.map(Self.body), category: input.category, menuMeals: input.menuMeals.isEmpty ? nil : input.menuMeals.map(\.rawValue), locale: locale)
        return try await command(NutritionContracts.createCompositeFood, body, as: FoodIdResult.self).foodId
    }

    public func updateCompositeFood(familyId: String, foodId: String, input: CompositeFoodInput) async throws {
        try await command(NutritionContracts.updateCompositeFood,
                          UpdateCompositeFoodBody(familyId: familyId, foodId: foodId, name: input.name, servingName: input.servingName, servings: input.servings,
                                                  ingredients: input.ingredients.map(Self.body), category: input.category, locale: locale))
    }

    public func setFoodMenuMeals(familyId: String, foodId: String, meals: [Meal]) async throws {
        try await command(NutritionContracts.setFoodMenuMeals, SetFoodMenuMealsBody(familyId: familyId, foodId: foodId, meals: meals.map(\.rawValue)))
    }

    // MARK: Diary

    public func diary(familyId: String, memberId: String, date: DiaryDay) async throws -> FoodDiary {
        Self.diary(try await query(NutritionContracts.getFoodDiary, ["familyId": familyId, "memberId": memberId, "date": date.iso]))
    }

    public func recentAndFavorites(familyId: String, memberId: String) async throws -> RecentAndFavorites {
        let r: RecentAndFavoritesDTO = try await query(NutritionContracts.listRecentAndFavoriteItems, ["familyId": familyId, "memberId": memberId, "locale": locale])
        return RecentAndFavorites(recent: (r.recent ?? []).map(Self.quick), favorites: (r.favorites ?? []).map(Self.quick))
    }

    public func logFood(familyId: String, memberId: String, date: DiaryDay, meal: Meal, items: [LogItem]) async throws -> LogResult {
        let r = try await command(NutritionContracts.logFood, LogFoodBody(familyId: familyId, memberId: memberId, date: date.iso, meal: meal.rawValue,
                                                                           items: items.map(Self.dto), locale: locale), as: EntryIdsResult.self)
        return LogResult(entryIds: r.entryIds ?? [], warnings: r.warnings ?? [])
    }

    public func updateEntry(familyId: String, entryId: String, meal: Meal?, measureId: String?, quantity: Double?,
                            ingredientAmounts: [IngredientAmount], quick: QuickChanges? = nil) async throws {
        let values = quick.flatMap { $0.hasValues ? QuickChangesDTO(kcal: $0.kcal, proteinG: $0.proteinG, carbsG: $0.carbsG, fatG: $0.fatG) : nil }
        try await command(NutritionContracts.updateDiaryEntry, UpdateDiaryEntryBody(familyId: familyId, entryId: entryId, meal: meal?.rawValue,
                                                                                     measureId: measureId, quantity: quantity, ingredientAmounts: Self.dto(ingredientAmounts),
                                                                                     quick: values, quickName: quick?.name))
    }

    public func deleteEntry(familyId: String, entryId: String) async throws {
        try await command(NutritionContracts.deleteDiaryEntry, DiaryEntryRefBody(familyId: familyId, entryId: entryId))
    }

    public func logPlannedMeal(familyId: String, memberId: String, date: DiaryDay, meal: Meal, servings: Double?, replacement: PlannedReplacement?,
                               ingredientAmounts: [IngredientAmount]) async throws -> LogResult {
        let swap = replacement.map(Self.replacement)
        let r = try await command(NutritionContracts.logPlannedMeal,
                                  LogPlannedMealBody(familyId: familyId, memberId: memberId, date: date.iso, meal: meal.rawValue,
                                                     servings: swap == nil ? servings : nil, replacement: swap,
                                                     ingredientAmounts: Self.dto(ingredientAmounts), locale: locale),
                                  as: EntryIdsResult.self)
        return LogResult(entryIds: r.entryIds ?? [])
    }

    public func logPlannedItems(familyId: String, memberId: String, date: DiaryDay, meal: Meal, items: [PlannedItemLog]) async throws -> LogResult {
        let sent = items.map { i in
            PlannedItemLogDTO(itemId: i.itemId, quantity: i.replacement == nil ? i.quantity : nil, replacement: i.replacement.map(Self.replacement),
                              ingredientAmounts: Self.dto(i.ingredientAmounts))
        }
        let r = try await command(NutritionContracts.logPlannedMeal,
                                  LogPlannedMealBody(familyId: familyId, memberId: memberId, date: date.iso, meal: meal.rawValue, items: sent, locale: locale),
                                  as: EntryIdsResult.self)
        return LogResult(entryIds: r.entryIds ?? [])
    }

    private static func replacement(_ r: PlannedReplacement) -> PlannedReplacementDTO {
        switch r {
        case .food(let foodId, let measureId, let quantity): PlannedReplacementDTO(kind: "food", foodId: foodId, measureId: measureId, quantity: quantity)
        case .recipe(let recipeId, let servings): PlannedReplacementDTO(kind: "recipe", recipeId: recipeId, quantity: servings)
        }
    }

    public func copyMeal(familyId: String, memberId: String, fromDate: DiaryDay, fromMeal: Meal, toDate: DiaryDay, toMeal: Meal) async throws -> LogResult {
        let r = try await command(NutritionContracts.copyDiaryMeal,
                                  CopyDiaryMealBody(familyId: familyId, memberId: memberId, fromDate: fromDate.iso, fromMeal: fromMeal.rawValue,
                                                    toDate: toDate.iso, toMeal: toMeal.rawValue), as: EntryIdsResult.self)
        return LogResult(entryIds: r.entryIds ?? [])
    }

    public func searchRecipes(familyId: String, text: String) async throws -> [RecipeHit] {
        let page: RecipePageDTO = try await query(NutritionContracts.searchRecipes, ["familyId": familyId, "text": text])
        return page.items.map(Self.recipe)
    }

    public func recipe(familyId: String, recipeId: String) async throws -> RecipeHit {
        let d: RecipeDetailDTO = try await query(NutritionContracts.getRecipe, ["familyId": familyId, "recipeId": recipeId])
        return RecipeHit(recipeId: d.recipeId, name: d.name, perServing: Self.macros(d.perServing), servings: d.servings, allergens: d.allergens ?? [],
                         notForDiets: d.notForDiets ?? [], ingredients: d.ingredients?.map(Self.ingredient), meals: (d.meals ?? []).compactMap(Meal.init(rawValue:)))
    }

    public func setFavorite(familyId: String, memberId: String, itemKind: ItemKind, itemId: String, favorite: Bool) async throws {
        try await command(NutritionContracts.setFavoriteItem, SetFavoriteItemBody(familyId: familyId, memberId: memberId, itemKind: itemKind.rawValue,
                                                                                   itemId: itemId, favorite: favorite))
    }

    public func targets(familyId: String, memberId: String, includeHistory: Bool) async throws -> MemberTargets {
        var p = ["familyId": familyId, "memberId": memberId, "locale": locale]
        if includeHistory { p["includeHistory"] = "true" }
        let r: MemberTargetsDTO = try await query(NutritionContracts.getMemberMacroTargets, p)
        return MemberTargets(targets: r.targets.map(Self.targets), staleSuggestion: r.staleSuggestion == true,
                             history: (r.history ?? []).map { TargetsHistoryItem(targets: Self.targets($0.targets), changedBy: $0.changedBy ?? "", changedAt: $0.changedAt ?? "") },
                             suggestionWeightKg: r.suggestionWeightKg, currentWeightKg: r.currentWeightKg, weightGoalTargetKg: r.weightGoalTargetKg,
                             dailyFoods: (r.dailyFoods?.items ?? []).map {
                                 DailyFood(food: FoodIngredient(foodId: $0.foodId, measureId: $0.measureId, name: $0.name, measureName: $0.measureName, quantity: $0.quantity,
                                                                values: Self.macros($0.values), baseAmount: $0.baseAmount, liquid: $0.baseUnit == "mL"), composite: $0.composite)
                             })
    }

    public func suggestTargets(familyId: String, memberId: String, params a: SuggestionParams) async throws -> Suggestion {
        var p = ["familyId": familyId, "memberId": memberId]
        func put(_ key: String, _ v: Double?) { if let v { p[key] = v == v.rounded() ? String(Int(v)) : String(v) } }
        p["goal"] = a.goal?.rawValue; p["activityLevel"] = a.activityLevel?.rawValue
        put("pacePercentPerWeek", a.pacePercentPerWeek); put("restingKcal", a.restingKcal); put("weightKg", a.weightKg)
        put("targetWeightKg", a.targetWeightKg); put("heightCm", a.heightCm)
        p["sex"] = a.sex; p["birthDate"] = a.birthDate
        let r: SuggestionDTO = try await query(NutritionContracts.calculateSuggestedMacroTargets, p)
        return Suggestion(
            suggested: r.suggested.map(Self.targets),
            explanation: r.explanation.map { SuggestionExplanation(bmrKcal: $0.bmrKcal, factor: $0.factor, adjustmentKcal: $0.adjustmentKcal,
                                                                    floorApplied: $0.floorApplied == true, maintenanceKcal: $0.maintenanceKcal) },
            missingProfile: (r.missingProfile ?? []).compactMap(ProfileField.init(rawValue:)),
            prefill: r.prefill.map { SuggestionPrefill(goal: $0.goal.flatMap(WeightGoal.init(rawValue:)), currentWeightKg: $0.currentWeightKg,
                                                        targetWeightKg: $0.targetWeightKg, hasWeightGoal: $0.hasWeightGoal == true,
                                                        activityLevel: $0.activityLevel.flatMap(ActivityLevel.init(rawValue:)), restingKcal: $0.restingKcal) },
            problem: r.problem.flatMap(Suggestion.Problem.init(rawValue:)))
    }

    // The goal's saved name is read where the health area keeps it, its goal query (review of PR 352, option B).
    public func activeWeightGoalTitle(familyId: String, memberId: String) async throws -> String? {
        let r: HealthGoalsDTO = try await query(NutritionContracts.healthListGoals, ["familyId": familyId, "memberId": memberId, "status": "active"])
        return r.items.first { $0.type == "body_weight" }?.title
    }

    // The health area keeps the weight, the weight goal and the profile (RN-ALI-MACRO-014, -015): "Usar esta meta" writes
    // there only what was missing, before the target, so the target's weight is the one in force (DEC-744).
    public func writeSuggestionHealth(familyId: String, memberId: String, writes w: SuggestionHealthWrites, today: String) async throws {
        if let pr = w.profile, !pr.isEmpty {
            try await command(NutritionContracts.healthUpdateHealthProfile, HealthProfileBody(
                familyId: familyId, memberId: memberId, heightCm: pr.heightCm, sex: pr.sex, birthDate: pr.birthDate,
                activityLevel: pr.activityLevel?.catalogId, restingEnergyKcal: pr.restingEnergyKcal))
        }
        if let g = w.weightGoal {
            try await command(NutritionContracts.healthCreateGoal, HealthWeightGoalBody(familyId: familyId, memberId: memberId, title: g.title, initialKg: g.initialKg, targetKg: g.targetKg))
        } else if let kg = w.weightKg {
            try await command(NutritionContracts.healthRecordProgress, HealthWeightRecordBody(familyId: familyId, memberId: memberId, kg: kg, date: today))
        }
    }

    public func setTargets(familyId: String, memberId: String, targets t: TargetsInput) async throws {
        let dto = TargetsDTO(kcal: t.kcal, proteinG: t.proteinG, carbsG: t.carbsG, fatG: t.fatG, mode: t.percentMode ? "percent" : "grams",
                             percent: t.percent.map { PercentDTO(carbs: $0.carbs, protein: $0.protein, fat: $0.fat) }, origin: t.origin?.rawValue)
        try await command(NutritionContracts.setMemberMacroTargets, SetMemberMacroTargetsBody(familyId: familyId, memberId: memberId, targets: dto))
    }

    public func deleteTargets(familyId: String, memberId: String) async throws {
        try await command(NutritionContracts.deleteMemberMacroTargets, MemberRefNutritionBody(familyId: familyId, memberId: memberId))
    }

    public func setDailyFood(familyId: String, memberId: String, foodId: String, measureId: String, quantity: Double?) async throws {
        try await command(NutritionContracts.setDailyFood, SetDailyFoodBody(familyId: familyId, memberId: memberId, foodId: foodId,
                                                                          amount: quantity.map { SetDailyFoodBody.Amount(measureId: measureId, quantity: $0) }))
    }

    public func restrictions(familyId: String, memberId: String) async throws -> DietaryRestrictions {
        let r: DietaryRestrictionsDTO = try await query(NutritionContracts.getDietaryRestrictions, ["familyId": familyId, "memberId": memberId])
        return DietaryRestrictions(diet: r.diet, restrictions: r.restrictions ?? [], excludedAllergens: r.excludedAllergens ?? [])
    }

    public func setRestrictions(familyId: String, memberId: String, diet: String?, restrictions: [String]) async throws {
        try await command(NutritionContracts.setDietaryRestrictions, SetDietaryRestrictionsBody(familyId: familyId, memberId: memberId, diet: diet, restrictions: restrictions))
    }

    // MARK: Mapping

    static func macros(_ d: MacrosDTO) -> Macros { Macros(d.kcal, d.proteinG, d.carbsG, d.fatG) }
    static func dto(_ m: Macros) -> MacrosDTO { MacrosDTO(kcal: m.kcal, proteinG: m.proteinG, carbsG: m.carbsG, fatG: m.fatG) }
    static func dto(_ m: NewMeasure) -> NewMeasureDTO { NewMeasureDTO(kind: m.kind, baseAmount: m.baseAmount, name: m.name, measureId: m.measureId) }

    static func body(_ i: FoodIngredient) -> CompositeIngredientBody { CompositeIngredientBody(foodId: i.foodId, measureId: i.measureId, quantity: i.quantity) }

    /// Absent when nothing changed: the service keeps the amounts it has.
    static func dto(_ amounts: [IngredientAmount]) -> [EatenAmountDTO]? {
        amounts.isEmpty ? nil : amounts.map { EatenAmountDTO(foodId: $0.foodId, amount: $0.amount) }
    }

    static func ingredient(_ d: DishIngredientDTO) -> DishIngredient {
        DishIngredient(foodId: d.foodId, name: d.name, liquid: d.unit == "mL",
                       measure: d.measure.map { IngredientMeasure(measureId: $0.measureId, measureName: $0.measureName, baseAmount: $0.baseAmount) },
                       flexible: d.flexible, recipeAmount: d.recipeAmount, amount: d.amount, recipeValues: macros(d.recipeValues))
    }

    static func dto(_ i: LogItem) -> LogItemDTO {
        switch i {
        case .food(let foodId, let measureId, let quantity, let amounts):
            LogItemDTO(kind: "food", foodId: foodId, measureId: measureId, quantity: quantity, ingredientAmounts: dto(amounts))
        case .recipe(let recipeId, let quantity, let amounts): LogItemDTO(kind: "recipe", recipeId: recipeId, quantity: quantity, ingredientAmounts: dto(amounts))
        case .quick(let values, let name): LogItemDTO(kind: "quick", quickName: name, quick: dto(values))
        }
    }

    static func summary(_ d: FoodSummaryDTO) -> FoodSummary {
        FoodSummary(foodId: d.foodId, source: d.source == "family" ? .family : .base, name: d.name, brand: d.brand, verified: d.verified == true,
                    defaultMeasure: d.defaultMeasure, defaultQuantity: d.defaultQuantity, perDefault: macros(d.perDefault), baseAmount: d.baseAmount ?? 100,
                    liquid: d.baseUnit == "mL", nutrients: d.nutrients ?? [:])
    }

    static func detail(_ d: FoodDetailDTO) -> FoodDetail {
        var food = FoodDetail(foodId: d.foodId, source: d.source == "family" ? .family : .base, name: d.name, brand: d.brand, liquid: d.state == "liquid",
                   category: d.category, per100: macros(d.per100), nutrientsPer100: d.nutrientsPer100 ?? [:],
                   measures: (d.measures ?? []).map { Measure($0.measureId, kind: $0.kind, name: $0.name, baseAmount: $0.baseAmount) },
                   defaultMeasureId: d.defaultMeasureId, split: d.split.map { Split($0.carbs, $0.protein, $0.fat) } ?? Split(0, 0, 0),
                   allergens: d.allergens ?? [], notForDiets: d.notForDiets ?? [], verified: d.verified == true, barcode: d.barcode,
                   createdBy: d.createdBy, createdAt: d.createdAt, menuMeals: (d.menuMeals ?? []).compactMap(Meal.init(rawValue:)),
                   composition: d.composition.map { c in
                       Composition(servingName: c.servingName, servingAmount: c.servingAmount, servings: c.servings ?? 1, ingredients: (c.ingredients ?? []).map {
                           FoodIngredient(foodId: $0.foodId, measureId: $0.measureId, name: $0.name, measureName: $0.measureName, quantity: $0.quantity,
                                          values: macros($0.values), baseAmount: $0.baseAmount, liquid: $0.baseUnit == "mL")
                       })
                   }, branded: d.dataSource == "open-food-facts")
        food.inFamily = d.inFamily == true
        return food
    }

    static func targets(_ d: TargetsDTO) -> Targets {
        Targets(kcal: d.kcal, proteinG: d.proteinG, carbsG: d.carbsG, fatG: d.fatG, percentMode: d.mode == "percent",
                percent: d.percent.map { PercentSplit(carbs: $0.carbs, protein: $0.protein, fat: $0.fat) }, origin: d.origin.flatMap(TargetsOrigin.init(rawValue:)))
    }

    static func entry(_ d: DiaryEntryDTO) -> DiaryEntry {
        DiaryEntry(entryId: d.entryId, meal: Meal(rawValue: d.meal) ?? .breakfast, kind: EntryKind(rawValue: d.kind) ?? .food, name: d.name, values: macros(d.values),
                   recordedBy: d.recordedBy ?? "", recordedAt: d.recordedAt ?? "", sourceId: d.sourceId, quantity: d.quantity, measureName: d.measureName,
                   measureId: d.measureId, nutrients: d.nutrients ?? [:], warnings: d.warnings ?? [], baseAmount: d.baseAmount, liquid: d.baseUnit == "mL",
                   fromMenu: d.fromMenu == true, ingredients: d.ingredients?.map(ingredient))
    }

    static func diary(_ d: FoodDiaryDTO) -> FoodDiary {
        FoodDiary(
            date: DiaryDay(iso: d.date) ?? DiaryDay(1970, 1, 1), entries: (d.entries ?? []).map(entry), totals: d.totals.map(macros) ?? .zero,
            targets: d.targets.map(targets), remainingKcal: d.remainingKcal,
            meals: (d.meals ?? []).compactMap { m in
                Meal(rawValue: m.meal).map { meal in
                    MealSummary(meal: meal, totalKcal: m.totalKcal ?? 0, range: m.range.map { KcalRange($0.minKcal, $0.maxKcal) },
                                status: m.status == "below" ? .below : m.status == "within" ? .within : m.status == "above" ? .above : nil)
                }
            },
            nutrients: d.nutrients ?? [:], partialNutrients: d.partialNutrients ?? [], estimated: d.estimated == true,
            plannedMeals: (d.plannedMeals ?? []).compactMap { p in
                Meal(rawValue: p.meal).map { PlannedMeal(meal: $0, recipeId: p.recipeId, recipeName: p.recipeName, portion: p.portion, kcal: p.kcal,
                                                                serving: p.itemKind == "food" ? p.serving.map { FoodServing($0.quantity, $0.measureName) } : nil,
                                                                ingredients: p.ingredients?.map(ingredient), items: p.items?.map(plannedItem)) }
            })
    }

    private static func plannedItem(_ i: PlannedItemDTO) -> PlannedItem {
        PlannedItem(itemId: i.itemId, name: i.name, quantity: i.quantity, kcal: i.kcal,
                    serving: i.itemKind == "food" ? i.serving.map { FoodServing($0.quantity, $0.measureName) } : nil, ingredients: i.ingredients?.map(ingredient))
    }

    static func quick(_ d: QuickItemDTO) -> QuickItem {
        QuickItem(itemKind: d.itemKind == "recipe" ? .recipe : .food, itemId: d.itemId, name: d.name, values: macros(d.values), verified: d.verified == true,
                  lastQuantity: d.lastQuantity, lastMeasureId: d.lastMeasureId, measureName: d.measureName, baseAmount: d.baseAmount,
                  liquid: d.baseUnit == "mL", nutrients: d.nutrients ?? [:])
    }

    /// Without `baseAmount` the quantity is already in g or mL.
    static func ingredient(_ d: RecipeIngredientDTO) -> FoodIngredient {
        let liquid = d.baseUnit == "mL", plain = liquid ? "milliliter" : "gram"
        return FoodIngredient(foodId: d.foodId, measureId: d.measureId ?? plain, name: d.name, measureName: d.measureName ?? plain, quantity: d.quantity,
                              values: macros(d.values), baseAmount: d.baseAmount ?? d.quantity, liquid: liquid, flexible: d.flexible == true)
    }

    static func recipe(_ d: RecipeItemDTO) -> RecipeHit {
        RecipeHit(recipeId: d.recipeId, name: d.name, perServing: macros(d.perServing), servings: d.servings, allergens: d.allergens ?? [])
    }
}
