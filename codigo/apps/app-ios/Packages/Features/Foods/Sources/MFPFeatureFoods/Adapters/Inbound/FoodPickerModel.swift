import Foundation
import Observation

/// Choosing a food and its amount in two steps (search, then quantity), over the form that asked for it
/// (RF-ALI-ALIMENTO-018). "Voltar" goes to the step before.
@Observable @MainActor
public final class FoodPickerModel {
    public private(set) var text = ""
    /// nil: nothing searched yet.
    public private(set) var results: Load<[FoodSummary]>?
    /// The food whose quantity is being typed; nil on the search.
    public private(set) var food: Load<FoodDetail>?
    public var measureId = ""
    public var quantity = ""
    public private(set) var tried = false

    @ObservationIgnored var debounce: Duration = .milliseconds(300)
    @ObservationIgnored private(set) var task: Task<Void, Never>?
    private var foodId: String?
    private let context: FoodsContext
    private let exclude: String?
    private let taken: Set<String>
    private let useCases: FoodsUseCases
    private let finish: (FoodIngredient?) -> Void

    /// `exclude`: a food that must not be offered (the composite being edited). `taken`: foods already chosen, refused
    /// with a message. `finish` gets the ingredient, or nil when the person gives up.
    init(context: FoodsContext, exclude: String?, taken: Set<String>, useCases: FoodsUseCases, finish: @escaping (FoodIngredient?) -> Void) {
        self.context = context; self.exclude = exclude; self.taken = taken; self.useCases = useCases; self.finish = finish
    }

    // MARK: Search

    public func setText(_ value: String) {
        let clean = FoodsUseCases.searchText(value), same = clean == FoodsUseCases.searchText(text)
        text = value
        if same { return }
        task?.cancel()
        guard !clean.isEmpty else { results = nil; return }
        if results == nil { results = .loading }
        search(clean, wait: debounce)
    }

    public func retrySearch() {
        results = .loading
        search(FoodsUseCases.searchText(text), wait: .zero)
    }

    private func search(_ clean: String, wait: Duration) {
        task?.cancel()
        task = Task { [weak self] in
            try? await Task.sleep(for: wait)
            guard !Task.isCancelled, let self else { return }
            let found: Load<[FoodSummary]>
            do {
                let page = try await useCases.search(context, text: clean, category: nil)
                found = .ready(page.items.filter { $0.foodId != self.exclude })
            } catch { found = .failed(asFoodsError(error)) }
            if !Task.isCancelled { results = found }
        }
    }

    // MARK: Quantity

    public func choose(_ id: String) async {
        foodId = id
        food = .loading
        quantity = ""
        tried = false
        let answer: Load<FoodDetail>
        do { answer = .ready(try await useCases.food(context, id)) } catch { answer = .failed(asFoodsError(error)) }
        guard foodId == id else { return }
        if let f = answer.value { measureId = f.defaultMeasure?.measureId ?? (f.liquid ? "milliliter" : "gram") }
        food = answer
    }

    public func retryFood() async { if let foodId { await choose(foodId) } }

    public var duplicate: Bool { foodId.map(taken.contains) ?? false }

    /// The ingredient the quantity makes; nil while it is not a number above zero.
    public var ingredient: FoodIngredient? {
        guard let f = food?.value, let typed = DiaryFmt.parseQuantity(quantity) else { return nil }
        let measures = DiaryFmt.recordableMeasures(f)
        guard let m = measures.first(where: { $0.measureId == measureId }) ?? measures.first else { return nil }
        // Grams and millilitres are typed in oz and fl oz in US, and kept in g and mL (RN-ALI-ALIMENTO-011).
        guard let amount = FoodUnits.storedQuantity(typed, m.measureId).map(FoodRules.round2) else { return nil }
        return amount > 0 ? CompositeRules.ingredient(f, m, amount) : nil
    }

    public var quantityInvalid: Bool { tried && ingredient == nil }

    public func add() {
        tried = true
        if let ingredient, !duplicate { finish(ingredient) }
    }

    /// From the quantity to the search, and from the search to the form that opened it.
    public func back() {
        if foodId != nil { foodId = nil; food = nil } else { task?.cancel(); finish(nil) }
    }
}
