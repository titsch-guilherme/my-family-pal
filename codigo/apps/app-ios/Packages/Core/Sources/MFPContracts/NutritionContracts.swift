import Foundation

// Contracts of servico-alimentacao (`codigo/contratos/nutrition`, v1), written by hand from the schemas until
// generation (ADR-0018), the same shapes as the Android `NutritionContracts.kt`. Enums stay as open Strings: the server
// may gain new values. Commands answer with their result directly (`{ "foodId": … }`).

public enum NutritionContracts {
    private static func q(_ name: String) -> String { ContractPath.query(.nutrition, name) }
    private static func c(_ name: String) -> String { ContractPath.command(.nutrition, name) }

    public static let searchFoods = q("SearchFoods")
    public static let getFood = q("GetFood")
    public static let lookupFoodByBarcode = q("LookupFoodByBarcode")
    public static let createFood = c("CreateFood")
    public static let addFoodToFamilyCatalog = c("AddFoodToFamilyCatalog")
    public static let updateFood = c("UpdateFood")
    public static let deleteFood = c("DeleteFood")
    public static let addFoodMeasure = c("AddFoodMeasure")
    public static let setFoodAllergens = c("SetFoodAllergens")
    public static let createCompositeFood = c("CreateCompositeFood")
    public static let updateCompositeFood = c("UpdateCompositeFood")
    public static let setFoodMenuMeals = c("SetFoodMenuMeals")

    public static let getFoodDiary = q("GetFoodDiary")
    public static let listRecentAndFavoriteItems = q("ListRecentAndFavoriteItems")
    public static let logFood = c("LogFood")
    public static let updateDiaryEntry = c("UpdateDiaryEntry")
    public static let deleteDiaryEntry = c("DeleteDiaryEntry")
    public static let logPlannedMeal = c("LogPlannedMeal")
    public static let copyDiaryMeal = c("CopyDiaryMeal")
    public static let setFavoriteItem = c("SetFavoriteItem")
    public static let getMemberMacroTargets = q("GetMemberMacroTargets")
    public static let calculateSuggestedMacroTargets = q("CalculateSuggestedMacroTargets")
    /// The health area's paths "Usar esta meta" writes in and reads from (RN-ALI-MACRO-014, -015; DEC-744).
    public static let healthListGoals = ContractPath.query(.health, "ListGoals")
    public static let healthUpdateHealthProfile = ContractPath.command(.health, "UpdateHealthProfile")
    public static let healthCreateGoal = ContractPath.command(.health, "CreateGoal")
    public static let healthRecordProgress = ContractPath.command(.health, "RecordProgress")
    public static let setMemberMacroTargets = c("SetMemberMacroTargets")
    public static let deleteMemberMacroTargets = c("DeleteMemberMacroTargets")
    public static let setDailyFood = c("SetDailyFood")
    public static let getDietaryRestrictions = q("GetDietaryRestrictions")
    public static let setDietaryRestrictions = c("SetDietaryRestrictions")

    public static let searchRecipes = q("SearchRecipes")
    public static let getRecipe = q("GetRecipe")
    public static let createRecipe = c("CreateRecipe")
    public static let updateRecipe = c("UpdateRecipe")
    public static let deleteRecipe = c("DeleteRecipe")
    public static let searchBaseRecipes = q("SearchBaseRecipes")
    public static let getBaseRecipe = q("GetBaseRecipe")
    public static let addRecipeToFamily = c("AddRecipeToFamily")

    public static let getHomeNutritionSummary = q("GetHomeNutritionSummary")
    public static let getWeeklyMenu = q("GetWeeklyMenu")
    public static let generateWeeklyMenu = c("GenerateWeeklyMenu")
    public static let updateMenuMeal = c("UpdateMenuMeal")
    public static let approveWeeklyMenu = c("ApproveWeeklyMenu")
    public static let duplicateMeal = c("DuplicateMeal")
    public static let duplicateWeeklyMenu = c("DuplicateWeeklyMenu")
    public static let getMenuSetupGuide = q("GetMenuSetupGuide")
    public static let dismissMenuSetupGuide = c("DismissMenuSetupGuide")
    public static let dismissMenuWarnings = c("DismissMenuWarnings")
    public static let clearMenuDay = c("ClearMenuDay")
    public static let discardWeeklyMenu = c("DiscardWeeklyMenu")
    /// The only read by POST (ADR-0092): the choices of a week do not fit in the query string.
    public static let previewMenuDay = q("PreviewMenuDay")

    public static let getShoppingList = q("GetShoppingList")
    public static let prepareShoppingList = c("PrepareShoppingList")
    public static let addShoppingItems = c("AddShoppingItems")
    public static let updateShoppingItem = c("UpdateShoppingItem")
    public static let setShoppingItemsChecked = c("SetShoppingItemsChecked")
    public static let removeShoppingItem = c("RemoveShoppingItem")
    public static let clearCheckedShoppingItems = c("ClearCheckedShoppingItems")
    public static let restoreShoppingItems = c("RestoreShoppingItems")
}

// MARK: - Foods

public struct MacrosDTO: Codable, Equatable, Sendable {
    public let kcal: Double, proteinG: Double, carbsG: Double, fatG: Double
    public init(kcal: Double, proteinG: Double, carbsG: Double, fatG: Double) { self.kcal = kcal; self.proteinG = proteinG; self.carbsG = carbsG; self.fatG = fatG }
}

/// A food's own measure used in the recipe ("fatia"): the amount moves in quarters of it (RN-ALI-CARDAPIO-017).
public struct IngredientMeasureDTO: Codable, Equatable, Sendable {
    public let measureId: String, measureName: String, baseAmount: Double
}

public struct MeasureDTO: Codable, Equatable, Sendable {
    public let measureId: String, kind: String, name: String?, baseAmount: Double
}

public struct FoodSummaryDTO: Codable, Equatable, Sendable {
    public let foodId: String
    /// `base` | `family`
    public let source: String
    public let name: String, brand: String?, verified: Bool?, defaultMeasure: String?, defaultQuantity: Double?
    public let perDefault: MacrosDTO, baseAmount: Double?
    /// `g` | `mL`
    public let baseUnit: String?
    public let nutrients: [String: Double]?
}

public struct FoodPageDTO: Codable, Equatable, Sendable { public let items: [FoodSummaryDTO]; public let nextCursor: String? }

