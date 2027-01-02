import Foundation
import MFPCommon
import MFPNetworking
import Observation

// Screen state of the diary (prototype Diario): one member and one day, the item actions and copying a meal, as the
// Android `DiaryViewModel`. The meal detail and "Nutrientes de hoje" read the same day.

/// A day that has the meal to copy (RF-ALI-DIARIO-010).
public struct CopySource: Equatable, Sendable {
    public let date: DiaryDay
    public let entries: [DiaryEntry]
}

/// RF-ALI-DIARIO-001, -002, -006, -008, -010, -011, -012, -013, -014, -015, -016: the day of a member.
@Observable @MainActor
public final class DiaryModel: FoodsCommandModel {
    public struct Day: Equatable, Sendable {
        public let context: FoodsContext
        public var memberId: String
        public var date: DiaryDay
        public internal(set) var today: DiaryDay
        public internal(set) var now: DiaryNow
        public var diary: Load<FoodDiary> = .loading
        public var favorites: Set<String> = []
        /// The `FoodsChanges.version` when the diary on screen was asked for.
        var readAt = 0

        public var isSelf: Bool { memberId == context.memberId }
        public var member: FamilyMember? { context.members.first { $0.memberId == memberId } }
        public var memberName: String { member?.displayName ?? context.memberNames[memberId] ?? "" }
        public var future: Bool { date > today }
        public var canLog: Bool { date <= today }
        /// Meal of the hour on today, breakfast on another day (RN-ALI-DIARIO-002).
        public var meal: Meal { Meal.ofHour(now, date: date) }
        public func isFavorite(_ e: DiaryEntry) -> Bool {
            guard let s = e.sourceId else { return false }
            return favorites.contains("\(e.kind == .food ? ItemKind.food.rawValue : ItemKind.recipe.rawValue)#\(s)")
        }
    }

    public private(set) var state: Load<Day> = .loading
    public private(set) var copySources: Load<[CopySource]> = .loading
    /// The food of the entry being edited, for its measures (RF-ALI-DIARIO-008 C01).
    public private(set) var editFood: FoodDetail?
    /// Snackbar of an action, with "Desfazer" when it can be undone (the root view shows it).
    public var onNotice: (FoodsNotice, (() -> Void)?) -> Void = { _, _ in }
    private var seenVersion: Int
    private var asked: (String?, DiaryDay?)?
    /// Reads of the day in the order they were asked, and the newest one whose diary and favorites are on screen.
    @ObservationIgnored private var reads = 0
    /// The day on screen is there for being today, not for having been chosen.
    @ObservationIgnored private var onToday = false
    @ObservationIgnored private var lastRead = 0
    @ObservationIgnored private var lastFavorites = 0

    /// The connection (ADR-0042): offline the diary is read only (RN-ALI-DIARIO-019). Without one, always online.
    @ObservationIgnored public var connectivity: (any ConnectivityMonitor)?
    public var isOnline: Bool { connectivity?.isOnline ?? true }

    /// RN-ALI-DIARIO-019: logging, changing, removing, "Comi o planejado" and copying need the connection; offline they
    /// say so and nothing is queued. True when the change may go on.
    @discardableResult public func canChange() -> Bool {
        if isOnline { return true }
        onNotice(.offline, nil)
        return false
    }

    public static let lookbackDays = 7
    public static let maxSources = 3

    public override init(useCases: FoodsUseCases, changes: FoodsChanges) {
        seenVersion = changes.version
        super.init(useCases: useCases, changes: changes)
    }

    public var day: Day? { state.value }
    /// The family or its day is being read, with nothing of it on screen yet.
    var loadingDay: Bool { if let day { day.diary == .loading } else { state == .loading } }

    /// Opens the diary of `memberId` (or the user) on `date` (or today). A later call, back on the diary, rereads the day: the menu
    /// or another member may have changed it meanwhile (as the web); after a change made here it rereads twice.
    public func load(memberId: String? = nil, date: DiaryDay? = nil) async {
        // Whom another screen opened meanwhile (the target's member chips, the menu) is whose diary shows here too: what
        // is added next goes to that member (DIV-2123).
        if let day, (changes.memberId ?? day.memberId) == day.memberId {
            let changed = changes.version != seenVersion
            seenVersion = changes.version
            await fetch(day)
            if changed { rereadSoon() }
            return
        }
        asked = (memberId, date)
        state = .loading
        do {
            let context = try await useCases.context()
            let today = useCases.today()
            let d = Day(context: context, memberId: try useCases.member(context, asked: memberId ?? changes.memberId), date: date ?? changes.chosenDate(today: today) ?? today,
                        today: today, now: useCases.now())
            await open(d)
        } catch {
            state = .failed(asFoodsError(error))
        }
    }

