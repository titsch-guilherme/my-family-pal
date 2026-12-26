import MFPCommon
import MFPDesignSystem
import SwiftUI

// Food catalog screens (prototype Alimentos): list (`lista`, `vazioFamilia`), detail (`detalheBase`, `detalheFamilia`,
// `acoes`, `excluir`), form (`criar`, `criarPorcao`, edit), measures (`medidas`) and allergens (`alergenos`).

// MARK: - List

/// Alimentos (RF-ALI-ALIMENTO-001, -012, -015).
struct FoodsListView: View {
    @Bindable var model: FoodsListModel
    let sectionNav: AnyView?
    let snackbar: MfpSnackbarCenter
    let onOpen: (String) -> Void
    let onCreate: () -> Void
    var onBarcode: () -> Void = {}

    var body: some View {
        let s = model.state.value
        let canEdit = s?.context.canEdit == true
        FoodsPage(title: T.foodsTitle, large: true, sectionNav: sectionNav,
                  fab: canEdit && s?.emptyFamily == false ? (T.nutritionAdd, onCreate) : nil, snackbar: snackbar) {
            if case .failed = model.state {
                FoodsLoadError { Task { await model.retry() } }
            } else {
                // The search and the chips are there from the first load; what the user asks meanwhile is kept.
                searchControls
                if let s, s.results != .loading { results(s) } else { FoodsLoading(shape: .list) }
            }
        }
        .task { await model.load() }
    }

    @ViewBuilder private var searchControls: some View {
        let category = model.shownCategory
        MfpSearchField(T.foodsSearchPlaceholder, text: Binding(get: { model.shownText }, set: { model.setText($0) }), placeholder: T.foodsSearchPlaceholder)
        if model.state.value?.emptyFamily != true {
            // RF-ALI-ALIMENTO-002: the reader from the list (prototype Alimentos; the web's `mfp-nutri-chips`).
            MfpChip(T.addFoodScanTitle, check: false, action: onBarcode) { MfpStrokeIcon(FoodGlyph.barcode, size: 18, lineWidth: 2) }
            MfpCluster(spacing: MfpSpace.s2) {
                MfpChip(T.foodsAll, selected: category.isEmpty, check: false) { Task { await model.setCategory("") } }
                ForEach(categoryChips, id: \.self) { id in
                    MfpChip(Fmt.categoryName(id), selected: category == id, check: false) { Task { await model.setCategory(id) } }
                }
            }
            .accessibilityElement(children: .contain)
            .accessibilityLabel(T.foodsCategory)
        }
    }

    @ViewBuilder private func results(_ s: FoodsListModel.State) -> some View {
        switch s.results {
        case .loading: EmptyView()
        case .failed: FoodsLoadError { Task { await model.retry() } }
        case .ready(let r):
            if s.emptyFamily {
                // Prototype Alimentos `vazioFamilia`: the module's illustration (`--alimentacao`) and both actions as wide as
                // the 320 pt column.
                MfpEmptyState(T.foodsEmptyFamilyTitle, message: T.foodsEmptyFamilyBody, glyph: FoodGlyph.leaf, module: .alimentacao) {
                    // The barcode reader is the empty state's second action, not a chip.
                    VStack(spacing: MfpSpace.s2) {
                        if s.context.canEdit { MfpButton(T.foodsCreateFood, action: onCreate) }
                        MfpButton(T.addFoodScanTitle, variant: .outline, action: onBarcode)
                    }
                }
            } else if r.items.isEmpty {
                MfpEmptyState(s.searching ? T.addFoodNothingFound(s.text.trimmingCharacters(in: .whitespaces)) : T.foodsEmpty,
                              message: s.context.canEdit ? T.addFoodNothingFoundBody : nil, glyph: FoodGlyph.search) {
                    if s.context.canEdit { MfpButton(T.foodsCreateFood, fullWidth: false, action: onCreate) }
                }
            } else {
                if !r.family.isEmpty {
                    GroupHeading(T.foodsFromFamilyCount(String(r.family.count)))
                    stack(r.family, favorites: s.favorites)
                }
                if !r.base.isEmpty {
                    GroupHeading(T.foodsBaseCatalog)
                    stack(r.base, favorites: s.favorites)
                }
                if r.nextCursor != nil {
                    MfpButton(T.foodsLoadMore, variant: .outline, busy: r.loadingMore) { Task { await model.loadMore() } }
                }
            }
        }
    }