public struct SplitDTO: Codable, Equatable, Sendable { public let carbs: Int, protein: Int, fat: Int }

public struct FoodDetailDTO: Codable, Equatable, Sendable {
    public let foodId: String, source: String, name: String, brand: String?
    /// `usda` | `open-food-facts` (RF-ALI-ALIMENTO-020), also on the family's copy
    public let dataSource: String?
    /// `solid` | `liquid`
    public let state: String?
    public let category: String?, per100: MacrosDTO, nutrientsPer100: [String: Double]?, measures: [MeasureDTO]?, defaultMeasureId: String?
    public let split: SplitDTO?, allergens: [String]?, notForDiets: [String]?, verified: Bool?, barcode: String?, createdBy: String?, createdAt: String?
    /// Meals where the generated menu may use the food (RF-ALI-ALIMENTO-019), in the day's order.
    public let menuMeals: [String]?
    /// Only in a composite food (RF-ALI-ALIMENTO-018).
    public let composition: CompositionDTO?
    /// Only in a base item: the family already copied it (RF-ALI-ALIMENTO-004 C02).
    public let inFamily: Bool?
}

public struct CompositionDTO: Codable, Equatable, Sendable {
    public struct Ingredient: Codable, Equatable, Sendable {
        public let foodId: String, measureId: String, name: String, measureName: String, quantity: Double, values: MacrosDTO
        public let baseAmount: Double, baseUnit: String
    }
    /// `servings`: how many the ingredients make (RF-ALI-ALIMENTO-021); absent is 1.
    public let servingName: String, servingAmount: Double, servings: Int?, ingredients: [Ingredient]?
}

public struct BarcodeLookupDTO: Codable, Equatable, Sendable { public let foodId: String?; public let canCreate: Bool }

public struct FoodBasisDTO: Codable, Equatable, Sendable {
    /// `per100` | `perServing`
    public let kind: String
    public let servingAmount: Double?
    public init(kind: String, servingAmount: Double? = nil) { self.kind = kind; self.servingAmount = servingAmount }
}

public struct NewMeasureDTO: Codable, Equatable, Sendable {
    public let kind: String, baseAmount: Double, name: String?, measureId: String?
    public init(kind: String, baseAmount: Double, name: String?, measureId: String?) { self.kind = kind; self.baseAmount = baseAmount; self.name = name; self.measureId = measureId }
}

public struct CreateFoodBody: Codable, Equatable, Sendable {
    public let familyId: String, name: String, state: String, basis: FoodBasisDTO, values: MacrosDTO
    public let brand: String?, barcode: String?, category: String?, nutrients: [String: Double]?, measures: [NewMeasureDTO]?, allergens: [String]?, notForDiets: [String]?
    public init(familyId: String, name: String, state: String, basis: FoodBasisDTO, values: MacrosDTO, brand: String?, barcode: String?, category: String?,
                nutrients: [String: Double]?, measures: [NewMeasureDTO]?, allergens: [String]?, notForDiets: [String]?) {
        self.familyId = familyId; self.name = name; self.state = state; self.basis = basis; self.values = values; self.brand = brand; self.barcode = barcode
        self.category = category; self.nutrients = nutrients; self.measures = measures; self.allergens = allergens; self.notForDiets = notForDiets
    }
}

public struct CompositeIngredientBody: Codable, Equatable, Sendable {
    public let foodId: String, measureId: String, quantity: Double
    public init(foodId: String, measureId: String, quantity: Double) { self.foodId = foodId; self.measureId = measureId; self.quantity = quantity }
}

public struct CreateCompositeFoodBody: Codable, Equatable, Sendable {
    public let familyId: String, name: String, servingName: String, servings: Int, ingredients: [CompositeIngredientBody]
    public let category: String?, menuMeals: [String]?, locale: String?
    public init(familyId: String, name: String, servingName: String, servings: Int, ingredients: [CompositeIngredientBody], category: String?, menuMeals: [String]?, locale: String?) {
        self.familyId = familyId; self.name = name; self.servingName = servingName; self.servings = servings; self.ingredients = ingredients
        self.category = category; self.menuMeals = menuMeals; self.locale = locale
    }
}

public struct UpdateCompositeFoodBody: Codable, Equatable, Sendable {
    public let familyId: String, foodId: String, name: String?, servingName: String?, servings: Int, ingredients: [CompositeIngredientBody]?
    public let category: String?, locale: String?
    public init(familyId: String, foodId: String, name: String?, servingName: String?, servings: Int, ingredients: [CompositeIngredientBody]?, category: String?, locale: String?) {
        self.familyId = familyId; self.foodId = foodId; self.name = name; self.servingName = servingName; self.servings = servings; self.ingredients = ingredients
        self.category = category; self.locale = locale
    }
}

public struct SetFoodMenuMealsBody: Codable, Equatable, Sendable {
    public let familyId: String, foodId: String, meals: [String]
    public init(familyId: String, foodId: String, meals: [String]) { self.familyId = familyId; self.foodId = foodId; self.meals = meals }
}

public struct FoodIdResult: Codable, Equatable, Sendable { public let foodId: String }

public struct AddFoodToFamilyCatalogBody: Codable, Equatable, Sendable {
    public let familyId: String, baseFoodId: String, defaultMeasure: NewMeasureDTO?
    /// Language of the app (DEC-347): the family's copy keeps the base item's name in it.
    public let locale: String?
    public init(familyId: String, baseFoodId: String, defaultMeasure: NewMeasureDTO?, locale: String? = nil) {
        self.familyId = familyId; self.baseFoodId = baseFoodId; self.defaultMeasure = defaultMeasure; self.locale = locale
    }
}

public struct UpdateFoodBody: Codable, Equatable, Sendable {
    public let familyId: String, foodId: String, name: String?, category: String?, values: MacrosDTO?, nutrients: [String: Double]?
    public init(familyId: String, foodId: String, name: String?, category: String?, values: MacrosDTO?, nutrients: [String: Double]?) {
        self.familyId = familyId; self.foodId = foodId; self.name = name; self.category = category; self.values = values; self.nutrients = nutrients
    }
}

public struct FoodRefBody: Codable, Equatable, Sendable {
    public let familyId: String, foodId: String
    public init(familyId: String, foodId: String) { self.familyId = familyId; self.foodId = foodId }
}

public struct AddFoodMeasureBody: Codable, Equatable, Sendable {
    public let familyId: String, foodId: String, measure: NewMeasureDTO
    public init(familyId: String, foodId: String, measure: NewMeasureDTO) { self.familyId = familyId; self.foodId = foodId; self.measure = measure }
}

