import Foundation
import MFPCommon
import Observation

// Screen state (UDF) of the recipe screens (prototype Receitas), as the Android `RecipesViewModels`. After each command
// the screens reload now and again after ~1 s (the projections are eventually consistent, 03-cqrs-e-eventos). The
// models carry no text: the views build the sentences from the catalog (`T`).

public enum Load<Value: Equatable & Sendable>: Equatable, Sendable {
    case loading
    case ready(Value)
    case failed(RecipesError)
    public var value: Value? { if case .ready(let v) = self { v } else { nil } }
}

/// Messages shown once after an action (Snackbar), built in the view from the catalog.
public enum RecipesNotice: Equatable, Sendable { case saved, deleted, favorited, unfavorited, addedToFamily }

/// A refused command: the problem+json `code`, or `network`.
public struct ActionError: Equatable, Sendable {
    public let code: String
    public init(_ code: String) { self.code = code }
    init(_ e: Error) {
        let r = asRecipesError(e)
        self.init(r.kind == .network ? "network" : r.code ?? "unknown")
    }
}

/// The screens of Food → Receitas stacked over the list.
public enum RecipesScreen: Hashable, Sendable {
    case detail(String)
    /// A recipe of the app, by its id in the app's catalog (RF-ALI-RECEITA-010).
    case app(String)
    case create
    case edit(String)
    /// The family's shopping list, opened from this section (RF-ALI-COMPRAS-008). The app gives the screen.
    case shopping
}

/// Navigation inside Receitas. The module keeps it, so a trip to register a missing food comes back to the form.
@Observable @MainActor
public final class RecipesFlow {
    public var stack: [RecipesScreen] = []
    nonisolated public init() {}
    public init(stack: [RecipesScreen]) { self.stack = stack }
    public var screen: RecipesScreen? { stack.last }
    public func push(_ s: RecipesScreen) { stack.append(s) }
    public func pop() { _ = stack.popLast() }
    /// A new recipe saved: its detail takes the form's place.
    public func replace(_ s: RecipesScreen) { _ = stack.popLast(); stack.append(s) }
}

/// What the recipe screens share: a change counter (a screen under the one that changed reloads), the message the next
/// visible screen shows and the recipe being written, which survives a trip to register a missing food
/// (RF-ALI-RECEITA-003 C05).
@Observable @MainActor
public final class RecipesChanges {
    public private(set) var version = 0
    public var notice: RecipesNotice?
    @ObservationIgnored private var drafts: [String: RecipeForm] = [:]
    @ObservationIgnored private var unread: Set<String> = []
    /// Grows when the account changes: a form opened before it keeps no draft in the next one (DIV-1995).
    @ObservationIgnored private(set) var account = 0
    /// The food registered from the recipe being written, or found by its barcode, until its form takes it
    /// (RF-ALI-RECEITA-003 C05 and RF-ALI-RECEITA-013, DIV-1167).
    @ObservationIgnored var createdFood: String?
    /// What was typed in "Escolha o ingrediente" when the reader opened: without a food, the form of that recipe comes back there
    /// (RF-ALI-RECEITA-013 C05).
    @ObservationIgnored var choosing: (draft: String, text: String)?
    /// The waits between reads of something this app just created, about 8 s in all.
    nonisolated static let createdDelays: [Duration] = [.seconds(1), .seconds(1), .seconds(2), .seconds(4)]
    nonisolated public init() {}

    /// A recipe this app just created: until a read brings it, "not found" means the projection is behind, not that it is gone.
    func created(_ id: String) { unread.insert(id) }
    func awaitingFirstRead(_ id: String) -> Bool { unread.contains(id) }
    func read(_ id: String) { unread.remove(id) }

    public func changed(_ notice: RecipesNotice? = nil) {
        version += 1
        if let notice { self.notice = notice }
    }
    public func take() -> RecipesNotice? { defer { notice = nil }; return notice }
    public func draft(_ id: String) -> RecipeForm? { drafts[id] }
    public func saveDraft(_ id: String, _ form: RecipeForm) { drafts[id] = form }
    public func clearDraft(_ id: String) { drafts[id] = nil }

    /// The person left the account: what they were writing and the message still to show leave with them.
    func signedOut() {
        account += 1
        drafts = [:]
        unread = []
        createdFood = nil
        choosing = nil
        notice = nil
        version += 1
    }
}

