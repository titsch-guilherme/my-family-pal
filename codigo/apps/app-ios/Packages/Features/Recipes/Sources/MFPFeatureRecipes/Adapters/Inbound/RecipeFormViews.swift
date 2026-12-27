import MFPCommon
import MFPDesignSystem
import SwiftUI

// Nova receita / Editar receita (RF-ALI-RECEITA-003, -004, -006, -008): prototype Receitas, states `criar`, `editar` and
// `ingrediente`. Values per serving come from the ingredients as they are added (no field to type them, RF-006 C02).

/// The message under a field the form refuses.
func fieldText(_ field: FormField) -> String {
    switch field {
    case .name: T.recipesNameRequired
    case .meals: T.recipesPickOneMeal
    case .servings: T.recipesServingsInvalid
    case .prepMinutes: T.recipesPrepInvalid
    case .ingredients: T.recipesAddOneIngredient
    }
}

/// "Da família · 100 g · 389 kcal".
func foodLine(family: Bool, amount: String, kcal: Double) -> String {
    T.recipesFoodLine(family ? T.recipesFamilyCatalog : T.foodsBaseCatalog, amount, RFmt.kcal(kcal))
}

/// "7,5 mL = 6 kcal · C 1 g · P 0 g · G 0 g" of the quantity being typed.
func quantityValuesText(_ q: IngredientQuantity) -> String? {
    guard let c = q.computed else { return nil }
    let v = c.values
    return T.recipesIngredientValues("\(RFmt.num(c.base, 1)) \(RFmt.unit(q.food.liquid))", RFmt.kcal(v.kcal), RFmt.num(v.carbsG, 0),
                                     RFmt.num(v.proteinG, 0), RFmt.num(v.fatG, 0))
}

private func foodMacros(_ m: Macros) -> [MfpFoodMacro] {
    [MfpFoodMacro(T.foodsCarbsShort(RFmt.num(m.carbsG, 0)), kind: .carbs),
     MfpFoodMacro(T.foodsProteinShort(RFmt.num(m.proteinG, 0)), kind: .protein),
     MfpFoodMacro(T.foodsFatShort(RFmt.num(m.fatG, 0)), kind: .fat)]
}

struct RecipeFormView: View {
    @Bindable var model: RecipeFormModel
    let snackbar: MfpSnackbarCenter
    /// Back to the screen under the form (the edit saved, or cancelled).
    let onBack: () -> Void
    /// A new recipe saved: its detail takes the form's place.
    let onCreated: (String) -> Void
    /// "Cadastrar alimento" (RF-ALI-RECEITA-003 C05); nil where the Foods section is not in the app.
    let onCreateFood: (() -> Void)?
    /// "Código de barras" beside the search (RF-ALI-RECEITA-013); nil where the Foods section is not in the app.
    let onReadBarcode: (() -> Void)?

    private var title: String { model.recipeId == nil ? T.recipesNewRecipeTitle : T.recipesEditTitle }

    var body: some View {
        Group {
            switch model.state {
            case .loading: RecipesPage(title: title, onBack: onBack) { RecipesLoading(shape: .item) }
            case .failed: RecipesPage(title: title, onBack: onBack) { RecipesLoadError { Task { await model.retry() } } }
            case .ready(let s):
                if !s.context.canEdit {
                    RecipesPage(title: title, onBack: onBack) { MfpEmptyState(T.foodsErrorAdultRequired, module: .alimentacao) }
                } else {
                    switch model.step {
                    case .form: RecipeFormStep(model: model, title: title, state: s, snackbar: snackbar, onBack: cancel, save: save)
                    case .search: IngredientSearchStep(model: model, snackbar: snackbar, onCreateFood: onCreateFood, onReadBarcode: onReadBarcode)
                    case .quantity(_, let editing): IngredientQuantityStep(model: model, editing: editing, snackbar: snackbar)
                    }
                }
            }
        }
        .task { await model.load() }
    }

    private func cancel() {
        model.cancel()
        onBack()
    }

    private func save() {
        Task {
            guard let id = await model.save() else { return }
            if model.recipeId == nil { onCreated(id) } else { onBack() }
        }
    }
}

private struct RecipeFormStep: View {
    @Bindable var model: RecipeFormModel
    let title: String
    let state: RecipeFormModel.State
    let snackbar: MfpSnackbarCenter
    let onBack: () -> Void
    let save: () -> Void
    @Environment(\.horizontalSizeClass) private var sizeClass