    public func retry() async {
        // The same day again: nobody chose it now (RN-ALI-CARDAPIO-028).
        if var d = day { d.diary = .loading; state = .ready(d); await fetch(d) } else { await load(memberId: asked?.0, date: asked?.1) }
    }

    /// The day of the device is checked again (RN-ALI-CARDAPIO-028): who was on today goes on to the new day, and who had chosen
    /// another day stays on it. A page of one day does not `follow`: it only stops calling that day "today", and the diary under
    /// it goes on once the person is back.
    public func checkToday(follow: Bool = true) async {
        let today = useCases.today()
        guard var d = day, today != d.today || (follow && onToday && d.date != today) else { return }
        d.today = today
        d.now = useCases.now()
        if onToday, follow {
            clearError()
            d.date = today
            d.diary = .loading
            await open(d)
        } else {
            state = .ready(d)
            if !onToday { shows(d) }
        }
    }

    /// Another day or member (the arrows, the calendar, "Hoje" and the member chips).
    public func go(date: DiaryDay? = nil, memberId: String? = nil) async {
        guard var d = day else { return }
        clearError()
        // The day may have turned under the calendar: what is picked there is compared with the new one.
        d.today = useCases.today()
        d.now = useCases.now()
        d.date = date ?? (onToday ? d.today : d.date)
        if let memberId { d.memberId = (try? useCases.member(d.context, asked: memberId)) ?? d.memberId }
        d.diary = .loading
        await open(d)
    }

    /// The day and the person another screen asked for. Still loading, it opens on them. They are on screen at once, as chosen:
    /// the check of the day, which runs when the diary comes back, would go on to today (RN-ALI-CARDAPIO-028).
    @discardableResult func followAsked() -> Task<Void, Never>? {
        guard var d = day, let date = changes.date, let memberId = changes.memberId else { return nil }
        let same = d.date == date && d.memberId == memberId
        d.today = useCases.today()
        d.now = useCases.now()
        d.date = date
        d.memberId = memberId
        if !same { clearError(); d.diary = .loading }
        shows(d)
        state = .ready(d)
        return same ? nil : Task { await fetch(d) }
    }

    private func open(_ d: Day) async {
        changes.memberId = d.memberId
        shows(d)
        state = .ready(d)
        await fetch(d)
    }

    private func shows(_ d: Day) {
        onToday = d.date == d.today
        changes.show(d.date, today: d.today)
    }

    func refresh() async { if let d = day { await fetch(d) } }

    private func rereadSoon() {
        rereadTask?.cancel()
        rereadTask = rereadLater(after: rereadDelay) { [weak self] in await self?.refresh() }
    }

    /// The day shows as soon as it answers, without waiting for the favorites, and an answer older than the one on screen is
    /// dropped: after logging, the total never goes back (RF-ALI-DIARIO-003).
    private func fetch(_ d: Day) async {
        reads += 1
        let read = reads, readAt = changes.version
        let result: Result<FoodDiary, Error>
        do { result = .success(try await useCases.day(d.context, member: d.memberId, date: d.date)) } catch { result = .failure(error) }
        if var now = shown(d), read > lastRead {
            switch result {
            case .success(let diary): now.diary = .ready(diary); now.readAt = readAt; lastRead = read
            case .failure(let e): if now.diary.value == nil { now.diary = .failed(asFoodsError(e)) }
            }
            state = .ready(now)
        }
        guard shown(d) != nil else { return }
        let favorites = (try? await useCases.favorites(d.context, member: d.memberId))?.favorites ?? []
        guard var now = shown(d), read >= lastFavorites else { return }
        lastFavorites = read
        now.favorites = Set(favorites.map(\.id))
        state = .ready(now)
    }

    /// What is on screen, when it is still the member and the date of `d`.
    private func shown(_ d: Day) -> Day? { day.flatMap { $0.memberId == d.memberId && $0.date == d.date ? $0 : nil } }

