import Foundation
import Observation

// Screen state (UDF) of the menu screens (prototype Cardapio), as the Android `MenuViewModels`. After each command the
// screens reload now and again after ~1 s (the projections are eventually consistent, 03-cqrs-e-eventos). The models
// carry no text: the views build the sentences from the catalog (`T`).

public enum Load<Value: Equatable & Sendable>: Equatable, Sendable {
    case loading
    case ready(Value)
    case failed(MenuError)
    public var value: Value? { if case .ready(let v) = self { v } else { nil } }
}

/// Messages shown once after an action (Snackbar), built in the view from the catalog.
public enum MenuNotice: Equatable, Sendable {
    case generated(MenuDay), approved(MenuDay), weekRepeated(MenuDay)
    case mealSaved, mealCleared
    case mealRepeated(Int)
}

/// A refused command: the problem+json `code`, or `network`.
public struct ActionError: Equatable, Sendable {
    public let code: String
    public init(_ code: String) { self.code = code }
    init(_ e: Error) {
        let r = asMenuError(e)
        self.init(r.kind == .network ? "network" : r.code ?? "unknown")
    }
}

/// The screens of Food → Cardápio stacked over the week.
public enum MenuScreen: Hashable, Sendable {
    /// Adjust a meal (prototype Cardapio, `refeicao`).
    case meal(MenuDay, Meal)
    /// Today's and tomorrow's meals (prototype Cardapio, `hoje`).
    case today
    /// The family's shopping list (prototype ListaDeCompras).
    case shopping
}

/// Navigation inside Cardápio.
@Observable @MainActor
public final class MenuFlow {
    public var stack: [MenuScreen] = []
    nonisolated public init() {}
    public init(stack: [MenuScreen]) { self.stack = stack }
    public var screen: MenuScreen? { stack.last }
    public func push(_ s: MenuScreen) { stack.append(s) }
    public func pop() { _ = stack.popLast() }
}

/// What the menu screens share: a change counter (a screen under the one that changed reloads) and the message the next
/// visible screen shows ("Refeição salva." after saving).
@Observable @MainActor
public final class MenuChanges {
    public private(set) var version = 0
    public var notice: MenuNotice?
    nonisolated public init() {}

    public func changed(_ notice: MenuNotice? = nil) {
        version += 1
        if let notice { self.notice = notice }
    }
    public func take() -> MenuNotice? { defer { notice = nil }; return notice }
}

/// Shared runner of the models: one command at a time, the failure kept for the view.
@Observable @MainActor
public class MenuCommandModel {
    public private(set) var busy = false
    public var error: ActionError?
    public let useCases: MenuUseCases
    public let changes: MenuChanges

    init(useCases: MenuUseCases, changes: MenuChanges) { self.useCases = useCases; self.changes = changes }

    public func clearError() { error = nil }

    @discardableResult
    func run(_ block: () async throws -> Void) async -> Bool {
        guard !busy else { return false }
        busy = true
        error = nil
        defer { busy = false }
        do {
            try await block()
            return true
        } catch {
            self.error = ActionError(error)
            return false
        }
    }
}

/// The 4 weeks before the one on screen that "Repetir uma semana" offers (RF-ALI-CARDAPIO-012).
private let pastWeeksOffered = 4

// MARK: - Week

/// The family's weekly menu (prototype Cardapio): week navigation, day chips, coverage, meals, generate, approve and
/// repeat a week. RF-ALI-CARDAPIO-001, -002, -003, -005, -006, -008, -009, -012 and RF-ALI-RESTRICAO-004.
@Observable @MainActor
public final class MenuWeekModel: MenuCommandModel {
    public enum Sheet: Hashable, Sendable { case generate, repeatWeek, more }

