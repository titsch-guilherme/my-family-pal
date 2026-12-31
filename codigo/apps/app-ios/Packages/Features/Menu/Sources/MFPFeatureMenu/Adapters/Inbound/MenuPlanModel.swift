import Foundation
import Observation

/// "Montar passo a passo" (prototype Cardapio, states montarInicio to montarSubstituir): the week and the meals to plan, a
/// step for each day and the summary that creates the draft. The choices stay on the device at each change.
/// RF-ALI-CARDAPIO-016, -017 and RN-ALI-CARDAPIO-021, -022.
@Observable @MainActor
public final class MenuPlanModel: MenuCommandModel {
    public enum Step: Hashable, Sendable { case start, day(MenuDay), summary }
    public enum Sheet: Hashable, Sendable { case all, copy, repeatMeal(Meal) }
    /// "Completar com o app", on screen until its phrases are over.
    public enum Waiting: Sendable { case running, ready }

    public struct State: Equatable, Sendable {
        public var context: MenuContext
        public var today: MenuDay
        public var weekStart: MenuDay
        public var step = Step.start
        public var plan: PlanDraft?
        /// Ticked in the first step.
        public var meals = PlanDraft.firstMeals
        /// The menu the week already has: in the current week, the first day copies from its days before.
        public var menu: Load<WeeklyMenu?> = .loading
        public var lastWeek: [MenuMeal] = []
        /// Empty until everyone's is read: the names of some would leave somebody out (DIV-2582).
        public var restrictions: [MemberRestrictions] = []
        public var targets: [String: MacroTargets] = [:]
        public var days: [MenuDay] { MenuRules.planDays(weekStart, today: today) }
    }

    /// `.ready(nil)`: planning is up to the adults, and a week that is over is only for consulting (C13).
    public private(set) var state: Load<State?> = .loading
    public private(set) var dishes: Load<[Dish]> = .loading
    /// What the service answered for each question of this plan.
    public private(set) var answers: [PreviewInput: DayPreview] = [:]
    public private(set) var previewError: ActionError?
    public private(set) var completeError: ActionError?
    public var waiting: Waiting?
    /// The week got a menu, or already had one: "Criar cardápio" asks before replacing it.
    public var replacing = false
    public var sheet: Sheet?
    /// The open meal the person tapped; else, the first one.
    private var picked: Meal?
    public var repeatDays: [MenuDay] = []
    /// Days that already have another choice, waiting for "Manter" or "Trocar".
    public private(set) var repeatConflicts: [MenuDay] = []
    /// The day on screen as last answered: its amounts stay while the new ones are calculated.
    @ObservationIgnored private var lastOfDay: DayPreview?

    private let firstWeek: MenuDay
    private let resume: Bool

    public init(weekStart: MenuDay, resume: Bool = false, useCases: MenuUseCases, changes: MenuChanges) {
        firstWeek = weekStart; self.resume = resume
        super.init(useCases: useCases, changes: changes)
    }

    public var content: State? { state.value ?? nil }
    public var plan: PlanDraft? { content?.plan }
    /// The week on screen, for the menu to open on it.
    public var weekStart: MenuDay { content?.weekStart ?? firstWeek }

    private func update(_ change: (inout State) -> Void) {
        guard var s = content else { return }
        change(&s)
        state = .ready(s)
    }

    // MARK: Loading

    public func load() async {
        guard state == .loading else { return }
        await loadAll()
    }

    public func retry() async { state = .loading; await loadAll() }

    private func loadAll() async {
        do {
            let ctx = try await useCases.context()
            let today = useCases.today()
            guard ctx.canEdit, !MenuRules.isPastWeek(firstWeek, today: today) else { state = .ready(nil); return }
            state = .ready(State(context: ctx, today: today, weekStart: firstWeek))
            await loadWeek()
            if resume, let s = content, let plan = s.plan { update { $0.step = plan.nextDay(s.days).map(Step.day) ?? .summary } }
            await loadDishes()
            let restrictions = await useCases.restrictionsOfEveryone(ctx) ?? []
            update { $0.restrictions = restrictions }
            let targets = await useCases.targets(ctx)
            update { $0.targets = targets }
        } catch {
            state = .failed(asMenuError(error))
        }
    }

    private func loadWeek() async {
        guard let s = content else { return }
        let plan = await useCases.plan(s.context, s.weekStart)
        guard content?.weekStart == s.weekStart else { return }
        update { $0.plan = plan; $0.meals = plan?.meals ?? PlanDraft.firstMeals }
        await reviewPlan()
        let menu: Load<WeeklyMenu?>
        do { menu = .ready(try await useCases.week(s.context, s.weekStart)) } catch { menu = .failed(asMenuError(error)) }
        let last = (try? await useCases.week(s.context, s.weekStart.adding(weeks: -1))) ?? nil
        guard content?.weekStart == s.weekStart else { return }
        update { $0.menu = menu; $0.lastWeek = last?.meals ?? [] }
    }

