import Foundation
import MFPCommon
import MFPNetworking
import Observation

// Screen state (UDF) of the food catalog screens (Alimentos prototype), as the Android `FoodsViewModels`. After each
// command the screens reload now and again after ~1 s (the projections are eventually consistent, 03-cqrs-e-eventos).
// The models carry no text: the views build the sentences from the catalog (`T`).

public enum Load<Value: Equatable & Sendable>: Equatable, Sendable {
    case loading
    case ready(Value)
    case failed(FoodsError)
    public var value: Value? { if case .ready(let v) = self { v } else { nil } }
}

/// Messages shown once after an action (Snackbar), built in the view from the catalog.
public enum FoodsNotice: Equatable, Sendable {
    case addedToFamily(String)
    case saved
    case deleted
    case measureAdded
    case allergensSaved
    case menuMealsSaved
    case itemRemoved
    case entryRestored
    case plannedLogged(meal: Meal, recipe: String, amount: String)
    case copied(count: Int, meal: Meal)
    /// A food registered from "Cadastrar com este código" (RF-ALI-ALIMENTO-008); "Adicionar alimento" takes it.
    case createdWithCode(String)
    case targetsSaved
    case targetsRemoved
    case restrictionsSaved
    /// "Pão italiano registrado no café da manhã." or "2 itens registrados no café da manhã."
    case logged(count: Int, name: String?, meal: Meal)
    /// "Registrar" was left and nothing entered the diary: a restriction to check first, or a read or the log that failed
    /// (RN-ALI-DIARIO-024). `name`: of the only item.
    case notLoggedRestriction(count: Int, name: String?)
    case notLogged(count: Int, name: String?)
    /// "Desfazer" tapped away from the diary, and refused.
    case refused(ActionError)
    /// A change tapped offline (RN-ALI-DIARIO-019): "Sem conexão. Tente quando estiver online"; nothing is queued.
    case offline
}

/// A refused command: the problem+json `code` (or `network`) and what the refusal names.
public struct ActionError: Equatable, Sendable {
    public let code: String
    public let details: [String]
    public init(_ code: String, details: [String] = []) { self.code = code; self.details = details }
    init(_ e: Error) {
        let f = asFoodsError(e)
        switch f.kind {
        case .network: self.init("network")
        case .conflict: self.init(f.code ?? "conflict", details: f.details)
        default: self.init(f.code ?? "unknown")
        }
    }
}

/// Screens stacked over a Food section.
public enum FoodsScreen: Hashable, Sendable {
    case detail(String)
    case create(barcode: String?)
    case edit(String)
    case measures(String)
    case allergens(String)
    /// "Usar no cardápio" (RF-ALI-ALIMENTO-019), also of a base food.
    case menuMeals(String)
    /// "Ler código de barras" from the list (RF-ALI-ALIMENTO-002, -008).
    case barcode
    /// The family's shopping list, opened from this section (RF-ALI-COMPRAS-008). The app gives the screen.
    case shopping
    // Diary (RF-ALI-DIARIO-*)
    case add(meal: Meal?)
    /// Adicionar alimento with the recipe of "Registrar no diário" in "Quanto?" (RF-ALI-RECEITA-002).
    case logRecipe(String)
    case meal(Meal)
    /// "Alterar registro" of one entry of the day on screen (RF-ALI-DIARIO-008).
    case editEntry(String)
    case nutrients
    case targets
    case targetsEdit
    case targetsCalculate
    case targetsHistory
    /// "Alimentos do dia a dia" (RF-ALI-MACRO-013).
    case targetsDaily
    case restrictions
    case restrictionsDiet
    case restrictionsAllergies
}