    private func stack(_ items: [FoodSummary], favorites: Set<String>) -> some View {
        VStack(spacing: MfpSpace.s3) {
            ForEach(items) { item in FoodRow(item: item, favorite: favorites.contains(item.foodId)) { onOpen(item.foodId) } }
        }
    }
}

struct FoodRow: View {
    let item: FoodSummary
    var favorite = false
    var selected = false
    let action: () -> Void
    var body: some View {
        let badges: [(MfpFoodBadgeKind, String)] = (item.verified ? [(.verified, T.foodsVerified)] : []) + (favorite ? [(.favorite, T.nutritionFavorite)] : [])
        MfpFoodItem(item.name, meta: foodMeta(item), macros: foodMacros(item.perDefault, nutrients: item.nutrients),
                    badges: badges, selected: selected, action: action)
    }
}

/// Whole grams on the list line, as the prototype draws it ("G 0 g"); fiber when the food informs it.
func foodMacros(_ m: Macros, nutrients: [String: Double] = [:]) -> [MfpFoodMacro] {
    var list = [
        MfpFoodMacro(T.foodsCarbsShort(Fmt.num(m.carbsG, 0)), kind: .carbs),
        MfpFoodMacro(T.foodsProteinShort(Fmt.num(m.proteinG, 0)), kind: .protein),
        MfpFoodMacro(T.foodsFatShort(Fmt.num(m.fatG, 0)), kind: .fat),
    ]
    if let fiber = nutrients["fiber"], fiber > 0 {
        list.append(MfpFoodMacro("\(Fmt.nutrientName("fiber")) \(Fmt.num(fiber, 0)) \(Fmt.nutrientUnit("fiber"))"))
    }
    return list
}

/// "1 unidade · 40 g · 120 kcal", or "100 g · 61 kcal" without a measure.
func foodMeta(_ item: FoodSummary) -> String {
    let total = Fmt.amount(item.baseAmount, Fmt.unit(item.liquid))
    let kcal = Fmt.num(item.perDefault.kcal, 0)
    guard let measure = item.defaultMeasure else { return "\(total) · \(kcal) kcal" }
    let line = T.foodsMeasureLine(Fmt.num(item.defaultQuantity ?? 1, 2), Fmt.defaultMeasureName(measure))
    return T.foodsItemMeta(line, total, kcal)
}

// MARK: - Detail

/// Food detail (RF-ALI-ALIMENTO-003, -004, -007, -009, -013, -014; RF-ALI-RESTRICAO-006).
struct FoodDetailView: View {
    @Bindable var model: FoodDetailModel
    let snackbar: MfpSnackbarCenter
    let onBack: () -> Void
    let onNavigate: (FoodsScreen) -> Void

    var body: some View {
        let c = model.content
        FoodsPage(title: c?.food.name ?? T.foodsTitle, large: true, onBack: onBack,
                  onMore: c?.offersMoreActions == true ? { model.clearError(); model.sheet = true } : nil, spacing: MfpSpace.s3, snackbar: snackbar) {
            switch model.state {
            case .loading: FoodsLoading(shape: .item)
            case .failed(let e):
                if e.code == "food-not-found" { MfpEmptyState(T.foodsNotFound, module: .alimentacao) }
                else { FoodsLoadError { Task { await model.refresh() } } }
            case .ready(let c): detail(c)
            }
        } dock: {
            if let c, c.offersAddToFamily {
                FoodsDock(title: T.foodsAddToFamily, busy: model.busy) { Task { if await model.addToFamily() { onBack() } } }
            }
        }
        .mfpSheet(isPresented: model.sheet) { if let c { actions(c) } }
        .mfpDialog(isPresented: $model.confirmDelete) { deleteDialog }
        .task { await model.load() }
    }

    private func actions(_ c: FoodDetailModel.Content) -> some View {
        MfpContainedSheet(c.food.name, closeLabel: T.commonClose, onDismiss: { model.sheet = false }) {
            // The prototype's sheet is an `mfp-list` of interactive items: bordered cards, 8 pt apart, 20 pt from the edges.
            VStack(spacing: MfpSpace.s2) {
                ActionCard(glyph: FoodGlyph.edit, title: T.nutritionEdit) { model.sheet = false; onNavigate(.edit(c.food.foodId)) }
                ActionCard(glyph: FoodGlyph.measure, title: T.foodsMeasures) { model.sheet = false; onNavigate(.measures(c.food.foodId)) }
                // The allergens and diets of a composite food come from its ingredients (RN-ALI-ALIMENTO-020).
                if c.food.composition == nil {
                    ActionCard(glyph: FoodGlyph.leaf, title: T.foodsAllergensAndDiets) { model.sheet = false; onNavigate(.allergens(c.food.foodId)) }
                }
                ActionCard(glyph: FoodGlyph.trash, title: T.nutritionDelete, danger: true) { model.sheet = false; model.clearError(); model.confirmDelete = true }
            }
            .padding(.horizontal, MfpSpace.s5).padding(.top, MfpSpace.s2)
        }
    }

