import MFPDesignSystem
import SwiftUI

// Adjust a meal of the menu (prototype Cardapio, states refeicao and duplicarRefeicao), as the Android `MenuMealScreen`
// and the web's MealPage: swap the recipe, change each member's serving, repeat it on other days or leave it empty.

/// "Sábado, 12 · Jantar".
func mealNote(_ meal: MenuMeal) -> String { "\(MFmt.dayLong(meal.date)) · \(MFmt.mealName(meal.meal))" }

/// "Café da manhã, Lanche da tarde · 210 kcal por porção" (a recipe in "Escolher a receita").
func recipeOptionMeta(_ o: RecipeOption) -> String {
    [o.meals.map(MFmt.mealName).joined(separator: ", "), T.nutritionKcalPerServing(MFmt.kcal(o.kcal))].filter { !$0.isEmpty }.joined(separator: " · ")
}

/// Title and body of "Usar “Mamão com aveia” no jantar?" (RF-ALI-CARDAPIO-004 C03, RF-ALI-RESTRICAO-004 C04).
func confirmTexts(_ c: MenuMealModel.Confirm, _ s: MenuMealModel.State) -> (title: String, body: String) {
    let slot = MFmt.mealInText(s.meal.meal)
    let reasons = (c.otherMeals.map { [T.menuIncompatibleMeal($0.map(MFmt.mealInText).joined(separator: ", "), slot)] } ?? []) + conflictTexts(c.conflicts, s.context)
    return (T.menuIncompatibleTitle(c.recipe.name, slot), reasons.joined(separator: " "))
}

/// "Repetir o jantar de segunda em".
func repeatMealTitle(_ meal: MenuMeal) -> String { T.menuRepeatMealIn(MFmt.mealInText(meal.meal), MFmt.weekdayInText(meal.date)) }

/// "Repetir em 1 dia", "Repetir em 2 dias".
func repeatButtonText(_ count: Int) -> String {
    count == 1 ? T.menuRepeatInDays("1") : T.menuRepeatInDaysPlural(String(max(1, count)))
}

struct MenuMealView: View {
    @Bindable var model: MenuMealModel
    let snackbar: MfpSnackbarCenter
    let onBack: () -> Void

    var body: some View {
        let s = model.content
        MenuPage(title: T.menuAdjustMeal, onBack: onBack, snackbar: snackbar) {
            switch model.state {
            case .loading: MenuLoading()
            case .failed: MenuLoadError { Task { await model.retry() } }
            case .ready(nil): MfpEmptyState(T.menuMealNotFound, module: .alimentacao)
            case .ready(.some(let s)): editor(s)
            }
        } dock: {
            if let s {
                MfpActionDock {
                    MfpButton(T.menuSave, busy: model.busy, large: true) { Task { if await model.save() { onBack() } } }
                        .disabled(s.invalid || !s.changed)
                }
            }
        }
        .overlay { if let s { sheets(s) } }
        .mfpDialog(isPresented: Binding(get: { model.confirm != nil }, set: { if !$0 { model.cancelPick() } })) { confirmDialog }
        .task { await model.load() }
    }

    @ViewBuilder private func editor(_ s: MenuMealModel.State) -> some View {
        Note(mealNote(s.meal))
        if let e = model.error { MfpBanner(commandErrorText(e), tone: .danger) }
        FamilyMealCard(meal: s.shown, context: s.context)
        ForEach(conflictTexts(MenuRules.conflicts(s.info, s.restrictions, restrictionOf: MFmt.restrictionFor), s.context), id: \.self) {
            MfpBanner($0, tone: .warning)
        }
        Panel(label: T.menuServings) {
            PanelHeading(T.menuServings)
            ForEach(s.context.members, id: \.memberId) { m in
                let manual = s.meal.servings.first { $0.memberId == m.memberId }?.manual == true
                MfpField(m.displayName, text: Binding(get: { s.texts[m.memberId] ?? "" }, set: { model.setServing(m.memberId, $0) }),
                         help: manual ? T.menuManualServing : nil,
                         error: (s.parsed[m.memberId] ?? nil) == nil ? T.menuServingsHint : nil,
                         kind: .decimal, unit: T.nutritionServings)
            }
            Note(T.menuServingsHint)
        }
        VStack(spacing: 0) {
            SheetAction(glyph: MenuGlyph.swap, title: T.menuSwapRecipe) { Task { await model.openSwap() } }
            SheetAction(glyph: MenuGlyph.copy, title: T.menuRepeatOtherDays) { model.repeatDays = []; model.sheet = .repeatMeal }
            SheetAction(glyph: MenuGlyph.clear, title: T.menuLeaveEmpty) { Task { if await model.clear() { onBack() } } }
        }
    }

    @ViewBuilder private func sheets(_ s: MenuMealModel.State) -> some View {
        switch model.sheet {
        case .swap:
            MfpContainedSheet(T.menuChooseRecipe, closeLabel: T.commonClose, onDismiss: { model.sheet = nil }) {
                VStack(spacing: 0) {
                    MfpSearchField(T.menuSearchRecipes, text: $model.searchText, placeholder: T.menuSearchRecipes)
                        .padding(.horizontal, MfpSpace.s4).padding(.bottom, MfpSpace.s2)
                    switch model.recipes {
                    case .loading: MenuLoading()
                    case .failed: Note(T.commonLoadError).padding(.horizontal, MfpSpace.s4)
                    case .ready:
                        ScrollView {
                            VStack(spacing: 0) {
                                ForEach(model.recipeOptions, id: \.recipeId) { o in
                                    Button { Task { await model.pick(o) } } label: { MfpListItem(o.name, meta: recipeOptionMeta(o)) }
                                        .buttonStyle(.plain)
                                }
                            }
                        }
                        .frame(maxHeight: 420)
                    }
                }
                .padding(.bottom, MfpSpace.s4)
            }
        case .repeatMeal:
            MfpContainedSheet(repeatMealTitle(s.meal), closeLabel: T.commonClose, onDismiss: { model.sheet = nil }) {
                VStack(alignment: .leading, spacing: MfpSpace.s2) {
                    ForEach(model.repeatOptions, id: \.self) { d in
                        MfpCheckbox(MFmt.dayLong(d), isOn: Binding(get: { model.repeatDays.contains(d) }, set: { _ in model.toggleRepeatDay(d) }))
                    }
                    MfpButton(repeatButtonText(model.repeatDays.count), busy: model.busy) {
                        Task { if let n = await model.repeatMeal() { snackbar.show(MfpSnackbarMessage(noticeText(n))) } }
                    }
                    .disabled(model.repeatDays.isEmpty)
                }
                .padding(.horizontal, MfpSpace.s4)
                .padding(.bottom, MfpSpace.s4)
            }
        case nil: EmptyView()
        }
    }

    private var confirmDialog: some View {
        let texts = model.confirm.flatMap { c in model.content.map { confirmTexts(c, $0) } }
        return MfpDialog(texts?.title ?? "", actions: [
            MfpDialogAction(T.commonCancel) { model.cancelPick() },
            MfpDialogAction(T.menuUseAnyway, variant: .primary) { Task { await model.confirmPick() } },
        ], onDismiss: { model.cancelPick() }) {
            MfpDialogBody(texts?.body ?? "")
        }
    }
}