/// What the food screens share: the change counter (a screen under the one that changed reloads), the message the next
/// visible screen shows ("Alimento salvo." after going back), and the diary's member and day.
@Observable @MainActor
public final class FoodsChanges {
    public private(set) var version = 0
    public var notice: FoodsNotice?
    /// Whose diary and which day (RF-ALI-DIARIO-001, -002).
    public var memberId: String?
    public var date: DiaryDay?
    /// What was "today" when `date` was shown.
    private var dateToday: DiaryDay?
    func show(_ date: DiaryDay, today: DiaryDay) { self.date = date; dateToday = today }
    /// The day someone chose to see; nil when it was only the today of then, which is no longer one for who starts now
    /// (RN-ALI-CARDAPIO-028).
    func chosenDate(today: DiaryDay) -> DiaryDay? { date == dateToday && date != today ? nil : date }
    /// "Ajustar" of a suggested target: "Alterar meta" opens with it instead of the target in force (RF-ALI-MACRO-010).
    public var draftTargets: Targets?
    /// What ended after its screen was left, said on whatever screen the person is on (RN-ALI-DIARIO-024).
    public struct Said: Equatable, Sendable {
        let id: Int
        public let notice: FoodsNotice
        /// Whose diary and which day it was about.
        public let memberId: String
        public let date: DiaryDay
        /// Its action is "Desfazer", and not "Ver diário".
        public let undoes: Bool
        /// Something entered the diary.
        public var logged: Bool {
            switch notice {
            case .logged, .plannedLogged: true
            default: false
            }
        }
    }
    public private(set) var said: Said?
    private var saidCount = 0
    private var saidUndo: (@MainActor () async -> Void)?
    /// The last "Desfazer" of what was said (the tests wait for it).
    @ObservationIgnored private(set) var undoing: Task<Void, Never>?
    /// "Registrar tudo" left before it ended: its meal is not offered again meanwhile, or it could enter twice.
    private(set) var plannedGoingOn: [PlannedTrip] = []
    func goesOn(_ t: PlannedTrip) { plannedGoingOn.append(t) }
    func ended(_ t: PlannedTrip) { plannedGoingOn.removeAll { $0 === t } }
    func isGoingOn(_ meal: Meal, memberId: String, date: DiaryDay) -> Bool {
        plannedGoingOn.contains { $0.meal == meal && $0.day.memberId == memberId && $0.day.date == date }
    }
    private struct PlannedMealOfDay: Hashable { let memberId: String, date: DiaryDay, meal: Meal }
    /// The `version` from which a diary shows each meal logged from the menu: one read before it still has the meal as planned.
    private var plannedLoggedAt: [PlannedMealOfDay: Int] = [:]
    /// Call it before `changed()`.
    func logged(_ t: PlannedTrip) { plannedLoggedAt[PlannedMealOfDay(memberId: t.day.memberId, date: t.day.date, meal: t.meal)] = version + 1 }
    /// The diary read at `readAt` does not show yet what was logged of this meal.
    func isLoggedAfter(_ readAt: Int, _ meal: Meal, memberId: String, date: DiaryDay) -> Bool {
        (plannedLoggedAt[PlannedMealOfDay(memberId: memberId, date: date, meal: meal)] ?? 0) > readAt
    }
    /// How many times a notice asked for the day it speaks of: the diary goes to it, whatever is open over it.
    public private(set) var dayAsks = 0
    /// Counts the accounts that left: what one asked for is not done nor told once it is gone.
    private(set) var signOuts = 0
    /// How many times the member on screen turned out to have left the family (DIV-2148).
    public private(set) var departures = 0
    nonisolated public init() {}

    /// The member on screen left the family: the diary goes back to the user, and nothing made for that member stays.
    func memberLeft(own: String) {
        memberId = own
        draftTargets = nil
        departures += 1
    }

    public func changed(_ notice: FoodsNotice? = nil) {
        version += 1
        if let notice { self.notice = notice }
    }

    /// Nobody is on the screen that asked: the app says it.
    func say(_ notice: FoodsNotice, memberId: String, date: DiaryDay, undo: (@MainActor () async -> Void)? = nil) {
        saidCount += 1
        saidUndo = undo
        let now = Said(id: saidCount, notice: notice, memberId: memberId, date: date, undoes: undo != nil)
        if now.logged { version += 1 }
        said = now
    }

    /// "Desfazer" of what was said: once, and only while it is the last thing said to this account.
    public func undo(_ s: Said) {
        guard s == said, let undo = saidUndo else { return }
        saidUndo = nil
        undoing = Task { await undo() }
    }

    /// "Ver diário" of what was said: the day and the person of the log, and not the ones on screen.
    public func view(_ s: Said) { view(memberId: s.memberId, date: s.date) }
    func view(memberId: String, date: DiaryDay) {
        self.memberId = memberId
        self.date = date
        // Chosen, and not "today", also when the day turned since the log.
        dateToday = nil
        dayAsks += 1
    }

    public func take() -> FoodsNotice? { defer { notice = nil }; return notice }

