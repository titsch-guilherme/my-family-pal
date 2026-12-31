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
    case dayCleared(MenuDay), discarded(MenuDay), planCreated(MenuDay)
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
    /// "Montar passo a passo" of a week (prototype Cardapio, `montarInicio` to `montarResumo`); `resume`: straight to the
    /// first day still to choose.
    case plan(MenuDay, resume: Bool)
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

/// The family's weekly menu (prototype Cardapio): week navigation, day chips, coverage, meals, generate, approve,
/// repeat a week, clear a day and discard the menu. RF-ALI-CARDAPIO-001, -002, -003, -005, -006, -008, -009, -012, -018 to
/// -020 and RF-ALI-RESTRICAO-004.
@Observable @MainActor
public final class MenuWeekModel: MenuCommandModel {
    public enum Sheet: Hashable, Sendable { case generate, repeatWeek, more }
    /// What is about to be taken out, and waits for the confirmation.
    public enum Removal: Hashable, Sendable { case day, week }

    /// The menu being generated, on screen until its phrases are over (RN-ALI-CARDAPIO-023); `failed` keeps what to try again.
    public struct Generation: Equatable, Sendable {
        public enum Phase: Sendable { case running, ready, failed }
        public let weekStart: MenuDay, replaceExisting: Bool, includeLateSnack: Bool
        public var phase = Phase.running
    }

    public struct State: Equatable, Sendable {
        public var context: MenuContext
        public var today: MenuDay
        public var weekStart: MenuDay
        public var day: MenuDay
        public var menu: Load<WeeklyMenu?>
        public var generation: Generation?
        /// What whoever is using the app left in the middle, on this device (RN-ALI-CARDAPIO-022).
        public var plan: PlanDraft?
        /// The first-use guide, read when the week has no menu and the member can edit (RF-ALI-CARDAPIO-013).
        public var guide: MenuGuide?
        public var generating: Bool { generation.map { $0.weekStart == weekStart && $0.phase != .failed } ?? false }
        /// The stopped plan to continue; one without any choice is not worth a banner.
        public var stoppedPlan: PlanDraft? { canEdit ? plan.flatMap { $0.choices.isEmpty ? nil : $0 } : nil }
        public var past: Bool { MenuRules.isPastWeek(weekStart, today: today) }
        public var canEdit: Bool { context.canEdit && !past }
        /// "Repetir esta semana" on a past week copies it into the week of today.
        public var repeatTarget: MenuDay { past ? MenuRules.mondayOf(today) : weekStart }
    }

    public private(set) var state: Load<State> = .loading
    /// What the generator respects, for the note of the generate sheet; nil until everyone's were read.
    public private(set) var restrictions: [MemberRestrictions]?
    public private(set) var pastWeeks: Load<[WeeklyMenu]> = .loading
    /// The source week waiting for "Substituir?" after `menu-exists` (DEC-104 item 1).
    public private(set) var replace: MenuDay?
    public var sheet: Sheet?
    public var approveOpen = false
    public var removing: Removal?
    /// The warning stack opens unfolded (the screen opens folded; previews and captures of the state `avisos` open it).
    public var warningsOpen = false
    /// The week is read from a view that lags a moment behind the command: read again after it, as the web-app (DIV-1176).
    @ObservationIgnored var rereadDelays: [Duration] = [.milliseconds(1500), .milliseconds(2500)]
    @ObservationIgnored private(set) var rereadTask: Task<Void, Never>?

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