/// Shared runner of the models: one command at a time, the failure kept for the view.
@Observable @MainActor
public class RecipesCommandModel {
    public private(set) var busy = false
    public var error: ActionError?
    public let useCases: RecipesUseCases
    public let changes: RecipesChanges

    init(useCases: RecipesUseCases, changes: RecipesChanges) { self.useCases = useCases; self.changes = changes }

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

// MARK: - List

/// RF-ALI-RECEITA-001, RF-ALI-RESTRICAO-005 C02: the family's recipes, by meal group, favorites and name.
/// RF-ALI-RECEITA-010: with "Do app", the recipes of the app instead.
@Observable @MainActor
public final class RecipesListModel {
    /// `nil` is "Todas".
    public enum Filter: Hashable, Sendable { case group(MealGroup), favorites }

    public struct State: Equatable, Sendable {
        public var context: RecipesContext
        public var all: [RecipeSummary]
        public var favorites: [String] = []
        public var excluded: [String] = []
        public var text = ""
        public var filter: Filter?
        public var results: Load<[RecipeSummary]>
        /// "Do app" is on; the meal chips filter the app's recipes too.
        public var fromApp = false
        public var appResults: Load<[AppRecipeSummary]> = .loading
        public var searching: Bool { !RecipesUseCases.searchText(text).isEmpty }
        /// No recipe at all in the family (state "vazio").
        public var emptyFamily: Bool { !fromApp && !searching && filter == nil && all.isEmpty }
        public var items: [RecipeSummary] {
            (results.value ?? []).filter { r in
                switch filter {
                case nil: true
                case .favorites: favorites.contains(r.recipeId)
                case .group: inGroup(r)
                }
            }
        }
        public var appItems: [AppRecipeSummary] { (appResults.value ?? []).filter { inGroup($0.recipe) } }
        private func inGroup(_ r: RecipeSummary) -> Bool {
            guard case .group(let g) = filter else { return true }
            return RecipeRules.groupsOfMeals(r.meals).contains(g)
        }
    }

    public private(set) var state: Load<State> = .loading
    var searchTask: Task<Void, Never>?
    var debounce: Duration = .milliseconds(300)
    private var seenVersion: Int
    private var extrasLoaded = false
    /// The search the results on screen answer: a reload of the same one keeps them meanwhile.
    private var answered: String?
    private var appAnswered: String?
    public let useCases: RecipesUseCases
    public let changes: RecipesChanges

    /// Group the list opens on (RF-ALI-CARDAPIO-013 C02, the menu guide's "Adicionar").
    private(set) var opening: Filter?
    /// The search typed while the list still loads: the first list opens on it.
    private(set) var openingText = ""
    private var openingFromApp = false

    /// What the search field and the chips show, also before the list arrives.
    var shownText: String { current?.text ?? openingText }
    var shownFilter: Filter? { if let s = current { s.filter } else { opening } }
    var shownFromApp: Bool { current?.fromApp ?? openingFromApp }

    /// `meal`: `breakfast`, `lunchAndDinner` or `snacks`; an unknown one is "Todas".
    public init(useCases: RecipesUseCases, changes: RecipesChanges, meal: String? = nil) {
        self.useCases = useCases; self.changes = changes; seenVersion = changes.version
        opening = MealGroup.allCases.first { "\($0)" == meal }.map { .group($0) }
    }

    var current: State? { state.value }

    /// On appearing: the first load, or a refresh when something changed under another screen. The change
    /// counts as seen only once read: after a read that failed, or was cancelled by leaving the screen, the next time
    /// reads it again.
    public func load() async {
        guard let s = current else { return await loadAll() }
        // The restrictions (the allergen badges) and the favorites again, if leaving the screen cut their read short.
        if !extrasLoaded { await loadExtras(s.context) }
        let version = changes.version
        let changed = version != seenVersion
        guard changed || s.results == .loading || (s.fromApp && s.appResults == .loading) else { return }
        if await refresh() { seenVersion = version }
        guard changed, !Task.isCancelled else { return }
        try? await Task.sleep(for: .seconds(1))
        if Task.isCancelled { return }
        if await refresh() { seenVersion = version }
    }

    public func retry() async { await loadAll() }