    /// The person left the account: nothing of theirs passes to the next one (DIV-1995).
    func signedOut() {
        memberId = nil
        date = nil
        dateToday = nil
        draftTargets = nil
        notice = nil
        said = nil
        saidUndo = nil
        plannedGoingOn = []
        plannedLoggedAt = [:]
        signOuts += 1
        version += 1
    }
}

/// The stack of one Food section (Diário or Alimentos).
@Observable @MainActor
public final class FoodsFlow {
    public var stack: [FoodsScreen] = [] { didSet { if stack.isEmpty { asked = false } } }
    /// Another section opened the form or the reader and waits for the food. Leaving it for the catalog ends the request (DIV-1305).
    var asked = false
    /// Closing the screen now goes back to the section that asked: the form or the reader it opened, or the form with the code
    /// that took the reader's place (RF-ALI-RECEITA-013 C03).
    var answersRequest: Bool {
        guard asked, stack.count == 1 else { return false }
        return switch stack[0] {
        case .create, .barcode: true
        default: false
        }
    }
    public init(stack: [FoodsScreen] = []) { self.stack = stack }
    public var screen: FoodsScreen? { stack.last }
    public func push(_ s: FoodsScreen) { stack.append(s) }
    public func pop() { _ = stack.popLast() }
    /// Pops only while `s` is still on top: a save that ends after the person went back closes nothing else (review of PR 402).
    public func pop(_ s: FoodsScreen) { if stack.last == s { pop() } }
    /// Swaps the screen on top (the reader gives way to the food found or the form with the code).
    /// In one change: an empty stack in between would end the request of who opened the reader.
    public func replace(_ s: FoodsScreen) { stack = stack.dropLast() + [s] }
    /// Back to the screen under this one that says, and lets choose, whose data it is: Meta, Dieta e alergias, or the diary.
    public func popToMemberChoice() {
        guard let i = stack.lastIndex(where: { $0 == .targets || $0 == .restrictions }) else { return stack = [] }
        stack = Array(stack[...i])
    }
}

/// The second read after a change, once the projection had time to catch up (eventual consistency, as on Android).
@MainActor
func rereadLater(after delay: Duration, _ reload: @escaping @MainActor () async -> Void) -> Task<Void, Never> {
    Task { @MainActor in
        try? await Task.sleep(for: delay)
        if !Task.isCancelled { await reload() }
    }
}

/// Shared runner of the catalog models: one command at a time, the failure kept for the view.
@Observable @MainActor
public class FoodsCommandModel {
    public private(set) var busy = false
    public var error: ActionError?
    public let useCases: FoodsUseCases
    public let changes: FoodsChanges
    /// The second read after a change (tests await it) and its wait.
    var rereadTask: Task<Void, Never>?
    var rereadDelay: Duration = .seconds(1)

    init(useCases: FoodsUseCases, changes: FoodsChanges) { self.useCases = useCases; self.changes = changes }

    public func clearError() { error = nil }

    /// Counts the commands: one that was let go no longer holds the buttons.
    private var runs = 0
    /// The command on its way goes on by itself: the screen takes the next one.
    func letGo() { runs += 1; busy = false }

    /// Runs `block`; a failure becomes `error` unless `handled` takes it. Returns whether it succeeded.
    @discardableResult
    func run(_ block: () async throws -> Void, handled: (ActionError) -> Bool = { _ in false }) async -> Bool {
        guard !busy else { return false }
        busy = true
        error = nil
        runs += 1
        let mine = runs
        defer { if mine == runs { busy = false } }
        do {
            try await block()
            return true
        } catch {
            let e = ActionError(error)
            if !handled(e) { self.error = e }
            return false
        }
    }

    /// Reload now and again after ~1 s (eventual consistency).
    func reloadTwice(_ reload: @escaping @MainActor () async -> Void) {
        Task { @MainActor in
            await reload()
            try? await Task.sleep(for: .seconds(1))
            await reload()
        }
    }
}

// MARK: - List

/// Category chips of the list, as in the approved prototype (DEC-071).
let categoryChips = ["bread-and-bakery", "fruits", "dairy", "poultry", "beverages"]

