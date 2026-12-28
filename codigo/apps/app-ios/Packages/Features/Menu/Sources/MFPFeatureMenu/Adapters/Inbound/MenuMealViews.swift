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
            case .ready(.some(let s)): editor(s)
            }
        } dock: {
            if let s {
                MfpActionDock {
                    MfpButton(T.menuSave, busy: model.busy, large: true) { Task { if await model.save() { onBack() } } }
                        .disabled(s.invalid)
                        .frame(minWidth: sizeClass == .regular ? 280 : nil)
                }
            }
        }
        // Over the whole window, like the dialogs (Sheet README, item 1).
        .mfpSheet(item: model.sheet) { kind in if let s = model.content { sheet(kind, s) } }
        .mfpDialog(isPresented: Binding(get: { model.confirm != nil }, set: { if !$0 { model.cancelPick() } })) { confirmDialog }
        .task { await model.load() }
    }

    @ViewBuilder private func editor(_ s: MenuMealModel.State) -> some View {
        Note(mealNote(s.meal))
        if let e = model.error { MfpBanner(commandErrorText(e), tone: .danger) }
        FamilyMealCard(meal: s.shown, context: s.context)
        // The page shows the allergen conflicts, as the recipe detail (prototype Cardapio, `refeicao`); a diet conflict is
        // asked when the recipe is swapped in (RF-ALI-CARDAPIO-004 C03, RF-ALI-RESTRICAO-004 C04), as Android.
        let allergens = MenuRules.conflicts(s.info, s.restrictions, restrictionOf: MFmt.restrictionFor).filter { if case .allergen = $0 { true } else { false } }
        ForEach(conflictTexts(allergens, s.context), id: \.self) {
            MfpBanner("\($0).", tone: .warning, glyph: MenuGlyph.warning)
        }
        Panel(label: T.menuServings) {
            PanelHeading(T.menuServings)
            // mfp-form-grid: one column on the phone, two from 600, 16 apart; the user's own field reads "Você".
            MenuViewport { viewport in
                let columns = viewport >= 520 ? 2 : 1
                let rows = stride(from: 0, to: s.context.members.count, by: columns).map { Array(s.context.members[$0..<min($0 + columns, s.context.members.count)]) }
                VStack(alignment: .leading, spacing: MfpSpace.s4) {
                    ForEach(rows.indices, id: \.self) { i in
                        HStack(alignment: .top, spacing: MfpSpace.s4) {
                            ForEach(rows[i], id: \.memberId) { m in servingField(s, m).frame(maxWidth: .infinity) }
                            if rows[i].count < columns { Color.clear.frame(maxWidth: .infinity, maxHeight: 0) }
                        }
                    }
                }
            }
            Note(T.menuServingsHint)
        }
        if !s.shown.flexible.isEmpty { flexiblePanel(s) }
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

    /// "Ingredientes flexíveis": the recipe's amount, each member's and how much to prepare (RN-ALI-CARDAPIO-018).
    private func flexiblePanel(_ s: MenuMealModel.State) -> some View {
        let names = s.shown.flexible.map { MFmt.ingredientUnitName(liquid: $0.liquid) }
        let units = names.enumerated().filter { names.firstIndex(of: $0.element) == $0.offset }.map(\.element)
        return Panel(label: T.menuFlexibleIngredients) {
            PanelHeading(T.menuFlexibleIngredients)
            Note(T.menuFlexibleHint(listText(units)))
            ForEach(s.shown.flexible, id: \.foodId) { i in
                VStack(alignment: .leading, spacing: MfpSpace.s3) {
                    VStack(alignment: .leading, spacing: 0) {
                        PanelHeading(i.name)
                        Note(T.menuFlexibleInRecipe(MFmt.ingredientAmount(i.amountPerServing, liquid: i.liquid)))
                    }
                    // One short field per member, three in a row (prototype Cardapio, `refeicaoFlexivel`).
                    LazyVGrid(columns: Array(repeating: GridItem(.flexible(minimum: 0), spacing: MfpSpace.s3, alignment: .top), count: 3),
                              alignment: .leading, spacing: MfpSpace.s3) {
                        ForEach(i.members, id: \.memberId) { m in amountField(s, i, m) }
                    }
                    Note(T.menuFlexibleTotal(MFmt.ingredientAmount(i.members.reduce(0) { $0 + (s.amount(i, $1) ?? 0) }, liquid: i.liquid)))
                }
            }
        }
    }

    private func amountField(_ s: MenuMealModel.State, _ i: FlexibleIngredient, _ m: FlexibleIngredient.Share) -> some View {
        let name = MFmt.memberName(s.context, m.memberId, me: s.context.memberId)
        return MfpField(name, text: Binding(get: { s.amountText(i, m) }, set: { model.setAmount(i, m.memberId, $0) }),
                        help: m.manual ? T.menuManualServing : nil,
                        error: s.amount(i, m) == nil ? T.menuFlexibleInvalid : nil,
                        kind: .decimal, spokenLabel: T.menuFlexibleFor(i.name, name, MFmt.ingredientUnitName(liquid: i.liquid)))
    }

    private func servingField(_ s: MenuMealModel.State, _ m: Member) -> some View {
        let manual = s.meal.servings.first { $0.memberId == m.memberId }?.manual == true
        return MfpField(MFmt.memberName(s.context, m.memberId, me: s.context.memberId),
                        text: Binding(get: { s.texts[m.memberId] ?? "" }, set: { model.setServing(m.memberId, $0) }),
                        help: manual ? T.menuManualServing : nil,
                        error: (s.parsed[m.memberId] ?? nil) == nil ? T.menuServingsHint : nil,
                        kind: .decimal)
    }

    @ViewBuilder private func sheet(_ kind: MenuMealModel.Sheet, _ s: MenuMealModel.State) -> some View {
        switch kind {
        case .swap:
            MfpContainedSheet(T.menuChooseRecipe, closeLabel: T.commonClose, onDismiss: { model.sheet = nil }) {
                VStack(spacing: 0) {
                    MfpSearchField(T.menuSearchRecipes, text: $model.searchText, placeholder: T.menuSearchRecipes)
                        .padding(.horizontal, MfpSpace.s4).padding(.bottom, MfpSpace.s2)
                    switch model.recipes {
                    case .loading: MenuLoading(shape: .list, what: T.menuChooseRecipe).padding(.horizontal, MfpSpace.s4)
                    case .failed: Note(T.commonLoadError).padding(.horizontal, MfpSpace.s4)
                    case .ready:
                        VStack(spacing: 0) {
                            ForEach(model.recipeOptions, id: \.recipeId) { o in
                                Button { Task { await model.pick(o) } } label: { MfpListItem(o.name, meta: recipeOptionMeta(o)) }
                                    .buttonStyle(.plain)
                            }
                        }
                    }
                }
                .padding(.bottom, MfpSpace.s4)
            }
        case .repeatMeal:
            MfpContainedSheet(repeatMealTitle(s.meal), closeLabel: T.commonClose, busy: model.busy, onDismiss: { model.sheet = nil }) {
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
        let texts = model.confirm.flatMap { c in model.content.map { confirmTexts(c, $0) } }
        return MfpDialog(texts?.title ?? "", actions: [
            MfpDialogAction(T.commonCancel) { model.cancelPick() },
            MfpDialogAction(T.menuUseAnyway, variant: .primary) { Task { await model.confirmPick() } },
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