    private func loadAll() async {
        state = .loading
        do {
            let ctx = try await useCases.context()
            let all = try await useCases.search(ctx)
            state = .ready(State(context: ctx, all: all, text: openingText, filter: opening, results: .ready(all), fromApp: openingFromApp))
            if current?.fromApp == true { await searchApp(debounced: false) } else if current?.searching == true { await search(debounced: false) }
            await loadExtras(ctx)
        } catch {
            if !Task.isCancelled { state = .failed(asRecipesError(error)) }
        }
    }

    private func loadExtras(_ ctx: RecipesContext) async {
        let f = try? await useCases.favorites(ctx)
        if let f { update { $0.favorites = f } }
        let r = try? await useCases.restrictions(ctx)
        if let r { update { $0.excluded = r.excludedAllergens } }
        extrasLoaded = f != nil && r != nil
    }

    private func update(_ change: (inout State) -> Void) {
        guard var s = current else { return }
        change(&s)
        state = .ready(s)
    }

    /// Whether the list and the search on screen were read.
    private func refresh() async -> Bool {
        guard let s = current else { return false }
        let all = try? await useCases.search(s.context)
        if let all { update { $0.all = all } }
        let found = s.fromApp ? await searchApp(debounced: false) : await search(debounced: false)
        await loadExtras(s.context)
        return all != nil && found
    }

    /// "Todas" and "Favoritas" are of the family's recipes: they leave the ones of the app.
    public func setFilter(_ filter: Filter?) {
        let family = filter == nil || filter == .favorites
        guard let s = current else {
            opening = opening == filter ? nil : filter
            if family { openingFromApp = false }
            return
        }
        update { $0.filter = $0.filter == filter ? nil : filter }
        if family, s.fromApp { show(fromApp: false) }
    }

    /// "Do app" (RF-ALI-RECEITA-010 C01).
    public func toggleApp() {
        guard let s = current else {
            openingFromApp.toggle()
            if opening == .favorites { opening = nil }
            return
        }
        if s.filter == .favorites { update { $0.filter = nil } }
        show(fromApp: !s.fromApp)
    }

    /// The search typed holds for both lists, so the one shown is read with it.
    private func show(fromApp: Bool) {
        update { $0.fromApp = fromApp }
        searchTask?.cancel()
        searchTask = Task { _ = fromApp ? await searchApp(debounced: false) : await search(debounced: false) }
    }

    public func retryApp() async {
        update { $0.appResults = .loading }
        await searchApp(debounced: false)
    }

    public func setText(_ text: String) {
        guard current != nil else {
            openingText = text
            return
        }
        update { $0.text = text }
        searchTask?.cancel()
        let fromApp = current?.fromApp == true
        searchTask = Task { _ = fromApp ? await searchApp(debounced: true) : await search(debounced: true) }
    }

    /// Whether the answer arrived and is on screen.
    @discardableResult
    private func search(debounced: Bool) async -> Bool {
        if debounced {
            try? await Task.sleep(for: debounce)
            if Task.isCancelled { return false }
        }
        guard let s = current else { return false }
        guard s.searching else {
            answered = nil
            update { $0.results = .ready($0.all) }
            return true
        }
        let text = RecipesUseCases.searchText(s.text)
        // Data already shown is never covered (RN-APP-DADOS-007): the results stay while the same search is read again,
        // even if that read fails.
        let reload = !debounced && s.results.value != nil && answered == text
        if !reload { update { $0.results = .loading } }
        let result: Load<[RecipeSummary]>
        do { result = .ready(try await useCases.search(s.context, text: s.text)) } catch { result = .failed(asRecipesError(error)) }
        if Task.isCancelled { return false }
        guard let now = current, RecipesUseCases.searchText(now.text) == text else { return false }
        if reload, result.value == nil { return false }
        answered = text
        update { $0.results = result }
        return result.value != nil
    }