/// RF-ALI-ALIMENTO-001, -012, -015: the family's foods, then the base, with search and category chips.
@Observable @MainActor
public final class FoodsListModel {
    public struct Results: Equatable, Sendable {
        public var items: [FoodSummary]
        public var nextCursor: String?
        public var loadingMore = false
        public var family: [FoodSummary] { items.filter { $0.source == .family } }
        public var base: [FoodSummary] { items.filter { $0.source == .base } }
    }

    public struct State: Equatable, Sendable {
        public var context: FoodsContext
        public var text = ""
        public var category = ""
        public var results: Load<Results> = .loading
        /// Ids of the foods the user marked, with the badge on the list too (DEC-740, DIV-304).
        public var favorites: Set<String> = []
        public var searching: Bool { !FoodsUseCases.searchText(text).isEmpty }
        /// "A família ainda não cadastrou alimentos": no search, no category and no family food (RF-ALI-ALIMENTO-015).
        public var emptyFamily: Bool { !searching && category.isEmpty && results.value?.family.isEmpty == true }
    }

    public private(set) var state: Load<State> = .loading
    /// What is typed and chosen while the family still loads: the first search uses it.
    private(set) var openingText = ""
    private(set) var openingCategory = ""
    /// What the search field and the chips show, also before the list arrives.
    var shownText: String { current?.text ?? openingText }
    var shownCategory: String { current?.category ?? openingCategory }
    /// The pending typed search (tests await it).
    var searchTask: Task<Void, Never>?
    private var seenVersion: Int
    /// The search and the category the results on screen answer: a reload of the same ones keeps them meanwhile.
    private var answered: (text: String, category: String)?
    public let useCases: FoodsUseCases
    public let changes: FoodsChanges
    /// Debounce of the typed search (RF-ALI-ALIMENTO-001); tests set 0.
    var debounce: Duration = .milliseconds(300)
    /// The second read after a change (tests await it) and its wait.
    var rereadTask: Task<Void, Never>?
    var rereadDelay: Duration = .seconds(1)

    public init(useCases: FoodsUseCases, changes: FoodsChanges) {
        self.useCases = useCases; self.changes = changes; seenVersion = changes.version
    }

    var current: State? { state.value }

    /// On appearing: the first load, or a reload when something changed under another screen. The change counts as seen
    /// only once read: after a read that failed, or was cancelled by leaving the screen, the next time reads it again.
    public func load() async {
        guard let s = current else { return await loadContext() }
        let version = changes.version
        let changed = version != seenVersion
        guard changed || s.results == .loading else { return }
        if await search(s, debounced: false) { seenVersion = version }
        guard changed else { return }
        rereadTask?.cancel()
        rereadTask = rereadLater(after: rereadDelay) { [weak self] in await self?.reread() }
    }

    public func retry() async { if let s = current { await search(s, debounced: false) } else { await loadContext() } }

    /// Same search again with the results kept on screen; a failure or more pages loaded meanwhile leave them as they are.
    private func reread() async {
        guard let s = current, let shown = s.results.value else { return }
        guard let page = try? await useCases.search(s.context, text: s.text, category: s.category.isEmpty ? nil : s.category) else { return }
        guard var now = current, sameSearch(now, s), now.results.value == shown else { return }
        now.results = .ready(Results(items: page.items, nextCursor: page.nextCursor))
        state = .ready(now)
    }

    private func loadContext() async {
        state = .loading
        do {
            let context = try await useCases.context()
            await search(State(context: context, text: openingText, category: openingCategory), debounced: false)
            await loadFavorites(context)
        } catch {
            if !Task.isCancelled { state = .failed(asFoodsError(error)) }
        }
    }

    private func loadFavorites(_ context: FoodsContext) async {
        guard let quick = try? await useCases.favorites(context, member: context.memberId) else { return }
        let ids = Set(quick.favorites.filter { $0.itemKind == .food }.map(\.itemId))
        if var s = current { s.favorites = ids; state = .ready(s) }
    }

    public func setText(_ text: String) {
        guard var s = current else {
            openingText = text
            return
        }
        let same = FoodsUseCases.searchText(text) == FoodsUseCases.searchText(s.text)
        s.text = text
        if same { state = .ready(s) } else { searchTask?.cancel(); searchTask = Task { _ = await search(s, debounced: true) } }
    }

    public func setCategory(_ category: String) async {
        guard var s = current else {
            openingCategory = openingCategory == category ? "" : category
            return
        }
        s.category = s.category == category ? "" : category
        await search(s, debounced: false)
    }

