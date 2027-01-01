import MFPDesignSystem
import SwiftUI

// Adjust a meal of the menu (prototype Cardapio, states refeicao, refeicaoFlexivel, trocarReceita and duplicarRefeicao),
// as the web's MealPage: change the serving and the flexible ingredients of one person at a time, seeing the effect on
// their day, swap the dish, repeat it on other days or leave it empty. The bars are in `AdjustViews`.

/// "Sábado, 12 · Jantar".
func mealNote(_ date: MenuDay, _ meal: Meal) -> String { "\(MFmt.dayLong(date)) · \(MFmt.mealName(meal))" }

/// Title and body of "Usar “Mamão com aveia” no jantar?" (RF-ALI-CARDAPIO-004 C03, RF-ALI-RESTRICAO-004 C04).
func confirmTexts(_ c: MenuMealModel.Confirm, _ meal: Meal, _ context: MenuContext) -> (title: String, body: String) {
    let slot = MFmt.mealInText(meal)
    let reasons = (c.otherMeals.map { [T.menuIncompatibleMeal($0.map(MFmt.mealInText).joined(separator: ", "), slot)] } ?? []) + conflictTexts(c.conflicts, context).map { "\($0)." }   // a sentence each, as the others (DIV-2587)
        + (c.notice.map { [$0] } ?? []) + ((c.nobodyRead ? T.menuRestrictionsUnreadAll : unreadText(c.unread)).map { [$0] } ?? [])
    return (T.menuIncompatibleTitle(c.dish.name, slot), reasons.joined(separator: " "))
}

/// "Não foi possível ler as restrições de Lia.": who was left out of the warnings; nil when everyone was read (ALI-P-68).
func unreadText(_ members: [Member]) -> String? {
    switch members.count {
    case 0: nil
    case 1: T.menuRestrictionsUnread(members[0].displayName)
    default: T.menuRestrictionsUnreadMany(listText(members.map(\.displayName)))
    }
}

/// "Repetir o jantar de segunda em".
func repeatMealTitle(_ date: MenuDay, _ meal: Meal) -> String { T.menuRepeatMealIn(MFmt.mealInText(meal), MFmt.weekdayInText(date)) }

/// Under the bar of the serving, while it is the app's: where it came from. Nil with flexible ingredients, which are what
/// adjusts to the target, and once it was set by hand.
func servingNote(_ s: MenuMealModel.State) -> String? {
    guard let a = s.adjustment, a.shown.flexible.isEmpty, s.targets?[s.memberId] != nil, !s.canGoBack else { return nil }
    return a.swapped ? T.menuServingSuggested : T.menuServingCalculated
}

/// "Repetir em 1 dia", "Repetir em 2 dias". With no day chosen yet it is "1 dia", as on Android.
func repeatButtonText(_ count: Int) -> String {
    count <= 1 ? T.menuRepeatInDays("1") : T.menuRepeatInDaysPlural(String(count))
}

struct MenuMealView: View {
    @Bindable var model: MenuMealModel
    let snackbar: MfpSnackbarCenter
    let onBack: () -> Void
    @Environment(\.horizontalSizeClass) private var sizeClass

    var body: some View {
        let s = model.content
        MenuPage(title: T.menuAdjustMeal, onBack: onBack, snackbar: snackbar, spacing: MfpSpace.s3) {
            switch model.state {
            case .loading: MenuLoading(shape: .meal)
            case .failed: MenuLoadError { Task { await model.retry() } }
            case .ready(nil): MfpEmptyState(T.menuMealNotFound, module: .alimentacao)
            case .ready(.some(let s)): if let a = s.adjustment { editor(s, a) } else { emptyMeal }
            }
        } dock: {
            if s?.adjustment != nil {
                MfpActionDock {
                    MfpButton(T.menuSave, busy: model.busy, large: true) { Task { if await model.save() { onBack() } } }
                        .disabled(model.previewing)
                        .frame(minWidth: sizeClass == .regular ? 280 : nil)
                }
            }
        }
        // Over the whole window, like the dialogs (Sheet README, item 1).
        .mfpSheet(item: model.sheet) { kind in if let s = model.content { sheet(kind, s) } }
        .mfpDialog(isPresented: Binding(get: { model.confirm != nil }, set: { if !$0 { model.cancelPick() } })) { confirmDialog }
        .task { await model.load() }
    }

    /// RF-ALI-CARDAPIO-019 C03: the recipe picked goes into the menu, with the amounts of each member.
    @ViewBuilder private var emptyMeal: some View {
        Note(mealNote(model.date, model.mealSlot))
        if let e = model.error { MfpBanner(commandErrorText(e), tone: .danger) }
        MfpEmptyState(T.menuNoMeal, module: .alimentacao) {
            MfpButton(T.menuChooseRecipe, busy: model.busy) { Task { await model.openSwap() } }
        }
    }