    public struct State: Equatable, Sendable {
        public var context: MenuContext
        public var today: MenuDay
        public var weekStart: MenuDay
        public var day: MenuDay
        public var menu: Load<WeeklyMenu?>
        public var generating = false
        /// The first-use guide, read when the week has no menu and the member can edit (RF-ALI-CARDAPIO-013).
        public var guide: MenuGuide?
        public var past: Bool { MenuRules.isPastWeek(weekStart, today: today) }
        public var canEdit: Bool { context.canEdit && !past }
        /// "Repetir esta semana" on a past week copies it into the week of today.
        public var repeatTarget: MenuDay { past ? MenuRules.mondayOf(today) : weekStart }
    }

    /// What the generate sheet and the "gerando" panel show: the recipes and the restrictions the generator works with.
    public struct Extras: Equatable, Sendable { public let recipes: Int; public let restrictions: [MemberRestrictions] }

    public private(set) var state: Load<State> = .loading
    public private(set) var extras: Extras?
    public private(set) var pastWeeks: Load<[WeeklyMenu]> = .loading
    /// The source week waiting for "Substituir?" after `menu-exists` (DEC-104 item 1).
    public private(set) var replace: MenuDay?
    public var sheet: Sheet?
    public var approveOpen = false
    /// The warning stack opens unfolded (the screen opens folded; previews and captures of the state `avisos` open it).
    public var warningsOpen = false
    private var seenVersion: Int
    /// The week is read from a view that lags a moment behind the command: read again after it, as the web-app (DIV-1176).
    @ObservationIgnored var rereadDelays: [Duration] = [.milliseconds(1500), .milliseconds(2500)]
    @ObservationIgnored private(set) var rereadTask: Task<Void, Never>?

    override init(useCases: MenuUseCases, changes: MenuChanges) {
        seenVersion = changes.version
        super.init(useCases: useCases, changes: changes)
    }

    var current: State? { state.value }
    public var menu: WeeklyMenu? { current?.menu.value ?? nil }
    /// The family or its week is being read, with nothing of it on screen yet.
    var loadingWeek: Bool {
        guard let s = current else { return state == .loading }
        return s.menu == .loading && !s.generating
    }

    func update(_ change: (inout State) -> Void) {
        guard var s = current else { return }
        change(&s)
        state = .ready(s)
    }

    /// On appearing: the first load, or the week again, because what it shows also changes elsewhere: a member's target
    /// recalculates the coverage of the draft (RF-ALI-MACRO-004 C01). A second read follows a change made in this section.
    public func load() async {
        guard current != nil else { return await loadAll() }
        let changedHere = changes.version != seenVersion
        seenVersion = changes.version
        await reloadWeek()
        guard changedHere else { return }
        rereadSoon() // the view may lag more than a second behind the meal just saved (DIV-1310)
    }

    public func retry() async { await loadAll() }

    private func loadAll() async {
        state = .loading
        do {
            let ctx = try await useCases.context()
            let today = useCases.today()
            state = .ready(State(context: ctx, today: today, weekStart: MenuRules.mondayOf(today), day: today, menu: .loading))
            await fetch(MenuRules.mondayOf(today))
        } catch {
            state = .failed(asMenuError(error))
        }
    }

    /// `week`: nil for the week on screen.
    private func fetch(_ week: MenuDay?) async {
        guard let s = current else { return }
        let weekStart = week ?? s.weekStart
        let result: Load<WeeklyMenu?>
        do { result = .ready(try await useCases.week(s.context, weekStart)) } catch { result = .failed(asMenuError(error)) }
        // The guide only shows in place of the empty week; a guide that fails to load leaves the empty state.
        var guide: MenuGuide?
        if case .ready(nil) = result, s.context.canEdit { guide = try? await useCases.guide(s.context) }
        guard let now = current, now.weekStart == weekStart else { return }
        if case .failed = result, case .ready = now.menu { return } // a failed second read keeps the week on screen
        update { $0.menu = result; $0.guide = guide }
    }

    func reloadWeek() async {
        await fetch(nil)
    }

    private func rereadSoon() {
        rereadTask?.cancel()
        let delays = rereadDelays
        rereadTask = Task { [weak self] in
            for delay in delays {
                try? await Task.sleep(for: delay)
                if Task.isCancelled { return }
                await self?.reloadWeek()
            }
        }
    }