    public func loadMore() async {
        guard var s = current, var r = s.results.value, let cursor = r.nextCursor, !r.loadingMore else { return }
        r.loadingMore = true
        s.results = .ready(r)
        state = .ready(s)
        let page = try? await useCases.search(s.context, text: s.text, category: s.category.isEmpty ? nil : s.category, cursor: cursor)
        // A reload that answered meanwhile starts over from the first page.
        guard var now = current, let shown = now.results.value, shown.loadingMore else { return }
        now.results = .ready(page.map { Results(items: shown.items + $0.items, nextCursor: $0.nextCursor) } ?? { var x = shown; x.loadingMore = false; return x }())
        state = .ready(now)
    }

    /// Same words and category: "i" and an empty field ask for the same list, so its answer serves both (DIV-1174).
    private func sameSearch(_ a: State, _ b: State) -> Bool {
        FoodsUseCases.searchText(a.text) == FoodsUseCases.searchText(b.text) && a.category == b.category
    }

    /// Whether the answer arrived and is on screen.
    @discardableResult
    private func search(_ next: State, debounced: Bool) async -> Bool {
        let text = FoodsUseCases.searchText(next.text)
        // Data already shown is never covered (RN-APP-DADOS-007): the last results stay while typing and while the same
        // search is read again, even if that read fails; a new category shows the skeleton.
        let reload = !debounced && next.results.value != nil && answered.map { $0.text == text && $0.category == next.category } == true
        var shown = next
        if !debounced && !reload { shown.results = .loading }
        state = .ready(shown)
        if debounced {
            try? await Task.sleep(for: debounce)
            if Task.isCancelled { return false }
        }
        let result: Load<Results>
        do {
            let page = try await useCases.search(next.context, text: next.text, category: next.category.isEmpty ? nil : next.category)
            result = .ready(Results(items: page.items, nextCursor: page.nextCursor))
        } catch {
            result = .failed(asFoodsError(error))
        }
        if Task.isCancelled { return false }
        var now = current ?? next
        guard sameSearch(now, next) else { return false }
        if reload, result.value == nil { return false }
        answered = (text, next.category)
        now.results = result
        state = .ready(now)
        return result.value != nil
    }
}

// MARK: - Detail

/// Choice of 100 g / 100 mL among the measures of a base item (RF-ALI-ALIMENTO-004 C01).
let grams100 = "per-100"

/// RF-ALI-ALIMENTO-003, -004, -007, -009, -013, -014; RF-ALI-RESTRICAO-006: base read only, family with actions.
@Observable @MainActor
public final class FoodDetailModel: FoodsCommandModel {
    public struct Content: Equatable, Sendable {
        public let context: FoodsContext
        public let food: FoodDetail
        public var chosen: String?
        public var alreadyInFamily = false
        /// The user's own restrictions, for the warnings of RF-ALI-RESTRICAO-005 C01.
        public var restrictions: DietaryRestrictions?
        public var family: Bool { food.source == .family }
        /// A family food with nothing marked: "Alérgenos não informados" (RF-ALI-RESTRICAO-005 C03, DEC-115).
        /// Open Food Facts may know the diet and say nothing of the allergens (RF-ALI-ALIMENTO-020 C03).
        public var allergensMissing: Bool { food.allergens.isEmpty && (food.branded || (family && food.notForDiets.isEmpty)) }
        public var canEdit: Bool { context.canEdit }
        /// "Adicionar ao catálogo da família": a base item, for whoever edits, not yet copied (RF-ALI-ALIMENTO-003 C02, -004 C02).
        public var offersAddToFamily: Bool { !family && canEdit && !alreadyInFamily }
        /// "Mais ações": a family food, for whoever edits (RF-ALI-ALIMENTO-003 C02).
        public var offersMoreActions: Bool { family && canEdit }
        /// Measure the calorie panel shows: the default for a family food, the one picked for a base item.
        public var shownMeasure: Measure? {
            family ? food.defaultMeasure : choiceMeasure(chosen ?? food.defaultMeasure?.measureId ?? grams100) ?? food.defaultMeasure
        }
        public var selectedId: String? { chosen ?? food.defaultMeasure?.measureId }
        public func choiceMeasure(_ id: String) -> Measure? {
            id == grams100 ? Measure("", kind: "serving", name: Fmt.basis(Fmt.unit(food.liquid)), baseAmount: 100) : food.measures.first { $0.measureId == id }
        }
    }

