import MFPCommon
import MFPDesignSystem
import SwiftUI

// Recipe screens (prototype Receitas): list (`lista`, `vazio`) and detail (`detalhe`, `acoes`, `excluir`).

/// Order of the meal chips in the prototype.
let recipeChips: [MealGroup] = [.lunchAndDinner, .breakfast, .snacks]

/// "4 porções · 40 min · 620 kcal por porção".
func summaryNote(_ r: RecipeSummary) -> String {
    [r.servings.map(RFmt.servingsText), r.prepMinutes.map(RFmt.prepText), T.nutritionKcalPerServing(RFmt.kcal(r.perServing.kcal))]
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
    [RFmt.servingsText(r.servings), r.prepMinutes.map(RFmt.prepText), r.meals.isEmpty ? nil : T.recipesMealsLine(RFmt.mealsText(r.meals))]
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
/// With "Do app" (RF-ALI-RECEITA-010).
struct RecipesListView: View {
    @Bindable var model: RecipesListModel
    let sectionNav: AnyView?
    let snackbar: MfpSnackbarCenter
    let onOpen: (String) -> Void
    let onOpenApp: (String) -> Void
    let onCreate: () -> Void
    /// The shopping list (RF-ALI-COMPRAS-008).
    var onList: (() -> Void)?

    var body: some View {
        let s = model.state.value
        RecipesPage(title: T.recipesTitle, onList: onList, sectionNav: sectionNav,
                    fab: s.map { $0.context.canEdit && !$0.emptyFamily && !$0.fromApp } == true ? (T.nutritionAdd, onCreate) : nil, snackbar: snackbar) {
            if case .failed = model.state {
                RecipesLoadError { Task { await model.retry() } }
            } else if let s, s.emptyFamily {
                MfpEmptyState(T.recipesEmpty, message: T.recipesEmptyBody, glyph: RecipeGlyph.leaf, module: .alimentacao) {
                    if s.context.canEdit { MfpButton(T.addFoodCreateRecipe, action: onCreate) }
                    MfpButton(T.recipesViewFromApp, variant: .outline) { model.toggleApp() }
                }
            } else {
                // The search and the chips are there from the first load; what the user asks meanwhile is kept.
                searchControls
                if model.shownFromApp { Note(T.recipesFromAppNote) }
                if let s, s.fromApp { appResults(s) } else if let s, s.results != .loading { results(s) } else { RecipesLoading(shape: .cards) }
            }
        }
        .task { await model.load() }
    }

    @ViewBuilder private var searchControls: some View {
        let filter = model.shownFilter
        MfpSearchField(T.recipesSearchPlaceholder, text: Binding(get: { model.shownText }, set: { model.setText($0) }), placeholder: T.recipesSearchPlaceholder)
        MfpCluster(spacing: MfpSpace.s2) {
            MfpChip(T.recipesAll, selected: filter == nil && !model.shownFromApp) { model.setFilter(nil) }
            ForEach(recipeChips, id: \.self) { g in
                MfpChip(RFmt.groupName(g), selected: filter == .group(g)) { model.setFilter(.group(g)) }
            }
            MfpChip(T.recipesFavorites, selected: filter == .favorites) { model.setFilter(.favorites) }
            MfpChip(T.recipesFromApp, selected: model.shownFromApp) { model.toggleApp() }
        }
        .accessibilityElement(children: .contain)
        .accessibilityLabel(T.recipesMealGroup)
    }

    @ViewBuilder private func results(_ s: RecipesListModel.State) -> some View {
        let items = s.items
        if case .failed = s.results {
            RecipesLoadError { Task { await model.retry() } }
        } else if items.isEmpty {
            nothing(s)
        } else {
            RecipeColumns {
                ForEach(items) { r in RecipeCard(recipe: r, excluded: s.excluded, member: s.context.displayName) { onOpen(r.recipeId) } }
            }
        }
    }

    /// RF-ALI-RECEITA-010 C01 (state `catalogoBase`).
    @ViewBuilder private func appResults(_ s: RecipesListModel.State) -> some View {
        let items = s.appItems
        switch s.appResults {
        case .loading: RecipesLoading(shape: .cards)
        case .failed: RecipesLoadError { Task { await model.retryApp() } }
        case .ready where items.isEmpty: nothing(s)
        case .ready:
            RecipeColumns {
                ForEach(items) { a in
                    RecipeCard(recipe: a.recipe, excluded: s.excluded, member: s.context.displayName,
                               badge: a.familyRecipeId == nil ? nil : T.recipesInFamily) { onOpenApp(a.id) }
                }
            }
        }
    }

    private func nothing(_ s: RecipesListModel.State) -> some View {
        MfpEmptyState(s.searching ? T.addFoodNothingFound(s.text.trimmingCharacters(in: .whitespaces)) : T.recipesEmpty, glyph: RecipeGlyph.search)
    }
}

struct RecipeCard: View {
    let recipe: RecipeSummary
    let excluded: [String]
    let member: String
    var badge: String?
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
                    AllergenBadges(allergens: recipe.allergens, excluded: excluded, member: member, lead: badge)
                }
                .frame(maxHeight: .infinity, alignment: .topLeading)
            }
        }
        .buttonStyle(.plain)
        .accessibilityElement(children: .combine)
        .accessibilityAddTraits(.isButton)
    }
}

