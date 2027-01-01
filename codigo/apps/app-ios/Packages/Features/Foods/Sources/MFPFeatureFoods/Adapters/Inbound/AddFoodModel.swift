import Foundation
import MFPCommon
import Observation

// Screen state of "Adicionar alimento" (prototype AdicionarAlimento): the meal, search, recents, favorites, the items
// chosen to log at once, "Quanto?" of one item, quick calories and the barcode reader. Port of the Android
// `AddFoodViewModel`.

/// An item on its way to the diary: what LogFood receives plus what the list shows.
public struct Chosen: Equatable, Sendable, Identifiable {
    public var kind: ItemKind
    public var itemId: String
    public var name: String
    /// Values of one unit of the measure (per `quantity` = 1).
    public var unitValues: Macros
    public var quantity: Double
    public var measureId: String?
    public var measureName: String?
    /// Allergens of a recipe (a food's come from GetFood in "Quanto?").
    public var allergens: [String] = []
    /// Servings a recipe makes ("rende 4 porções").
    public var servings: Int?
    /// What the member changed in the ingredients; `unitValues` already has it (RF-ALI-DIARIO-019).
    public var ingredientAmounts: [IngredientAmount] = []
    /// Of a food of the search: what one unit of the measure weighs, in g or mL (nil in the plain ones), and "Verificado", as in
    /// its row there.
    public var unitBase: Double?
    public var liquid = false
    public var verified = false

    public var id: String { "\(kind.rawValue)#\(itemId)" }
    public var values: Macros { unitValues * quantity }

    public var logItem: LogItem {
        kind == .food ? .food(foodId: itemId, measureId: measureId, quantity: quantity, ingredientAmounts: ingredientAmounts)
            : .recipe(recipeId: itemId, quantity: quantity, ingredientAmounts: ingredientAmounts)
    }

    var toCheck: ItemToLog { ItemToLog(kind: kind, id: itemId, name: name) }

    private static func per(_ m: Macros, _ q: Double) -> Macros { m * (q > 0 ? 1 / q : 1) }

    public static func of(_ item: QuickItem) -> Chosen {
        let q = item.lastQuantity ?? 1
        return Chosen(kind: item.itemKind, itemId: item.itemId, name: item.name, unitValues: per(item.values, q), quantity: q,
                      measureId: item.lastMeasureId, measureName: item.measureName)
    }

    /// A recipe is chosen with 1 serving (RF-ALI-DIARIO-005 C02).
    public static func of(_ item: RecipeHit) -> Chosen {
        Chosen(kind: .recipe, itemId: item.recipeId, name: item.name, unitValues: item.perServing, quantity: 1, measureName: "serving", allergens: item.allergens, servings: item.servings)
    }

    /// A product found by its code: per 100 g (or mL), the values of the label (RF-ALI-ALIMENTO-002 C01).
    public static func per100(_ food: FoodDetail) -> Chosen {
        let universal = food.liquid ? "milliliter" : "gram"
        return Chosen(kind: .food, itemId: food.foodId, name: food.name, unitValues: food.per100 * 0.01, quantity: 100,
                      measureId: universal, measureName: universal, allergens: food.allergens)
    }

    public static func of(_ item: FoodSummary) -> Chosen {
        if let measure = item.defaultMeasure {
            let q = item.defaultQuantity ?? 1
            return Chosen(kind: .food, itemId: item.foodId, name: item.name, unitValues: per(item.perDefault, q), quantity: q, measureName: measure, unitBase: item.baseAmount / q,
                          liquid: item.liquid, verified: item.verified)
        }
        // No measure: grams (or milliliters) of the base amount.
        let universal = item.liquid ? "milliliter" : "gram"
        return Chosen(kind: .food, itemId: item.foodId, name: item.name, unitValues: per(item.perDefault, item.baseAmount), quantity: item.baseAmount,
                      measureId: universal, measureName: universal, verified: item.verified)
    }
}

/// What "Quanto?" shows and logs: the measures of the food, the one chosen, the quantity typed (nil when not > 0),
/// the values, the member's allergens it contains, and the item as it is chosen or logged (RF-ALI-DIARIO-003).
public struct HowMuch: Sendable {
    public let measures: [Measure]
    public let measureId: String
    public let quantity: Double?
    public let values: Macros
    public let conflicts: [String]
    /// The item is not for the member's diet.
    public let dietConflict: Bool
    public let chosen: Chosen
    /// The ingredients of a recipe or composite food in this quantity, with what was changed; nil in a plain food.
    public let dish: Dish?
    public var adjusted: Bool { !chosen.ingredientAmounts.isEmpty }