public struct SetFoodAllergensBody: Codable, Equatable, Sendable {
    public let familyId: String, foodId: String, allergens: [String], notForDiets: [String]
    public init(familyId: String, foodId: String, allergens: [String], notForDiets: [String]) {
        self.familyId = familyId; self.foodId = foodId; self.allergens = allergens; self.notForDiets = notForDiets
    }
}

// MARK: - Diary, targets and restrictions

/// An ingredient of a dish in the diary (RN-ALI-DIARIO-021, -022): what the recipe gives in the portion and what was eaten,
/// each with its values. `amount` 0 is an ingredient taken out of the entry.
public struct DishIngredientDTO: Codable, Equatable, Sendable {
    public let foodId: String, name: String, unit: String, measure: IngredientMeasureDTO?, flexible: Bool
    public let recipeAmount: Double, amount: Double, recipeValues: MacrosDTO, values: MacrosDTO
}

/// In g or mL, for the whole portion of the entry; 0 takes the ingredient out. Only what changed goes.
public struct EatenAmountDTO: Codable, Equatable, Sendable {
    public let foodId: String, amount: Double
    public init(foodId: String, amount: Double) { self.foodId = foodId; self.amount = amount }
}

public struct DiaryEntryDTO: Codable, Equatable, Sendable {
    public let entryId: String, meal: String
    /// `food` | `recipe` | `quick` | `planned`
    public let kind: String
    public let name: String, values: MacrosDTO, recordedBy: String?, recordedAt: String?, sourceId: String?, quantity: Double?
    public let measureName: String?, measureId: String?, nutrients: [String: Double]?, warnings: [String]?, baseAmount: Double?, baseUnit: String?
    /// Logged by "Comi o planejado", also a swapped item of kind food or recipe (RN-ALI-DIARIO-007, -020).
    public let fromMenu: Bool?
    /// Absent in a simple food, in quick calories and in the entries made before the list existed.
    public let ingredients: [DishIngredientDTO]?
}

public struct PercentDTO: Codable, Equatable, Sendable {
    public let carbs: Int, protein: Int, fat: Int
    public init(carbs: Int, protein: Int, fat: Int) { self.carbs = carbs; self.protein = protein; self.fat = fat }
}

public struct TargetsDTO: Codable, Equatable, Sendable {
    public let kcal: Double?, proteinG: Double?, carbsG: Double?, fatG: Double?
    /// `grams` | `percent`
    public let mode: String?
    public let percent: PercentDTO?
    /// `manual` | `suggested` | `default_split`
    public let origin: String?
    public init(kcal: Double?, proteinG: Double?, carbsG: Double?, fatG: Double?, mode: String, percent: PercentDTO?, origin: String?) {
        self.kcal = kcal; self.proteinG = proteinG; self.carbsG = carbsG; self.fatG = fatG; self.mode = mode; self.percent = percent; self.origin = origin
    }

    // CMD-SetMemberMacroTargets requires the three macros: one left blank goes as `null`, it is not left out (DIV-1170).
    public func encode(to encoder: any Encoder) throws {
        var c = encoder.container(keyedBy: CodingKeys.self)
        try c.encodeIfPresent(kcal, forKey: .kcal)
        try c.encode(proteinG, forKey: .proteinG); try c.encode(carbsG, forKey: .carbsG); try c.encode(fatG, forKey: .fatG)
        try c.encodeIfPresent(mode, forKey: .mode)
        try c.encodeIfPresent(percent, forKey: .percent)
        try c.encodeIfPresent(origin, forKey: .origin)
    }
}

public struct KcalRangeDTO: Codable, Equatable, Sendable { public let minKcal: Double, maxKcal: Double }
public struct MealSummaryDTO: Codable, Equatable, Sendable { public let meal: String; public let totalKcal: Double?; public let range: KcalRangeDTO?; public let status: String? }
/// One serving of a food of the menu: its default measure when it entered the menu (RF-ALI-ALIMENTO-019).
public struct FoodServingDTO: Codable, Equatable, Sendable {
    public let quantity: Double, measureId: String, measureName: String, baseAmount: Double, baseUnit: String
}
/// `itemKind` `food`: `recipeId` is the food's id and `serving` what one serving is (RF-ALI-ALIMENTO-019).
public struct PlannedMealDTO: Codable, Equatable, Sendable {
    public let meal: String, recipeId: String, recipeName: String, portion: Double, kcal: Double, itemKind: String?, serving: FoodServingDTO?
    public let ingredients: [DishIngredientDTO]?
    /// The foods and recipes of a meal with several (RF-ALI-CARDAPIO-021), each one in its measure.
    public let items: [PlannedItemDTO]?
}

public struct PlannedItemDTO: Codable, Equatable, Sendable {
    public let itemId: String, name: String, itemKind: String?, quantity: Double, kcal: Double, serving: FoodServingDTO?
    public let ingredients: [DishIngredientDTO]?
}

public struct FoodDiaryDTO: Codable, Equatable, Sendable {
    public let date: String, entries: [DiaryEntryDTO]?, totals: MacrosDTO?, targets: TargetsDTO?, remainingKcal: Double?, meals: [MealSummaryDTO]?
    public let nutrients: [String: Double]?, partialNutrients: [String]?, estimated: Bool?, plannedMeals: [PlannedMealDTO]?
}

public struct QuickItemDTO: Codable, Equatable, Sendable {
    public let itemKind: String, itemId: String, name: String, values: MacrosDTO, verified: Bool?, lastQuantity: Double?, lastMeasureId: String?
    public let measureName: String?, baseAmount: Double?, baseUnit: String?, nutrients: [String: Double]?
}

public struct RecentAndFavoritesDTO: Codable, Equatable, Sendable { public let recent: [QuickItemDTO]?; public let favorites: [QuickItemDTO]? }

public struct LogItemDTO: Codable, Equatable, Sendable {
    public let kind: String, foodId: String?, recipeId: String?, measureId: String?, quantity: Double?, quickName: String?, quick: MacrosDTO?
    public let ingredientAmounts: [EatenAmountDTO]?
    public init(kind: String, foodId: String? = nil, recipeId: String? = nil, measureId: String? = nil, quantity: Double? = nil, quickName: String? = nil, quick: MacrosDTO? = nil,
                ingredientAmounts: [EatenAmountDTO]? = nil) {
        self.ingredientAmounts = ingredientAmounts
        self.kind = kind; self.foodId = foodId; self.recipeId = recipeId; self.measureId = measureId; self.quantity = quantity; self.quickName = quickName; self.quick = quick
    }
}

