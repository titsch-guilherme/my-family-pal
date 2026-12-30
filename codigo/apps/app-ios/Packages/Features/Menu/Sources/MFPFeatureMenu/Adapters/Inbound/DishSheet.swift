import MFPDesignSystem
import SwiftUI

/// "Café da manhã, Lanche da tarde · 210 kcal por porção" (a dish in "Escolher a receita").
func dishMeta(_ d: Dish) -> String {
    [d.meals.map(MFmt.mealName).joined(separator: ", "), T.nutritionKcalPerServing(MFmt.kcal(d.perServing.kcal))].filter { !$0.isEmpty }.joined(separator: " · ")
}

/// Everything the family can put in a meal, searchable: "Trocar a receita", "Escolher" and "Ver todas" (prototype Cardapio,
/// states trocarReceita and montarTodas).
struct DishSheet: View {
    let title: String
    let meal: Meal
    let dishes: Load<[Dish]>
    /// Says on the list what the choice brings, instead of asking after it.
    let noticeOf: ((Dish) -> String?)?
    let retry: () -> Void
    let onClose: () -> Void
    let onPick: (Dish) -> Void
    @State private var search = ""

    init(title: String, meal: Meal, dishes: Load<[Dish]>, noticeOf: ((Dish) -> String?)? = nil, retry: @escaping () -> Void, onClose: @escaping () -> Void,
         onPick: @escaping (Dish) -> Void) {
        self.title = title; self.meal = meal; self.dishes = dishes; self.noticeOf = noticeOf; self.retry = retry; self.onClose = onClose; self.onPick = onPick
    }

    var body: some View {
        MfpContainedSheet(title, closeLabel: T.commonClose, onDismiss: onClose) {
            VStack(alignment: .leading, spacing: MfpSpace.s3) {
                VStack(alignment: .leading, spacing: 6) {
                    if noticeOf != nil { Text(T.menuSearchRecipes).font(MfpFont.label).foregroundStyle(MfpColor.textPrimary).mfpLineHeight(1.3, size: 13).accessibilityHidden(true) }
                    MfpSearchField(T.menuSearchRecipes, text: $search, placeholder: noticeOf == nil ? T.menuSearchRecipes : "", showsIcon: noticeOf == nil)
                }
                switch dishes {
                case .loading: MenuLoading(shape: .list, what: T.menuChooseRecipe)
                case .failed: MenuLoadError(retry: retry)
                case .ready(let all):
                    VStack(spacing: MfpSpace.s2) {
                        ForEach(dishOptions(all, for: meal, search: search), id: \.recipeId) { d in
                            Button { onPick(d) } label: {
                                if let noticeOf {
                                    MfpListItem(d.name, meta: T.nutritionKcalPerServing(MFmt.kcal(d.perServing.kcal)), showsTrailing: false).notice(noticeOf(d))
                                } else {
                                    MfpListItem(d.name, meta: dishMeta(d), showsTrailing: false)
                                }
                            }
                            .buttonStyle(.plain)
                        }
                    }
                }
            }
            .padding(.horizontal, noticeOf == nil ? MfpSpace.s5 : MfpSpace.s5 + MfpSpace.s4).padding(.top, MfpSpace.s2)
            .padding(.bottom, MfpSpace.s4)
        }
    }
}