    public func retryWeek() async {
        update { $0.menu = .loading }
        await reloadWeek()
    }

    public func goWeek(_ weekStart: MenuDay, day: MenuDay? = nil) async {
        guard let s = current else { return }
        let monday = MenuRules.mondayOf(weekStart)
        let d = day.flatMap { MenuRules.mondayOf($0) == monday ? $0 : nil } ?? (MenuRules.mondayOf(s.today) == monday ? s.today : monday)
        update { $0.weekStart = monday; $0.day = d; if monday != s.weekStart { $0.menu = .loading } }
        if monday != s.weekStart { await fetch(monday) }
    }

    public func selectDay(_ day: MenuDay) { update { $0.day = day } }

    /// Recipes and restrictions for the generate sheet's note and the "gerando" panel.
    public func loadExtras() async {
        guard let s = current, extras == nil else { return }
        let recipes = (try? await useCases.recipes(s.context))?.count ?? 0
        extras = Extras(recipes: recipes, restrictions: await useCases.restrictions(s.context))
    }

    public func loadPastWeeks() async {
        guard let s = current else { return }
        pastWeeks = .loading
        var found: [WeeklyMenu] = []
        for i in 1...pastWeeksOffered {
            if let m = try? await useCases.week(s.context, s.weekStart.adding(weeks: -i)) { found.append(m) }
        }
        pastWeeks = .ready(found)
    }

    public func openRepeatWeek() async {
        sheet = .repeatWeek
        await loadPastWeeks()
    }

    @discardableResult
    public func generate(replaceExisting: Bool, includeLateSnack: Bool) async -> MenuNotice? {
        guard let s = current else { return nil }
        sheet = nil
        update { $0.generating = true }
        async let extrasLoaded: Void = loadExtras()
        let ok = await run { _ = try await useCases.generate(s.context, s.weekStart, replaceExisting: replaceExisting, includeLateSnack: includeLateSnack) }
        await extrasLoaded
        if ok { await fetch(s.weekStart) }
        update { $0.generating = false }
        if ok { rereadSoon() }
        return ok ? .generated(s.weekStart) : nil
    }

    /// "Dispensar" (RF-ALI-CARDAPIO-013 C06): the guide leaves for this member; the empty week stays.
    public func dismissGuide() async {
        guard let s = current else { return }
        if await run({ try await useCases.dismissGuide(s.context) }) { update { $0.guide = nil } }
    }

    /// "Fechar aviso" (RF-ALI-CARDAPIO-009 C05): the banner leaves at once, only for this member; it comes back if the
    /// service refuses, or when the menu changes and the warning still holds (the service's part).
    public func dismissWarning(codes: [String]) async {
        guard let s = current, let menu, !codes.isEmpty else { return }
        let before = menu.warnings
        update { if case .ready(var m?) = $0.menu { m.warnings.removeAll { codes.contains($0) }; $0.menu = .ready(m) } }
        if !(await run({ try await useCases.dismissWarnings(s.context, menuId: menu.menuId, codes: codes) })) {
            update { if case .ready(var m?) = $0.menu { m.warnings = before; $0.menu = .ready(m) } }
        }
    }

    @discardableResult
    public func approve() async -> MenuNotice? {
        guard let s = current, let menu else { return nil }
        let ok = await run { try await useCases.approve(s.context, menuId: menu.menuId) }
        approveOpen = false
        guard ok else { return nil }
        await reloadWeek()
        rereadSoon()
        return .approved(s.weekStart)
    }

    /// Copies `source` into `target` (RF-ALI-CARDAPIO-012); a week with a menu asks first (DEC-104 item 1).
    @discardableResult
    public func repeatWeek(source: MenuDay, target: MenuDay, replaceExisting: Bool) async -> MenuNotice? {
        guard let s = current else { return nil }
        sheet = nil
        let ok = await run { try await useCases.duplicateWeek(s.context, source: source, target: target, replaceExisting: replaceExisting) }
        guard ok else {
            if error?.code == "menu-exists" { replace = source }
            return nil
        }
        replace = nil
        await goWeek(target)
        await reloadWeek()
        rereadSoon()
        return .weekRepeated(target)
    }