    private var deleteDialog: some View {
        // No icon over the title (prototype Alimentos `excluir`); "Excluir" stays the danger action.
        MfpDialog(T.nutritionDeleteNamed(model.content?.food.name ?? ""), actions: [
            MfpDialogAction(T.commonCancel) { model.confirmDelete = false },
            MfpDialogAction(T.nutritionDelete, variant: .danger, busy: model.busy) { Task { if await model.delete() { onBack() } } },
        ], onDismiss: { model.confirmDelete = false }) {
            MfpDialogBody(T.foodsDeleteBody)
            if let e = model.error { Text(commandErrorText(e)).font(MfpFont.bodySm).foregroundStyle(MfpColor.dangerFg) }
        }
    }

    @ViewBuilder private func detail(_ c: FoodDetailModel.Content) -> some View {
        let f = c.food
        if c.family {
            let createdBy = f.createdBy.flatMap(c.context.authorName).map { T.foodsCreatedBy($0, Fmt.shortDate(f.createdAt ?? "")) }
            let barcode = f.barcode.map { T.foodsBarcodeLine($0) }
            Note([f.category.map { Fmt.categoryName($0) }, f.branded ? f.brand : nil, createdBy, barcode].compactMap { $0 }.joined(separator: " · "))
            RestrictionBadges(food: f)
            RestrictionNotes(content: c)
        } else {
            HStack(spacing: 6) {
                let note = T.foodsDetailNoteBase(Fmt.categoryName(f.category)) + (f.brand.map { " · \($0)" } ?? "") + (f.barcode.map { " · " + T.foodsBarcodeLine($0) } ?? "")
                Text(note + (f.verified ? " ·" : "")).font(MfpFont.sans(13, .footnote)).foregroundStyle(MfpColor.textSecondary).mfpLineHeight(1.4, size: 13)
                if f.verified { MfpFoodBadge(.verified, T.foodsVerified) }
            }
            RestrictionNotes(content: c)
            if c.alreadyInFamily { MfpBanner(T.foodsAlreadyInFamily, tone: .success) } else { MfpBanner(T.foodsBaseReadOnly, tone: .info).tightBody() }
            if let e = model.error { MfpBanner(commandErrorText(e), tone: .danger) }
        }
        CaloriePanel(food: f, measure: c.shownMeasure)
        if !c.family {
            Panel {
                PanelHeading(T.foodsMeasures)
                VStack(spacing: MfpSpace.s2) {
                    let unit = Fmt.unit(f.liquid)
                    ForEach(f.measures, id: \.measureId) { m in
                        TapRow(title: T.foodsMeasureLine("1", Fmt.measureName(m)), meta: Fmt.amount(m.baseAmount, unit),
                               selected: c.canEdit && c.selectedId == m.measureId, action: c.canEdit ? { model.choose(m.measureId) } : nil)
                    }
                    TapRow(title: Fmt.basis(unit), meta: "\(Fmt.num(f.per100.kcal, 0)) kcal",
                           selected: c.canEdit && c.chosen == grams100, action: c.canEdit ? { model.choose(grams100) } : nil)
                }
            }
        }
        // A base item the family already copied is changed in the family's copy (409 already-in-family).
        MenuMealsPanel(food: f, onOpen: c.canEdit && !c.alreadyInFamily ? { onNavigate(.menuMeals(f.foodId)) } : nil)
        let note = sourceLine(f) ?? (f.nutrientsPer100.isEmpty ? T.foodsOtherNutrientsMissing : nil)
        Panel {
            PanelHeading(T.nutritionFactsPer(Fmt.basis(Fmt.unit(f.liquid))))
            MfpNutritionFacts(factsRows(f), note: note)
        }
    }
}

