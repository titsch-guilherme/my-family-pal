import MFPCommon
import MFPDesignSystem
import SwiftUI

// Composite food and the generated menu (RF-ALI-ALIMENTO-018, -019, -021; prototype Alimentos `criarComposto`,
// `criarCompostoPorcoes`, `criarCompostoErro`, `refeicoes`).
// Port of the Android CompositeFields, FoodPickerScreens and FoodMenuMealsRoute.

/// "Pelos ingredientes": the ingredients, the servings they make, the name of one, its values and, in a new food, the
/// meals of the generated menu.
struct CompositeFields: View {
    let model: FoodFormModel
    let content: FoodFormModel.Content
    let servings: Binding<String>
    let servingsError: String?
    let servingName: Binding<String>
    let servingNameError: String?
    let focus: FocusState<FormField?>.Binding
    @Environment(\.horizontalSizeClass) private var sizeClass

    var body: some View {
        let form = content.form
        GroupHeading(T.recipesIngredients)
        if !form.ingredients.isEmpty {
            VStack(spacing: MfpSpace.s2) { ForEach(form.ingredients) { row($0) } }
        }
        MfpButton(T.recipesAddIngredient, variant: .secondary, glyph: "M12 5v14M5 12h14") { model.pickIngredient() }
        // There is a serving to show: an invalid number of servings makes none.
        let makes = form.ingredients.isEmpty ? nil : CompositeRules.servings(from: form.servings)
        // Side by side on regular widths, as the other fields of the form.
        let fields = sizeClass == .regular ? AnyLayout(HStackLayout(alignment: .top, spacing: MfpSpace.s4)) : AnyLayout(VStackLayout(alignment: .leading, spacing: MfpSpace.s4))
        fields {
            MfpField(T.recipesYieldField, text: servings, error: servingsError, kind: .integer).focused(focus, equals: .servings)
            MfpField(T.foodsServingName, text: servingName, help: makes.map { help(form, $0) }, error: servingNameError, maxLength: 40)
                .focused(focus, equals: .servingName)
        }
        if let makes {
            let serving = CompositeRules.serving(form.ingredients, servings: makes)
            total(form, serving.values, Fmt.amount(serving.amount, "g"))
        }
        // An existing food has its own screen for this ("No cardápio", RF-ALI-ALIMENTO-019).
        if !content.editing {
            GroupHeading(T.foodsMenuMeals)
            MenuGroupChecks(groups: Binding(get: { form.menuGroups }, set: { g in model.edit { $0.menuGroups = g } }))
        }
    }

    private func help(_ form: FoodForm, _ makes: Int) -> String {
        let amount = Fmt.amount(CompositeRules.serving(form.ingredients, servings: makes).amount, "g")
        return makes > 1 ? T.foodsCompositeServingsHelp(Fmt.amount(CompositeRules.serving(form.ingredients).amount, "g"), String(makes), amount)
            : T.foodsCompositeServingHelp(amount)
    }

    private func row(_ i: FoodIngredient) -> some View {
        let quantity = FoodUnits.plainBase(i.measureId).map { Fmt.amount(i.quantity, $0) }
            ?? T.foodsMeasureLine(Fmt.num(i.quantity, 2), DiaryFmt.measureLabel(i.measureName, i.quantity))
        return MfpListItem(i.name, meta: "\(quantity) · \(Fmt.num(i.values.kcal, 0)) kcal") { EmptyView() } trailing: {
            RemoveRowButton(name: i.name) { model.removeIngredient(i) }
        }
    }

    /// Read as one text: the serving, its calories and macros.
    private func total(_ form: FoodForm, _ values: Macros, _ amount: String) -> some View {
        let name = form.servingName.trimmingCharacters(in: .whitespaces)
        return Panel {
            Note(T.foodsCompositeServing(name.isEmpty ? T.nutritionServing : name, amount))
            BigCalories(value: Fmt.num(values.kcal, 0))
            Note(T.foodsMacrosLine(Fmt.num(values.carbsG, 0), Fmt.num(values.proteinG, 0), Fmt.num(values.fatG, 0)))
        }
        .accessibilityElement(children: .combine)
        .accessibilityAddTraits(.updatesFrequently)
    }
}