public struct LogFoodBody: Codable, Equatable, Sendable {
    public let familyId: String, memberId: String, date: String, meal: String, items: [LogItemDTO]
    /// Language of the app (DEC-347): entries of base items keep the name in it.
    public let locale: String?
    public init(familyId: String, memberId: String, date: String, meal: String, items: [LogItemDTO], locale: String? = nil) {
        self.familyId = familyId; self.memberId = memberId; self.date = date; self.meal = meal; self.items = items; self.locale = locale
    }
}

public struct EntryIdsResult: Codable, Equatable, Sendable { public let entryIds: [String]?; public let warnings: [String]? }

/// The values that change in an entry of quick calories; what is absent stays as it is (RN-ALI-DIARIO-023).
public struct QuickChangesDTO: Encodable, Equatable, Sendable {
    public let kcal: Double?, proteinG: Double?, carbsG: Double?, fatG: Double?
    public init(kcal: Double?, proteinG: Double?, carbsG: Double?, fatG: Double?) { self.kcal = kcal; self.proteinG = proteinG; self.carbsG = carbsG; self.fatG = fatG }
}

public struct UpdateDiaryEntryBody: Encodable, Equatable, Sendable {
    public let familyId: String, entryId: String, meal: String?, measureId: String?, quantity: Double?
    public let ingredientAmounts: [EatenAmountDTO]?
    public let quick: QuickChangesDTO?
    /// Empty erases the description and is sent as null; nil is not sent.
    public let quickName: String?
    public init(familyId: String, entryId: String, meal: String?, measureId: String?, quantity: Double?, ingredientAmounts: [EatenAmountDTO]? = nil,
                quick: QuickChangesDTO? = nil, quickName: String? = nil) {
        self.ingredientAmounts = ingredientAmounts; self.quick = quick; self.quickName = quickName
        self.familyId = familyId; self.entryId = entryId; self.meal = meal; self.measureId = measureId; self.quantity = quantity
    }

    private enum CodingKeys: String, CodingKey { case familyId, entryId, meal, measureId, quantity, ingredientAmounts, quick, quickName }
    public func encode(to encoder: any Encoder) throws {
        var c = encoder.container(keyedBy: CodingKeys.self)
        try c.encode(familyId, forKey: .familyId)
        try c.encode(entryId, forKey: .entryId)
        try c.encodeIfPresent(meal, forKey: .meal)
        try c.encodeIfPresent(measureId, forKey: .measureId)
        try c.encodeIfPresent(quantity, forKey: .quantity)
        try c.encodeIfPresent(ingredientAmounts, forKey: .ingredientAmounts)
        try c.encodeIfPresent(quick, forKey: .quick)
        if let quickName { if quickName.isEmpty { try c.encodeNil(forKey: .quickName) } else { try c.encode(quickName, forKey: .quickName) } }
    }
}

public struct DiaryEntryRefBody: Codable, Equatable, Sendable {
    public let familyId: String, entryId: String
    public init(familyId: String, entryId: String) { self.familyId = familyId; self.entryId = entryId }
}

public struct LogPlannedMealBody: Codable, Equatable, Sendable {
    public let familyId: String, memberId: String, date: String, meal: String
    /// 0.25 to 3 servings of the planned recipe; absent keeps the member's portion. Not with `replacement`.
    public let servings: Double?
    /// "Trocar" (RN-ALI-DIARIO-020): the food or recipe eaten in place of the planned one.
    public let replacement: PlannedReplacementDTO?
    /// Of the planned dish, or of what came in its place.
    public let ingredientAmounts: [EatenAmountDTO]?
    /// Of a meal with several items, the ones the person ate (RF-ALI-CARDAPIO-021); absent, all of them as planned.
    public let items: [PlannedItemLogDTO]?
    /// The app's language: the diary keeps the name of a base-catalog food in it (DEC-347). Absent, it is in English.
    public let locale: String?
    public init(familyId: String, memberId: String, date: String, meal: String, servings: Double? = nil, replacement: PlannedReplacementDTO? = nil,
                ingredientAmounts: [EatenAmountDTO]? = nil, items: [PlannedItemLogDTO]? = nil, locale: String? = nil) {
        self.ingredientAmounts = ingredientAmounts; self.items = items
        self.familyId = familyId; self.memberId = memberId; self.date = date; self.meal = meal; self.servings = servings; self.replacement = replacement
        self.locale = locale
    }
}

public struct PlannedItemLogDTO: Codable, Equatable, Sendable {
    public let itemId: String
    /// In the measure of the item; absent keeps the member's. Not with `replacement`.
    public let quantity: Double?, replacement: PlannedReplacementDTO?, ingredientAmounts: [EatenAmountDTO]?
    public init(itemId: String, quantity: Double? = nil, replacement: PlannedReplacementDTO? = nil, ingredientAmounts: [EatenAmountDTO]? = nil) {
        self.itemId = itemId; self.quantity = quantity; self.replacement = replacement; self.ingredientAmounts = ingredientAmounts
    }
}

public struct PlannedReplacementDTO: Codable, Equatable, Sendable {
    /// `food` | `recipe`
    public let kind: String
    public let foodId: String?, recipeId: String?, measureId: String?, quantity: Double
    public init(kind: String, foodId: String? = nil, recipeId: String? = nil, measureId: String? = nil, quantity: Double) {
        self.kind = kind; self.foodId = foodId; self.recipeId = recipeId; self.measureId = measureId; self.quantity = quantity
    }
}

public struct CopyDiaryMealBody: Codable, Equatable, Sendable {
    public let familyId: String, memberId: String, fromDate: String, fromMeal: String, toDate: String, toMeal: String
    public init(familyId: String, memberId: String, fromDate: String, fromMeal: String, toDate: String, toMeal: String) {
        self.familyId = familyId; self.memberId = memberId; self.fromDate = fromDate; self.fromMeal = fromMeal; self.toDate = toDate; self.toMeal = toMeal
    }
}