    /// `recipe`: QRY-GetRecipe, for its ingredients; `changed`: them as the member left them.
    public init(_ item: Chosen, food: FoodDetail?, recipe: RecipeHit? = nil, measureId picked: String = "", quantity text: String, excluded: [String] = [],
                diet: String? = nil, changed: Dish? = nil) {
        measures = food.map(DiaryFmt.recordableMeasures) ?? []
        let initial = item.measureId
            ?? measures.first { $0.name == item.measureName || $0.kind == item.measureName }?.measureId
            ?? food?.defaultMeasure?.measureId
            ?? measures.first?.measureId
            ?? ""
        let chosenId = picked.isEmpty ? initial : picked
        measureId = chosenId
        let measure = measures.first { $0.measureId == chosenId }
        // Typed in oz or fl oz for the plain measures in US, kept in g or mL (RN-ALI-ALIMENTO-011); untouched, as chosen.
        let q = picked.isEmpty && text == Self.typedText(item) ? item.quantity
            : DiaryFmt.parseQuantity(text).flatMap { FoodUnits.storedQuantity($0, chosenId) }
        quantity = q
        // The item may carry the values of its changed ingredients: without the change, a recipe is worth the recipe again.
        let unitValues = food.flatMap { f in measure.map { f.per100 * ($0.baseAmount / 100) } } ?? recipe?.perServing ?? item.unitValues
        // The ingredients follow the quantity, with what the member changed (RN-ALI-DIARIO-022).
        let start = recipe.flatMap(Dish.init(recipe:)) ?? food.flatMap(Dish.init(food:))
        func portion(_ q: Double, _ m: Measure?) -> Double { item.kind == .food ? q * (m?.baseAmount ?? 1) : q }
        let own = measures.first { $0.measureId == item.measureId }
        let kept = changed ?? (item.ingredientAmounts.isEmpty ? start : start?.at(portion: portion(item.quantity, own)).with(item.ingredientAmounts))
        let made = q.flatMap { q in kept?.at(portion: portion(q, measure)) } ?? kept
        let amounts = made.flatMap { made in start.map { made.changes(from: $0) } } ?? []
        dish = made
        let eaten = q == nil || amounts.isEmpty ? nil : made?.values
        values = eaten ?? unitValues * (q ?? 0)
        // What is logged has the zero of a field not left yet; the screen only shows it when the field is left.
        let saved = made?.settled
        let savedAmounts = saved.flatMap { saved in start.map { saved.changes(from: $0) } } ?? []
        let savedValues = q == nil || savedAmounts.isEmpty ? nil : saved?.values
        // "Recentes" and "Favoritos" do not bring the allergens: they come from the details.
        conflicts = (food?.allergens ?? recipe?.allergens ?? item.allergens).filter { excluded.contains($0) }
        dietConflict = diet.map { (food?.notForDiets ?? recipe?.notForDiets ?? []).contains($0) } ?? false
        var c = item
        // While the ingredients are still being read, what was changed before stays.
        if start != nil {
            c.unitValues = savedValues.flatMap { v in q.map { v * (1 / $0) } } ?? unitValues
            c.ingredientAmounts = savedAmounts
        } else {
            c.unitValues = unitValues
        }
        c.quantity = q ?? item.quantity
        c.measureId = measure?.measureId ?? item.measureId
        c.measureName = measure.map { $0.name ?? $0.kind } ?? item.measureName
        if let measure { c.unitBase = measure.baseAmount }
        chosen = c
    }
}

extension HowMuch {
    /// The quantity of the item as the field shows it at first ("100" g, or "3,5" oz in US).
    static func typedText(_ item: Chosen) -> String { Fmt.typed(FoodUnits.typedQuantity(item.quantity, item.measureId ?? item.measureName)) }
}

/// The fields of "Calorias rápidas" (RF-ALI-DIARIO-007): 1 to 5.000 kcal, macros 0 to 500 g, description up to 60.
public struct QuickCalories: Equatable, Sendable {
    public var name = "", kcal = "", carbs = "", protein = "", fat = ""
    public init() {}

    /// The recorded values in the fields; a macro kept as 0 shows blank (RN-ALI-DIARIO-023).
    init(_ entry: DiaryEntry) {
        func macro(_ v: Double) -> String { v == 0 ? "" : Fmt.typed(v) }
        name = entry.name; kcal = Fmt.typed(entry.values.kcal)
        carbs = macro(entry.values.carbsG); protein = macro(entry.values.proteinG); fat = macro(entry.values.fatG)
    }

    /// Only what the person changed in `entry`: a field nobody touched is not sent. Nil when a field is wrong.
    func changes(from entry: DiaryEntry) -> QuickChanges? {
        guard let typed = input()?.values else { return nil }
        let start = QuickCalories(entry), old = entry.values
        func changed(_ text: KeyPath<QuickCalories, String>, _ value: KeyPath<Macros, Double>) -> Double? {
            self[keyPath: text] != start[keyPath: text] && typed[keyPath: value] != old[keyPath: value] ? typed[keyPath: value] : nil
        }
        let trimmed = name.trimmingCharacters(in: .whitespaces)
        return QuickChanges(kcal: changed(\.kcal, \.kcal), proteinG: changed(\.protein, \.proteinG), carbsG: changed(\.carbs, \.carbsG),
                            fatG: changed(\.fat, \.fatG), name: trimmed == entry.name ? nil : trimmed)
    }