    public func loadDishes() async {
        guard let s = content, dishes.value == nil else { return }
        dishes = .loading
        do { dishes = .ready(try await useCases.dishes(s.context)) } catch { dishes = .failed(asMenuError(error)) }
        await reviewPlan()
    }

    /// C12: only on coming back to a plan. While it is made, the service says which dish is gone (`unavailable`).
    private func reviewPlan() async {
        guard let plan, let dishes = dishes.value else { return }
        let valid = plan.with(catalog: dishes)
        if valid != plan { await keep(valid) }
    }

    /// On screen and on the device.
    private func keep(_ plan: PlanDraft) async {
        guard let s = content else { return }
        var next = plan
        next.savedOn = s.today
        update { $0.plan = next }
        await useCases.keep(s.context, next)
    }

    // MARK: Steps

    public func canGoWeek(_ weekStart: MenuDay) -> Bool { content.map { !MenuRules.isPastWeek(weekStart, today: $0.today) } ?? false }

    public func goWeek(_ weekStart: MenuDay) async {
        guard canGoWeek(weekStart) else { return }
        update { $0.weekStart = weekStart; $0.plan = nil; $0.menu = .loading; $0.lastWeek = [] }
        await loadWeek()
    }

    public func toggle(_ meal: Meal) { update { if $0.meals.contains(meal) { $0.meals.removeAll { $0 == meal } } else { $0.meals = ($0.meals + [meal]).sorted() } } }

    public func begin() async {
        guard let s = content, !s.meals.isEmpty else { return }
        var plan = s.plan ?? PlanDraft(weekStart: s.weekStart, meals: s.meals, savedOn: s.today)
        plan.meals = s.meals
        await keep(plan)
        go(plan.nextDay(s.days).map(Step.day) ?? .summary)
    }

    public func go(_ step: Step) {
        picked = nil
        lastOfDay = nil
        previewError = nil
        completeError = nil
        error = nil
        update { $0.step = step }
    }

    private var stepIndex: Int? {
        guard let s = content else { return nil }
        return switch s.step {
        case .start: nil
        case .day(let d): s.days.firstIndex(of: d)
        case .summary: s.days.count
        }
    }

    public func go(index: Int) {
        guard let days = content?.days else { return }
        go(index < days.count ? .day(days[index]) : .summary)
    }

    public func next() { if let i = stepIndex { go(index: i + 1) } }

    /// False on the first step: the screen is over.
    public func back() -> Bool {
        guard let i = stepIndex else { return false }
        if i > 0 { go(index: i - 1) } else { go(.start) }
        return true
    }

    // MARK: A day

    public var day: MenuDay? { if case .day(let d) = content?.step { d } else { nil } }

    /// The meal that shows the suggestions.
    public var openMeal: Meal? {
        guard let day, let open = plan?.openMeals(day) else { return nil }
        return picked.flatMap { open.contains($0) ? $0 : nil } ?? open.first
    }

    private func input(_ date: MenuDay, suggestFor: Meal? = nil) -> PreviewInput? {
        guard let s = content, let plan = s.plan else { return nil }
        return PreviewInput(date: date, choices: plan.toSend(s.days), includeLateSnack: plan.meals.contains(.lateSnack), suggestFor: suggestFor)
    }

    /// The questions of the step on screen.
    public var questions: [PreviewInput] {
        switch content?.step {
        case .day(let d): [input(d, suggestFor: openMeal)].compactMap { $0 }
        case .summary: content?.days.compactMap { input($0) } ?? []
        default: []
        }
    }

    /// Asks what is not answered yet; a new choice cancels it and asks again.
    public func loadPreviews() async {
        guard let ctx = content?.context else { return }
        let missing = questions.filter { answers[$0] == nil }
        previewError = nil
        let useCases = self.useCases
        await withTaskGroup(of: (PreviewInput, Result<DayPreview, any Error>).self) { group in
            for q in missing {
                group.addTask { do { return (q, .success(try await useCases.preview(ctx, q))) } catch { return (q, .failure(error)) } }
            }
            for await (q, answer) in group {
                if Task.isCancelled { return }
                switch answer {
                case .success(let preview): answers[q] = preview
                case .failure(let e): previewError = ActionError(e)
                }
            }
        }
        if Task.isCancelled { return }
        if let day, let q = questions.first, let answer = answers[q], answer.date == day { lastOfDay = answer }
        // C12: a dish that left the catalog in the middle of the plan opens its meal again.
        if let plan {
            let lost = questions.flatMap { answers[$0]?.unavailable ?? [] }.filter { plan.dish($0.date, $0.meal) != nil }
            if !lost.isEmpty { await keep(plan.reopening(lost)) }
        }
    }

    /// What is known of the day on screen.
    public var preview: DayPreview? { questions.first.flatMap { answers[$0] } ?? lastOfDay }
    /// Every meal is chosen and the amounts on screen are of these choices: only then the day can say "Meta atendida".
    public var isDayCalculated: Bool {
        guard let day, let plan, plan.isReady(day), let q = questions.first else { return false }
        return answers[q] != nil
    }
    /// Nil while they are being calculated.
    public var suggestions: [Suggestion]? { openMeal == nil ? nil : questions.first.flatMap { answers[$0]?.suggestions } }
    /// The amounts of a chosen meal.
    public func planned(_ meal: Meal) -> MenuMeal? {
        guard let day, let id = plan?.dish(day, meal) else { return nil }
        return preview?.meals.first { $0.meal == meal && $0.recipeId == id }
    }

