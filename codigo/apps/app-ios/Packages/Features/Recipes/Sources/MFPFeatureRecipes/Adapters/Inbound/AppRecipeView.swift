import MFPDesignSystem
import SwiftUI

/// A recipe of the app (RF-ALI-RECEITA-010 C02 and C03; prototype Receitas, state `detalheBase`): read only. While the
/// family has a copy, the button opens it (RN-ALI-RECEITA-012).
struct AppRecipeView: View {
    let model: AppRecipeModel
    let snackbar: MfpSnackbarCenter
    let onBack: () -> Void
    let onOpenFamily: (String) -> Void
    @Environment(\.horizontalSizeClass) private var sizeClass

    var body: some View {
        let c = model.content
        RecipesPage(title: c?.app.recipe.name ?? T.recipesTitle, onBack: onBack, snackbar: snackbar) {
            switch model.state {
            case .loading: RecipesLoading(shape: .item)
            case .failed(let e):
                if e.code == "base-recipe-not-found" { MfpEmptyState(T.recipesNotFound, module: .alimentacao) }
                else { RecipesLoadError { Task { await model.retry() } } }
            case .ready(let c): RecipeSplit { summary(c) } secondary: { ingredients(c.app.recipe) }
            }
        } dock: {
            if let copy = c?.app.familyRecipeId {
                dock(T.recipesViewInFamily) { onOpenFamily(copy) }
            } else if c?.context.canEdit == true {
                dock(T.recipesAddToFamily, busy: model.busy) {
                    Task { if let n = await model.add() { snackbar.show(MfpSnackbarMessage(noticeText(n))) } }
                }
            }
        }
        .task { await model.load() }
    }

    private func dock(_ label: String, busy: Bool = false, action: @escaping () -> Void) -> some View {
        MfpActionDock { MfpButton(label, busy: busy, large: true, action: action).frame(minWidth: sizeClass == .regular ? 280 : nil) }
    }

    @ViewBuilder private func summary(_ c: AppRecipeModel.Content) -> some View {
        let r = c.app.recipe
        if let e = model.error { MfpBanner(commandErrorText(e), tone: .danger) }
        MfpBanner(T.recipesFromAppRecipeNote, tone: .info)
        ForEach(restrictionWarnings(r, restrictions: c.restrictions, member: c.context.displayName), id: \.self) {
            MfpBanner($0, tone: .warning, glyph: RecipeGlyph.warning)
        }
        CaloriePanel(values: r.perServing, note: T.recipesYieldsShort(String(r.servings)))
        Note(detailFacts(r))
    }

    private func ingredients(_ r: RecipeDetail) -> some View {
        Panel {
            PanelHeading(T.recipesIngredients)
            VStack(spacing: MfpSpace.s2) { ForEach(r.ingredients) { IngredientRow(ingredient: $0) } }
        }
    }
}