    /// What the macros would give (4, 4 and 9 kcal per gram), rounded to 10, only when it is more than the calories typed by
    /// over 10% and over 10 kcal; else nil (RN-ALI-DIARIO-023).
    public var kcalOfMacrosAbove: Double? {
        guard let v = input()?.values else { return nil }
        // In tenths of a gram, so that steps of 0.1 g add up exactly at the limit.
        func tenths(_ g: Double) -> Double { (g * 10).rounded() }
        let macros = (tenths(v.carbsG) * 4 + tenths(v.proteinG) * 4 + tenths(v.fatG) * 9) / 10
        let over = macros - v.kcal
        return over > 10 && over > v.kcal / 10 ? (macros / 10).rounded() * 10 : nil
    }

    static func number(_ text: String) -> Double? {
        let t = TypedNumber.normalized(text, portuguese: Fmt.pt)
        return t.isEmpty ? nil : Double(t) ?? .nan
    }
    static func macroOk(_ text: String) -> Bool { number(text).map { !$0.isNaN && $0 >= 0 && $0 <= 500 } ?? true }

    public var kcalOk: Bool { Self.number(kcal).map { !$0.isNaN && $0 == $0.rounded(.down) && $0 >= 1 && $0 <= 5000 } ?? false }
    public var valid: Bool {
        kcalOk && Self.macroOk(carbs) && Self.macroOk(protein) && Self.macroOk(fat) && name.trimmingCharacters(in: .whitespaces).count <= 60
    }

    /// The values and the description (nil when empty) to log, or nil when a field is wrong.
    public func input() -> (values: Macros, name: String?)? {
        guard valid, let k = Self.number(kcal) else { return nil }
        let trimmed = name.trimmingCharacters(in: .whitespaces)
        // Grams with one decimal, as the contract keeps them.
        func grams(_ text: String) -> Double { ((Self.number(text) ?? 0) * 10).rounded() / 10 }
        return (Macros(k, grams(protein), grams(carbs), grams(fat)), trimmed.isEmpty ? nil : trimmed)
    }
}

/// The barcode reader inside "Adicionar alimento" (RF-ALI-DIARIO-004, RF-ALI-ALIMENTO-002, -008; prototype states
/// `leitor`, `digitarCodigo` and `naoEncontrado`).
public enum Scan: Equatable, Sendable {
    /// The camera (or, without access, the explanation and the alternatives).
    case camera
    /// "Digitar o código": `tried` shows the format error after "Buscar" (RF-ALI-ALIMENTO-002 C04).
    case typing(text: String, tried: Bool)
    /// No food with the code: adults register it with the code filled in, dependents are told why not (C04, C05).
    case notFound(code: String, canCreate: Bool)
}

/// RF-ALI-DIARIO-003, -004, -005, -007, -009, -011 C01, -014 C05, -017.
@Observable @MainActor
public final class AddFoodModel: FoodsCommandModel, BarcodeScanning {
    public enum Tab: Int, CaseIterable, Sendable { case recent, favorites, chosen }

    public struct Search: Equatable, Sendable { public let foods: [FoodSummary], recipes: [RecipeHit] }

    public struct State: Equatable, Sendable {
        public let context: FoodsContext
        public let memberId: String
        public let date: DiaryDay
        public var meal: Meal
        /// The day it logs to; nil for a meal of the menu, which is everyone's.
        public var diary: FoodDiary?
        public var menu: MenuMealSearch?
        /// Who eats the meal of the menu, for the warnings of "Quanto?".
        public var everyone: [MemberRestrictions] = []
        public var quick = RecentAndFavorites(recent: [], favorites: [])
        public var excluded: [String] = []
        /// The member's restrictions, for "atenção à intolerância à lactose" (DEC-740).
        public var restrictions: [String] = []
        public var diet: String?
        public var own: DietaryRestrictions { DietaryRestrictions(diet: diet, restrictions: restrictions, excludedAllergens: excluded) }
        public var text = ""
        public var search: Load<Search>?
        public var tab: Tab = .recent
        public var chosen: [Chosen] = []
        public var scan: Scan?
        /// The food found by a code and the code, for "Produto encontrado · código …" in "Quanto?".
        public var found: (foodId: String, code: String)?