/// Big calories of the default measure, its line, and the split (hidden when no macro has calories, RF-014 C02).
struct CaloriePanel: View {
    let food: FoodDetail
    let measure: Measure?
    var body: some View {
        let unit = Fmt.unit(food.liquid)
        let base = measure?.baseAmount ?? 100
        let values = FoodRules.scale(food.per100, base)
        let line = measure.map { T.foodsMeasureWithAmount(T.foodsMeasureLine("1", Fmt.measureName($0)), Fmt.amount(base, unit)) } ?? Fmt.basis(unit)
        let s = food.split
        Panel {
            HStack {
                HStack(alignment: .lastTextBaseline, spacing: 4) {
                    Text(Fmt.num(values.kcal, 0)).font(MfpFont.serif(34, .largeTitle)).monospacedDigit().foregroundStyle(MfpColor.textPrimary)
                        .mfpLineHeight(1.1, size: 34, serif: true)
                    Text("kcal").font(MfpFont.sans(14, .subheadline, .medium)).foregroundStyle(MfpColor.textSecondary)
                }
                Spacer(minLength: MfpSpace.s2)
                Text(line).font(MfpFont.sans(13, .footnote)).foregroundStyle(MfpColor.textSecondary)
            }
            if s.any {
                MfpMacroSplit([
                    MfpMacroSplitRow(.carbs, label: T.nutritionCarbs, percent: s.carbs, percentText: Fmt.percent(s.carbs), amount: "\(Fmt.grams(values.carbsG)) g"),
                    MfpMacroSplitRow(.protein, label: T.nutritionProtein, percent: s.protein, percentText: Fmt.percent(s.protein), amount: "\(Fmt.grams(values.proteinG)) g"),
                    MfpMacroSplitRow(.fat, label: T.nutritionFat, percent: s.fat, percentText: Fmt.percent(s.fat), amount: "\(Fmt.grams(values.fatG)) g"),
                ], label: T.nutritionSplitLabel(String(s.carbs), String(s.protein), String(s.fat)))
            }
        }
        .accessibilityElement(children: .contain)
        .accessibilityLabel(T.nutritionCalories)
    }
}

private let coreOrder = ["carbohydrate", "protein", "fat"]

/// Rows of "Informação nutricional (por 100 g)": calories and macros in bold, children right under their parent, and
/// only the nutrients the food informs (RF-ALI-ALIMENTO-013 C02: never a 0 for a missing one).
func factsRows(_ food: FoodDetail) -> [MfpNutritionRow] {
    let informed = food.nutrientsPer100
    func value(_ id: String, _ n: Double) -> String { "\(Fmt.num(n)) \(Fmt.nutrientUnit(id))" }
    func children(_ parent: String) -> [MfpNutritionRow] {
        informed.keys.sorted().filter { Fmt.nutrientParent($0) == parent }.map { MfpNutritionRow(id: $0, label: Fmt.nutrientName($0), value: value($0, informed[$0]!), level: .child) }
    }
    let core = ["carbohydrate": food.per100.carbsG, "protein": food.per100.proteinG, "fat": food.per100.fatG]
    var rows = [MfpNutritionRow(id: "energy", label: T.nutritionCalories, value: "\(Fmt.num(food.per100.kcal, 0)) kcal", level: .core)]
    for id in coreOrder {
        rows.append(MfpNutritionRow(id: id, label: Fmt.nutrientName(id), value: value(id, core[id]!), level: .core))
        rows += children(id)
    }
    let order = NutritionNames.nutrients.map(\.id)
    for id in informed.keys.sorted(by: { (order.firstIndex(of: $0) ?? 999) < (order.firstIndex(of: $1) ?? 999) })
    where Fmt.nutrientParent(id) == nil && !coreOrder.contains(id) && id != "energy" {
        rows.append(MfpNutritionRow(id: id, label: Fmt.nutrientName(id), value: value(id, informed[id]!)))
    }
    return rows
}

/// The warnings of the user's own restrictions (RF-ALI-RESTRICAO-005 C01): "Contém leite: atenção à intolerância à lactose
/// de Guilherme". A family food with nothing marked says "Alérgenos não informados" and warns nothing (C03, DEC-115).
struct RestrictionNotes: View {
    let content: FoodDetailModel.Content
    var body: some View {
        if content.allergensMissing {
            Note(T.nutritionAllergensMissing)
        } else {
            ForEach(foodRestrictionWarnings(content), id: \.self) { MfpBanner($0, tone: .warning, glyph: MfpGlyph.warning) }
        }
    }
}