    private func changed() async {
        changes.changed()
        seenVersion = changes.version
        await refresh()
        rereadSoon()
    }

    /// One checked line of "Registrar <refeição>": `servings` of the planned recipe or the `replacement` eaten in its place.
    public struct PlannedPick: Equatable, Sendable {
        public let servings: Double?, replacement: PlannedReplacement?
        /// What the Snackbar names: the item and its amount ("Omelete de legumes", "1,25 porção").
        public let name: String, amount: String
        /// What the member changed in the dish (RF-ALI-DIARIO-019).
        public let ingredientAmounts: [IngredientAmount]
        /// The item of a meal with several, whose `servings` are in its measure.
        public let itemId: String?
        public init(servings: Double? = nil, replacement: PlannedReplacement? = nil, name: String, amount: String, ingredientAmounts: [IngredientAmount] = [],
                    itemId: String? = nil) {
            self.ingredientAmounts = ingredientAmounts; self.itemId = itemId
            self.servings = servings; self.replacement = replacement; self.name = name; self.amount = amount
        }
    }

    /// RF-ALI-DIARIO-006: "Comi o planejado" logs the menu's recipe with the member's portion; the Snackbar undoes it.
    public func atePlanned(_ plan: PlannedMeal) async {
        await logPlanned(plan.meal, [PlannedPick(name: plan.recipeName, amount: DiaryFmt.plannedPortion(plan.portion, plan.serving))])
    }

    /// RF-ALI-DIARIO-006, RN-ALI-DIARIO-020: "Registrar tudo" logs one entry per checked item; "Desfazer" removes them all.
    @discardableResult
    public func logPlanned(_ meal: Meal, _ picks: [PlannedPick]) async -> Bool {
        guard let d = day else { return false }
        return await logPlanned(PlannedTrip(d, meal, picks, items: [], signOuts: changes.signOuts))
    }

    /// True: it entered, and the person is still on the sheet.
    func logPlanned(_ t: PlannedTrip) async -> Bool {
        guard !t.picks.isEmpty, canChange(), !busy else { return false }
        t.sent = true
        let ok = await run({ try await send(t) }, handled: { _ in t.left })
        if ok { await entered(t) } else if t.left { await notLogged(t, .notLogged(count: t.picks.count, name: t.name)) } else if !t.entryIds.isEmpty { await changed() }
        return ok && !t.left
    }

    private func send(_ t: PlannedTrip) async throws {
        let d = t.day
        for p in t.picks where p.itemId == nil {
            t.entryIds += try await useCases.logPlanned(d.context, member: d.memberId, date: d.date, meal: t.meal, servings: p.servings, replacement: p.replacement,
                                                        ingredientAmounts: p.ingredientAmounts).entryIds
        }
        // The items of one meal go together: all of them are logged, or none.
        let items = t.picks.compactMap { p in
            p.itemId.map { PlannedItemLog(itemId: $0, quantity: p.servings, replacement: p.replacement, ingredientAmounts: p.ingredientAmounts) }
        }
        if !items.isEmpty { t.entryIds += try await useCases.logPlannedItems(d.context, member: d.memberId, date: d.date, meal: t.meal, items: items).entryIds }
    }

    /// "Comi o planejado" is offered: not while the meal is being logged, nor while the day on screen was read before it was
    /// (RN-ALI-DIARIO-024: it enters once).
    func offersPlanned(_ meal: Meal) -> Bool {
        guard let d = day, !busy else { return false }
        return !changes.isGoingOn(meal, memberId: d.memberId, date: d.date) && !changes.isLoggedAfter(d.readAt, meal, memberId: d.memberId, date: d.date)
    }

    /// The last "Registrar tudo" that goes on without its sheet (the tests wait for it).
    @ObservationIgnored private(set) var goingOn: Task<Void, Never>?
    /// The diary is the screen the person is on; anywhere else, the app says how it ended.
    @ObservationIgnored var onScreen = true

    /// The sheet was closed, or its screen left, after "Registrar tudo": it goes on by itself, once (RN-ALI-DIARIO-024).
    func leave(_ t: PlannedTrip) {
        t.left = true
        changes.goesOn(t)
        // Already sent: `logPlanned` sees it was left when the answer comes.
        if t.sent { letGo() } else { goingOn = Task { await goOn(t) } }
    }