        public var searching: Bool { !FoodsUseCases.searchText(text).isEmpty }
        public var memberName: String { context.members.first { $0.memberId == memberId }?.displayName ?? context.memberNames[memberId] ?? "" }
        public func isChosen(_ key: String) -> Bool { chosen.contains { $0.id == key } }
        /// The meal of the menu has no room for one more (RN-ALI-CARDAPIO-026); a swap changes the one picked.
        public var full: Bool { menu.map { !$0.swap && chosen.count >= $0.room } ?? false }
        /// The chosen items with this one: in the place of itself, or of the only one of a swap.
        public func choosing(_ c: Chosen) -> [Chosen] {
            if isChosen(c.id) { return chosen.map { $0.id == c.id ? c : $0 } }
            return menu?.swap == true ? [c] : full ? chosen : chosen + [c]
        }
        public func current(_ c: Chosen) -> Chosen { chosen.first { $0.id == c.id } ?? c }
        public func isFavorite(_ key: String) -> Bool { quick.favorites.contains { $0.id == key } }
        /// DEC-742: in each group of the search, the member's favorites come first, then the order of the search (by name).
        public func favoritesFirst(_ foods: [FoodSummary]) -> [FoodSummary] {
            foods.filter { isFavorite(current(.of($0)).id) } + foods.filter { !isFavorite(current(.of($0)).id) }
        }
        public func favoritesFirst(_ recipes: [RecipeHit]) -> [RecipeHit] {
            recipes.filter { isFavorite(current(.of($0)).id) } + recipes.filter { !isFavorite(current(.of($0)).id) }
        }

        public static func == (a: State, b: State) -> Bool {
            a.context == b.context && a.memberId == b.memberId && a.date == b.date && a.meal == b.meal && a.diary == b.diary && a.quick == b.quick
                && a.excluded == b.excluded && a.restrictions == b.restrictions && a.diet == b.diet && a.text == b.text && a.search == b.search && a.tab == b.tab && a.chosen == b.chosen && a.scan == b.scan
                && a.menu == b.menu && a.everyone == b.everyone
                && a.found?.foodId == b.found?.foodId && a.found?.code == b.found?.code
        }
    }

    public private(set) var state: Load<State> = .loading
    /// The food of "Quanto?", for its measures and allergens.
    public private(set) var detailFood: FoodDetail?
    /// The recipe of "Quanto?", for its ingredients (RF-ALI-DIARIO-019 C02).
    public private(set) var detailRecipe: RecipeHit?
    /// "Quanto?" to open: the product found by its code, or the recipe of "Registrar no diário" (RF-ALI-RECEITA-002).
    public var opening: Chosen?
    /// Set once items are logged.
    public private(set) var done = false
    /// How many times items were logged here: the person stays to add more (prototype AdicionarAlimento `registrado`)
    /// and the view says what was logged, with "Ver diário".
    public private(set) var logs = 0
    /// Waits between searches while typing (300 ms; tests set 0).
    public var debounce: Duration = .milliseconds(300)
    /// Waits between lookups of a code just registered (eventual consistency; tests set 0).
    public var lookupRetryDelay: Duration = .milliseconds(700)
    private var searchTask: Task<Void, Never>?
    /// "Registrar" is waiting for what tells whether to ask about a restriction.
    public var checking: Bool { checkingId != nil }
    private var checkingId: Int?
    private var checks = 0
    /// Counts what "Quanto?" opened and closed: details asked for another item are late.
    private var opened = 0
    private var detailReading: Task<Error?, Never>?
    private var restrictionsReading: Task<Error?, Never>?
    private var restrictionsKnown = false
    private let memberId: String?
    private let date: DiaryDay?
    private let meal: Meal?
    private let recipeId: String?
    private var closed = false
    private let menu: MenuMealSearch?
    private let onPicked: ([Chosen]) -> Void

    /// `menu`: it picks foods for this meal of the menu and hands them over to `onPicked`; nothing is logged.
    public init(useCases: FoodsUseCases, changes: FoodsChanges, memberId: String? = nil, date: DiaryDay? = nil, meal: Meal? = nil, recipeId: String? = nil,
                menu: MenuMealSearch? = nil, onPicked: @escaping ([Chosen]) -> Void = { _ in }) {
        self.memberId = memberId; self.date = date; self.meal = meal; self.recipeId = recipeId; self.menu = menu; self.onPicked = onPicked
        super.init(useCases: useCases, changes: changes)
    }

    public var current: State? { state.value }
    private func update(_ f: (inout State) -> Void) { if var s = state.value { f(&s); state = .ready(s) } }