    public let foodId: String
    public private(set) var state: Load<Content> = .loading
    public var sheet = false
    public var confirmDelete = false
    private var seenVersion: Int

    public init(foodId: String, useCases: FoodsUseCases, changes: FoodsChanges) {
        self.foodId = foodId; seenVersion = changes.version
        super.init(useCases: useCases, changes: changes)
    }

    public var content: Content? { state.value }

    public func load() async {
        if content != nil, changes.version == seenVersion { return }
        let quiet = content != nil
        seenVersion = changes.version
        if quiet { reloadTwice { [weak self] in await self?.refresh(quiet: true) } } else { await refresh(quiet: false) }
    }

    public func refresh(quiet: Bool = false) async {
        if !quiet { state = .loading }
        do {
            let context = try await useCases.context()
            let food = try await useCases.food(context, foodId)
            let old = content
            state = .ready(Content(context: context, food: food, chosen: old?.chosen, alreadyInFamily: food.inFamily || old?.alreadyInFamily == true, restrictions: old?.restrictions))
            if old?.restrictions == nil, let r = try? await useCases.restrictions(context, member: context.memberId), var c = content {
                c.restrictions = r
                state = .ready(c)
            }
        } catch {
            let e = asFoodsError(error)
            if !quiet || e.code == "food-not-found" { state = .failed(e) }
        }
    }

    public func choose(_ measureId: String) { guard var c = content else { return }; c.chosen = measureId; state = .ready(c) }

    /// RF-ALI-ALIMENTO-004: adds with the picked measure as default when it is not the item's own default.
    /// "Já está no catálogo da família" replaces the dock instead of an error (C02). Returns true to go back.
    public func addToFamily() async -> Bool {
        guard let c = content else { return false }
        let pick = c.chosen.flatMap { $0 == c.food.defaultMeasure?.measureId ? nil : c.choiceMeasure($0) }
        let measure = pick.map { NewMeasure(kind: $0.kind, baseAmount: $0.baseAmount, name: $0.name, measureId: $0.measureId.isEmpty ? nil : $0.measureId) }
        let ok = await run({ _ = try await useCases.addToFamily(c.context, c.food, measure: measure) }, handled: { [weak self] e in
            guard e.code == "already-in-family" else { return false }
            if var now = self?.content { now.alreadyInFamily = true; self?.state = .ready(now) }
            return true
        })
        if ok { changes.changed(.addedToFamily(c.food.name)) }
        return ok
    }

    /// RF-ALI-ALIMENTO-007. Returns true to go back.
    public func delete() async -> Bool {
        guard let c = content else { return false }
        let ok = await run { try await useCases.delete(c.context, c.food.foodId) }
        if ok { confirmDelete = false; changes.changed(.deleted) }
        return ok
    }
}

// MARK: - Form

/// RF-ALI-ALIMENTO-005, -006, -011, -016, -018: one form for create (per 100, per label serving or by ingredients) and edit.
@Observable @MainActor
public final class FoodFormModel: FoodsCommandModel {
    public struct Content: Equatable, Sendable {
        public let context: FoodsContext
        public let foodId: String?
        public let initial: FoodForm
        public var form: FoodForm
        public var submitted = false
        public var editing: Bool { foodId != nil }
        public var errors: [FormField: FieldError] { form.composite ? form.compositeErrors : form.validate(portuguese: Fmt.pt).errors }
        public var shownErrors: [FormField: FieldError] { submitted ? errors : [:] }
        /// A composite food needs an ingredient (RF-ALI-ALIMENTO-018 C06).
        public var canSave: Bool { !form.composite || !form.ingredients.isEmpty }
    }

    public let foodId: String?
    /// "Cadastrar com este código" fills the code in (RF-ALI-ALIMENTO-008 C01).
    public let barcode: String?
    /// Opened with the code of an ingredient: a product nobody has is registered by its label (RN-ALI-ALIMENTO-024).
    let byLabel: Bool
    public private(set) var state: Load<Content> = .loading
    /// "Adicionar ingrediente" (RF-ALI-ALIMENTO-018), while it is open over the form.
    public private(set) var picker: FoodPickerModel?