/// `.sx-grid`: one column, two from 600 pt and three from 1200, 12 apart, the cards of a row equal.
struct RecipeColumns<Cards: View>: View {
    @ViewBuilder let cards: () -> Cards
    var body: some View {
        WithViewport { viewport in
            RecipeGrid(columns: viewport >= 1000 ? 3 : viewport >= 520 ? 2 : 1, spacing: MfpSpace.s3) { cards() }
        }
    }
}

/// Grid of equal columns whose rows take the height of their tallest card.
struct RecipeGrid: Layout {
    let columns: Int
    let spacing: CGFloat

    private func columnWidth(_ width: CGFloat) -> CGFloat { (width - spacing * CGFloat(columns - 1)) / CGFloat(columns) }

    private func rowHeights(_ subviews: Subviews, _ w: CGFloat) -> [CGFloat] {
        stride(from: 0, to: subviews.count, by: columns).map { start in
            subviews[start..<min(start + columns, subviews.count)].map { $0.sizeThatFits(ProposedViewSize(width: w, height: nil)).height }.max() ?? 0
        }
    }

    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        let width = proposal.width ?? 360
        let rows = rowHeights(subviews, columnWidth(width))
        return CGSize(width: width, height: rows.reduce(0, +) + spacing * CGFloat(max(rows.count - 1, 0)))
    }

    func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        let w = columnWidth(bounds.width)
        let rows = rowHeights(subviews, w)
        var y = bounds.minY
        for (r, h) in rows.enumerated() {
            for c in 0..<columns {
                let i = r * columns + c
                guard i < subviews.count else { break }
                subviews[i].place(at: CGPoint(x: bounds.minX + CGFloat(c) * (w + spacing), y: y), proposal: ProposedViewSize(width: w, height: h))
            }
            y += h + spacing
        }
    }
}

// MARK: - Detail

/// `.sx-split`: from 840 pt the summary (2fr, at least 300) sits beside the ingredients (3fr), 16 apart; below, one
/// column. Each side is a `.sx-stack` (gap 12).
struct RecipeSplit<Summary: View, Secondary: View>: View {
    @ViewBuilder let summary: () -> Summary
    @ViewBuilder let secondary: () -> Secondary

    var body: some View {
        WithViewport { viewport in
            if viewport >= 760 {
                HStack(alignment: .top, spacing: MfpSpace.s4) {
                    VStack(alignment: .leading, spacing: MfpSpace.s3) { summary() }
                        .frame(width: max(300, (min(viewport - 2 * MfpSpace.s6, 720) - MfpSpace.s4) * 2 / 5))
                    VStack(alignment: .leading, spacing: MfpSpace.s3) { secondary() }
                }
            } else {
                VStack(alignment: .leading, spacing: MfpSpace.s4) {
                    VStack(alignment: .leading, spacing: MfpSpace.s3) { summary() }
                    VStack(alignment: .leading, spacing: MfpSpace.s3) { secondary() }
                }
            }
        }
    }
}

/// Receita (RF-ALI-RECEITA-002, -005, -006, -009; RF-ALI-RESTRICAO-005 C01).
struct RecipeDetailView: View {
    @Bindable var model: RecipeDetailModel
    let snackbar: MfpSnackbarCenter
    let onBack: () -> Void
    let onEdit: () -> Void
    /// "Registrar no diário": Adicionar alimento with the recipe chosen; nil where the Diary is not in the app.
    let onLog: (() -> Void)?
    @Environment(\.horizontalSizeClass) private var sizeClass