    var body: some View {
        let form = state.form
        RecipesPage(title: title, onBack: onBack, snackbar: snackbar, spacing: MfpSpace.s3) {
            // The banners sit above the form's stack, 16 pt from it (the page gap), not the 12 of the fields.
            if let e = model.error { MfpBanner(commandErrorText(e), tone: .danger).padding(.bottom, 4) }
            // RF-ALI-RECEITA-004 C02 (RN-ALI-RECEITA-006): the menus that use it keep the values; generating again uses the new version.
            if !state.menuWeeks.isEmpty { MfpBanner(T.recipesInMenuEditNote(RFmt.weeksText(state.menuWeeks)), tone: .info).padding(.bottom, 4) }
            MfpField(T.nutritionName, text: binding(\.name), error: shown(.name), kind: .name, maxLength: 80)
            VStack(alignment: .leading, spacing: MfpSpace.s2) {
                // sx-fieldset: the legend in the field label style; the 44 pt checkbox rows start 5 pt higher than 8 below it.
                Text(T.recipesMealsQuestion).font(MfpFont.label).foregroundStyle(MfpColor.textPrimary).padding(.bottom, -5)
                ForEach(MealGroup.allCases, id: \.self) { g in
                    MfpCheckbox(RFmt.groupName(g), isOn: Binding(get: { form.groups.contains(g) }, set: { _ in model.toggleGroup(g) }))
                }
                let mealsError = shown(.meals)
                // mfp-field__help: 400 12/1.45.
                Text(mealsError ?? T.recipesMealsHint).font(MfpFont.sans(12, .caption)).mfpLineHeight(1.45, size: 12)
                    .foregroundStyle(mealsError != nil ? MfpColor.dangerFg : MfpColor.textSecondary)
            }
            // `.sx-fields`: stacked on the phone, side by side (16 apart) from 600 pt.
            let fields = sizeClass == .regular ? AnyLayout(HStackLayout(alignment: .top, spacing: MfpSpace.s4)) : AnyLayout(VStackLayout(spacing: MfpSpace.s4))
            fields {
                MfpField(T.recipesYieldField, text: binding(\.servings), error: shown(.servings), kind: .integer).frame(maxWidth: .infinity)
                MfpField(T.recipesPrepTime, text: binding(\.prepMinutes), error: shown(.prepMinutes), optionalLabel: T.nutritionOptional,
                         kind: .integer, unit: "min").frame(maxWidth: .infinity)
            }
            GroupHeading(T.recipesIngredients)
            if !form.ingredients.isEmpty {
                VStack(spacing: MfpSpace.s2) {
                    ForEach(form.ingredients) { i in IngredientRow(ingredient: i) { Task { await model.editIngredient(i) } } }
                }
            }
            if let e = shown(.ingredients) { Text(e).font(MfpFont.sans(13, .footnote)).foregroundStyle(MfpColor.dangerFg) }
            MfpButton(T.recipesAddIngredient, variant: .secondary, glyph: RecipeGlyph.plus) { model.openSearch() }
            if let servings = Int(form.servings.trimmingCharacters(in: .whitespaces)), (1...50).contains(servings), !form.ingredients.isEmpty {
                CaloriePanel(values: RecipeRules.perServing(form.ingredients, servings: servings), note: T.recipesCalculated, split: false)
            }
            MfpField(T.recipesInstructions, text: binding(\.instructions), placeholder: T.recipesInstructionsPlaceholder,
                     optionalLabel: T.nutritionOptional, kind: .longText, maxLength: 4000)
        } dock: {
            // `.sx-dock`: only the save button (back leaves the form); from 600 pt at the end, at least 280 wide.
            MfpActionDock {
                MfpButton(model.recipeId != nil ? T.recipesSaveChanges : T.recipesSave, busy: model.busy, large: true, action: save)
                    .frame(minWidth: sizeClass == .regular ? 280 : nil)
            }
        }
    }

    private func shown(_ field: FormField) -> String? { model.showErrors && state.errors.contains(field) ? fieldText(field) : nil }

    private func binding(_ key: WritableKeyPath<RecipeForm, String>) -> Binding<String> {
        Binding(get: { model.current?.form[keyPath: key] ?? "" }, set: { v in model.change { $0[keyPath: key] = v } })
    }
}

/// "Escolha o ingrediente": foods of the family and the base by name, or by the barcode of the package (RF-ALI-RECEITA-013).
private struct IngredientSearchStep: View {
    @Bindable var model: RecipeFormModel
    let snackbar: MfpSnackbarCenter
    let onCreateFood: (() -> Void)?
    let onReadBarcode: (() -> Void)?