    /// The same for the recipes of the app; `appAnswered` is the search the ones on screen answer.
    @discardableResult
    private func searchApp(debounced: Bool) async -> Bool {
        if debounced {
            try? await Task.sleep(for: debounce)
            if Task.isCancelled { return false }
        }
        guard let s = current else { return false }
        let text = RecipesUseCases.searchText(s.text)
        let reload = s.appResults.value != nil && appAnswered == text
        if !reload { update { $0.appResults = .loading } }
        let result: Load<[AppRecipeSummary]>
        do { result = .ready(try await useCases.searchApp(s.context, text: s.text)) } catch { result = .failed(asRecipesError(error)) }
        if Task.isCancelled { return false }
        guard let now = current, RecipesUseCases.searchText(now.text) == text else { return false }
        if reload, result.value == nil { return false }
        appAnswered = text
        update { $0.appResults = result }
        return result.value != nil
    }
}

// MARK: - Recipe of the app

/// RF-ALI-RECEITA-010 C02 and C03: a recipe of the app, read only, that an adult adds to the family.
@Observable @MainActor
public final class AppRecipeModel: RecipesCommandModel {
    public struct Content: Equatable, Sendable {
        public var context: RecipesContext
        public var app: AppRecipe
        public var restrictions: MemberRestrictions?
    }

    public let baseRecipeId: String
    public private(set) var state: Load<Content> = .loading
    private var seenVersion: Int

    public init(baseRecipeId: String, useCases: RecipesUseCases, changes: RecipesChanges) {
        self.baseRecipeId = baseRecipeId
        seenVersion = changes.version
        super.init(useCases: useCases, changes: changes)
    }

    public var content: Content? { state.value }

    public func load() async {
        if content != nil && changes.version == seenVersion { return }
        seenVersion = changes.version
        await refresh()
        // The person left while it was being read: coming back reads again, as the detail does (DIV-1306).
        if Task.isCancelled { seenVersion = -1 }
    }

    public func retry() async {
        state = .loading
        await refresh()
    }

    private func refresh() async {
        do {
            let ctx = try await useCases.context()
            let app = try await useCases.appRecipe(ctx, baseRecipeId)
            state = .ready(Content(context: ctx, app: app, restrictions: try? await useCases.restrictions(ctx)))
        } catch {
            if Task.isCancelled { return } // not a failure to show: the screen is gone
            let e = asRecipesError(error)
            if content == nil || e.code == "base-recipe-not-found" { state = .failed(e) }
        }
    }

    /// Adds it to the family; returns the notice to show.
    public func add() async -> RecipesNotice? {
        guard let c = content, c.context.canEdit, c.app.familyRecipeId == nil else { return nil }
        var copy: String?
        let done = await run {
            do { copy = try await useCases.addToFamily(c.context, baseRecipeId) } catch let e as RecipesError where e.code == "already-in-family" {
                // Another adult added it in the meantime: the family has it, which is what was asked.
                copy = try await useCases.appRecipe(c.context, baseRecipeId).familyRecipeId
            }
        }
        guard done else { return nil }
        if let copy {
            // "Ver na família" right away waits for the read side to have the copy, as a recipe just created does.
            changes.created(copy)
            if var now = content { now.app.familyRecipeId = copy; state = .ready(now) }
        }
        changes.changed()
        // The copy is in hand; the list under this screen is what reads again.
        seenVersion = changes.version
        return .addedToFamily
    }
}

// MARK: - Detail

/// RF-ALI-RECEITA-002, -005, -006, -009; RF-ALI-RESTRICAO-005 C01.
@Observable @MainActor
public final class RecipeDetailModel: RecipesCommandModel {
    public struct Content: Equatable, Sendable {
        public var context: RecipesContext
        public var recipe: RecipeDetail
        public var favorite = false
        public var restrictions: MemberRestrictions?
    }

    public let recipeId: String
    public private(set) var state: Load<Content> = .loading
    public var sheet = false
    public var confirmDelete = false
    /// The ingredient whose part of one serving is open (RF-ALI-RECEITA-009 C01).
    public var ingredient: RecipeIngredient?
    private var seenVersion: Int
    private var loaded = false
    /// The second read after a change (tests await it) and its wait.
    var rereadTask: Task<Void, Never>?
    var rereadDelay: Duration = .seconds(1)
    var createdDelays = RecipesChanges.createdDelays

    public init(recipeId: String, useCases: RecipesUseCases, changes: RecipesChanges) {
        self.recipeId = recipeId
        seenVersion = changes.version
        super.init(useCases: useCases, changes: changes)
    }

    public var content: Content? { state.value }