public struct SetFavoriteItemBody: Codable, Equatable, Sendable {
    public let familyId: String, memberId: String, itemKind: String, itemId: String, favorite: Bool
    public init(familyId: String, memberId: String, itemKind: String, itemId: String, favorite: Bool) {
        self.familyId = familyId; self.memberId = memberId; self.itemKind = itemKind; self.itemId = itemId; self.favorite = favorite
    }
}

public struct TargetsHistoryItemDTO: Codable, Equatable, Sendable { public let targets: TargetsDTO; public let changedBy: String?; public let changedAt: String? }
public struct MemberTargetsDTO: Codable, Equatable, Sendable {
    public let targets: TargetsDTO?; public let staleSuggestion: Bool?; public let history: [TargetsHistoryItemDTO]?
    public let suggestionWeightKg: Double?, currentWeightKg: Double?, weightGoalTargetKg: Double?
    public let dailyFoods: DailyFoodsDTO?
}

/// What the member eats every day outside the menu's meals (RF-ALI-MACRO-013).
public struct DailyFoodsDTO: Codable, Equatable, Sendable {
    public struct Item: Codable, Equatable, Sendable {
        public let foodId: String, name: String, composite: Bool, measureId: String, measureName: String, quantity: Double
        public let baseAmount: Double, baseUnit: String, values: MacrosDTO
    }
    public let totals: MacrosDTO, items: [Item]
}

/// CMD-SetDailyFood: `amount` null takes the food out, and the contract requires the key.
public struct SetDailyFoodBody: Codable, Equatable, Sendable {
    public struct Amount: Codable, Equatable, Sendable {
        public let measureId: String, quantity: Double
        public init(measureId: String, quantity: Double) { self.measureId = measureId; self.quantity = quantity }
    }
    public let familyId: String, memberId: String, foodId: String, amount: Amount?
    public init(familyId: String, memberId: String, foodId: String, amount: Amount?) {
        self.familyId = familyId; self.memberId = memberId; self.foodId = foodId; self.amount = amount
    }
    public func encode(to encoder: any Encoder) throws {
        var c = encoder.container(keyedBy: CodingKeys.self)
        try c.encode(familyId, forKey: .familyId)
        try c.encode(memberId, forKey: .memberId)
        try c.encode(foodId, forKey: .foodId)
        try c.encode(amount, forKey: .amount)
    }
}

/// QRY-CalculateSuggestedMacroTargets (RF-ALI-MACRO-010).
public struct SuggestionDTO: Codable, Equatable, Sendable {
    public struct Explanation: Codable, Equatable, Sendable {
        public let bmrKcal: Double, factor: Double, adjustmentKcal: Double, floorApplied: Bool?, maintenanceKcal: Double?
    }
    public struct Prefill: Codable, Equatable, Sendable {
        public let goal: String?, currentWeightKg: Double?, targetWeightKg: Double?, hasWeightGoal: Bool?, activityLevel: String?, restingKcal: Double?
    }
    public let suggested: TargetsDTO?, explanation: Explanation?, missingProfile: [String]?, prefill: Prefill?, problem: String?
}

public struct HealthGoalsDTO: Codable, Equatable, Sendable {
    public struct Item: Codable, Equatable, Sendable { public let type: String; public let title: String }
    public let items: [Item]
}

public struct HealthProfileBody: Codable, Equatable, Sendable {
    public let familyId: String, memberId: String
    public let heightCm: Double?, sex: String?, birthDate: String?, activityLevel: String?, restingEnergyKcal: Double?
    public init(familyId: String, memberId: String, heightCm: Double?, sex: String?, birthDate: String?, activityLevel: String?, restingEnergyKcal: Double?) {
        self.familyId = familyId; self.memberId = memberId; self.heightCm = heightCm; self.sex = sex; self.birthDate = birthDate
        self.activityLevel = activityLevel; self.restingEnergyKcal = restingEnergyKcal
    }
}

public struct HealthWeightGoalBody: Codable, Equatable, Sendable {
    public let familyId: String, memberId: String, type: String, measureId: String, unit: String, title: String, initialValue: Double, targetValue: Double
    public init(familyId: String, memberId: String, title: String, initialKg: Double, targetKg: Double) {
        self.familyId = familyId; self.memberId = memberId; type = "body_weight"; measureId = "body-weight"; unit = "kg"
        self.title = title; initialValue = initialKg; targetValue = targetKg
    }
}

public struct HealthWeightRecordBody: Codable, Equatable, Sendable {
    public let familyId: String, memberId: String, measureId: String, unit: String, value: Double, date: String
    public init(familyId: String, memberId: String, kg: Double, date: String) {
        self.familyId = familyId; self.memberId = memberId; measureId = "body-weight"; unit = "kg"; value = kg; self.date = date
    }
}

public struct SetMemberMacroTargetsBody: Codable, Equatable, Sendable {
    public let familyId: String, memberId: String, targets: TargetsDTO
    public init(familyId: String, memberId: String, targets: TargetsDTO) { self.familyId = familyId; self.memberId = memberId; self.targets = targets }
}

public struct MemberRefNutritionBody: Codable, Equatable, Sendable {
    public let familyId: String, memberId: String
    public init(familyId: String, memberId: String) { self.familyId = familyId; self.memberId = memberId }
}

public struct DietaryRestrictionsDTO: Codable, Equatable, Sendable { public let diet: String?; public let restrictions: [String]?; public let excludedAllergens: [String]? }

public struct SetDietaryRestrictionsBody: Codable, Equatable, Sendable {
    public let familyId: String, memberId: String, diet: String?, restrictions: [String]
    public init(familyId: String, memberId: String, diet: String?, restrictions: [String]) { self.familyId = familyId; self.memberId = memberId; self.diet = diet; self.restrictions = restrictions }

    // `diet: null` goes in the body: it clears the diet.
    public func encode(to encoder: any Encoder) throws {
        var c = encoder.container(keyedBy: CodingKeys.self)
        try c.encode(familyId, forKey: .familyId); try c.encode(memberId, forKey: .memberId)
        try c.encode(diet, forKey: .diet); try c.encode(restrictions, forKey: .restrictions)
    }
}

// MARK: - Recipes

public struct RecipeItemDTO: Codable, Equatable, Sendable {
    public let recipeId: String, name: String, perServing: MacrosDTO, servings: Int?, meals: [String]?, prepMinutes: Int?, allergens: [String]?
}
public struct RecipePageDTO: Codable, Equatable, Sendable { public let items: [RecipeItemDTO]; public let nextCursor: String? }