func foodRestrictionWarnings(_ c: FoodDetailModel.Content) -> [String] {
    guard let r = c.restrictions, !c.allergensMissing else { return [] }
    let member = c.context.memberNames[c.context.memberId] ?? ""
    return c.food.allergens.filter { r.excludedAllergens.contains($0) }.map { a in
        let name = Fmt.lower(Fmt.allergenName(a))
        let restriction = r.restrictions.first { id in NutritionNames.restrictions.first { $0.id == id }?.allergens.contains(a) == true }
        return T.nutritionRestrictionWarning(name, restriction.map { Fmt.lower(Fmt.restrictionName($0)) } ?? name, member)
    }
}

/// The source under the facts: the license of Open Food Facts asks for it, on the family's copy too (RN-ALI-ALIMENTO-022 f).
func sourceLine(_ f: FoodDetail) -> String? {
    if f.branded { return f.verified ? T.foodsSourceOffVerified : T.foodsSourceOff }
    if f.source == .family { return nil }
    return f.verified ? T.foodsSourceBaseVerified : T.foodsSourceBase
}

/// "Contém leite", "Contém ovo" and the most permissive diet the food serves ("Vegano", else "Vegetariano").
struct RestrictionBadges: View {
    let food: FoodDetail
    var body: some View {
        let diet = foodDietBadge(food)
        if !food.allergens.isEmpty || diet != nil {
            MfpCluster(spacing: MfpSpace.s2) {
                ForEach(food.allergens, id: \.self) { MfpBadge(T.nutritionContains(Fmt.lower(Fmt.allergenName($0))), tone: .warning) }
                if let diet { MfpBadge(diet, tone: .success) }
            }
        }
    }
}

/// A diet that nothing excludes is not one the package confirms: Open Food Facts often does not say.
func foodDietBadge(_ food: FoodDetail) -> String? {
    if food.branded || (food.allergens.isEmpty && food.notForDiets.isEmpty) { return nil }
    let fits = FamilyFoodModel.fitsDiets(food)
    return fits.contains("vegan") ? T.foodsDietBadgeVegan : fits.contains("vegetarian") ? T.foodsDietBadgeVegetarian : nil
}

// MARK: - Form

/// Criar alimento / Editar alimento (RF-ALI-ALIMENTO-005, -006, -011, -016, -018): per 100 or per label serving, solid or
/// liquid; blank calories are computed from the macros (4/4/9); or the ingredients of a composite food (CompositeFoodViews).
struct FoodFormView: View {
    @Bindable var model: FoodFormModel
    let onBack: () -> Void
    @FocusState private var focus: FormField?
    @State private var picking = false
    private static let formNutrients = ["fiber", "sugars", "sodium"]

    @Environment(\.horizontalSizeClass) private var sizeClass
    var body: some View {
        if let picker = model.picker { FoodPickerView(model: picker, title: T.recipesIngredient) } else { page }
    }

    private var page: some View {
        FoodsPage(title: model.foodId != nil ? T.foodsEditFood : T.foodsCreateFood, large: true, onBack: onBack, spacing: MfpSpace.s3) {
            switch model.state {
            case .loading: FoodsLoading(shape: .item)
            case .failed: FoodsLoadError()
            case .ready(let c): form(c)
            }
        } dock: {
            if let c = model.content { FoodsDock(title: T.commonSave, busy: model.busy) { save() }.disabled(!c.canSave) }
        }
        .mfpSheet(isPresented: picking) {
            if let c = model.content {
                PickerSheet(label: T.foodsCategory, value: c.form.category, options: categoryOptions, pick: { v in model.edit { $0.category = v } }, close: { picking = false })
            }
        }
        .task { await model.load() }
        .onChange(of: model.saved) { _, saved in if saved { onBack() } }
        .onChange(of: model.error?.code) { _, code in if code == "barcode-in-family" { focus = .barcode } }
    }

    private var categoryOptions: [(id: String, name: String)] { [("", "")] + NutritionNames.categories.map { ($0.id, Fmt.categoryName($0.id)) } }

    private func save() { Task { if let field = await model.save() { focus = field } } }

    private func errorText(_ e: FieldError?) -> String? {
        switch e {
        case .name: T.foodsErrorNameRequired
        case .required: T.foodsErrorMacroRequired
        case .macrosOver100: T.foodsErrorMacrosOver100
        case .positive: T.foodsErrorPositive
        case .barcode: T.foodsErrorBarcode
        case .servings: T.recipesServingsInvalid
        case .servingName: T.foodsErrorServingNameRequired
        case nil: nil
        }
    }