    public func coverage(_ date: MenuDay) -> [Coverage] { input(date).flatMap { answers[$0]?.coverage } ?? [] }
    public func dish(_ id: String?) -> Dish? { dishes.value?.first { $0.recipeId == id } }

    public func open(_ meal: Meal) { picked = meal }

    /// `recipeId` nil: "Não planejar".
    public func choose(_ meal: Meal, _ recipeId: String?) async {
        guard let day, let plan else { return }
        sheet = nil
        picked = nil
        await keep(plan.accepting(dish(recipeId)).choosing([MealChoice(day, meal, recipeId)]))
    }

    public func swap(_ meal: Meal) async {
        guard let day, let plan else { return }
        picked = meal
        await keep(plan.reopening([Slot(day, meal)]))
    }

    public var copySource: CopySource? {
        guard let s = content, let day, let plan, dishes.value != nil else { return nil }
        return CopySource(plan, day, days: s.days, before: s.lastWeek + ((s.menu.value ?? nil)?.meals ?? [])) { dish($0) != nil }
    }

    public func copyDay() async {
        guard let day, let plan, let source = copySource else { return }
        sheet = nil
        picked = nil
        await keep(source.meals.reduce(plan.copyingDay(day, from: source)) { $0.accepting(dish($1.recipeId)) })
    }

    public func openRepeat(_ meal: Meal) {
        repeatDays = []
        repeatConflicts = []
        sheet = .repeatMeal(meal)
    }

    public func toggleRepeatDay(_ day: MenuDay) {
        if repeatDays.contains(day) { repeatDays.removeAll { $0 == day } } else { repeatDays = (repeatDays + [day]).sorted() }
    }

    /// C06: a day with another choice asks before losing it.
    public func repeatMeal() async {
        guard case .repeatMeal(let meal) = sheet, let day, let plan, let id = plan.dish(day, meal), !repeatDays.isEmpty else { return }
        repeatConflicts = plan.conflicts(meal, id, repeatDays)
        if repeatConflicts.isEmpty { await repeatMeal(replacing: true) }
    }

    /// `replacing` false ("Manter"): the days with another choice keep it.
    public func repeatMeal(replacing: Bool) async {
        guard case .repeatMeal(let meal) = sheet, let day, let plan, let id = plan.dish(day, meal) else { return }
        let dates = repeatDays.filter { replacing || !repeatConflicts.contains($0) }
        cancelRepeat()
        await keep(plan.choosing(dates.map { MealChoice($0, meal, id) }))
    }

    public func cancelRepeat() { sheet = nil; repeatConflicts = [] }

    // MARK: The week

    /// C07: keeps every choice, and brings the ones that are missing.
    public func complete() async {
        guard waiting == nil, let s = content, let plan = s.plan, let first = s.days.first else { return }
        completeError = nil
        waiting = .running
        let input = PreviewInput(date: first, choices: plan.toSend(s.days), includeLateSnack: plan.meals.contains(.lateSnack), complete: true)
        do {
            let done = try await useCases.preview(s.context, input)
            let now = plan.reopening(done.unavailable.filter { plan.dish($0.date, $0.meal) != nil })
            await keep(now.choosing(done.completed.filter { c in
                c.recipeId != nil && plan.meals.contains(c.meal) && s.days.contains(c.date) && now.choice(c.date, c.meal) == nil
            }))
            waiting = .ready
        } catch {
            waiting = nil
            completeError = ActionError(error)
        }
    }

    public func finishCompleting() {
        waiting = nil
        go(.summary)
    }

    /// Nothing chosen, or only in meals that left the plan: there is no menu to create.
    public var canCreate: Bool {
        guard let s = content, let plan = s.plan, s.menu != .loading else { return false }
        return plan.toSend(s.days).contains { $0.recipeId != nil }
    }

    /// A week with a menu asks first. True: the draft is made, and the screen is over.
    public func create() async -> Bool {
        if case .ready(.some) = content?.menu { replacing = true; return false }
        return await create(replaceExisting: false)
    }

    public func create(replaceExisting: Bool) async -> Bool {
        guard let s = content, let plan = s.plan else { return false }
        let ok = await run {
            _ = try await useCases.generate(s.context, s.weekStart, replaceExisting: replaceExisting, includeLateSnack: plan.meals.contains(.lateSnack),
                                            choices: plan.toSend(s.days))
        }
        replacing = !ok && error?.code == "menu-exists"
        if !ok, let code = error?.code, code != "menu-exists", code != "network" {
            // C12: a dish deleted after its day was calculated. The answers kept would say it is still there.
            answers = [:]
            await loadPreviews()
        }
        guard ok else { return false }
        await useCases.forgetPlan(s.context, s.weekStart)
        changes.changed(.planCreated(s.weekStart))
        return true
    }
}