    /// The reads before the log, without the sheet. A restriction is not asked about any more: nothing is logged.
    private func goOn(_ t: PlannedTrip) async {
        let d = t.day
        do {
            let warning = try await useCases.restrictionWarning(d.context, member: d.memberId, memberName: d.memberName, items: t.items)
            guard t.signOuts == changes.signOuts else { return }
            if warning != nil { return await notLogged(t, .notLoggedRestriction(count: t.picks.count, name: t.name)) }
            try await send(t)
        } catch {
            return await notLogged(t, .notLogged(count: t.picks.count, name: t.name))
        }
        await entered(t)
    }

    private func entered(_ t: PlannedTrip) async {
        guard t.signOuts == changes.signOuts else { return }
        changes.logged(t)
        await changed()
        changes.ended(t)
        let ids = t.entryIds, d = t.day
        let notice: FoodsNotice = t.picks.count == 1 ? .plannedLogged(meal: t.meal, recipe: t.picks[0].name, amount: t.picks[0].amount) : .logged(count: t.picks.count, name: nil, meal: t.meal)
        guard !ids.isEmpty else { return tell(notice, t) }
        guard !onScreen else {
            return onNotice(notice) { [weak self] in Task { @MainActor in
                guard let self else { return }
                if await self.run({ for id in ids { try await self.useCases.remove(d.context, entryId: id) } }) { await self.changed() }
            } }
        }
        // Undone from any screen, also when the diary's is gone; it says there when it could not.
        changes.say(notice, memberId: d.memberId, date: d.date) { [weak self, changes, useCases] in
            var refused: ActionError?
            do { for id in ids { try await useCases.remove(d.context, entryId: id) } } catch { refused = ActionError(error) }
            guard t.signOuts == changes.signOuts else { return }
            if let self { await self.changed() } else { changes.changed() }
            if let refused { changes.say(.refused(refused), memberId: d.memberId, date: d.date) }
        }
    }

    private func notLogged(_ t: PlannedTrip, _ notice: FoodsNotice) async {
        guard t.signOuts == changes.signOuts else { return }
        if !t.entryIds.isEmpty { await changed() }
        changes.ended(t)
        tell(notice, t)
    }

    private func tell(_ notice: FoodsNotice, _ t: PlannedTrip) {
        if onScreen { onNotice(notice, nil) } else { changes.say(notice, memberId: t.day.memberId, date: t.day.date) }
    }

    /// RF-ALI-DIARIO-008 C03: removes the entry; "Desfazer" logs it again from its source.
    public func remove(_ entry: DiaryEntry) async {
        guard let d = day, canChange() else { return }
        guard await run({ try await useCases.remove(d.context, entryId: entry.entryId) }) else { return }
        await changed()
        let again = FoodsUseCases.relogItem(entry)
        onNotice(.itemRemoved, again.map { item in
            { [weak self] in Task { @MainActor in
                guard let self else { return }
                if await self.run({ try await self.restore(item, d, entry.meal) }) {
                    await self.changed()
                    self.onNotice(.entryRestored, nil)
                }
            } }
        })
    }

    /// The recipe may no longer have an ingredient that was changed: the dish comes back as the recipe is now.
    private func restore(_ item: LogItem, _ d: Day, _ meal: Meal) async throws {
        do {
            try await useCases.log(d.context, member: d.memberId, date: d.date, meal: meal, items: [item])
        } catch let e as FoodsError where e.code == "ingredient-not-in-dish" {
            try await useCases.log(d.context, member: d.memberId, date: d.date, meal: meal, items: [item.asRecipe])
        }
    }

    /// RF-ALI-DIARIO-009 C01 from an entry of the day.
    public func setFavorite(_ entry: DiaryEntry, _ favorite: Bool) async {
        guard let d = day, entry.sourceId != nil, canChange() else { return }
        if await run({ try await useCases.setFavorite(d.context, member: d.memberId, entry: entry, favorite: favorite) }) { await changed() }
    }

    /// Opens "Alterar registro": a food entry loads the food for its measures.
    public func startEdit(_ entry: DiaryEntry) async {
        editFood = nil
        clearError()
        guard let d = day, entry.kind == .food, let foodId = entry.sourceId else { return }
        editFood = try? await useCases.food(d.context, foodId)
    }