    public func load() async {
        if let s = current {
            // Back from "Cadastrar com este código": the new food opens in "Quanto?" for the meal (RF-ALI-DIARIO-004 C04).
            if case .notFound(let code, _) = s.scan, case .createdWithCode(let created) = changes.notice, created == code {
                _ = changes.take()
                await lookup(code, retries: 3)
            } else if s.searching {
                // Back from "Cadastrar": the new item is on the list, also when it takes a moment (RF-ALI-DIARIO-003 C04).
                await reread()
                rereadTask?.cancel()
                rereadTask = rereadLater(after: rereadDelay) { [weak self] in await self?.reread() }
            }
            return
        }
        guard !closed else { return }
        state = .loading
        do {
            let context = try await useCases.context()
            if let menu {
                let own = try useCases.member(context, asked: nil)
                state = .ready(State(context: context, memberId: own, date: menu.date, meal: menu.meal, diary: nil, menu: menu))
                await refreshQuick()
                let everyone = await useCases.familyRestrictions(context)
                update { $0.everyone = everyone }
                return
            }
            let asked = memberId ?? changes.memberId
            let member = try useCases.member(context, asked: asked)
            // The diary under it still showed someone who left the family: it closes, and logs nothing to the user (DIV-2148).
            if useCases.isGone(context, asked: asked) {
                closed = true
                changes.memberLeft(own: member)
                return
            }
            // With a meal, it started on the day of the diary under it; without one (a recipe, "Registrar"), it starts now.
            let today = useCases.today()
            let day = date ?? (meal == nil ? changes.chosenDate(today: today) : changes.date) ?? today
            let diary = try await useCases.day(context, member: member, date: day)
            state = .ready(State(context: context, memberId: member, date: day, meal: meal ?? Meal.ofHour(useCases.now(), date: day), diary: diary))
            let restrictions = readRestrictions(context, member)
            await refreshQuick()
            _ = await restrictions.value
            if let recipeId, !recipeId.isEmpty, let recipe = try? await useCases.recipe(context, recipeId) {
                opened += 1
                detailRecipe = recipe
                opening = .of(recipe)
            }
        } catch {
            state = .failed(asFoodsError(error))
        }
    }

    public func retry() async {
        state = .loading
        await load()
    }

    private func refreshQuick() async {
        guard let s = current, let q = try? await useCases.favorites(s.context, member: s.memberId) else { return }
        update { $0.quick = q }
    }

    public func setMeal(_ meal: Meal) { drop(); update { $0.meal = meal } }

    public func setTab(_ tab: Tab) { update { $0.tab = tab; $0.text = ""; $0.search = nil } }

    /// RF-ALI-DIARIO-003: foods and family recipes, after 300 ms (2 characters or more).
    public func setText(_ text: String) {
        guard let s = current else { return }
        let needle = FoodsUseCases.searchText(text)
        update { $0.text = text; $0.search = needle.isEmpty ? nil : $0.search ?? .loading }
        searchTask?.cancel()
        if needle.isEmpty { return }
        let wait = debounce
        searchTask = Task { [weak self] in
            if wait > .zero { try? await Task.sleep(for: wait) }
            guard let self, !Task.isCancelled else { return }
            await self.runSearch(s.context, text)
        }
    }

    /// Same search again with the results kept on screen; a failure leaves them as they are.
    private func reread() async {
        guard let s = current, s.searching, let foods = try? await useCases.search(s.context, text: s.text, category: nil) else { return }
        let recipes = (try? await useCases.searchRecipes(s.context, text: s.text)) ?? []
        guard current?.text == s.text else { return }
        update { $0.search = .ready(Search(foods: foods.items, recipes: recipes)) }
    }

    /// Runs the pending search now (tests, and the keyboard's search key).
    func runSearch(_ context: FoodsContext, _ text: String) async {
        let result: Load<Search>
        do {
            let foods = try await useCases.search(context, text: text, category: nil)
            let recipes = (try? await useCases.searchRecipes(context, text: text)) ?? []
            result = .ready(Search(foods: foods.items, recipes: recipes))
        } catch {
            result = .failed(asFoodsError(error))
        }
        guard current?.text == text else { return }
        update { $0.search = result }
    }

    /// "+" adds the item to the chosen ones; on a chosen one it takes it out (RF-ALI-DIARIO-017).
    public func toggle(_ c: Chosen) {
        drop()
        update { s in if s.isChosen(c.id) { s.chosen.removeAll { $0.id == c.id } } else { s.chosen = s.choosing(c) } }
    }

    /// "Escolher" of "Quanto?": adds or replaces with the quantity and measure chosen.
    public func choose(_ c: Chosen) {
        drop()
        update { $0.chosen = $0.choosing(c) }
    }

    public func openDetail(_ c: Chosen) async {
        leave()
        opened += 1
        detailFood = nil
        detailRecipe = nil
        clearError()
        guard let s = current else { return }
        _ = await readDetail(s.context, c).value
    }

    public func closeDetail() { leave(); opened += 1; clearError() }

    /// The details, unless "Quanto?" already shows another item: an answer that comes late must not take the place of its own.
    /// It answers with the failure, if any.
    private func readDetail(_ context: FoodsContext, _ c: Chosen) -> Task<Error?, Never> {
        let asked = opened
        let reading = Task { () -> Error? in
            do {
                if c.kind == .food {
                    let food = try await useCases.food(context, c.itemId)
                    if asked == opened { detailFood = food }
                } else {
                    let recipe = try await useCases.recipe(context, c.itemId)
                    if asked == opened { detailRecipe = recipe }
                }
                return nil
            } catch {
                return error
            }
        }
        detailReading = reading
        return reading
    }