    @ViewBuilder private func editor(_ s: MenuMealModel.State, _ a: MealAdjustment) -> some View {
        VStack(alignment: .leading, spacing: 0) {
            DishTitle(a.shown.recipeName)
            Note("\(mealNote(model.date, model.mealSlot)) · \(MFmt.perServing(a.shown))")
        }
        if let e = model.error { MfpBanner(commandErrorText(e), tone: .danger) }
        // The page shows the allergen conflicts, as the recipe detail (prototype Cardapio, `refeicao`); a diet conflict is
        // asked when the recipe is swapped in (RF-ALI-CARDAPIO-004 C03, RF-ALI-RESTRICAO-004 C04), as Android.
        let allergens = MenuRules.conflicts(s.info, s.restrictions, restrictionOf: MFmt.restrictionFor).filter { if case .allergen = $0 { true } else { false } }
        ForEach(conflictTexts(allergens, s.context), id: \.self) {
            MfpBanner("\($0).", tone: .warning, glyph: MenuGlyph.warning)
        }
        if let text = unreadText(s.unread) {
            // `onDismiss: nil`: without it, the block below would become the cross of the banner.
            MfpBanner(text, tone: .warning, glyph: MenuGlyph.warning, onDismiss: nil) {
                MfpButton(T.commonRetry, variant: .text, busy: model.readingAgain, fullWidth: false) { Task { await model.retryRestrictions() } }
            }
        }
        PeopleChips(context: s.table, selected: s.memberId) { model.select($0) }
        DayImpact(impact: DayImpactTexts(s, a, date: model.date))
            .id(s.memberId)
            .modifier(SticksToTop())
        Panel(label: T.diaryQuantity, spacing: MfpSpace.s4) {
            PanelHeading(T.diaryQuantity)
            AmountBars(context: s.table, meal: a.shown, portion: a.portion(s.memberId), portionFor: a.portion, servingNote: servingNote(s)) { model.set($0) }
            if s.canGoBack {
                MfpButton(T.menuBackToCalculated, variant: .text, busy: model.previewing, size: .small, fullWidth: false) { Task { await model.backToCalculated() } }
            }
        }
        .id("bars-\(s.memberId)")
        // An `mfp-list` of the page, not a sheet's: bordered items without an icon, 8 apart (prototype Cardapio, `refeicao`).
        VStack(spacing: MfpSpace.s2) {
            action(T.menuSwapRecipe) { Task { await model.openSwap() } }
            action(T.menuRepeatOtherDays) { model.openRepeat() }
            action(T.menuLeaveEmpty) { Task { if await model.clear() { onBack() } } }
        }
    }

    private func action(_ title: String, _ run: @escaping () -> Void) -> some View {
        Button(action: run) { MfpListItem(title) }.buttonStyle(.plain)
    }

    @ViewBuilder private func sheet(_ kind: MenuMealModel.Sheet, _ s: MenuMealModel.State) -> some View {
        switch kind {
        case .swap:
            DishSheet(title: T.menuChooseRecipe, meal: model.mealSlot, dishes: model.dishes, retry: { Task { await model.loadDishes() } }, onClose: { model.sheet = nil }) { d in
                Task { if await model.pick(d) { onBack() } }
            }
        case .repeatMeal:
            MfpContainedSheet(repeatMealTitle(model.date, model.mealSlot), closeLabel: T.commonClose, busy: model.busy, onDismiss: { model.sheet = nil }) {
                VStack(alignment: .leading, spacing: MfpSpace.s2) {
                    MealSelect(meal: $model.repeatInto)
                    ForEach(model.repeatOptions, id: \.self) { d in
                        MfpCheckbox(MFmt.dayLong(d), isOn: Binding(get: { model.repeatDays.contains(d) }, set: { _ in model.toggleRepeatDay(d) }))
                    }
                    MfpButton(repeatButtonText(model.pickedDays.count), busy: model.busy) {
                        Task { if let n = await model.repeatMeal() { snackbar.show(MfpSnackbarMessage(noticeText(n))) } }
                    }
                    .disabled(model.pickedDays.isEmpty)
                }
                .mfpSheetChoice("days", model.repeatDays)
                .mfpSheetChoice("meal", model.repeatInto)
                .padding(.horizontal, MfpSpace.s5 + MfpSpace.s4)  // sheet 20 + the block's 16 (prototype Cardapio, `duplicarRefeicao`)
                .padding(.top, MfpSpace.s2)  // 16 under the header, which keeps 8
                .padding(.bottom, MfpSpace.s4)
            }
        }
    }

    private var confirmDialog: some View {
        let texts = model.confirm.flatMap { c in model.content.map { confirmTexts(c, model.mealSlot, $0.context) } }
        return MfpDialog(texts?.title ?? "", actions: [
            MfpDialogAction(T.commonCancel) { model.cancelPick() },
            MfpDialogAction(T.menuUseAnyway, variant: .primary) { Task { if await model.confirmPick() { onBack() } } },
        ], onDismiss: { model.cancelPick() }) {
            MfpDialogBody(texts?.body ?? "")
        }
    }
}

/// "Refeição": the meal that receives the copy, drawn as the prototype's select (no chevron) with the system menu.
private struct MealSelect: View {
    @Binding var meal: Meal
    var body: some View {
        Menu {
            Picker(T.nutritionMeal, selection: $meal) {
                ForEach(Meal.allCases, id: \.self) { Text(MFmt.mealName($0)).tag($0) }
            }
        } label: {
            VStack(alignment: .leading, spacing: 6) {
                Text(T.nutritionMeal).font(MfpFont.label).foregroundStyle(MfpColor.textPrimary)
                Text(MFmt.mealName(meal)).font(MfpFont.body).foregroundStyle(MfpColor.textPrimary).lineLimit(1)
                    .padding(.horizontal, 14)
                    .frame(maxWidth: .infinity, minHeight: 48, alignment: .leading)
                    .background(MfpColor.bgSurface, in: .rect(cornerRadius: MfpRadius.md))
                    .overlay { RoundedRectangle(cornerRadius: MfpRadius.md).strokeBorder(MfpColor.borderControl) }
            }
            .contentShape(.rect)
        }
        .buttonStyle(.plain)
        .accessibilityLabel(T.nutritionMeal)
        .accessibilityValue(MFmt.mealName(meal))
    }
}