    /// RF-ALI-DIARIO-008 C01, C02, RF-ALI-DIARIO-019 C06 and RF-ALI-DIARIO-020: quantity, measure, meal, ingredients and the values of quick calories; nothing changed closes without a command. Returns true to close.
    public func saveEdit(_ entry: DiaryEntry, meal: Meal, measureId: String?, quantity: Double?, ingredientAmounts: [IngredientAmount] = [],
                         quick: QuickChanges? = nil, now: DiaryEntry? = nil) async -> Bool {
        guard let d = day, canChange() else { return false }
        let newMeal = meal != entry.meal ? meal : nil
        // `entry` is as the page opened, `now` as the diary has it since. A quantity only means something in its measure, and the
        // amount of an ingredient in the portion of the dish: changing one also sends the others, as the person saw them, when
        // they were changed elsewhere (RN-ALI-DIARIO-023).
        let now = now ?? entry, seenMeasure = measureId.flatMap { $0.isEmpty ? nil : $0 }
        let quantityChanged = entry.kind != .quick && quantity != nil && quantity != entry.quantity
        let measureChanged = seenMeasure != nil && seenMeasure != entry.measureId
        let amountsChanged = !ingredientAmounts.isEmpty
        let newQuantity = quantityChanged || ((measureChanged || amountsChanged) && quantity != now.quantity) ? quantity : nil
        let newMeasure = measureChanged || ((quantityChanged || amountsChanged) && seenMeasure != now.measureId) ? seenMeasure : nil
        if newMeal == nil, newQuantity == nil, newMeasure == nil, ingredientAmounts.isEmpty, quick?.isEmpty != false { return true }
        guard await run({
            try await useCases.update(d.context, entryId: entry.entryId, meal: newMeal, measureId: newMeasure, quantity: newQuantity, ingredientAmounts: ingredientAmounts,
                                        quick: quick)
        }) else { return false }
        await changed()
        return true
    }

    /// The last 7 days before the day that have `meal`, up to 3 (RF-ALI-DIARIO-010).
    public func loadCopySources(_ meal: Meal) async {
        guard let d = day else { return }
        clearError()
        copySources = .loading
        var found: [CopySource] = []
        for i in 1...Self.lookbackDays {
            let date = d.date.adding(days: -i)
            if let diary = try? await useCases.day(d.context, member: d.memberId, date: date) {
                let entries = diary.entries(of: meal)
                if !entries.isEmpty { found.append(CopySource(date: date, entries: entries)) }
            }
            if found.count == Self.maxSources { break }
        }
        copySources = .ready(found)
    }

    /// CMD-CopyDiaryMeal: the copied items add to the ones already there. Returns true to close.
    public func copy(from: DiaryDay, fromMeal: Meal, toMeal: Meal) async -> Bool {
        guard let d = day, canChange() else { return false }
        var result: LogResult?
        guard await run({ result = try await useCases.copy(d.context, member: d.memberId, from: from, fromMeal: fromMeal, to: d.date, toMeal: toMeal) }) else { return false }
        await changed()
        onNotice(.copied(count: result?.entryIds.count ?? 0, meal: toMeal), nil)
        return true
    }
}

// MARK: - Nutrients

private let coreNutrients: Set<String> = ["energy", "carbohydrate", "protein", "fat"]

/// Sum of a nutrient over the entries, with how many entries lack it (RN-ALI-DIARIO-007).
struct NutrientSum: Equatable { let id: String; let value: Double; let missing: Int }

func sumNutrients(_ entries: [DiaryEntry]) -> [NutrientSum] {
    let counted = entries.filter { $0.kind != .quick || !$0.nutrients.isEmpty }
    let ids = Set(counted.flatMap { $0.nutrients.keys })
    return NutritionNames.nutrients.filter { ids.contains($0.id) && !coreNutrients.contains($0.id) }.map { n in
        NutrientSum(id: n.id, value: counted.reduce(0) { $0 + ($1.nutrients[n.id] ?? 0) }, missing: entries.count { $0.nutrients[n.id] == nil })
    }
}

func totalOf(_ entries: [DiaryEntry]) -> Macros { entries.reduce(.zero) { $0 + $1.values } }