    public func load() async {
        if loaded && changes.version == seenVersion { return }
        let changed = loaded
        loaded = true
        seenVersion = changes.version
        await refresh()
        // The person left while it was being read: coming back reads again (DIV-1306).
        if Task.isCancelled {
            if content == nil { loaded = false } else { seenVersion = -1 }
            return
        }
        // Again after the projection had time to catch up, as the list does (eventual consistency).
        guard changed else { return }
        rereadTask?.cancel()
        rereadTask = Task { [weak self, rereadDelay] in
            try? await Task.sleep(for: rereadDelay)
            if !Task.isCancelled { await self?.refresh() }
        }
    }

    public func retry() async {
        state = .loading
        await refresh()
    }

    func refresh() async {
        do {
            let ctx = try await useCases.context()
            let recipe = try await readRecipe(ctx)
            changes.read(recipeId)
            let favorite = (try? await useCases.favorites(ctx))?.contains(recipeId) == true
            let restrictions = try? await useCases.restrictions(ctx)
            state = .ready(Content(context: ctx, recipe: recipe, favorite: favorite, restrictions: restrictions))
        } catch {
            if Task.isCancelled { return } // not a failure to show: the screen is gone
            let e = asRecipesError(error)
            if content == nil || e.code == "recipe-not-found" { state = .failed(e) }
        }
    }

    /// RF-ALI-RECEITA-003 C01: the recipe just saved is asked again while the read does not have it (DIV-1165, as Android).
    private func readRecipe(_ ctx: RecipesContext) async throws -> RecipeDetail {
        for delay in createdDelays where changes.awaitingFirstRead(recipeId) {
            do { return try await useCases.recipe(ctx, recipeId) } catch {
                guard asRecipesError(error).code == "recipe-not-found" else { throw error }
            }
            try await Task.sleep(for: delay)
        }
        return try await useCases.recipe(ctx, recipeId)
    }

    /// Marks or unmarks it as the family's favorite; returns the notice to show.
    public func toggleFavorite() async -> RecipesNotice? {
        guard var c = content else { return nil }
        let next = !c.favorite
        guard await run({ try await useCases.setFavorite(c.context, recipeId, next) }) else { return nil }
        c.favorite = next
        state = .ready(c)
        return next ? .favorited : .unfavorited
    }

    /// RF-ALI-RECEITA-005: true when it left the catalog (the screen goes back and the list shows "Receita excluída.").
    public func delete() async -> Bool {
        guard let c = content else { return false }
        guard await run({ try await useCases.delete(c.context, recipeId) }) else { return false }
        confirmDelete = false
        changes.changed(.deleted)
        return true
    }
}

// MARK: - Form

/// RF-ALI-RECEITA-003, -004, -006, -008: the form and its two steps (choose the ingredient, how much of it).
@Observable @MainActor
public final class RecipeFormModel: RecipesCommandModel {
    public enum Step: Equatable, Sendable {
        case form
        case search
        case quantity(foodId: String, editing: RecipeIngredient?)
    }

    public struct State: Equatable, Sendable {
        public var context: RecipesContext
        public var form: RecipeForm
        public var menuWeeks: [String] = []
        public var errors: Set<FormField> { RecipeRules.validate(form) }
    }

    public static let new = "new"

    public let recipeId: String?
    public private(set) var state: Load<State> = .loading
    public private(set) var step: Step = .form { didSet { choosingMeasure = false } }
    public private(set) var showErrors = false
    public private(set) var searchText = ""
    public private(set) var foods: Load<[FoodSummary]>?
    public private(set) var food: Load<FoodDetail>?
    /// The quantity being typed for the chosen food (state `ingrediente`).
    public var quantity: IngredientQuantity?
    /// The list of measures of that food is open.
    public var choosingMeasure = false
    var searchTask: Task<Void, Never>?
    var debounce: Duration = .milliseconds(300)
    var createdDelays = RecipesChanges.createdDelays
    private var draftId: String { recipeId ?? Self.new }
    private let account: Int

    public init(recipeId: String?, useCases: RecipesUseCases, changes: RecipesChanges) {
        self.recipeId = recipeId
        account = changes.account
        super.init(useCases: useCases, changes: changes)
    }

    public var current: State? { state.value }

    private func saveDraft(_ form: RecipeForm) { if account == changes.account { changes.saveDraft(draftId, form) } }