public struct RecipeIngredientDTO: Codable, Equatable, Sendable {
    public let foodId: String, measureId: String?, name: String, measureName: String?, quantity: Double, values: MacrosDTO
    public let baseAmount: Double?, baseUnit: String?, allergens: [String]?
    /// The menu may change its quantity to reach each member's target (RN-ALI-RECEITA-014).
    public let flexible: Bool?
}

public struct RecipeDetailDTO: Codable, Equatable, Sendable {
    public let recipeId: String, name: String, servings: Int, meals: [String]?, ingredients: [RecipeIngredientDTO]?, perServing: MacrosDTO
    public let nutrientsPerServing: [String: Double]?, partialNutrients: [String]?, instructions: String?, prepMinutes: Int?
    public let allergens: [String]?, notForDiets: [String]?, createdBy: String?, menuWeeks: [String]?
}

/// QRY-SearchBaseRecipes and QRY-GetBaseRecipe (RF-ALI-RECEITA-010): the recipes of the app and the family's copy, if any.
public struct BaseRecipeItemDTO: Codable, Equatable, Sendable {
    public let baseRecipeId: String, name: String, perServing: MacrosDTO, servings: Int, meals: [String]?, allergens: [String]?, familyRecipeId: String?
}
public struct BaseRecipePageDTO: Codable, Equatable, Sendable { public let items: [BaseRecipeItemDTO]; public let nextCursor: String? }

public struct BaseRecipeDetailDTO: Codable, Equatable, Sendable {
    public let baseRecipeId: String, name: String, servings: Int, meals: [String]?, ingredients: [RecipeIngredientDTO]?, perServing: MacrosDTO
    public let allergens: [String]?, notForDiets: [String]?, familyRecipeId: String?
}

public struct AddRecipeToFamilyBody: Codable, Equatable, Sendable {
    public let familyId: String, baseRecipeId: String, locale: String?
    public init(familyId: String, baseRecipeId: String, locale: String?) { self.familyId = familyId; self.baseRecipeId = baseRecipeId; self.locale = locale }
}

public struct IngredientInputDTO: Codable, Equatable, Sendable {
    public let foodId: String, measureId: String, quantity: Double, flexible: Bool
    public init(foodId: String, measureId: String, quantity: Double, flexible: Bool = false) {
        self.foodId = foodId; self.measureId = measureId; self.quantity = quantity; self.flexible = flexible
    }
}

public struct CreateRecipeBody: Codable, Equatable, Sendable {
    public let familyId: String, name: String, servings: Int, meals: [String], ingredients: [IngredientInputDTO], instructions: String?, prepMinutes: Int?
    /// Language of the app (DEC-347): base-catalog ingredients keep their name in it.
    public let locale: String?
    public init(familyId: String, name: String, servings: Int, meals: [String], ingredients: [IngredientInputDTO], instructions: String?, prepMinutes: Int?, locale: String? = nil) {
        self.familyId = familyId; self.name = name; self.servings = servings; self.meals = meals; self.ingredients = ingredients
        self.instructions = instructions; self.prepMinutes = prepMinutes; self.locale = locale
    }
}

public struct UpdateRecipeBody: Codable, Equatable, Sendable {
    public let familyId: String, recipeId: String, name: String?, servings: Int?, meals: [String]?, ingredients: [IngredientInputDTO]?
    public let instructions: String?, prepMinutes: Int?
    public let locale: String?
    public init(familyId: String, recipeId: String, name: String?, servings: Int?, meals: [String]?, ingredients: [IngredientInputDTO]?, instructions: String?, prepMinutes: Int?, locale: String? = nil) {
        self.familyId = familyId; self.recipeId = recipeId; self.name = name; self.servings = servings; self.meals = meals; self.ingredients = ingredients
        self.instructions = instructions; self.prepMinutes = prepMinutes; self.locale = locale
    }
}

public struct RecipeRefBody: Codable, Equatable, Sendable {
    public let familyId: String, recipeId: String
    public init(familyId: String, recipeId: String) { self.familyId = familyId; self.recipeId = recipeId }
}
public struct RecipeIdResult: Codable, Equatable, Sendable { public let recipeId: String }

// MARK: - Menu

public struct MenuServingDTO: Codable, Equatable, Sendable { public let memberId: String; public let servings: Double; public let manual: Bool? }
/// What each member eats of a flexible ingredient of the meal (RN-ALI-CARDAPIO-017, -018); `unit` is `g` | `mL`.
public struct FlexibleMemberDTO: Codable, Equatable, Sendable { public let memberId: String, amount: Double, adjusted: Bool, manual: Bool }
public struct FlexibleIngredientDTO: Codable, Equatable, Sendable {
    public let foodId: String, name: String, unit: String, measure: IngredientMeasureDTO?, amountPerServing: Double, members: [FlexibleMemberDTO], totalAmount: Double
}
/// Every ingredient of one serving of the dish, with what it is worth (RN-ALI-CARDAPIO-020).
public struct MenuIngredientDTO: Codable, Equatable, Sendable {
    public let foodId: String, name: String, unit: String, measure: IngredientMeasureDTO?, flexible: Bool, amountPerServing: Double, values: MacrosDTO
}
public struct MenuMealDTO: Codable, Equatable, Sendable {
    public let date: String, meal: String, recipeId: String, recipeName: String, servings: [MenuServingDTO]?, perServing: MacrosDTO
    /// Absent when the recipe has none.
    public let flexibleIngredients: [FlexibleIngredientDTO]?
    /// As in `PlannedMealDTO`.
    public let itemKind: String?, serving: FoodServingDTO?
    /// Absent in a simple food and in the menus made before the list existed.
    public let ingredients: [MenuIngredientDTO]?
    /// Absent in a meal with a dish of the app's choice and in the menus made before the items existed.
    public let items: [MenuItemDTO]?
}
/// A food or a recipe of a meal (RN-ALI-CARDAPIO-026). `itemKind`: `food` | `recipe`.
public struct MenuItemDTO: Codable, Equatable, Sendable {
    public struct Member: Codable, Equatable, Sendable { public let memberId: String, quantity: Double, manual: Bool }
    public let itemKind: String, itemId: String, name: String, quantity: Double, serving: FoodServingDTO?, perServing: MacrosDTO, members: [Member], totalQuantity: Double
    public let flexibleIngredients: [FlexibleIngredientDTO]?, ingredients: [MenuIngredientDTO]?
}
public struct CoveragePercentDTO: Codable, Equatable, Sendable { public let kcal: Double?; public let protein: Double?; public let carbs: Double?; public let fat: Double? }
public struct CoverageDTO: Codable, Equatable, Sendable { public let memberId: String; public let date: String; public let percent: CoveragePercentDTO }