    /// On appearing: the first load, or the week again. What it shows also changes elsewhere: a member's target recalculates
    /// the coverage of the draft (RF-ALI-MACRO-004 C01), and a target or a recipe moves the guide (RF-ALI-CARDAPIO-013 C03,
    /// DIV-1312).
    public func load() async {
        guard current != nil else { return await loadAll() }
        await reloadWeek()
        rereadSoon() // the view may lag more than a second behind the change just saved (DIV-1310)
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
        let plan = s.context.canEdit ? await useCases.plan(s.context, weekStart) : nil
        if case .ready(nil) = result, s.context.canEdit { guide = try? await useCases.guide(s.context) }
        guard let now = current, now.weekStart == weekStart else { return }
        if case .failed = result, case .ready = now.menu { return update { $0.plan = plan } } // a failed second read keeps the week on screen
        update { $0.menu = result; $0.guide = guide; $0.plan = plan }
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
        update {
            $0.weekStart = monday; $0.day = d
            if monday != s.weekStart { $0.menu = .loading; $0.plan = nil }
            if monday != s.weekStart, $0.generation?.phase != .running { $0.generation = nil }
        }
        if monday != s.weekStart { await fetch(monday) }
    }

    public func selectDay(_ day: MenuDay) { update { $0.day = day } }