    private func readRestrictions(_ context: FoodsContext, _ member: String) -> Task<Error?, Never> {
        let reading = Task { () -> Error? in
            do {
                let r = try await useCases.restrictions(context, member: member)
                restrictionsKnown = true
                update { $0.excluded = r.excludedAllergens; $0.restrictions = r.restrictions; $0.diet = r.diet }
                return nil
            } catch {
                return error
            }
        }
        restrictionsReading = reading
        return reading
    }

    /// Before "Registrar" decides whether to ask about a restriction (RF-ALI-RESTRICAO-005): waits for what is still being read and
    /// reads once more what failed, because restrictions that are not known are not the same as none. False: nothing is to be
    /// logged, because it failed again (`error` says so) or because "Quanto?" was left meanwhile. `logging`: the item with the
    /// quantity and measure on screen, logged without it when it is left during the wait (RN-ALI-DIARIO-024).
    public func readyToLog(_ c: Chosen, logging: Chosen? = nil) async -> Bool {
        guard !checking, !busy, let s = current else { return false }
        checks += 1
        let mine = checks
        checkingId = mine
        let mineRequest = logging.map { Request(s, [$0], name: $0.name, signOuts: changes.signOuts) }
        request = mineRequest
        defer {
            if checkingId == mine { checkingId = nil }
            if let mineRequest, request === mineRequest { request = nil }
        }
        clearError()
        let asked = opened
        _ = await restrictionsReading?.value
        var failure = restrictionsKnown ? nil : await readRestrictions(s.context, s.memberId).value
        // The details only tell what conflicts: without restrictions there is nothing to wait for.
        if failure == nil, let own = current?.own, own.diet != nil || !own.excludedAllergens.isEmpty {
            _ = await detailReading?.value
            guard asked == opened else { return false }
            if c.itemId != (c.kind == .food ? detailFood?.foodId : detailRecipe?.recipeId) { failure = await readDetail(s.context, c).value }
        }
        // Left with "Quanto?" open: the log already goes on by itself, and a second one would be another entry.
        guard asked == opened, mineRequest?.left != true else { return false }
        if let failure { error = ActionError(failure) }
        return failure == nil
    }

    /// What "Registrar N itens" asked about: an answer about anything else is late.
    private struct Asking: Equatable { let id: Int, chosen: [Chosen], meal: Meal, opened: Int, scan: Scan? }
    private var asking: Asking?
    private var asks = 0
    private func asked(_ s: State) -> Asking { Asking(id: asks, chosen: s.chosen, meal: s.meal, opened: opened, scan: s.scan) }
    /// "Registrar N itens" is waiting for the items and the restrictions of what is chosen now.
    public var checkingChosen: Bool { current.map { asking == asked($0) } ?? false }
    /// The chosen items conflict with the member's restrictions: "Registrar" asks first.
    public private(set) var warning: RestrictionWarning?

    /// "Registrar N itens" (RF-ALI-DIARIO-017 C03): logs, or asks once about everything that conflicts. What fails to be read is
    /// not logged, and `error` says so.
    public func logChosen() async {
        guard !busy, let s = current, !s.chosen.isEmpty else { return }
        let items = s.chosen.map(\.toCheck)
        let mine = Request(s, s.chosen, name: s.chosen.count == 1 ? s.chosen[0].name : nil, signOuts: changes.signOuts)
        if !checkingChosen { request = mine }
        await ask({ [useCases] in try await useCases.restrictionWarning(s.context, member: s.memberId, memberName: s.memberName, items: items) }) { await $0.log(s.chosen) }
        if request === mine { request = nil }
    }

    /// "Adicionar N itens" and "Adicionar ao almoço": hands the items over to the menu, or asks once about everyone who eats the
    /// meal (RF-ALI-CARDAPIO-021 C07).
    public func addToMenu(_ items: [Chosen]) async {
        guard let menu, let s = current, !items.isEmpty else { return }
        let toCheck = items.map(\.toCheck)
        await ask({ [useCases] in try await useCases.menuWarning(s.context, meal: menu.meal, items: toCheck) }) { $0.onPicked(items) }
    }