    public func load() async {
        guard current == nil else { return }
        await loadForm()
        guard current?.context.canEdit == true else { return }
        let choosing = changes.choosing
        changes.choosing = nil
        // Back from the reader: "Escolha o ingrediente" as it was, also under the quantity of the food.
        if let choosing, choosing.draft == draftId {
            openSearch()
            if !choosing.text.isEmpty { setSearchText(choosing.text) }
        }
        // Back from registering the missing food, or with the one found: how much of it goes in the recipe.
        guard let foodId = changes.createdFood else { return }
        changes.createdFood = nil
        await chooseFood(foodId, justCreated: true)
    }

    private func loadForm() async {
        state = .loading
        do {
            let ctx = try await useCases.context()
            guard let recipeId else {
                state = .ready(State(context: ctx, form: changes.draft(Self.new) ?? RecipeForm()))
                return
            }
            let r = try await useCases.recipe(ctx, recipeId)
            state = .ready(State(context: ctx, form: changes.draft(recipeId) ?? RecipeRules.formOf(r), menuWeeks: r.menuWeeks))
        } catch {
            state = .failed(asRecipesError(error))
        }
    }

    public func retry() async {
        state = .loading
        await load()
    }

    public func change(_ transform: (inout RecipeForm) -> Void) {
        guard var s = current else { return }
        transform(&s.form)
        state = .ready(s)
        saveDraft(s.form)
    }

    public func toggleGroup(_ g: MealGroup) {
        change { f in
            f.groups = f.groups.contains(g) ? f.groups.filter { $0 != g } : MealGroup.allCases.filter { $0 == g || f.groups.contains($0) }
        }
    }

    /// Saves a valid form; returns the recipe's id (a new one opens its detail, an edit goes back).
    public func save() async -> String? {
        guard let s = current else { return nil }
        showErrors = true
        guard s.errors.isEmpty else { return nil }
        var id: String?
        guard await run({ id = try await useCases.save(s.context, form: s.form, recipeId: recipeId) }) else { return nil }
        changes.clearDraft(draftId)
        if recipeId == nil, let id { changes.created(id) }
        changes.changed(.saved)
        return id
    }

    /// "Cancelar": the recipe being written is dropped.
    public func cancel() { changes.clearDraft(draftId) }

    public func openSearch() { step = .search }

    public func setSearchText(_ text: String) {
        searchText = text
        searchTask?.cancel()
        searchTask = Task {
            try? await Task.sleep(for: debounce)
            if Task.isCancelled { return }
            guard let s = current else { return }
            guard !RecipesUseCases.searchText(text).isEmpty else { foods = nil; return }
            foods = .loading
            let result: Load<[FoodSummary]>
            do { result = .ready(try await useCases.searchFoods(s.context, text: text)) } catch { result = .failed(asRecipesError(error)) }
            if Task.isCancelled || searchText != text { return }
            foods = result
        }
    }

    /// `justCreated`: the read may not have the food yet, so "not found" is asked again for about 8 s.
    public func chooseFood(_ foodId: String, editing: RecipeIngredient? = nil, justCreated: Bool = false) async {
        step = .quantity(foodId: foodId, editing: editing)
        food = .loading
        quantity = nil
        guard let s = current else { return }
        do {
            let f = try await readFood(s.context, foodId, delays: justCreated ? createdDelays : [])
            // Another ingredient, or back to the search, while this one was being read.
            guard case .quantity(foodId, _) = step else { return }
            food = .ready(f)
            let duplicate = s.form.ingredients.contains { $0.foodId == foodId && $0.foodId != editing?.foodId }
            quantity = IngredientQuantity(food: f, editing: editing, duplicate: duplicate)
        } catch {
            food = .failed(asRecipesError(error))
        }
    }

    private func readFood(_ c: RecipesContext, _ foodId: String, delays: [Duration]) async throws -> FoodDetail {
        for delay in delays {
            do { return try await useCases.food(c, foodId) } catch {
                guard asRecipesError(error).code == "food-not-found" else { throw error }
            }
            try await Task.sleep(for: delay)
        }
        return try await useCases.food(c, foodId)
    }

    public func editIngredient(_ i: RecipeIngredient) async { await chooseFood(i.foodId, editing: i) }