/// The trash at the end of a row, an ingredient or a food of every day: 22 pt, stroke 2 of 24.
struct RemoveRowButton: View {
    let name: String
    let action: () -> Void
    var body: some View {
        Button(action: action) { MfpStrokeIcon(FoodGlyph.trashInRow, size: 22, lineWidth: 22 / 12) }
            .buttonStyle(.mfpIcon())
            .accessibilityLabel(T.foodsRemoveIngredient(name))
    }
}

/// The meal groups of the generated menu, one checkbox each.
struct MenuGroupChecks: View {
    @Binding var groups: Set<MenuMealGroup>
    var body: some View {
        VStack(alignment: .leading, spacing: MfpSpace.s3) {
            ForEach(MenuMealGroup.allCases, id: \.self) { g in
                MfpCheckbox(Fmt.menuGroupName(g), isOn: Binding(get: { groups.contains(g) }, set: { on in if on { groups.insert(g) } else { groups.remove(g) } }))
            }
        }
    }
}

/// "No cardápio" of the detail: the meals the generated menu can use the food in; a dependent only reads them.
struct MenuMealsPanel: View {
    let food: FoodDetail
    let onOpen: (() -> Void)?
    var body: some View {
        let names = MenuMealGroup.allCases.filter(food.menuGroups.contains).map(Fmt.menuGroupName)
        Panel {
            PanelHeading(T.diaryOnTheMenu)
            TapRow(title: T.foodsMenuMeals, meta: names.isEmpty ? T.foodsMenuMealsNone : names.joined(separator: " · "), action: onOpen)
        }
    }
}

/// "Usar no cardápio" (RF-ALI-ALIMENTO-019): a base food is marked without being copied to the family.
struct FoodMenuMealsView: View {
    @Bindable var model: FamilyFoodModel
    let onBack: () -> Void

    var body: some View {
        FoodsPage(title: T.foodsMenuMealsTitle, large: true, onBack: onBack, spacing: MfpSpace.s3) {
            switch model.state {
            case .loading: FoodsLoading()
            case .failed: FoodsLoadError()
            case .ready(let c):
                Note(T.foodsMenuMealsHint(c.food.name))
                if let e = model.error { MfpBanner(commandErrorText(e), tone: .danger) }
                GroupHeading(T.foodsMenuMeals)
                MenuGroupChecks(groups: $model.groups)
            }
        } dock: {
            if model.content != nil { FoodsDock(title: T.commonSave, busy: model.busy) { Task { await model.saveMenuMeals() } } }
        }
        .task { await model.load() }
        .onChange(of: model.saved) { _, saved in if saved { onBack() } }
    }
}

/// The two steps of `FoodPickerModel`, as the ingredient of a recipe (prototype Receitas `ingrediente`), and the reader over
/// the search (prototype Alimentos `escolherIngrediente`, `leitorIngrediente`).
struct FoodPickerView: View {
    @Bindable var model: FoodPickerModel
    let title: String
    var searchTitle = T.recipesChooseIngredient
    var busy = false
    var error: ActionError?
    @State private var picking = false
    @State private var snackbar = MfpSnackbarCenter()

    var body: some View {
        if let form = model.register {
            FoodFormView(model: form, onBack: { Task { await model.closeRegister() } })
        } else if let reader = model.reader {
            FoodBarcodeView(model: reader, snackbar: snackbar, onBack: model.closeReader, onReplace: { next in Task { await model.replaceReader(next) } })
        } else {
            steps
        }
    }