    /// Runs `go` when there is nothing to ask, or after the person says yes to the warning.
    private func ask(_ check: () async throws -> RestrictionWarning?, then go: @escaping @MainActor (AddFoodModel) async -> Void) async {
        guard !checkingChosen, let s = current else { return }
        clearError()
        asks += 1
        let mine = asked(s)
        asking = mine
        let answer: Result<RestrictionWarning?, Error>
        do { answer = .success(try await check()) } catch { answer = .failure(error) }
        guard asking == mine else { return }
        // Answered, also when it is late: what was chosen may come back to what was asked, and nobody would answer again.
        asking = nil
        guard let now = current, asked(now) == mine else { return }
        switch answer {
        case .failure(let error): self.error = ActionError(error)
        case .success(let found?): warned = go; warning = found
        case .success(nil): await go(self)
        }
    }
    private var warned: (@MainActor (AddFoodModel) async -> Void)?

    /// "Registrar" or "Usar mesmo assim" of the warning: everything it asked about.
    public func logWarned() async {
        let go = warned
        cancelLog()
        await go?(self)
    }

    /// "Cancelar" of the warning, or "Descartar": nothing is logged and what was chosen stays (C04). What was already sent
    /// cannot be taken back: it ends by itself.
    public func cancelLog() {
        if request?.sent == true { leave() }
        drop()
        warning = nil
        warned = nil
    }

    // MARK: Left while logging (RF-ALI-DIARIO-021, RN-ALI-DIARIO-024)

    /// One "Registrar", with the day, the meal and the person of the tap.
    private final class Request {
        let state: State, items: [Chosen], count: Int, name: String?, signOuts: Int
        /// The log is on its way to the service, no longer the reads before it.
        var sent = false
        var left = false
        /// Chosen items on their way to the diary, which come back if they do not enter it.
        var takenOut: [Chosen] = []
        init(_ state: State, _ items: [Chosen], name: String?, signOuts: Int) {
            self.state = state; self.items = items; count = max(items.count, 1); self.name = name; self.signOuts = signOuts
        }
    }
    /// What the screen waits for now.
    private var request: Request?
    /// Left, and not ended yet.
    private var away: [Request] = []
    /// The last log that goes on without its screen (the tests wait for it).
    private(set) var goingOn: Task<Void, Never>?

    /// What was asked to be logged changed: the reads still on their way are not about it any more.
    private func drop() {
        asking = nil
        if request?.sent == false { request = nil }
    }

    /// The person went to another screen after "Registrar": the log goes on by itself, once, and the app says how it ended.
    /// What waits for an answer of the person stays as it is: the warning covers the screen.
    public func leave() {
        guard warning == nil else { return }
        asking = nil
        checkingId = nil
        guard let r = request else { return }
        request = nil
        r.left = true
        update { s in
            r.takenOut = s.chosen.filter { c in r.items.contains { $0.id == c.id } }
            s.chosen.removeAll { c in r.items.contains { $0.id == c.id } }
        }
        away.append(r)
        // Already sent: `send` sees it was left when the answer comes.
        if r.sent { letGo() } else { goingOn = Task { await goOn(r) } }
    }

    /// The reads before the log, without the screen. A restriction is not asked about over another screen: nothing is logged.
    private func goOn(_ r: Request) async {
        let s = r.state
        do {
            let warning = try await useCases.restrictionWarning(s.context, member: s.memberId, memberName: s.memberName, items: r.items.map(\.toCheck))
            guard r.signOuts == changes.signOuts else { return ended(r) }
            if warning != nil { return notLogged(r, .notLoggedRestriction(count: r.count, name: r.name)) }
            try await useCases.log(s.context, member: s.memberId, date: s.date, meal: s.meal, items: r.items.map(\.logItem))
        } catch {
            return notLogged(r, .notLogged(count: r.count, name: r.name))
        }
        await loggedAway(r)
    }

    private func ended(_ r: Request) { away.removeAll { $0 === r } }

    /// These entered the diary: a log of the same items still on its way no longer puts them back if it fails.
    private func entered(_ ids: [String]) { for r in away { r.takenOut.removeAll { ids.contains($0.id) } } }

    private func notLogged(_ r: Request, _ notice: FoodsNotice) {
        ended(r)
        guard r.signOuts == changes.signOuts else { return }
        // Asked for again and still on its way: it comes back only if that one fails too.
        let back = r.takenOut.filter { c in
            guard let again = away.first(where: { a in a.items.contains { $0.id == c.id } }) else { return true }
            if !again.takenOut.contains(where: { $0.id == c.id }) { again.takenOut.append(c) }
            return false
        }
        update { s in s.chosen += back.filter { c in !s.isChosen(c.id) } }
        changes.say(notice, memberId: r.state.memberId, date: r.state.date)
    }

    private func loggedAway(_ r: Request) async {
        ended(r)
        guard r.signOuts == changes.signOuts else { return }
        entered(r.items.map(\.id))
        changes.say(.logged(count: r.count, name: r.name, meal: r.state.meal), memberId: r.state.memberId, date: r.state.date)
        await readDay(r.state)
    }