    /// Back from a step: the quantity of a new ingredient goes back to the search, anything else to the form.
    public func stepBack() {
        if case .quantity(_, nil) = step { step = .search } else { step = .form }
        quantity = nil
    }

    /// "Adicionar" or "Salvar" of the quantity: the ingredient enters (or replaces itself in) the recipe.
    @discardableResult
    public func doneIngredient() -> Bool {
        guard case .quantity(_, let editing) = step, var q = quantity else { return false }
        q.tried = true
        quantity = q
        guard let ingredient = q.ingredient else { return false }
        change { f in
            if let editing { f.ingredients = f.ingredients.map { $0.foodId == editing.foodId ? ingredient : $0 } } else { f.ingredients.append(ingredient) }
        }
        step = .form
        searchText = ""
        foods = nil
        food = nil
        quantity = nil
        return true
    }

    /// "Tirar da receita".
    public func removeIngredient() {
        guard case .quantity(_, let editing?) = step else { return }
        change { $0.ingredients.removeAll { $0.foodId == editing.foodId } }
        step = .form
        food = nil
        quantity = nil
    }

    /// "Cadastrar alimento": the form is kept for the way back (RF-ALI-RECEITA-003 C05).
    public func createFood() {
        if let s = current { saveDraft(s.form) }
    }

    /// "Código de barras": the form and the search are kept for the way back (RF-ALI-RECEITA-013).
    public func readBarcode() {
        createFood()
        if account == changes.account { changes.choosing = (draftId, searchText) }
    }
}

/// The quantity of one ingredient in a measure of the food (RF-ALI-RECEITA-008): what the sheet shows and validates.
public struct IngredientQuantity: Equatable, Sendable {
    public let food: FoodDetail
    public let editing: RecipeIngredient?
    /// The food is already in the recipe (a recipe lists each food once).
    public let duplicate: Bool
    public let measures: [Measure]
    public var measureId: String
    public var text: String
    /// "Quantidade flexível" (RF-ALI-RECEITA-012): a new ingredient comes fixed.
    public var flexible: Bool
    public var tried = false

    public init(food: FoodDetail, editing: RecipeIngredient?, duplicate: Bool = false) {
        self.food = food; self.editing = editing; self.duplicate = duplicate
        let measures = RFmt.ingredientMeasures(food)
        self.measures = measures
        let preferred = editing?.measureId ?? food.defaultMeasureId ?? (food.liquid ? "milliliter" : "gram")
        measureId = measures.contains { $0.measureId == preferred } ? preferred : measures[0].measureId
        text = editing.map { RFmt.typed($0.quantity) } ?? ""
        flexible = editing?.flexible ?? false
    }

    public var measure: Measure { measures.first { $0.measureId == measureId } ?? measures[0] }
    public var quantity: Double? { RecipeRules.parseQuantity(text, portuguese: RFmt.pt) }
    /// Grams (or mL) and values of the typed quantity.
    public var computed: (base: Double, values: Macros)? { quantity.map { RecipeRules.ingredientValues(food, measure, quantity: $0) } }
    public var invalid: Bool { tried && quantity == nil }
    /// What is wrong with the quantity that was refused: too much of it, or none (RF-ALI-DIARIO-003 C05).
    var error: String? {
        guard invalid else { return nil }
        return (Double(TypedNumber.normalized(text, portuguese: RFmt.pt)) ?? 0) > 0 ? T.addFoodQuantityTooLarge : T.addFoodQuantityInvalid
    }
    /// An ingredient without calories does not help with any target (RN-ALI-RECEITA-014).
    public var canFlex: Bool { food.per100.kcal > 0 }

    public var ingredient: RecipeIngredient? {
        guard let q = quantity, let c = computed, !duplicate else { return nil }
        return RecipeIngredient(foodId: food.foodId, name: food.name, quantity: q, values: c.values, measureId: measureId,
                                measureName: measure.name ?? measure.kind, baseAmount: c.base, liquid: food.liquid, allergens: food.allergens,
                                flexible: canFlex && flexible)
    }

    public static func == (a: Self, b: Self) -> Bool {
        a.food == b.food && a.editing == b.editing && a.duplicate == b.duplicate && a.measureId == b.measureId && a.text == b.text && a.tried == b.tried
    }
}