    private func binding(_ key: WritableKeyPath<FoodForm, String>) -> Binding<String> {
        Binding(get: { model.content?.form[keyPath: key] ?? "" }, set: { v in model.edit { $0[keyPath: key] = v } })
    }

    @ViewBuilder private func form(_ c: FoodFormModel.Content) -> some View {
        let f = c.form
        let errors = c.shownErrors
        let barcodeTaken = model.error?.code == "barcode-in-family"
        let unit = Fmt.unit(f.liquid)
        if let e = model.error, !barcodeTaken { MfpBanner(commandErrorText(e), tone: .danger) }
        MfpField(T.nutritionName, text: binding(\.name), error: errorText(errors[.name]), kind: .name, maxLength: 80).focused($focus, equals: .name)
        if f.composite {
            PickerField(label: T.foodsCategory, value: f.category, options: categoryOptions, chevron: false) { picking = true }
            basis(c)
            CompositeFields(model: model, content: c, servings: binding(\.servings), servingsError: errorText(errors[.servings]),
                            servingName: binding(\.servingName), servingNameError: errorText(errors[.servingName]), focus: $focus)
        } else if f.perServing {
            barcodeField(c, taken: barcodeTaken, errors: errors)
            basis(c)
            pair {
                macro(T.foodsLabelServing, FoodUnits.label(unit), \.servingAmount, .servingAmount, errors)
            } second: {
                MfpField(T.foodsServingName, text: binding(\.servingName), optionalLabel: T.nutritionOptional, maxLength: 40)
            }
            macros(errors)
            if let preview = storedPreview(f, unit) { Note(preview) }
        } else {
            PickerField(label: T.foodsCategory, value: f.category, options: categoryOptions, chevron: false) { picking = true }
            basis(c)
            if !c.editing {
                MfpSegmentedControl(T.foodsUnitLabel, options: [T.foodsSolid, T.foodsLiquid], selected: f.liquid ? 1 : 0) { i in model.edit { $0.liquid = i == 1 } }
            }
            macros(errors)
            GroupHeading(T.foodsOtherNutrientsOptional)
            let extra = (Self.formNutrients + c.initial.nutrients.keys.sorted()).reduce(into: [String]()) { if !$0.contains($1) { $0.append($1) } }
            VStack(spacing: MfpSpace.s4) {
                ForEach(Array(stride(from: 0, to: extra.count, by: 2)), id: \.self) { i in
                    // The last of an odd number keeps to its column.
                    if i + 1 < extra.count { pair { nutrient(extra[i]) } second: { nutrient(extra[i + 1]) } }
                    else if sizeClass == .regular { pair { nutrient(extra[i]) } second: { Color.clear.frame(height: 0) } }
                    else { nutrient(extra[i]) }
                }
            }
            barcodeField(c, taken: barcodeTaken, errors: errors)
        }
    }

    @ViewBuilder private func barcodeField(_ c: FoodFormModel.Content, taken: Bool, errors: [FormField: FieldError]) -> some View {
        if !c.editing {
            MfpField(T.addFoodBarcode, text: binding(\.barcode), error: taken ? T.foodsErrorBarcodeTaken : errorText(errors[.barcode]),
                     optionalLabel: c.form.perServing ? nil : T.nutritionOptional, kind: .integer)
                .focused($focus, equals: .barcode)
        }
    }

    @ViewBuilder private func basis(_ c: FoodFormModel.Content) -> some View {
        if !c.editing {
            MfpSegmentedControl(T.foodsHowToEnter, options: [T.foodsPer100g, T.foodsPerLabelServing, T.foodsByIngredients],
                                selected: FormBasis.allCases.firstIndex(of: c.form.basis) ?? 0, wraps: true) { i in
                model.edit { $0.basis = FormBasis.allCases[i] }
            }
        }
    }

    @ViewBuilder private func macros(_ errors: [FormField: FieldError]) -> some View {
        VStack(spacing: MfpSpace.s4) {
            pair { macro(T.nutritionCalories, "kcal", \.kcal, .kcal, errors) } second: { macro(T.nutritionCarbs, "g", \.carbsG, .carbsG, errors) }
            pair { macro(T.nutritionProtein, "g", \.proteinG, .proteinG, errors) } second: { macro(T.nutritionFat, "g", \.fatG, .fatG, errors) }
        }
    }