    public func cancelReplace() { replace = nil }
}

// MARK: - Meal

/// Adjust a meal of the menu (prototype Cardapio, states refeicao and duplicarRefeicao): swap the recipe, change each
/// member's serving and flexible ingredients, repeat it on other days or leave it empty. RF-ALI-CARDAPIO-004, -005 C02, -010, -014,
/// RF-ALI-RESTRICAO-004 C04.
@Observable @MainActor
public final class MenuMealModel: MenuCommandModel {
    public enum Sheet: Hashable, Sendable { case swap, repeatMeal }

    public struct State: Equatable, Sendable {
        public var context: MenuContext
        public var today: MenuDay
        public var menuId: String
        public var meal: MenuMeal
        public var recipeId: String
        public var shown: MenuMeal
        public var texts: [String: String]
        public var info: RecipeInfo?
        public var restrictions: [MemberRestrictions] = []
        /// What was typed for the flexible ingredients, by `amountKey`; the others show what the menu has.
        public var amountTexts: [String: String] = [:]
        public var parsed: [String: Double?] { texts.mapValues(MenuRules.parseServing) }

        /// With the unit, so what was typed in grams is never read as ounces when the units change.
        static func amountKey(_ i: FlexibleIngredient, _ memberId: String) -> String { "\(i.foodId):\(memberId):\(MFmt.ingredientUnitName(liquid: i.liquid))" }

        func amountText(_ i: FlexibleIngredient, _ share: FlexibleIngredient.Share) -> String {
            amountTexts[Self.amountKey(i, share.memberId)] ?? MFmt.ingredientQuantity(share.amount, liquid: i.liquid)
        }

        /// In g or mL; nil when what was typed is not an amount. What was not changed keeps its exact value: 46.25 g shows
        /// as 46 and still adds up as 46.25.
        func amount(_ i: FlexibleIngredient, _ share: FlexibleIngredient.Share) -> Double? {
            let text = amountText(i, share)
            if text == MFmt.ingredientQuantity(share.amount, liquid: i.liquid) { return share.amount }
            return MenuRules.parseAmount(text).map { MFmt.storedIngredient($0, liquid: i.liquid) }
        }

        private var amounts: [(share: FlexibleIngredient.Share, foodId: String, typed: Double?)] {
            shown.flexible.flatMap { i in i.members.map { (share: $0, foodId: i.foodId, typed: amount(i, $0)) } }
        }

        public var changedAmounts: [IngredientAmount] {
            amounts.compactMap { a in a.typed.flatMap { $0 == a.share.amount ? nil : IngredientAmount(a.share.memberId, a.foodId, $0) } }
        }

        public var invalid: Bool { parsed.values.contains { $0 == nil } || amounts.contains { $0.typed == nil } }
        public var changed: Bool {
            recipeId != meal.recipeId || !changedAmounts.isEmpty
                || context.members.contains { m in (parsed[m.memberId] ?? nil).map { $0 != MenuRules.servingOf(meal, m.memberId) } == true }
        }
    }

    /// A recipe that needs a confirmation before it goes into the meal (RF-ALI-CARDAPIO-004 C03, RF-ALI-RESTRICAO-004 C04).
    public struct Confirm: Equatable, Sendable {
        public let recipe: RecipeOption
        public let otherMeals: [Meal]?
        public let conflicts: [Conflict]
    }

    public let date: MenuDay
    public let mealSlot: Meal
    /// `.ready(nil)`: the meal is not in the menu, the week is past or the user cannot edit.
    public private(set) var state: Load<State?> = .loading
    public private(set) var recipes: Load<[RecipeOption]> = .loading
    public var confirm: Confirm?
    public var sheet: Sheet?
    public var searchText = ""
    /// The meal that receives the copy and the days ticked in "Repetir em outros dias".
    public var repeatInto: Meal
    public var repeatDays: [MenuDay] = []