    @ViewBuilder private var steps: some View {
        switch model.food {
        case nil: search
        case .loading: FoodsPage(title: title, large: true, onBack: model.back) { FoodsLoading() }
        case .failed: FoodsPage(title: title, large: true, onBack: model.back) { FoodsLoadError { Task { await model.retryFood() } } }
        case .ready(let food): quantity(food)
        }
    }

    private var search: some View {
        FoodsPage(title: searchTitle, large: true, onBack: model.back) {
            MfpSearchField(T.foodsSearchPlaceholder, text: Binding(get: { model.text }, set: { model.setText($0) }), placeholder: T.foodsSearchPlaceholder)
            if model.readsBarcode {
                MfpChip(T.addFoodBarcode, check: false, action: model.readBarcode) { MfpStrokeIcon(FoodGlyph.barcode, size: 18, lineWidth: 2) }
            }
            switch model.results {
            case nil: EmptyView()
            case .loading: FoodsLoading(shape: .list)
            case .failed: FoodsLoadError { model.retrySearch() }
            case .ready(let foods):
                if foods.isEmpty {
                    MfpEmptyState(T.addFoodNothingFound(model.text.trimmingCharacters(in: .whitespaces)), glyph: FoodGlyph.search)
                } else {
                    VStack(spacing: MfpSpace.s2) {
                        ForEach(foods) { f in
                            picked(f.name, f.source, f.verified, Fmt.amount(f.baseAmount, Fmt.unit(f.liquid)), f.perDefault) { Task { await model.choose(f.foodId) } }
                        }
                    }
                }
            }
        }
    }

    private func quantity(_ food: FoodDetail) -> some View {
        let measures = DiaryFmt.recordableMeasures(food).map { (id: $0.measureId, name: DiaryFmt.measureOption($0, liquid: food.liquid)) }
        let unit = Fmt.unit(food.liquid)
        return FoodsPage(title: title, large: true, onBack: model.back, spacing: MfpSpace.s3) {
            picked(food.name, food.source, food.verified, Fmt.amount(100, unit), food.per100)
            if model.duplicate { MfpBanner(T.foodsDuplicateIngredient, tone: .danger) }
            if let error { MfpBanner(commandErrorText(error), tone: .danger) }
            // `.sx-qty`: 120 pt for the amount, the measure takes the rest, 12 apart.
            HStack(alignment: .top, spacing: MfpSpace.s3) {
                MfpField(T.addFoodHowMuch, text: $model.quantity, error: model.quantityInvalid ? T.addFoodQuantityInvalid : nil, kind: .decimal).frame(width: 120)
                PickerField(label: T.nutritionMeasure, value: model.measureId, options: measures) { picking = true }.frame(maxWidth: .infinity)
            }
            if let i = model.ingredient {
                Note(T.recipesIngredientValues(Fmt.amount(i.baseAmount, unit), Fmt.num(i.values.kcal, 0), Fmt.num(i.values.carbsG, 0),
                                               Fmt.num(i.values.proteinG, 0), Fmt.num(i.values.fatG, 0)))
            }
        } dock: {
            FoodsDock(title: T.nutritionAdd, busy: busy) { model.add() }
        }
        .mfpSheet(isPresented: picking) {
            PickerSheet(label: T.nutritionMeasure, value: model.measureId, options: measures, pick: { model.measureId = $0 }, close: { picking = false })
        }
    }

    /// "Da família · 100 mL · 62 kcal", with the macros and the verified badge.
    private func picked(_ name: String, _ source: FoodSource, _ verified: Bool, _ size: String, _ values: Macros, action: (() -> Void)? = nil) -> some View {
        MfpFoodItem(name, meta: T.recipesFoodLine(source == .family ? T.recipesFamilyCatalog : T.foodsBaseCatalog, size, Fmt.num(values.kcal, 0)),
                    macros: foodMacros(values), badges: verified ? [(.verified, T.foodsVerified)] : [], action: action)
    }
}