    private func macro(_ label: String, _ unit: String, _ key: WritableKeyPath<FoodForm, String>, _ field: FormField, _ errors: [FormField: FieldError]) -> some View {
        MfpField(label, text: binding(key), error: errorText(errors[field]), kind: .decimal, unit: unit).focused($focus, equals: field)
    }

    private func nutrient(_ id: String) -> some View {
        MfpField(Fmt.nutrientName(id), text: Binding(get: { model.content?.form.nutrients[id] ?? "" }, set: { v in model.edit { $0.nutrients[id] = v } }),
                 optionalLabel: T.nutritionOptional, kind: .decimal, unit: Fmt.nutrientUnit(id))
    }

    /// Two fields side by side on regular widths, one under the other on the phone (prototype `.sx-fields`: 2 columns from
    /// 600 pt, 16 pt between columns and rows).
    @ViewBuilder private func pair<A: View, B: View>(@ViewBuilder _ first: () -> A, @ViewBuilder second: () -> B) -> some View {
        if sizeClass == .regular {
            HStack(alignment: .top, spacing: MfpSpace.s4) {
                first().frame(maxWidth: .infinity)
                second().frame(maxWidth: .infinity)
            }
        } else {
            VStack(spacing: MfpSpace.s4) {
                first()
                second()
            }
        }
    }

    /// "O app guarda por 100 g (217 kcal) e cria a medida “fatia = 30 g”." while the serving values are valid.
    private func storedPreview(_ f: FoodForm, _ unit: String) -> String? {
        func ok(_ t: String) -> Double? { FoodRules.parseDecimal(t, portuguese: Fmt.pt).flatMap { $0.isNaN ? nil : $0 } }
        guard let typed = ok(f.servingAmount), typed > 0, case let serving = FoodUnits.stored(typed, unit), let carbs = ok(f.carbsG), let protein = ok(f.proteinG), let fat = ok(f.fatG) else { return nil }
        let kcal = ok(f.kcal) ?? FoodRules.kcalFromMacros(protein: protein, carbs: carbs, fat: fat)
        let per100 = FoodRules.servingToPer100(Macros(kcal, protein, carbs, fat), serving: serving)
        let name = f.servingName.trimmingCharacters(in: .whitespaces)
        let measure = T.foodsMeasureEquals(name.isEmpty ? T.nutritionServing : name, Fmt.amount(serving, unit))
        return T.foodsStoredPer100(Fmt.num(per100.kcal, 0), measure)
    }
}

// MARK: - Measures and allergens

/// Medidas de um alimento da família (RF-ALI-ALIMENTO-010 C03).
struct FoodMeasuresView: View {
    @Bindable var model: FamilyFoodModel
    let snackbar: MfpSnackbarCenter
    let onBack: () -> Void
    @FocusState private var focus: FamilyFoodModel.Field?
    @State private var picking = false

    var body: some View {
        FoodsPage(title: T.foodsMeasures, large: true, onBack: onBack, spacing: MfpSpace.s3, snackbar: snackbar) {
            switch model.state {
            case .loading: FoodsLoading(shape: .item)
            case .failed: FoodsLoadError()
            case .ready(let c): content(c.food)
            }
        } dock: {
            if model.content != nil {
                FoodsDock(title: T.foodsAddMeasure, busy: model.busy) {
                    Task {
                        let before = model.changes.version
                        if let f = await model.addMeasure() { focus = f }
                        else if model.changes.version != before { snackbar.show(MfpSnackbarMessage(T.foodsMeasureAdded)) }
                    }
                }
            }
        }
        .mfpSheet(isPresented: picking) {
            PickerSheet(label: T.nutritionMeasure, value: model.kind, options: kindOptions, pick: { model.kind = $0 }, close: { picking = false })
        }
        .task { await model.load() }
    }

    private var kindOptions: [(id: String, name: String)] { NutritionNames.measureKinds.map { ($0.id, Fmt.lower(Fmt.measureKindName($0.id))) } }