    public init(date: MenuDay, meal: Meal, useCases: MenuUseCases, changes: MenuChanges) {
        self.date = date; mealSlot = meal; repeatInto = meal
        super.init(useCases: useCases, changes: changes)
    }

    var current: State? { state.value ?? nil }
    public var content: State? { current }

    private func update(_ change: (inout State) -> Void) {
        guard var s = current else { return }
        change(&s)
        state = .ready(s)
    }

    public func load() async {
        guard state == .loading else { return }
        await loadAll()
    }

    public func retry() async { await loadAll() }

    private func loadAll() async {
        state = .loading
        do {
            let ctx: MenuContext
            do { ctx = try await useCases.context() } catch let e as MenuError where e == .noFamily { state = .ready(nil); return }
            let today = useCases.today()
            let menu = try await useCases.week(ctx, date)
            guard let menu, let meal = menu.meals.first(where: { $0.date == date && $0.meal == mealSlot }), ctx.canEdit,
                  !MenuRules.isPastWeek(menu.weekStart, today: today) else { state = .ready(nil); return }
            let texts = Dictionary(uniqueKeysWithValues: ctx.members.map { ($0.memberId, MFmt.servingText(MenuRules.servingOf(meal, $0.memberId))) })
            state = .ready(State(context: ctx, today: today, menuId: menu.menuId, meal: meal, recipeId: meal.recipeId, shown: meal, texts: texts))
            let info = try? await useCases.dish(ctx, meal)
            let restrictions = await useCases.restrictions(ctx)
            update { s in
                if info?.recipeId == s.recipeId { s.info = info }
                s.restrictions = restrictions
            }
        } catch {
            state = .failed(asMenuError(error))
        }
    }

    public func setServing(_ memberId: String, _ text: String) { update { $0.texts[memberId] = text } }

    public func setAmount(_ ingredient: FlexibleIngredient, _ memberId: String, _ text: String) {
        update { $0.amountTexts[State.amountKey(ingredient, memberId)] = text }
    }

    public func openSwap() async {
        sheet = .swap
        searchText = ""
        await loadRecipes()
    }

    public func loadRecipes() async {
        guard let s = current, recipes.value == nil else { return }
        recipes = .loading
        do { recipes = .ready(try await useCases.recipes(s.context)) } catch { recipes = .failed(asMenuError(error)) }
    }

    /// The swap list: any family recipe, the meal's own first (DEC-104 item 5), filtered by name from 2 characters.
    public var recipeOptions: [RecipeOption] {
        let q = Self.norm(searchText.trimmingCharacters(in: .whitespaces))
        return (recipes.value ?? [])
            .filter { q.count < 2 || Self.norm($0.name).contains(q) }
            .sorted { a, b in
                let am = a.meals.contains(mealSlot), bm = b.meals.contains(mealSlot)
                return am != bm ? am : a.name.compare(b.name, locale: MFmt.locale) == .orderedAscending
            }
    }

    static func norm(_ s: String) -> String { s.folding(options: [.diacriticInsensitive, .caseInsensitive], locale: nil) }

    /// A recipe of other meals or with a restriction of someone at the table asks first.
    public func pick(_ recipe: RecipeOption) async {
        guard let s = current else { return }
        sheet = nil
        let info = try? await useCases.recipe(s.context, recipe.recipeId)
        let other = !recipe.meals.isEmpty && !recipe.meals.contains(s.meal.meal) ? recipe.meals : nil
        let conflicts = MenuRules.conflicts(info, s.restrictions, restrictionOf: MFmt.restrictionFor)
        if other != nil || !conflicts.isEmpty { confirm = Confirm(recipe: recipe, otherMeals: other, conflicts: conflicts) } else { use(recipe, info) }
    }

    public func confirmPick() async {
        guard let c = confirm, let s = current else { return }
        confirm = nil
        use(c.recipe, try? await useCases.recipe(s.context, c.recipe.recipeId))
    }

    public func cancelPick() { confirm = nil }