    /// Read again every time the sheet opens: the week stays alive behind the other tabs, and they may have changed.
    public func loadRestrictions() async {
        guard let s = current else { return }
        restrictions = nil
        let read = await useCases.restrictionsOfEveryone(s.context)
        if !Task.isCancelled { restrictions = read }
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

    /// The message comes back at once only when another week is on screen; else the panel ends first (`finishGeneration`).
    @discardableResult
    public func generate(replaceExisting: Bool, includeLateSnack: Bool) async -> MenuNotice? {
        guard let s = current, !busy else { return nil }
        sheet = nil
        let weekStart = s.weekStart
        update { $0.generation = Generation(weekStart: weekStart, replaceExisting: replaceExisting, includeLateSnack: includeLateSnack) }
        let ok = await run { _ = try await useCases.generate(s.context, weekStart, replaceExisting: replaceExisting, includeLateSnack: includeLateSnack) }
        guard ok else {
            update { $0.generation?.phase = .failed }
            return nil
        }
        rereadSoon()
        guard current?.weekStart == weekStart else {
            update { $0.generation = nil }
            return .generated(weekStart)
        }
        await fetch(weekStart)
        update { $0.generation?.phase = .ready }
        return nil
    }

    /// "Tentar novamente" after a generation that failed.
    public func generateAgain() async -> MenuNotice? {
        guard let g = current?.generation else { return nil }
        return await generate(replaceExisting: g.replaceExisting, includeLateSnack: g.includeLateSnack)
    }

    /// The phrases are over: the week takes the place of the panel.
    public func finishGeneration() -> MenuNotice? {
        guard let g = current?.generation, g.phase == .ready else { return nil }
        update { $0.generation = nil }
        return .generated(g.weekStart)
    }

    /// RF-ALI-CARDAPIO-019: every meal of the open day.
    @discardableResult
    public func clearDay() async -> MenuNotice? {
        guard let s = current, let menu else { return nil }
        return await remove(.dayCleared(s.day)) { try await useCases.clearDay(s.context, menuId: menu.menuId, date: s.day) }
    }

    /// RF-ALI-CARDAPIO-020: the menu of the open week, for the whole family.
    @discardableResult
    public func discard() async -> MenuNotice? {
        guard let s = current, let menu else { return nil }
        return await remove(.discarded(s.weekStart)) { try await useCases.discard(s.context, menuId: menu.menuId) }
    }

    private func remove(_ notice: MenuNotice, _ block: () async throws -> Void) async -> MenuNotice? {
        let ok = await run(block)
        removing = nil
        guard ok else { return nil }
        await reloadWeek()
        rereadSoon()
        return notice
    }

    public func discardPlan() async {
        guard let s = current else { return }
        update { $0.plan = nil }
        await useCases.forgetPlan(s.context, s.weekStart)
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

/// Adjust a meal of the menu (prototype Cardapio, states refeicao, refeicaoFlexivel, trocarReceita and duplicarRefeicao):
/// change the serving and the flexible ingredients of one person at a time, seeing the effect on their day, swap the dish,
/// repeat it on other days or leave it empty; an empty meal receives a dish. RF-ALI-CARDAPIO-004, -005 C02, -010, -014,
/// -015, -019 C03 and RF-ALI-RESTRICAO-004 C04.
@Observable @MainActor
public final class MenuMealModel: MenuCommandModel {
    public enum Sheet: Hashable, Sendable { case swap, repeatMeal }

    public struct State: Equatable, Sendable {
        public var context: MenuContext
        public var today: MenuDay
        public var menuId: String
        /// nil: the menu has no dish for this meal.
        public var adjustment: MealAdjustment?
        /// Who is being adjusted.
        public var memberId: String
        /// By member; nil while they are read.
        public var targets: [String: MacroTargets]?
        /// Of the dish on screen.
        public var info: RecipeInfo?
        public var restrictions: [MemberRestrictions] = []
        /// Who the last reading of the restrictions brought; nil while they are read for the first time: nobody is missing yet.
        public var lastRead: Set<String>?
        /// Whose restrictions the last reading missed: not the same as having none (RN-ALI-RESTRICAO-006). What an older one brought
        /// still warns.
        public var unread: [Member] { lastRead.map { read in context.members.filter { !read.contains($0.memberId) } } ?? [] }

        /// Not even the list of members was read: there is always who is asking, so nobody was read (RF-ALI-RESTRICAO-004 C07).
        public var nobodyRead: Bool { context.members.isEmpty }
        /// Someone, or everyone, whose restrictions are not known: they are read again, and a swap always asks.
        var someoneUnread: Bool { nobodyRead || !unread.isEmpty }

        public var shown: MenuMeal? { adjustment?.shown }
        /// Who can be adjusted. When only the reading of the members failed, the person adjusts their own amounts (DIV-2583).
        /// What is said of restrictions keeps to `context`: nobody was read there.
        public var table: MenuContext {
            guard context.members.isEmpty else { return context }
            return MenuContext(familyId: context.familyId, memberId: context.memberId, canEdit: context.canEdit, members: [Member(context.memberId, "", dependent: false)])
        }
        public var member: Member { table.members.first { $0.memberId == memberId } ?? table.members[0] }
        /// "Voltar ao calculado" has something to undo.
        public var canGoBack: Bool { adjustment.map { $0.isEdited(memberId) || $0.shown.isManual(memberId) } ?? false }
    }

    /// A dish that needs a confirmation before it goes into the meal (RF-ALI-CARDAPIO-004 C03, RF-ALI-RESTRICAO-004 C04).
    public struct Confirm: Equatable, Sendable {
        public let dish: Dish
        public let otherMeals: [Meal]?
        public let conflicts: [Conflict]
        /// What the list already says of the dish, when its details could not be read.
        public var notice: String?
        /// Whose restrictions could not be read (ALI-P-69).
        public var unread: [Member] = []
        /// The list of members was not read: there is no name to say (ALI-P-78).
        public var nobodyRead = false
    }

    public let date: MenuDay
    public let mealSlot: Meal
    /// `.ready(nil)`: the week has no menu, is past or the user cannot edit.
    public private(set) var state: Load<State?> = .loading
    public private(set) var dishes: Load<[Dish]> = .loading
    public private(set) var readingAgain = false
    @ObservationIgnored private var restrictionsReading: Task<Void, Never>?
    /// The service is calculating how the meal would be; nothing is saved yet.
    public private(set) var previewing = false
    public var confirm: Confirm?
    public var sheet: Sheet?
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
            guard let menu = try await useCases.week(ctx, date), ctx.canEdit, !MenuRules.isPastWeek(menu.weekStart, today: today) else { state = .ready(nil); return }
            let meal = menu.meals.first { $0.date == date && $0.meal == mealSlot }
            state = .ready(State(context: ctx, today: today, menuId: menu.menuId, adjustment: meal.map { MealAdjustment($0, dayTotals: menu.dayTotals) },
                                 memberId: ctx.memberId))
            // An empty meal opens the list at once; the dishes come after the restrictions, which a choice is checked against.
            if meal == nil { sheet = .swap }
            await readRestrictions(ctx).value
            if meal == nil { await loadDishes() }
            await loadInfo()
            let targets = await useCases.targets(current?.table ?? ctx)
            update { $0.targets = targets }
        } catch {
            state = .failed(asMenuError(error))
        }
    }

    /// The allergens of the dish on screen.
    private func loadInfo() async {
        guard let s = current, let shown = s.shown, s.info?.recipeId != shown.recipeId else { return }
        update { $0.info = nil }
        let info = try? await useCases.info(s.context, shown.recipeId, food: shown.serving != nil)
        update { if $0.shown?.recipeId == info?.recipeId { $0.info = info } }
    }

    public func select(_ memberId: String) { update { $0.memberId = memberId } }

    public func set(_ portion: Portion) { update { $0.adjustment?.set($0.memberId, portion) } }

    /// RF-ALI-CARDAPIO-015 C06: what is not saved yet is undone here; what is saved, the service calculates again.
    public func backToCalculated() async {
        guard let s = current, let adjustment = s.adjustment else { return }
        if let input = adjustment.recalculateInput(s.memberId) {
            await ask(input, keep: s.table.members.map(\.memberId).filter { $0 != s.memberId })
        } else {
            update { $0.adjustment?.undo($0.memberId) }
        }
    }

    /// Asks the service how the meal would be; `keep` are the members whose changes still count.
    private func ask(_ input: PreviewInput.Adjust, keep: [String]) async {
        guard let s = current, !previewing, !busy else { return }
        previewing = true
        error = nil
        defer { previewing = false }
        do {
            guard let adjusted = try await useCases.preview(s.context, PreviewInput(date: date, adjust: input)).adjusted else { throw MenuError(.network) }
            update { $0.adjustment?.apply(input, adjusted, keep: keep) }
        } catch {
            self.error = ActionError(error)
        }
    }

    /// Read on every open: a diet or an allergy set in another screen changes the warnings of each dish.
    public func openSwap() async {
        guard let s = current else { return }
        sheet = .swap
        let restrictions = readRestrictions(s.context)
        await loadDishes()
        await restrictions.value
    }

    /// The restrictions of the table; a choice made meanwhile waits for them. Who could not be read keeps what was known.
    private func readRestrictions(_ context: MenuContext) -> Task<Void, Never> {
        let reading = Task {
            let fresh = await useCases.restrictions(context)
            update { s in
                s.restrictions = fresh + s.restrictions.filter { old in !fresh.contains { $0.memberId == old.memberId } }
                s.lastRead = Set(fresh.map(\.memberId))
            }
        }
        restrictionsReading = reading
        return reading
    }

    /// "Tentar de novo" of the warning that says whose restrictions could not be read (RF-ALI-RESTRICAO-004 C05).
    public func retryRestrictions() async {
        guard let s = current, !readingAgain else { return }
        readingAgain = true
        defer { readingAgain = false }
        await readRestrictions(s.context).value
    }

    public func loadDishes() async {
        guard let s = current else { return }
        if dishes.value == nil { dishes = .loading }
        do { dishes = .ready(try await useCases.dishes(s.context)) } catch { if dishes.value == nil { dishes = .failed(asMenuError(error)) } }
    }

    /// A dish of other meals or with a restriction of someone at the table asks first. True: it was saved, and the screen is over.
    public func pick(_ picked: Dish) async -> Bool {
        sheet = nil
        await restrictionsReading?.value
        // Someone whose restrictions failed to load is not someone without any: they are read again and, if they fail again, the
        // list of now says what the dish has, whoever it matters to (DIV-2582).
        if let s = current, s.someoneUnread { await readRestrictions(s.context).value }
        var dish = picked
        if let s = current, s.someoneUnread, let list = try? await useCases.dishes(s.context) {
            dishes = .ready(list)
            dish = list.first { $0.recipeId == picked.recipeId } ?? picked
        }
        guard let s = current else { return false }
        // The details tell what conflicts, as in "Contém leite (creme de leite)", and the list may be from before a restriction
        // that was just set: only a family without any skips them.
        let restricted = s.restrictions.contains { $0.diet != nil || !$0.excludedAllergens.isEmpty }
        let info = dish.warnings.isEmpty && !restricted ? nil : try? await useCases.info(s.context, dish.recipeId, food: dish.food)
        let other = !dish.meals.isEmpty && !dish.serves(mealSlot) ? dish.meals : nil
        let found = MenuRules.conflicts(info, s.restrictions, restrictionOf: MFmt.restrictionFor)
        // A known restriction always asks, also when the details did not load (DIV-2136), and so does one that was not read
        // (RF-ALI-RESTRICAO-004 C06 and C07).
        let notice = MFmt.dishNotice(MenuRules.unexplained(dish, found), nil, s.context.members, s.restrictions)
        if other == nil, found.isEmpty, notice == nil, !s.someoneUnread { return await use(dish) }
        confirm = Confirm(dish: dish, otherMeals: other, conflicts: found, notice: notice, unread: s.unread, nobodyRead: s.nobodyRead)
        return false
    }

    public func confirmPick() async -> Bool {
        guard let c = confirm else { return false }
        confirm = nil
        return await use(c.dish)
    }

    public func cancelPick() { confirm = nil }

    private func use(_ dish: Dish) async -> Bool {
        guard let s = current else { return false }
        guard let adjustment = s.adjustment else { return await update(MealChange(Slot(date, mealSlot), recipeId: dish.recipeId), .mealSaved) }
        if dish.recipeId == adjustment.meal.recipeId { update { $0.adjustment?.reset() } } else { await ask(adjustment.swapInput(dish.recipeId), keep: []) }
        await loadInfo()
        return false
    }

    /// Saves and goes back; `changes` carries "Refeição salva." to the week. Unchanged, it only goes back (as the web).
    public func save() async -> Bool {
        guard let s = current, let adjustment = s.adjustment, !previewing else { return false }
        guard let change = adjustment.change(s.table.members) else { return true }
        return await update(change, .mealSaved)
    }

    public func clear() async -> Bool { await update(MealChange(Slot(date, mealSlot)), .mealCleared) }

    private func update(_ change: MealChange, _ notice: MenuNotice) async -> Bool {
        guard let s = current else { return false }
        let ok = await run { try await useCases.update(s.context, menuId: s.menuId, change) }
        if ok { changes.changed(notice) }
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
        MenuRules.weekDays(MenuRules.mondayOf(date)).filter { $0 != date || repeatInto != mealSlot }
    }

    public func toggleRepeatDay(_ day: MenuDay) {
        if repeatDays.contains(day) { repeatDays.removeAll { $0 == day } } else { repeatDays = (repeatDays + [day]).sorted() }
    }

    /// The ticked days that the chosen meal still allows.
    public var pickedDays: [MenuDay] { repeatDays.filter(repeatOptions.contains) }

    @discardableResult
    public func repeatMeal() async -> MenuNotice? {
        guard let s = current, let meal = s.adjustment?.meal, !pickedDays.isEmpty else { return nil }
        let dates = pickedDays, into = repeatInto
        let ok = await run { try await useCases.repeatMeal(s.context, menuId: s.menuId, meal: meal, into: into, dates: dates) }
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

/// Any dish of the family, the meal's own first (DEC-104 item 5), filtered by name from 2 characters.
func dishOptions(_ dishes: [Dish], for meal: Meal, search: String) -> [Dish] {
    func norm(_ s: String) -> String { s.folding(options: [.diacriticInsensitive, .caseInsensitive], locale: nil) }
    let q = norm(search.trimmingCharacters(in: .whitespaces))
    return dishes.filter { q.count < 2 || norm($0.name).contains(q) }.sorted { a, b in
        a.serves(meal) != b.serves(meal) ? a.serves(meal) : a.name.compare(b.name, locale: MFmt.locale) == .orderedAscending
    }
}
