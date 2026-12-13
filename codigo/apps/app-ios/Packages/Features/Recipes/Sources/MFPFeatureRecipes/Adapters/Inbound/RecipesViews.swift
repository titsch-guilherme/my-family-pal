import MFPCommon
import MFPDesignSystem
import SwiftUI

// Recipe screens (prototype Receitas): list (`lista`, `vazio`) and detail (`detalhe`, `acoes`, `excluir`).

/// Order of the meal chips in the prototype.
let recipeChips: [MealGroup] = [.lunchAndDinner, .breakfast, .snacks]

/// "4 porções · 40 min · 620 kcal por porção".
func summaryNote(_ r: RecipeSummary) -> String {
    [r.servings.map { T.recipesServingsCount(String($0)) }, r.prepMinutes.map(RFmt.prepText), T.nutritionKcalPerServing(RFmt.kcal(r.perServing.kcal))]
        .compactMap { $0 }.joined(separator: " · ")
}

/// "Para Almoço e jantar · P 43 g · C 65 g · G 19 g".
func mealsAndMacros(_ r: RecipeSummary) -> String {
    let m = r.perServing
    let meals = r.meals.isEmpty ? nil : T.recipesMealsLine(RFmt.mealsText(r.meals))
    return [meals, T.recipesMacroLine(RFmt.num(m.proteinG, 0), RFmt.num(m.carbsG, 0), RFmt.num(m.fatG, 0))].compactMap { $0 }.joined(separator: " · ")
}

/// "4 porções · 40 min · Para Almoço e jantar".
func detailFacts(_ r: RecipeDetail) -> String {
    [T.recipesServingsCount(String(r.servings)), r.prepMinutes.map(RFmt.prepText), r.meals.isEmpty ? nil : T.recipesMealsLine(RFmt.mealsText(r.meals))]
        .compactMap { $0 }.joined(separator: " · ")
}

/// "Por porção: 125 g · 206 kcal · C 0 g · P 38,8 g · G 4,5 g" (RF-ALI-RECEITA-009 C01).
func ingredientPerServingText(_ i: RecipeIngredient, servings: Int) -> String {
    let (values, base) = RecipeRules.ingredientPerServing(i, servings: servings)
    return T.recipesIngredientPerServing(base.map { "\(RFmt.num($0, 1)) \(RFmt.unit(i.liquid))" } ?? RFmt.ingredientMeta(i), RFmt.kcal(values.kcal),
                                         RFmt.num(values.carbsG, 1), RFmt.num(values.proteinG, 1), RFmt.num(values.fatG, 1))
}

/// The confirmation of "Excluir" (RF-ALI-RECEITA-005 C02 cites the weeks of the menus that use it).
func deleteBody(_ r: RecipeDetail) -> String {
    r.menuWeeks.isEmpty ? T.recipesDeleteBodyPlain : T.recipesDeleteBody(RFmt.weeksText(r.menuWeeks))
}

// MARK: - List

/// Receitas (RF-ALI-RECEITA-001; RF-ALI-RESTRICAO-005 C02).
struct RecipesListView: View {
    @Bindable var model: RecipesListModel
    let sectionNav: AnyView?
    let snackbar: MfpSnackbarCenter
    let onOpen: (String) -> Void
    let onCreate: () -> Void

    var body: some View {
        let s = model.state.value
        RecipesPage(title: T.recipesTitle, sectionNav: sectionNav,
                    fab: s.map { $0.context.canEdit && !$0.emptyFamily } == true ? (T.nutritionAdd, onCreate) : nil, snackbar: snackbar) {
            switch model.state {
            case .loading: RecipesLoading()
            case .failed: RecipesLoadError { Task { await model.retry() } }
            case .ready(let s): content(s)
            }
        }
        .task { await model.load() }
    }

    @ViewBuilder private func content(_ s: RecipesListModel.State) -> some View {
        if s.emptyFamily {
            MfpEmptyState(T.recipesEmpty, message: T.recipesEmptyBody, glyph: RecipeGlyph.leaf) {
                if s.context.canEdit { MfpButton(T.addFoodCreateRecipe, fullWidth: false, action: onCreate) }
            }
        } else {
            MfpSearchField(T.recipesSearchPlaceholder, text: Binding(get: { s.text }, set: { model.setText($0) }), placeholder: T.recipesSearchPlaceholder)
            MfpCluster(spacing: MfpSpace.s2) {
                MfpChip(T.recipesAll, selected: s.filter == nil, check: false) { model.setFilter(nil) }
                ForEach(recipeChips, id: \.self) { g in
                    MfpChip(RFmt.groupName(g), selected: s.filter == .group(g)) { model.setFilter(.group(g)) }
                }
                MfpChip(T.recipesFavorites, selected: s.filter == .favorites, check: false) { model.setFilter(.favorites) }
            }
            .accessibilityElement(children: .contain)
            .accessibilityLabel(T.recipesMealGroup)
            switch s.results {
            case .loading: RecipesLoading()
            case .failed: RecipesLoadError { Task { await model.retry() } }
            case .ready:
                let items = s.items
                if items.isEmpty {
                    MfpEmptyState(s.searching ? T.addFoodNothingFound(s.text.trimmingCharacters(in: .whitespaces)) : T.recipesEmpty, glyph: RecipeGlyph.search)
                } else {
                    VStack(spacing: MfpSpace.s3) {
                        ForEach(items) { r in RecipeCard(recipe: r, excluded: s.excluded, member: s.context.displayName) { onOpen(r.recipeId) } }
                    }
                }
            }
        }
    }
}