    var body: some View {
        RecipesPage(title: T.recipesChooseIngredient, onBack: { model.stepBack() }, snackbar: snackbar) {
            MfpSearchField(T.foodsSearchPlaceholder, text: Binding(get: { model.searchText }, set: { model.setSearchText($0) }), placeholder: T.foodsSearchPlaceholder)
            if let onReadBarcode {
                MfpChip(T.addFoodBarcode, check: false, action: { model.readBarcode(); onReadBarcode() }) { MfpStrokeIcon(RecipeGlyph.barcode, size: 18, lineWidth: 2) }
            }
            switch model.foods {
            case nil: EmptyView()
            case .loading: RecipesLoading(shape: .list, what: T.recipesIngredients)
            case .failed: RecipesLoadError()
            case .ready(let foods):
                if foods.isEmpty {
                    MfpEmptyState(T.addFoodNothingFound(model.searchText.trimmingCharacters(in: .whitespaces)), message: T.addFoodNothingFoundBody, glyph: RecipeGlyph.search) {
                        if let onCreateFood { MfpButton(T.foodsCreateFood, fullWidth: false) { model.createFood(); onCreateFood() } }
                    }
                } else {
                    VStack(spacing: MfpSpace.s2) {
                        ForEach(foods) { f in
                            MfpFoodItem(f.name, meta: foodLine(family: f.family, amount: "\(RFmt.num(f.baseAmount, 0)) \(RFmt.unit(f.liquid))", kcal: f.perDefault.kcal),
                                        macros: foodMacros(f.perDefault), badges: f.verified ? [(.verified, T.foodsVerified)] : []) {
                                Task { await model.chooseFood(f.foodId) }
                            }
                        }
                    }
                }
            }
        }
    }
}

/// "Quanto?" of one ingredient, in a measure of the food (RF-ALI-RECEITA-008).
private struct IngredientQuantityStep: View {
    @Bindable var model: RecipeFormModel
    let editing: RecipeIngredient?
    let snackbar: MfpSnackbarCenter
    @Environment(\.horizontalSizeClass) private var sizeClass

    var body: some View {
        let title = editing?.name ?? T.recipesIngredient
        if let q = model.quantity {
            let unit = RFmt.unit(q.food.liquid)
            RecipesPage(title: title, onBack: { model.stepBack() }, snackbar: snackbar, spacing: MfpSpace.s3) {
                MfpFoodItem(q.food.name, meta: foodLine(family: q.food.family, amount: "100 \(unit)", kcal: q.food.per100.kcal),
                            macros: foodMacros(q.food.per100), badges: q.food.verified ? [(.verified, T.foodsVerified)] : [])
                if q.duplicate { MfpBanner(T.recipesDuplicateIngredient, tone: .danger) }
                // `.sx-qty`: 120 pt for the amount, the measure takes the rest, 12 apart.
                HStack(alignment: .top, spacing: MfpSpace.s3) {
                    MfpField(T.addFoodHowMuch, text: Binding(get: { model.quantity?.text ?? "" }, set: { model.quantity?.text = $0 }),
                             error: q.invalid ? T.addFoodQuantityInvalid : nil, kind: .decimal).frame(width: 120)
                    PickerField(label: T.nutritionMeasure, value: q.measureId, options: options(q)) { model.choosingMeasure = true }.frame(maxWidth: .infinity)
                }
                if let text = quantityValuesText(q) { Note(text) }
                if q.canFlex {
                    MfpCheckbox(T.recipesFlexibleQuantity, isOn: Binding(get: { model.quantity?.flexible ?? false }, set: { model.quantity?.flexible = $0 }),
                                description: T.recipesFlexibleQuantityHint)
                }
            } dock: {
                MfpActionDock {
                    if editing != nil {
                        HStack(spacing: MfpSpace.s2) {
                            MfpButton(T.recipesRemoveIngredient, variant: .text, fullWidth: false) { model.removeIngredient() }
                            MfpButton(T.recipesSaveChanges) { model.doneIngredient() }
                        }
                    } else {
                        MfpButton(T.nutritionAdd, large: true) { model.doneIngredient() }.frame(minWidth: sizeClass == .regular ? 280 : nil)
                    }
                }
            }
            .mfpSheet(isPresented: model.choosingMeasure) {
                PickerSheet(label: T.nutritionMeasure, value: q.measureId, options: options(q), pick: { model.quantity?.measureId = $0 }, close: { model.choosingMeasure = false })
            }
        } else {
            RecipesPage(title: title, onBack: { model.stepBack() }, snackbar: snackbar) {
                if case .failed = model.food { RecipesLoadError() } else { RecipesLoading(shape: .item) }
            }
        }
    }

    private func options(_ q: IngredientQuantity) -> [(id: String, name: String)] {
        q.measures.map { ($0.measureId, RFmt.measureOption($0, liquid: q.food.liquid)) }
    }
}