    public init(foodId: String?, barcode: String? = nil, byLabel: Bool = false, useCases: FoodsUseCases, changes: FoodsChanges) {
        self.foodId = foodId; self.barcode = barcode; self.byLabel = byLabel
        super.init(useCases: useCases, changes: changes)
    }

    public var content: Content? { state.value }

    public func load() async {
        guard content == nil else { return }
        do {
            let context = try await useCases.context()
            guard context.canEdit else { state = .failed(FoodsError(.forbidden, "adult-required")); return }
            guard let foodId else {
                var form = FoodForm(barcode: barcode ?? "")
                form.perServing = byLabel
                state = .ready(Content(context: context, foodId: nil, initial: form, form: form))
                return
            }
            let food = try await useCases.food(context, foodId)
            guard food.source == .family else { state = .failed(FoodsError(.notFound, "food-not-found")); return }
            let form = FoodForm.from(food)
            state = .ready(Content(context: context, foodId: foodId, initial: form, form: form))
        } catch {
            state = .failed(asFoodsError(error))
        }
    }

    public func edit(_ change: (inout FoodForm) -> Void) {
        guard var c = content else { return }
        var next = c.form
        change(&next)
        if error?.code == "barcode-in-family", next.barcode != c.form.barcode { clearError() }
        c.form = next
        state = .ready(c)
    }

    /// Validates; returns the first field with an error for the view to focus, or saves (`saved` becomes true).
    public private(set) var saved = false
    /// The food just registered or edited, for who asked for it (a recipe being written, DIV-1167).
    public private(set) var savedId: String?

    public func save() async -> FormField? {
        guard var c = content, c.canSave else { return nil }
        c.submitted = true
        state = .ready(c)
        // The serving is typed in oz or fl oz in US and kept in g or mL (RN-ALI-ALIMENTO-011).
        let unit = Fmt.unit(c.form.liquid)
        let stored: @Sendable (Double) -> Double = { FoodUnits.stored($0, unit) }
        let errors = c.form.composite ? c.form.compositeErrors : c.form.validate(portuguese: Fmt.pt, stored: stored).errors
        guard errors.isEmpty else {
            let order: [FormField] = [.name, .servingAmount, .kcal, .carbsG, .proteinG, .fatG, .barcode, .servings, .servingName]
            return order.first { errors[$0] != nil }
        }
        if await run({ savedId = try await useCases.save(c.context, form: c.form, foodId: c.foodId, portuguese: Fmt.pt, stored: stored) }) {
            let code = barcode
            changes.changed(code != nil && c.foodId == nil && c.form.barcode.trimmingCharacters(in: .whitespaces) == code ? .createdWithCode(code!) : .saved)
            saved = true
        }
        return nil
    }

    /// The food being edited is not offered as its own ingredient (RN-ALI-ALIMENTO-020).
    public func pickIngredient() {
        guard let c = content else { return }
        picker = FoodPickerModel(context: c.context, exclude: c.foodId, taken: Set(c.form.ingredients.map(\.foodId)), useCases: useCases,
                                 changes: changes) { [weak self] ingredient in
            if let ingredient { self?.edit { $0.ingredients.append(ingredient) } }
            self?.picker = nil
        }
    }

    public func removeIngredient(_ ingredient: FoodIngredient) { edit { $0.ingredients.removeAll { $0.id == ingredient.id } } }
}

// MARK: - Measures, allergens and menu meals

/// RF-ALI-ALIMENTO-010 C03 (measures) and RF-ALI-RESTRICAO-006 (allergens and diets) of a family food;
/// RF-ALI-ALIMENTO-019 (meals of the generated menu) also of a base one, which is not copied.
@Observable @MainActor
public final class FamilyFoodModel: FoodsCommandModel {
    public struct Content: Equatable, Sendable { public let context: FoodsContext; public let food: FoodDetail }
    public let foodId: String
    public private(set) var state: Load<Content> = .loading
    // Measures form
    public var kind = "serving"
    public var equals = ""
    public var name = ""
    public var submitted = false
    // Allergens form
    public var allergens: Set<String> = []
    public var fits: Set<String> = []
    // "Usar no cardápio"
    public var groups: Set<MenuMealGroup> = []
    private let baseAllowed: Bool
    public private(set) var saved = false

    public init(foodId: String, baseAllowed: Bool = false, useCases: FoodsUseCases, changes: FoodsChanges) {
        self.foodId = foodId; self.baseAllowed = baseAllowed
        super.init(useCases: useCases, changes: changes)
    }