struct RecipeCard: View {
    let recipe: RecipeSummary
    let excluded: [String]
    let member: String
    let action: () -> Void
    var body: some View {
        Button(action: action) {
            MfpCard {
                // As in `.mfp-nutri-card-link`: the title and the two notes stacked tight, 10 pt above the badges.
                VStack(alignment: .leading, spacing: 10) {
                    VStack(alignment: .leading, spacing: 0) {
                        Text(recipe.name).font(MfpFont.sans(17, .headline, .semibold)).foregroundStyle(MfpColor.textPrimary)
                            .frame(maxWidth: .infinity, alignment: .leading)
                        Note(summaryNote(recipe))
                        Note(mealsAndMacros(recipe))
                    }
                    AllergenBadges(allergens: recipe.allergens, excluded: excluded, member: member)
                }
            }
        }
        .buttonStyle(.plain)
        .accessibilityElement(children: .combine)
        .accessibilityAddTraits(.isButton)
    }
}

// MARK: - Detail

/// Receita (RF-ALI-RECEITA-002, -005, -006, -009; RF-ALI-RESTRICAO-005 C01).
struct RecipeDetailView: View {
    @Bindable var model: RecipeDetailModel
    let snackbar: MfpSnackbarCenter
    let onBack: () -> Void
    let onEdit: () -> Void
    /// "Registrar no diário": Adicionar alimento with the recipe chosen; nil where the Diary is not in the app.
    let onLog: (() -> Void)?

    var body: some View {
        let c = model.content
        RecipesPage(title: c?.recipe.name ?? T.recipesTitle, onBack: onBack, onMore: c != nil ? { model.clearError(); model.sheet = true } : nil,
                    snackbar: snackbar) {
            switch model.state {
            case .loading: RecipesLoading()
            case .failed(let e):
                if e.code == "recipe-not-found" { MfpEmptyState(T.recipesNotFound, module: .alimentacao) }
                else { RecipesLoadError { Task { await model.retry() } } }
            case .ready(let c): detail(c)
            }
        } dock: {
            if c != nil, let onLog {
                MfpActionDock { MfpButton(T.recipesLogToDiary, large: true, action: onLog) }
            }
        }
        .overlay {
            if model.sheet, let c { actions(c) }
            if let i = model.ingredient, let c {
                MfpContainedSheet(i.name, closeLabel: T.commonClose, onDismiss: { model.ingredient = nil }) {
                    Note(ingredientPerServingText(i, servings: c.recipe.servings)).padding(.horizontal, MfpSpace.s4).padding(.bottom, MfpSpace.s4)
                }
            }
        }
        .mfpDialog(isPresented: $model.confirmDelete) { deleteDialog }
        .task { await model.load() }
    }

    private func actions(_ c: RecipeDetailModel.Content) -> some View {
        MfpContainedSheet(c.recipe.name, closeLabel: T.commonClose, onDismiss: { model.sheet = false }) {
            VStack(spacing: 0) {
                if c.context.canEdit {
                    MfpSheetRow(glyph: RecipeGlyph.edit, title: T.nutritionEdit) { model.sheet = false; onEdit() }
                }
                if let onLog {
                    MfpSheetRow(glyph: RecipeGlyph.diary, title: T.recipesLogToDiary) { model.sheet = false; onLog() }
                }
                MfpSheetRow(glyph: RecipeGlyph.heart, title: c.favorite ? T.recipesUnmarkFavorite : T.recipesMarkFavorite) {
                    model.sheet = false
                    Task { if let n = await model.toggleFavorite() { snackbar.show(MfpSnackbarMessage(noticeText(n))) } }
                }
                if c.context.canEdit {
                    MfpSheetRow(glyph: RecipeGlyph.trash, title: T.nutritionDelete, danger: true) { model.sheet = false; model.clearError(); model.confirmDelete = true }
                }
            }
        }
    }

    private var deleteDialog: some View {
        MfpDialog(T.nutritionDeleteNamed(model.content?.recipe.name ?? ""), danger: true, actions: [
            MfpDialogAction(T.commonCancel) { model.confirmDelete = false },
            MfpDialogAction(T.nutritionDelete, variant: .danger, busy: model.busy) { Task { if await model.delete() { onBack() } } },
        ], onDismiss: { model.confirmDelete = false }) {
            MfpDialogBody(model.content.map { deleteBody($0.recipe) } ?? "")
            if let e = model.error { Text(commandErrorText(e)).font(MfpFont.bodySm).foregroundStyle(MfpColor.dangerFg) }
        }
    }

    @ViewBuilder private func detail(_ c: RecipeDetailModel.Content) -> some View {
        let r = c.recipe
        if let e = model.error, !model.confirmDelete { MfpBanner(commandErrorText(e), tone: .danger) }
        ForEach(restrictionWarnings(r, restrictions: c.restrictions, member: c.context.displayName), id: \.self) { MfpBanner($0, tone: .warning) }
        CaloriePanel(values: r.perServing, note: T.recipesYieldsShort(String(r.servings)))
        Note(detailFacts(r))
        Panel {
            PanelHeading(T.recipesIngredients)
            VStack(spacing: 0) {
                ForEach(r.ingredients) { i in IngredientRow(ingredient: i) { model.ingredient = i } }
            }
        }
        if let instructions = r.instructions, !instructions.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
            Panel {
                PanelHeading(T.recipesInstructions)
                Note(instructions)
            }
        }
        Panel {
            PanelHeading(T.recipesNutrientsPerServing)
            MfpNutritionFacts(factsRows(r), note: r.partialNutrients.isEmpty ? nil : T.recipesPartialNote)
        }
    }
}