    var body: some View {
        let c = model.content
        RecipesPage(title: c?.recipe.name ?? T.recipesTitle, onBack: onBack, onMore: c != nil ? { model.clearError(); model.sheet = true } : nil,
                    snackbar: snackbar) {
            switch model.state {
            case .loading: RecipesLoading(shape: .item)
            case .failed(let e):
                if e.code == "recipe-not-found" { MfpEmptyState(T.recipesNotFound, module: .alimentacao) }
                else { RecipesLoadError { Task { await model.retry() } } }
            case .ready(let c): detail(c)
            }
        } dock: {
            if c != nil, let onLog {
                MfpActionDock { MfpButton(T.recipesLogToDiary, large: true, action: onLog).frame(minWidth: sizeClass == .regular ? 280 : nil) }
            }
        }
        // The sheets cover the whole window, rail and TopBar included, as in the prototype (`acoes`).
        .mfpSheet(isPresented: model.sheet) { if let c { actions(c) } }
        .mfpSheet(item: model.ingredient) { i in
            if let c {
                MfpContainedSheet(i.name, closeLabel: T.commonClose, onDismiss: { model.ingredient = nil }) {
                    Note(ingredientPerServingText(i, servings: c.recipe.servings)).padding(.horizontal, MfpSpace.s5).padding(.bottom, MfpSpace.s4)
                }
            }
        }
        .mfpDialog(isPresented: $model.confirmDelete) { deleteDialog }
        .task { await model.load() }
    }

    private func actions(_ c: RecipeDetailModel.Content) -> some View {
        MfpContainedSheet(c.recipe.name, closeLabel: T.commonClose, onDismiss: { model.sheet = false }) {
            // mfp-list: the actions 8 pt apart, 20 pt from the sides of the sheet.
            VStack(spacing: MfpSpace.s2) {
                if c.context.canEdit {
                    SheetAction(glyph: RecipeGlyph.edit, title: T.nutritionEdit) { model.sheet = false; onEdit() }
                }
                if let onLog {
                    SheetAction(glyph: RecipeGlyph.plus, title: T.recipesLogToDiary) { model.sheet = false; onLog() }
                }
                SheetAction(glyph: RecipeGlyph.heart, title: c.favorite ? T.recipesUnmarkFavorite : T.recipesMarkFavorite) {
                    model.sheet = false
                    Task { if let n = await model.toggleFavorite() { snackbar.show(MfpSnackbarMessage(noticeText(n))) } }
                }
                if c.context.canEdit {
                    SheetAction(glyph: RecipeGlyph.trash, title: T.nutritionDelete, danger: true) { model.sheet = false; model.clearError(); model.confirmDelete = true }
                }
            }
            .padding(.horizontal, MfpSpace.s5).padding(.top, MfpSpace.s2)
        }
    }

    private var deleteDialog: some View {
        // Without the alert icon, as the prototype (`excluir`); the Excluir button carries the danger.
        MfpDialog(T.nutritionDeleteNamed(model.content?.recipe.name ?? ""), actions: [
            MfpDialogAction(T.commonCancel) { model.confirmDelete = false },
            MfpDialogAction(T.nutritionDelete, variant: .danger, busy: model.busy) { Task { if await model.delete() { onBack() } } },
        ], onDismiss: { model.confirmDelete = false }) {
            MfpDialogBody(model.content.map { deleteBody($0.recipe) } ?? "")
            if let e = model.error { Text(commandErrorText(e)).font(MfpFont.bodySm).foregroundStyle(MfpColor.dangerFg) }
        }
    }

    private func detail(_ c: RecipeDetailModel.Content) -> some View {
        RecipeSplit { summary(c) } secondary: { secondary(c) }
    }

    @ViewBuilder private func summary(_ c: RecipeDetailModel.Content) -> some View {
        let r = c.recipe
        if let e = model.error, !model.confirmDelete { MfpBanner(commandErrorText(e), tone: .danger) }
        ForEach(restrictionWarnings(r, restrictions: c.restrictions, member: c.context.displayName), id: \.self) {
            MfpBanner($0, tone: .warning, glyph: RecipeGlyph.warning)
        }
        CaloriePanel(values: r.perServing, note: T.recipesYieldsShort(String(r.servings)))
        Note(detailFacts(r))
    }

    @ViewBuilder private func secondary(_ c: RecipeDetailModel.Content) -> some View {
        let r = c.recipe
        Panel {
            PanelHeading(T.recipesIngredients)
            if r.ingredients.contains(where: \.flexible) { Note(T.recipesFlexibleNote) }
            VStack(spacing: MfpSpace.s2) {
                ForEach(r.ingredients) { i in IngredientRow(ingredient: i, badge: true) { model.ingredient = i } }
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