    /// Sends the log of `r`. True: it entered, and the person is still on the screen.
    private func send(_ r: Request, _ items: [LogItem]) async -> Bool {
        let s = r.state
        guard !busy else { return false }
        r.sent = true
        request = r
        let ok = await run({ try await useCases.log(s.context, member: s.memberId, date: s.date, meal: s.meal, items: items) }, handled: { _ in r.left })
        if request === r { request = nil }
        guard r.left else { return ok }
        if ok { await loggedAway(r) } else { notLogged(r, .notLogged(count: r.count, name: r.name)) }
        return false
    }

    /// RF-ALI-DIARIO-009 C01: the heart of "Quanto?".
    public func setFavorite(_ c: Chosen, _ favorite: Bool) async {
        guard let s = current else { return }
        if await run({ try await useCases.setFavorite(s.context, member: s.memberId, kind: c.kind, itemId: c.itemId, favorite: favorite) }) { await refreshQuick() }
    }

    /// CMD-LogFood with the items; back to the diary, which says what was logged.
    public func log(_ items: [Chosen], quickName: String? = nil) async {
        guard let s = current else { return }
        let name = items.count == 1 ? items[0].name : quickName
        if await send(Request(s, items, name: name, signOuts: changes.signOuts), items.map(\.logItem)) {
            await finish(s, count: items.count, name: name, logged: items.map(\.id))
        }
    }

    /// RF-ALI-DIARIO-007: quick calories (description optional).
    public func logQuick(_ values: Macros, name: String?, defaultName: String) async {
        guard let s = current else { return }
        if await send(Request(s, [], name: name ?? defaultName, signOuts: changes.signOuts), [.quick(values: values, name: name)]) {
            await finish(s, count: 1, name: name ?? defaultName, logged: [])
        }
    }

    private func finish(_ s: State, count: Int, name: String?, logged: [String]) async {
        changes.changed(.logged(count: count, name: name, meal: s.meal))
        entered(logged)
        // Before the reads: what was logged leaves the chosen list and "Quanto?" closes at once, so a second tap on
        // "Registrar" while the day is read again has nothing to log twice (review of PR 402, as the Android does).
        update { st in
            st.chosen.removeAll { logged.contains($0.id) }
            st.tab = .recent; st.text = ""; st.search = nil; st.scan = nil; st.found = nil
        }
        done = true
        logs += 1
        await readDay(s)
    }

    private func readDay(_ s: State) async {
        let diary = try? await useCases.day(s.context, member: s.memberId, date: s.date)
        if let diary { update { $0.diary = diary } }
        await refreshQuick()
    }

    // MARK: Barcode reader

    /// Counts the steps of the reader opened and closed: an answer asked in an earlier one is late (DIV-2222).
    private var step = 0

    public func openScanner() { leave(); step += 1; clearError(); update { $0.scan = .camera } }
    public func typeCode() { step += 1; clearError(); update { $0.scan = .typing(text: "", tried: false) } }
    public func closeScanner() { step += 1; clearError(); update { $0.scan = nil } }

    public func setCode(_ text: String) {
        update { s in
            if case .typing(_, let tried) = s.scan { s.scan = .typing(text: text, tried: tried) } else { s.scan = .typing(text: text, tried: false) }
        }
    }

    /// "Buscar" of "Digitar o código": the same search as the camera's (RF-ALI-DIARIO-004 C03).
    public func searchTyped() async {
        guard case .typing(let text, _) = current?.scan else { return }
        guard let code = Barcodes.typed(text) else { update { $0.scan = .typing(text: text, tried: true) }; return }
        await lookup(code)
    }

    /// A code read by the camera; misreads (check digit) are ignored and the camera keeps reading.
    public func scanned(_ raw: String, format: BarcodeFormat) async {
        guard current?.scan == .camera, !busy, let code = Barcodes.scanned(raw, format: format) else { return }
        await lookup(code)
    }

    private func lookup(_ code: String, retries: Int = 0) async {
        guard let s = current else { return }
        let asked = step
        var result: BarcodeLookup?
        var food: FoodDetail?
        // "Voltar" before the answer: the step it belongs to is gone, even if the same one was opened again. The product is
        // read in the same run, so the camera does not search the code again meanwhile.
        guard await run({
            let answer = try await useCases.lookup(s.context, barcode: code)
            if let foodId = answer.foodId { food = try await useCases.food(s.context, foodId) }
            result = answer
        }, handled: { _ in step != asked }), step == asked, let r = result else { return }
        if let food {
            opened += 1
            detailFood = food
            update { $0.scan = nil; $0.found = (food.foodId, code) }
            opening = .per100(food)
        } else if retries > 0 {
            // The new food may take a moment to reach the query side (eventual consistency).
            if lookupRetryDelay > .zero { try? await Task.sleep(for: lookupRetryDelay) }
            guard step == asked else { return }
            await lookup(code, retries: retries - 1)
        } else {
            update { $0.scan = .notFound(code: code, canCreate: r.canCreate) }
        }
    }
}