    public var content: Content? { state.value }

    public func load() async {
        guard content == nil else { return }
        await refresh(quiet: false)
        if let f = content?.food { allergens = Set(f.allergens); fits = Self.fitsDiets(f); groups = f.menuGroups }
    }

    private func refresh(quiet: Bool) async {
        do {
            let context = try await useCases.context()
            guard context.canEdit else { state = .failed(FoodsError(.forbidden, "adult-required")); return }
            let food = try await useCases.food(context, foodId)
            state = food.source == .family || baseAllowed ? .ready(Content(context: context, food: food)) : .failed(FoodsError(.notFound, "food-not-found"))
        } catch {
            if !quiet { state = .failed(asFoodsError(error)) }
        }
    }

    public var amountInvalid: Bool { FoodRules.parseDecimal(equals, portuguese: Fmt.pt).map { $0.isNaN || $0 <= 0 } ?? true }
    public var nameMissing: Bool { kind == "custom" && name.trimmingCharacters(in: .whitespaces).isEmpty }

    public enum Field: Sendable { case amount, name }

    /// Adds the measure and stays on the screen with the new line (the snackbar confirms). Returns the field to focus.
    public func addMeasure() async -> Field? {
        submitted = true
        if amountInvalid { return .amount }
        if nameMissing { return .name }
        guard let c = content, let typed = FoodRules.parseDecimal(equals, portuguese: Fmt.pt) else { return nil }
        let value = FoodUnits.stored(typed, Fmt.unit(c.food.liquid))
        if await run({ try await useCases.addMeasure(c.context, foodId: c.food.foodId, kind: kind, amount: value, name: name) }) {
            equals = ""; name = ""; submitted = false
            changes.changed()
            reloadTwice { [weak self] in await self?.refresh(quiet: true) }
        }
        return nil
    }

    public func saveAllergens() async {
        guard let c = content else { return }
        let conflicts = fits.filter { !Self.conflictingAllergens($0, allergens).isEmpty }
        let ordered = Self.allergenIds.filter { allergens.contains($0) }
        let notFor = NutritionNames.diets.map(\.id).filter { !fits.subtracting(conflicts).contains($0) }
        if await run({ try await useCases.setAllergens(c.context, foodId: c.food.foodId, allergens: ordered, notForDiets: notFor) }) {
            changes.changed(.allergensSaved)
            saved = true
        }
    }

    /// RF-ALI-ALIMENTO-019: no group marked takes the food out of the generated menu.
    public func saveMenuMeals() async {
        guard let c = content else { return }
        if await run({ try await useCases.setMenuMeals(c.context, foodId: c.food.foodId, groups: groups) }) {
            changes.changed(.menuMealsSaved)
            saved = true
        }
    }

    /// Order of the approved prototype (most common first); allergens missing here follow in the artifact's order.
    private static let order = ["milk", "egg", "wheat", "gluten-cereals", "soy", "peanut", "tree-nuts", "sesame", "fish", "crustacean-shellfish", "mollusks"]
    public static let allergenIds: [String] = {
        let all = NutritionNames.allergens.map(\.id)
        return order.filter(all.contains) + all.filter { !order.contains($0) }
    }()

    /// Food groups each allergen belongs to, for the diets' exclusions (ART-RESTRICOES-ALIMENTARES `dietExclusions`).
    private static let groups = ["milk": ["dairy"], "egg": ["eggs"], "fish": ["fish"], "crustacean-shellfish": ["seafood"], "mollusks": ["seafood"]]
    private static let excludes = [
        "vegetarian": ["meat", "poultry", "fish", "seafood"],
        "vegan": ["meat", "poultry", "fish", "seafood", "dairy", "eggs", "honey"],
        "pescatarian": ["meat", "poultry"],
    ]

    public static func conflictingAllergens(_ diet: String, _ allergens: Set<String>) -> [String] {
        allergenIds.filter { a in allergens.contains(a) && (groups[a] ?? []).contains { (excludes[diet] ?? []).contains($0) } }
    }

    /// Diets the food serves, from what the family marked: the diets not in `notForDiets`.
    nonisolated public static func fitsDiets(_ food: FoodDetail) -> Set<String> { Set(NutritionNames.diets.map(\.id).filter { !food.notForDiets.contains($0) }) }
}