/// What a member eats in a day, the daily foods included (RN-ALI-CARDAPIO-016).
public struct DayTotalDTO: Codable, Equatable, Sendable { public let memberId: String, date: String, values: MacrosDTO }

public struct WeeklyMenuDTO: Codable, Equatable, Sendable {
    public let menuId: String, weekStart: String
    /// `draft` | `approved`
    public let status: String
    public let includeLateSnack: Bool?, approvedAt: String?, meals: [MenuMealDTO]?, coverage: [CoverageDTO]?, warnings: [String]?
    public let dayTotals: [DayTotalDTO]?
}
public struct WeeklyMenuResponse: Codable, Equatable, Sendable { public let menu: WeeklyMenuDTO? }

public struct GenerateMenuOptionsDTO: Codable, Equatable, Sendable {
    public let includeLateSnack: Bool
    public init(includeLateSnack: Bool) { self.includeLateSnack = includeLateSnack }
}
/// A food or a recipe picked for a meal; without `measureId`, the default measure of the food.
public struct MealItemDTO: Codable, Equatable, Sendable {
    public let itemKind: String, itemId: String, measureId: String?, quantity: Double
    public init(itemKind: String, itemId: String, measureId: String?, quantity: Double) {
        self.itemKind = itemKind; self.itemId = itemId; self.measureId = measureId; self.quantity = quantity
    }
}
/// What was decided for a meal: a dish, `items` or, with `recipeId` null (which the contract requires without them), "Não planejar".
public struct MealChoiceDTO: Codable, Equatable, Sendable {
    public let date: String, meal: String, recipeId: String?, items: [MealItemDTO]?
    public init(date: String, meal: String, recipeId: String?, items: [MealItemDTO]? = nil) { self.date = date; self.meal = meal; self.recipeId = recipeId; self.items = items }
    public func encode(to encoder: any Encoder) throws {
        var c = encoder.container(keyedBy: CodingKeys.self)
        try c.encode(date, forKey: .date); try c.encode(meal, forKey: .meal)
        if let items { try c.encode(items, forKey: .items) } else { try c.encode(recipeId, forKey: .recipeId) }
    }
}
/// The step by step (RN-ALI-CARDAPIO-022). `missing`: `complete` | `empty`.
public struct MenuPlanDTO: Codable, Equatable, Sendable {
    public let choices: [MealChoiceDTO], missing: String
    public init(choices: [MealChoiceDTO], missing: String = "empty") { self.choices = choices; self.missing = missing }
}
public struct GenerateWeeklyMenuBody: Codable, Equatable, Sendable {
    public let familyId: String, weekStart: String, replaceExisting: Bool, options: GenerateMenuOptionsDTO
    public let locale: String?
    public let plan: MenuPlanDTO?
    public init(familyId: String, weekStart: String, replaceExisting: Bool, options: GenerateMenuOptionsDTO, locale: String? = nil, plan: MenuPlanDTO? = nil) {
        self.plan = plan
        self.familyId = familyId; self.weekStart = weekStart; self.replaceExisting = replaceExisting; self.options = options
        self.locale = locale
    }
}
public struct GenerateWeeklyMenuResult: Codable, Equatable, Sendable { public let menuId: String?; public let warnings: [String]? }

public struct MenuSlotDTO: Codable, Equatable, Sendable {
    public let date: String, meal: String
    public init(date: String, meal: String) { self.date = date; self.meal = meal }
}
public struct ServingChangeDTO: Codable, Equatable, Sendable {
    public let memberId: String, servings: Double
    public init(memberId: String, servings: Double) { self.memberId = memberId; self.servings = servings }
}
/// In g or mL (RN-ALI-CARDAPIO-018).
public struct IngredientAmountDTO: Codable, Equatable, Sendable {
    public let memberId: String, foodId: String, amount: Double
    /// The recipe the ingredient is in, in a meal with items.
    public let itemId: String?
    public init(memberId: String, foodId: String, amount: Double, itemId: String? = nil) { self.memberId = memberId; self.foodId = foodId; self.amount = amount; self.itemId = itemId }
}
/// In the measure of the item; 0 when the member does not eat it (RN-ALI-CARDAPIO-026 e).
public struct ItemAmountDTO: Codable, Equatable, Sendable {
    public let memberId: String, itemId: String, quantity: Double
    public init(memberId: String, itemId: String, quantity: Double) { self.memberId = memberId; self.itemId = itemId; self.quantity = quantity }
}
public struct UpdateMenuMealBody: Codable, Equatable, Sendable {
    public let familyId: String, menuId: String, date: String, meal: String, recipeId: String?, items: [MealItemDTO]?, servings: [ServingChangeDTO]?
    public let itemAmounts: [ItemAmountDTO]?
    public let ingredientAmounts: [IngredientAmountDTO]?
    /// Members back to the calculated amounts (RN-ALI-CARDAPIO-020).
    public let recalculate: [String]?
    /// The app's language: a base-catalog food enters the menu with its name in it (DEC-1565). Absent, it is in English.
    public let locale: String?
    public init(familyId: String, menuId: String, date: String, meal: String, recipeId: String?, items: [MealItemDTO]? = nil, servings: [ServingChangeDTO]?,
                itemAmounts: [ItemAmountDTO]? = nil, ingredientAmounts: [IngredientAmountDTO]? = nil, recalculate: [String]? = nil, locale: String? = nil) {
        self.items = items; self.itemAmounts = itemAmounts
        self.recalculate = recalculate; self.locale = locale
        self.ingredientAmounts = ingredientAmounts
        self.familyId = familyId; self.menuId = menuId; self.date = date; self.meal = meal; self.recipeId = recipeId; self.servings = servings
    }
}
public struct ApproveWeeklyMenuBody: Codable, Equatable, Sendable {
    public let familyId: String, menuId: String
    public init(familyId: String, menuId: String) { self.familyId = familyId; self.menuId = menuId }
}
public struct DuplicateMealBody: Codable, Equatable, Sendable {
    public let familyId: String, menuId: String, from: MenuSlotDTO, to: [MenuSlotDTO]
    public init(familyId: String, menuId: String, from: MenuSlotDTO, to: [MenuSlotDTO]) { self.familyId = familyId; self.menuId = menuId; self.from = from; self.to = to }
}
/// QRY-GetMenuSetupGuide (RF-ALI-CARDAPIO-013, RN-ALI-CARDAPIO-014): `step` is `targets` | `breakfast` | `lunch_dinner` | `snack`.
public struct MenuGuideStepDTO: Codable, Equatable, Sendable {
    public let step: String, done: Bool, count: Int, required: Int
    public let memberId: String?
}
public struct MenuSetupGuideDTO: Codable, Equatable, Sendable {
    public let visible: Bool
    public let completedSteps: Int?
    public let steps: [MenuGuideStepDTO]?
}
public struct DismissMenuSetupGuideBody: Codable, Equatable, Sendable {
    public let familyId: String
    public init(familyId: String) { self.familyId = familyId }
}
/// CMD-DismissMenuWarnings (RF-ALI-CARDAPIO-009 C05): the codes of the closed warning, for this member only.
public struct DismissMenuWarningsBody: Codable, Equatable, Sendable {
    public let familyId: String, menuId: String, warnings: [String]
    public init(familyId: String, menuId: String, warnings: [String]) { self.familyId = familyId; self.menuId = menuId; self.warnings = warnings }
}
public struct DuplicateWeeklyMenuBody: Codable, Equatable, Sendable {
    public let familyId: String, sourceWeekStart: String, targetWeekStart: String, replaceExisting: Bool
    public init(familyId: String, sourceWeekStart: String, targetWeekStart: String, replaceExisting: Bool) {
        self.familyId = familyId; self.sourceWeekStart = sourceWeekStart; self.targetWeekStart = targetWeekStart; self.replaceExisting = replaceExisting
    }
}