    private func use(_ recipe: RecipeOption, _ info: RecipeInfo?) {
        update { s in
            if recipe.recipeId == s.meal.recipeId {
                s.shown = s.meal
            } else {
                var shown = s.meal
                shown.recipeId = recipe.recipeId
                shown.recipeName = recipe.name
                shown.perServing.kcal = recipe.kcal
                shown.flexible = []
                shown.serving = nil  // the options are recipes
                s.shown = shown
            }
            s.recipeId = recipe.recipeId
            s.info = info
        }
    }

    /// Saves and goes back; `changes` carries "Refeição salva." to the week. Unchanged, it only goes back (as the web).
    public func save() async -> Bool {
        guard let s = current, !s.invalid else { return false }
        guard s.changed else { return true }
        let servings = s.parsed.compactMapValues { $0 }
        let amounts = s.changedAmounts
        let ok = await run { try await useCases.saveMeal(s.context, menuId: s.menuId, meal: s.meal, recipeId: s.recipeId, servings: servings, amounts: amounts) }
        if ok { changes.changed(.mealSaved) }
        return ok
    }

    public func clear() async -> Bool {
        guard let s = current else { return false }
        let ok = await run { try await useCases.clearMeal(s.context, menuId: s.menuId, meal: s.meal) }
        if ok { changes.changed(.mealCleared) }
        return ok
    }

    public func openRepeat() {
        repeatInto = mealSlot
        repeatDays = []
        sheet = .repeatMeal
    }

    /// The days of the week that can receive the copy (RF-ALI-CARDAPIO-010; prototype Cardapio, `duplicarRefeicao`, as the
    /// web): into another meal, the same day also counts.
    public var repeatOptions: [MenuDay] {
        guard let s = current else { return [] }
        return MenuRules.weekDays(MenuRules.mondayOf(s.meal.date)).filter { $0 != s.meal.date || repeatInto != s.meal.meal }
    }

    public func toggleRepeatDay(_ day: MenuDay) {
        if repeatDays.contains(day) { repeatDays.removeAll { $0 == day } } else { repeatDays = (repeatDays + [day]).sorted() }
    }

    /// The ticked days that the chosen meal still allows.
    public var pickedDays: [MenuDay] { repeatDays.filter(repeatOptions.contains) }

    @discardableResult
    public func repeatMeal() async -> MenuNotice? {
        guard let s = current, !pickedDays.isEmpty else { return nil }
        let dates = pickedDays, into = repeatInto
        let ok = await run { try await useCases.repeatMeal(s.context, menuId: s.menuId, meal: s.meal, into: into, dates: dates) }
        guard ok else { return nil }
        sheet = nil
        repeatDays = []
        changes.changed()
        return .mealRepeated(dates.count)
    }
}

// MARK: - Today

/// Today's and tomorrow's meals of the family menu (prototype Cardapio, state hoje; RF-ALI-CARDAPIO-011). Read only.
@Observable @MainActor
public final class MenuTodayModel {
    public struct Day: Equatable, Sendable { public let date: MenuDay; public let meals: [MenuMeal] }
    public struct State: Equatable, Sendable { public let context: MenuContext; public let today: Day; public let tomorrow: Day; public let draft: Bool }

    public private(set) var state: Load<State> = .loading
    let useCases: MenuUseCases

    public init(useCases: MenuUseCases) { self.useCases = useCases }

    public func load() async {
        do {
            let ctx = try await useCases.context()
            let today = useCases.today(), tomorrow = today.adding(days: 1)
            let thisWeek = try await useCases.week(ctx, today)
            // Tomorrow may be in the next week's menu.
            let tomorrowWeek = MenuRules.mondayOf(tomorrow) == MenuRules.mondayOf(today) ? thisWeek : (try? await useCases.week(ctx, tomorrow)) ?? nil
            state = .ready(State(context: ctx, today: Day(date: today, meals: MenuRules.mealsOf(thisWeek, today)),
                                 tomorrow: Day(date: tomorrow, meals: MenuRules.mealsOf(tomorrowWeek, tomorrow)), draft: thisWeek?.status == .draft))
        } catch {
            state = .failed(asMenuError(error))
        }
    }
}