    @ViewBuilder private func content(_ food: FoodDetail) -> some View {
        let unit = Fmt.unit(food.liquid)
        Note(T.foodsMeasuresOf(food.name))
        if let e = model.error { MfpBanner(commandErrorText(e), tone: .danger) }
        VStack(spacing: MfpSpace.s2) {
            ForEach(food.measures, id: \.measureId) { m in
                MfpListItem(T.foodsMeasureLine("1", Fmt.measureName(m)), meta: Fmt.amount(m.baseAmount, unit))
            }
        }
        .accessibilityElement(children: .contain)
        .accessibilityLabel(T.foodsMeasures)
        Panel {
            PanelHeading(T.foodsNewMeasure)
            HStack(alignment: .top, spacing: MfpSpace.s3) {
                // 120 pt and the amount beside it (prototype `.sx-qty`).
                PickerField(label: T.nutritionMeasure, value: model.kind, options: kindOptions, chevron: false) { picking = true }.frame(width: 120)
                MfpField(T.foodsEqualsTo, text: $model.equals, error: model.submitted && model.amountInvalid ? T.foodsErrorPositive : nil, kind: .decimal, unit: FoodUnits.label(unit))
                    .focused($focus, equals: .amount).frame(maxWidth: .infinity)
            }
            MfpField(T.nutritionName, text: $model.name, error: model.submitted && model.nameMissing ? T.foodsErrorMeasureName : nil,
                     optionalLabel: model.kind == "custom" ? nil : T.nutritionOptional, maxLength: 40)
                .focused($focus, equals: .name)
        }
    }
}

/// Alérgenos e dietas de um alimento da família (RF-ALI-RESTRICAO-006).
struct FoodAllergensView: View {
    @Bindable var model: FamilyFoodModel
    let onBack: () -> Void

    var body: some View {
        FoodsPage(title: T.foodsAllergensAndDiets, large: true, onBack: onBack) {
            switch model.state {
            case .loading: FoodsLoading(shape: .item)
            case .failed: FoodsLoadError()
            case .ready(let c): content(c.food)
            }
        } dock: {
            if model.content != nil { FoodsDock(title: T.commonSave, busy: model.busy) { Task { await model.saveAllergens() } } }
        }
        .task { await model.load() }
        .onChange(of: model.saved) { _, saved in if saved { onBack() } }
    }

    @ViewBuilder private func content(_ food: FoodDetail) -> some View {
        Note(T.foodsAllergensHint(food.name))
        if let e = model.error { MfpBanner(commandErrorText(e), tone: .danger) }
        GroupHeading(T.foodsContainsHeading)
        // 55 pt from row to row, as the prototype's 48 pt checkboxes with 8 pt between them.
        VStack(alignment: .leading, spacing: 11) {
            ForEach(FamilyFoodModel.allergenIds, id: \.self) { id in
                MfpCheckbox(Fmt.allergenName(id), isOn: Binding(get: { model.allergens.contains(id) },
                                                                 set: { on in if on { model.allergens.insert(id) } else { model.allergens.remove(id) } }))
            }
        }
        GroupHeading(T.foodsFitsDiets)
        VStack(alignment: .leading, spacing: 11) {
            ForEach(NutritionNames.diets, id: \.id) { d in
                let conflict = FamilyFoodModel.conflictingAllergens(d.id, model.allergens)
                MfpCheckbox(Fmt.dietName(d.id), isOn: Binding(get: { model.fits.contains(d.id) && conflict.isEmpty },
                                                               set: { on in if on { model.fits.insert(d.id) } else { model.fits.remove(d.id) } }),
                            description: conflict.isEmpty ? nil : T.foodsDietNo(Fmt.joinNames(conflict.map { Fmt.lower(Fmt.allergenName($0)) })))
                    .disabled(!conflict.isEmpty)
            }
        }
    }
}

/// An `mfp-list-item--interactive` with a leading icon: the same card as `MfpListItem`, with the title in the danger
/// color for "Excluir" (the prototype colors the whole item).
struct ActionCard: View {
    let glyph: String
    let title: String
    var danger = false
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            HStack(spacing: MfpSpace.s3) {
                MfpStrokeIcon(glyph, size: 22, lineWidth: 2)
                Text(title).font(MfpFont.sans(16, .body, .bold)).lineLimit(1)
                    .frame(maxWidth: .infinity, alignment: .leading)
            }
            .foregroundStyle(danger ? MfpColor.dangerFg : MfpColor.textPrimary)
            .padding(.horizontal, 15).padding(.vertical, 11)
            .frame(minHeight: 64)
            .background(MfpColor.bgSurface, in: .rect(cornerRadius: MfpRadius.lg))
            .overlay { RoundedRectangle(cornerRadius: MfpRadius.lg).strokeBorder(MfpColor.borderDefault, lineWidth: 1) }
            .contentShape(.rect)
        }
        .buttonStyle(.plain)
    }
}