/// CMD-ClearMenuDay (RF-ALI-CARDAPIO-019).
public struct ClearMenuDayBody: Codable, Equatable, Sendable {
    public let familyId: String, menuId: String, date: String
    public init(familyId: String, menuId: String, date: String) { self.familyId = familyId; self.menuId = menuId; self.date = date }
}
/// CMD-DiscardWeeklyMenu (RF-ALI-CARDAPIO-020).
public struct DiscardWeeklyMenuBody: Codable, Equatable, Sendable {
    public let familyId: String, menuId: String
    public init(familyId: String, menuId: String) { self.familyId = familyId; self.menuId = menuId }
}

/// QRY-PreviewMenuDay: a day of the menu being made step by step or adjusted; nothing is saved.
public struct PreviewMenuDayBody: Codable, Equatable, Sendable {
    /// A change to a meal of the menu that exists.
    public struct Adjust: Codable, Equatable, Sendable {
        public let meal: String, recipeId: String?, items: [MealItemDTO]?, recalculate: [String]?
        public let servings: [ServingChangeDTO]?, itemAmounts: [ItemAmountDTO]?, ingredientAmounts: [IngredientAmountDTO]?
        public init(meal: String, recipeId: String? = nil, items: [MealItemDTO]? = nil, servings: [ServingChangeDTO]? = nil, itemAmounts: [ItemAmountDTO]? = nil,
                    ingredientAmounts: [IngredientAmountDTO]? = nil, recalculate: [String]? = nil) {
            self.meal = meal; self.recipeId = recipeId; self.items = items; self.servings = servings; self.itemAmounts = itemAmounts
            self.ingredientAmounts = ingredientAmounts; self.recalculate = recalculate
        }
    }
    public let familyId: String, date: String, choices: [MealChoiceDTO], includeLateSnack: Bool?, suggestFor: String?
    public let listDishes: Bool?, complete: Bool?, adjust: Adjust?, locale: String?
    public init(familyId: String, date: String, choices: [MealChoiceDTO], includeLateSnack: Bool? = nil, suggestFor: String? = nil, listDishes: Bool? = nil,
                complete: Bool? = nil, adjust: Adjust? = nil, locale: String? = nil) {
        self.familyId = familyId; self.date = date; self.choices = choices; self.includeLateSnack = includeLateSnack; self.suggestFor = suggestFor
        self.listDishes = listDishes; self.complete = complete; self.adjust = adjust; self.locale = locale
    }
}
public struct MenuPreviewDTO: Codable, Equatable, Sendable {
    public struct Serving: Codable, Equatable, Sendable { public let memberId: String, servings: Double }
    public struct Amount: Codable, Equatable, Sendable { public let memberId: String, amount: Double }
    public struct Flexible: Codable, Equatable, Sendable {
        public let foodId: String, name: String, unit: String, measure: IngredientMeasureDTO?, amountPerServing: Double, members: [Amount]
    }
    public struct PlannedDish: Codable, Equatable, Sendable {
        public let meal: String, recipeId: String, recipeName: String, perServing: MacrosDTO, warnings: [String], servings: [Serving], flexibleIngredients: [Flexible]?
        /// As in `PlannedMealDTO`.
        public let itemKind: String?, serving: FoodServingDTO?, items: [Item]?
    }
    /// As `MenuItemDTO`, before the meal is saved.
    public struct Item: Codable, Equatable, Sendable {
        public let itemKind: String, itemId: String, name: String, quantity: Double, serving: FoodServingDTO?, perServing: MacrosDTO, members: [MenuItemDTO.Member]
        public let totalQuantity: Double, flexibleIngredients: [Flexible]?, warnings: [String]
    }
    /// With `itemIds`, only those items left the catalog.
    public struct Lost: Codable, Equatable, Sendable { public let date: String, meal: String, itemIds: [String]? }
    public struct Suggestion: Codable, Equatable, Sendable { public let recipeId: String, name: String, perServing: MacrosDTO, flexibleNames: [String] }
    public struct Dish: Codable, Equatable, Sendable {
        /// `recipe` | `food`
        public let recipeId: String, itemKind: String, name: String, meals: [String], perServing: MacrosDTO, warnings: [String]
    }
    public struct Adjusted: Codable, Equatable, Sendable { public let meal: MenuMealDTO, dayTotals: [DayTotalDTO] }
    public let date: String, partial: Bool, meals: [PlannedDish], coverage: [CoverageDTO], suggestions: [Suggestion]
    public let dishes: [Dish]?, completed: [MealChoiceDTO]?, adjusted: Adjusted?
    /// Choices whose dish left the family's catalog.
    public let unavailable: [Lost]
}
