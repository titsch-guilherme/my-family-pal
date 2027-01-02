import MFPCommon
import MFPDesignSystem
import MFPNavigation
import SwiftUI

// Adicionar alimento (prototype AdicionarAlimento): search, recents, favorites, the chosen items, "Quanto?", quick
// calories and the barcode reader. Port of the Android AddFoodScreen.

/// RF-ALI-DIARIO-003, -004, -005, -007, -009, -011 C01, -014 C05, -017; RF-ALI-ALIMENTO-002, -008.
struct AddFoodView: View {
    @Bindable var model: AddFoodModel
    let snackbar: MfpSnackbarCenter
    let navigator: (any Navigator)?
    let onBack: () -> Void
    let onNavigate: (FoodsScreen) -> Void
    @State private var detail: Chosen?
    @State private var createOpen = false
    @State private var quickOpen = false
    private var quickForm = QuickCalories()
    @State private var discardOpen = false
    private let confirmFirst: Bool

    /// What is open from the start (the capture tests of the roteiro show each one); `confirm`: the restriction
    /// confirmation of "Quanto?".
    enum Sheet { case detail(Chosen, confirm: Bool), create, quick(QuickCalories = QuickCalories()), discard }

    init(model: AddFoodModel, snackbar: MfpSnackbarCenter, navigator: (any Navigator)?, onBack: @escaping () -> Void,
         onNavigate: @escaping (FoodsScreen) -> Void, sheet: Sheet? = nil) {
        self.model = model; self.snackbar = snackbar; self.navigator = navigator; self.onBack = onBack; self.onNavigate = onNavigate
        var confirm = false
        switch sheet {
        case .detail(let c, let first): _detail = State(initialValue: c); confirm = first
        case .create: _createOpen = State(initialValue: true)
        case .quick(let form): _quickOpen = State(initialValue: true); quickForm = form
        case .discard: _discardOpen = State(initialValue: true)
        case nil: break
        }
        confirmFirst = confirm
    }

    var body: some View {
        let s = model.current
        let chosenCount = s?.chosen.count ?? 0
        Group {
            // "Quanto?" of one item is a screen of its own (prototype AdicionarAlimento: detalhe, liquido, receita).
            if let item = detail, let s, s.scan == nil {
                HowMuchPage(model: model, s: s, item: s.current(item), confirm: confirmFirst, snackbar: snackbar,
                            close: { detail = nil; model.closeDetail() })
            } else if quickOpen, let s, s.scan == nil {
                // "Calorias rápidas" is a page too (prototype AdicionarAlimento `caloriasRapidas`).
                QuickCaloriesPage(model: model, meal: s.meal, form: quickForm, snackbar: snackbar, close: { quickOpen = false; model.leave(); model.clearError() })
            } else {
                listPage(s, chosenCount)
            }
        }
        // One dialog for both questions: the answer of "Registrar" may come over "Descartar?", and takes its place.
        .mfpDialog(item: Binding(get: { model.warning.map(Question.restriction) ?? (discardOpen ? .discard : nil) },
                                 set: { if $0 == nil { dismissQuestion() } })) { question in
            switch question {
            case .restriction(let warning):
                RestrictionDialog(warning: warning, menuMeal: s?.menu?.meal, onCancel: { model.cancelLog() }, onLog: { Task { await model.logWarned() } })
            case .discard:
                // A plain question with "Descartar" filled (prototype AdicionarAlimento `descartar`).
                MfpDialog(DiaryFmt.discardTitle(chosenCount), actions: [
                    MfpDialogAction(T.addFoodKeepChoosing) { discardOpen = false },
                    MfpDialogAction(T.addFoodDiscard, variant: .primary) { discardOpen = false; model.cancelLog(); onBack() },
                ], onDismiss: { discardOpen = false }) {
                    // For the menu the title says it all: the body is about what would be logged.
                    if s?.menu == nil { MfpDialogBody(DiaryFmt.discardBody(s?.chosen.map(\.name) ?? [])) }
                }
            }
        }
        .task { await model.load() }
        // Another screen, or the system's back gesture, after "Registrar": the log goes on without this one (RN-ALI-DIARIO-024).
        // A question covers the screen without leaving it.
        .onDisappear { if !discardOpen { model.leave() } }
        .onChange(of: model.warning) { _, warning in if warning != nil { discardOpen = false } }
        .onChange(of: model.logs) { _, _ in
            discardOpen = false
            // Logged: back to the list to add more; the snackbar says what was logged, with "Ver diário".
            detail = nil; quickOpen = false
            if let notice = model.changes.take(), let s = model.current {
                // The day it was logged on, also when midnight passed meanwhile (RN-ALI-CARDAPIO-028).
                snackbar.show(MfpSnackbarMessage(noticeText(notice), actionLabel: T.addFoodViewDiary)) { model.changes.view(memberId: s.memberId, date: s.date) }
            }
        }
        .onChange(of: model.opening) { _, c in if let c { model.opening = nil; detail = c } }
    }

    private func listPage(_ s: AddFoodModel.State?, _ chosenCount: Int) -> some View {
        let scan = s?.scan
        // "Diário · Lanche da tarde" (prototype AdicionarAlimento; web mfp-top-bar__overline).
        // The reader keeps the meal above its title (prototype `leitor`, `digitarCodigo`).
        let overline = s.map { s in
            scan != nil ? DiaryFmt.mealName(s.meal) : s.menu.map { T.addFoodMenuOverline(DiaryFmt.menuDay($0.date)) } ?? T.addFoodOverline(DiaryFmt.mealName(s.meal))
        }
        return FoodsPage(title: scan == nil ? listTitle(s) : title(scan), overline: overline, large: true, onBack: { back(scan, chosenCount) }, maxWidth: 720, snackbar: snackbar) {
            switch model.state {
            case .loading: FoodsLoading()
            case .failed: FoodsLoadError { Task { await model.retry() } }
            case .ready(let s):
                if let scan = s.scan {
                    ScanContent(model: model, scan: scan, showError: detail == nil) { onNavigate(.create(barcode: $0)) }
                } else {
                    AddFoodContent(model: model, s: s, showError: detail == nil && !quickOpen, onDetail: open, onQuick: { model.leave(); quickOpen = true },
                                   onCreate: { createOpen = true }, onNewFood: { onNavigate(.create(barcode: nil)) },
                                   onNewRecipe: navigator?.allows(.recipes) != false ? { navigator?.go(to: .recipes) } : nil)
                }
            }
        } dock: {
            if case .typing = scan {
                FoodsDock(title: T.addFoodSearch, busy: model.busy) { Task { await model.searchTyped() } }
            } else if scan == nil, chosenCount > 0, let s {
                FoodsDock(title: s.menu == nil ? DiaryFmt.logChosen(chosenCount) : DiaryFmt.addChosen(chosenCount), busy: model.busy || model.checkingChosen) {
                    Task { if s.menu == nil { await model.logChosen() } else { await model.addToMenu(s.chosen) } }
                }
            }
        }
        .mfpSheet(item: s == nil ? nil : createOpen ? Sheet.create : nil) { sheet($0) }
    }

    private enum Question: Identifiable {
        case restriction(RestrictionWarning), discard
        var id: Int { if case .discard = self { 0 } else { 1 } }
    }

    private func dismissQuestion() {
        if model.warning != nil { model.cancelLog() } else { discardOpen = false }
    }

    private func title(_ scan: Scan?) -> String {
        switch scan {
        case .typing: T.addFoodTypeCode
        default: T.addFoodScanTitle
        }
    }

    /// The reader's states go back to the camera, and the camera back to the search (prototype `leitor`, `digitarCodigo`).
    private func back(_ scan: Scan?, _ chosenCount: Int) {
        // For the menu nothing goes on without the screen: the items would be handed over under "Descartar?".
        if model.current?.menu != nil { model.cancelLog() }
        if let scan {
            if scan == .camera { model.closeScanner() } else { model.openScanner() }
        } else if chosenCount > 0 {
            discardOpen = true
        } else {
            onBack()
        }
    }

    private func open(_ c: Chosen) {
        detail = c
        Task { await model.openDetail(c) }
    }

    @ViewBuilder private func sheet(_ kind: Sheet) -> some View {
        if case .create = kind {
            MfpContainedSheet(T.addFoodCreateWhat, closeLabel: T.commonClose, onDismiss: { createOpen = false }) {
                VStack(spacing: MfpSpace.s2) {
                    TapRow(title: T.addFoodNewFood, meta: T.addFoodNewFoodHint) { createOpen = false; onNavigate(.create(barcode: nil)) }
                    if navigator?.allows(.recipes) != false {
                        TapRow(title: T.addFoodNewRecipe, meta: T.addFoodNewRecipeHint) { createOpen = false; navigator?.go(to: .recipes) }
                    }
                }
                // mfp-list in the sheet: 20 pt from the edges, 8 apart, 16 below the title (the sheet leaves the first 8).
                .padding(.horizontal, MfpSpace.s5).padding(.top, MfpSpace.s2)
            }
        }
    }
}

/// "Adicionar alimento", or "Adicionar ao almoço" for a meal of the menu.
private func listTitle(_ s: AddFoodModel.State?) -> String { s?.menu.map { T.addFoodAddTo(DiaryFmt.mealInText($0.meal)) } ?? T.addFoodTitle }

/// The member's restriction that excludes the allergen ("intolerância à lactose" for milk).
func restrictionOf(_ allergen: String, _ restrictions: [String]) -> String? {
    restrictions.first { id in NutritionNames.restrictions.first { $0.id == id }?.allergens.contains(allergen) == true }
}

private func macrosOf(_ m: Macros, nutrients: [String: Double] = [:]) -> [MfpFoodMacro] {
    // Fiber when the food has it, as the prototype and the food list draw it.
    foodMacros(m, nutrients: nutrients)
}

private struct AddFoodContent: View {
    let model: AddFoodModel
    let s: AddFoodModel.State
    let showError: Bool
    let onDetail: (Chosen) -> Void
    let onQuick: () -> Void
    let onCreate: () -> Void
    let onNewFood: () -> Void
    let onNewRecipe: (() -> Void)?
    @State private var pickingMeal = false

    var body: some View {
        // The meal of the menu is everyone's, and already chosen (RN-ALI-CARDAPIO-027).
        if let diary = s.diary {
            DaySummaryCompact(targets: diary.targets, totals: diary.totals)
            // A choice drawn as the editable field (select.mfp-field__input in the prototype), without the chevron.
            PickerField(label: T.nutritionMeal, value: s.meal.rawValue, options: Meal.allCases.map { (id: $0.rawValue, name: DiaryFmt.mealName($0)) }, chevron: false) { pickingMeal = true }
        }
        MfpSearchField(T.addFoodSearchPlaceholder, text: Binding(get: { s.text }, set: { model.setText($0) }), placeholder: T.addFoodSearchPlaceholder)
        MfpCluster(spacing: MfpSpace.s2) {
            // RF-ALI-DIARIO-004: the reader is the app's (the web only types the code, ADR-0048).
            MfpChip(T.addFoodBarcode, action: { model.openScanner() }) { MfpStrokeIcon(FoodGlyph.barcode, size: 18, lineWidth: 2) }
            if s.menu == nil { MfpChip(T.addFoodQuickCalories, action: onQuick) { MfpStrokeIcon(FoodGlyph.flash, size: 18, lineWidth: 2) } }
            if s.context.canEdit { MfpChip(T.addFoodCreate, action: onCreate) { MfpStrokeIcon(MfpGlyph.add, size: 18, lineWidth: 2) } }
        }
        if s.full { MfpBanner(T.menuMealFull, tone: .info) }
        if showError, let e = model.error { MfpBanner(commandErrorText(e), tone: .danger) }
        let tabs = [T.addFoodTabRecent, T.addFoodTabFavorites, s.chosen.isEmpty ? T.addFoodTabChosen : T.addFoodTabChosenCount(String(s.chosen.count))]
        MfpTabs(listTitle(s), options: tabs, selected: s.tab.rawValue) { i in
            if let tab = AddFoodModel.Tab(rawValue: i) { model.setTab(tab) }
        }
        list
            .mfpSheet(isPresented: pickingMeal) {
                PickerSheet(label: T.nutritionMeal, value: s.meal.rawValue, options: Meal.allCases.map { (id: $0.rawValue, name: DiaryFmt.mealName($0)) },
                                pick: { if let m = Meal(rawValue: $0) { model.setMeal(m) } }, close: { pickingMeal = false })
            }
    }

    private func meta(_ c: Chosen) -> String {
        let plain = FoodUnits.plainBase(c.measureId ?? c.measureName) != nil
        let weight = plain ? nil : c.unitBase.map { FoodUnits.baseAmountText($0 * c.quantity, Fmt.unit(c.liquid)) }
        return [DiaryFmt.quantityText(c.quantity, c.measureName), weight, "\(DiaryFmt.kcal(c.values.kcal)) kcal"].compactMap { $0 }.joined(separator: " · ")
    }

    private func foodRow(_ f: FoodSummary) -> some View {
        let c = s.current(.of(f))
        var badges: [(MfpFoodBadgeKind, String)] = f.verified ? [(.verified, T.foodsVerified)] : []
        if s.isFavorite(c.id) { badges.append((.favorite, T.nutritionFavorite)) }
        return MfpFoodItem(f.name, meta: foodMeta(f), macros: foodMacros(f.perDefault, nutrients: f.nutrients), badges: badges,
                           selected: s.isChosen(c.id), action: { onDetail(c) }) { ChooseButton(model: model, s: s, c: c) }
    }

    /// The food items 12 pt apart (sx-stack); the group title keeps the page's 16 pt above the first item.
    @ViewBuilder private var list: some View {
        VStack(alignment: .leading, spacing: MfpSpace.s3) {
            if s.searching {
                switch s.search {
                case nil, .loading?: FoodsLoading()
                case .failed?: FoodsLoadError()
                case .ready(let r)?:
                    if r.foods.isEmpty && r.recipes.isEmpty {
                        // "Cadastrar alimento" and "Criar receita" (prototype AdicionarAlimento `semResultado`, as on the web).
                        MfpEmptyState(T.addFoodNothingFound(s.text.trimmingCharacters(in: .whitespaces)), message: T.addFoodNothingFoundBody, glyph: FoodGlyph.search) {
                            if s.context.canEdit {
                                VStack(spacing: MfpSpace.s3) {
                                    MfpButton(T.foodsCreateFood, action: onNewFood)
                                    if let onNewRecipe { MfpButton(T.addFoodCreateRecipe, variant: .outline, action: onNewRecipe) }
                                }
                            }
                        }
                    } else {
                        // The family's foods and recipes first, then the base catalog, each under its title (prototype
                        // AdicionarAlimento `resultados`).
                        // DEC-742: in each group, the member's favorites come first, then the order of the search (by name).
                        let foods = s.favoritesFirst(r.foods)
                        let family = foods.filter { $0.source != .base }, base = foods.filter { $0.source == .base }
                        if !family.isEmpty || !r.recipes.isEmpty {
                            GroupHeading(T.foodsFromFamily).padding(.bottom, MfpSpace.s1)
                            ForEach(s.favoritesFirst(r.recipes)) { item in
                                let c = s.current(.of(item))
                                MfpFoodItem(item.name, meta: "\(Fmt.num(1)) \(T.nutritionServing) · \(DiaryFmt.kcal(item.perServing.kcal)) kcal",
                                            macros: macrosOf(item.perServing), badges: [(.recipe, T.nutritionRecipe)], selected: s.isChosen(c.id),
                                            action: { onDetail(c) }) { ChooseButton(model: model, s: s, c: c) }
                            }
                            ForEach(family) { f in foodRow(f) }
                        }
                        if !base.isEmpty {
                            GroupHeading(T.foodsBaseCatalog).padding(.top, family.isEmpty && r.recipes.isEmpty ? 0 : MfpSpace.s1).padding(.bottom, MfpSpace.s1)
                            ForEach(base) { f in foodRow(f) }
                        }
                    }
                }
            } else if s.tab == .chosen {
                ForEach(s.chosen) { c in
                    // As chosen from Recentes or Favoritos, untouched: the same row there, with the grams, "Verificado" and the
                    // fiber (prototype AdicionarAlimento `escolhidos`).
                    // The copy that knows the fiber wins: a food can be in both lists, one of them without nutrients.
                    let copies = (s.quick.recent + s.quick.favorites).filter { Chosen.of($0) == c }
                    if let item = copies.first(where: { !$0.nutrients.isEmpty }) ?? copies.first {
                        QuickRow(model: model, s: s, item: item, onDetail: onDetail)
                    } else {
                        MfpFoodItem(c.name, meta: meta(c), macros: macrosOf(c.values),
                                    badges: (c.verified ? [(.verified, T.foodsVerified)] : []) + (s.isFavorite(c.id) ? [(.favorite, T.nutritionFavorite)] : []), selected: true,
                                    action: { onDetail(c) }) { ChooseButton(model: model, s: s, c: c) }
                    }
                }
                // The summary under the list, 4 pt further than the rows' gap (prototype AdicionarAlimento `escolhidos`).
                let total = s.chosen.reduce(0) { $0 + $1.values.kcal }
                Note(s.menu == nil ? DiaryFmt.chosenSummary(s.chosen.count, kcal: total) : DiaryFmt.startingSummary(s.chosen.count, kcal: total))
                    .padding(.top, MfpSpace.s1)
            } else {
                let recent = s.tab == .recent
                // Prototype: the group title only on Recentes; Favoritos goes straight to the list.
                if recent { GroupHeading(T.addFoodTabRecent).padding(.bottom, MfpSpace.s1) }
                ForEach(recent ? s.quick.recent : s.quick.favorites) { item in QuickRow(model: model, s: s, item: item, onDetail: onDetail) }
            }
        }
    }
}

private struct QuickRow: View {
    let model: AddFoodModel
    let s: AddFoodModel.State
    let item: QuickItem
    let onDetail: (Chosen) -> Void
    var body: some View {
        let c = s.current(.of(item))
        let q = item.lastQuantity ?? 1
        let unit = DiaryFmt.measureLabel(item.measureName, q)
        let amount: String? = item.baseAmount.flatMap { unit != "g" && unit != "mL" ? "\(Fmt.num($0, 0)) \(Fmt.unit(item.liquid))" : nil }
        let meta = ["\(Fmt.num(q, 2)) \(unit)".trimmingCharacters(in: .whitespaces), amount, "\(DiaryFmt.kcal(item.values.kcal)) kcal"].compactMap { $0 }.joined(separator: " · ")
        var badges: [(MfpFoodBadgeKind, String)] = []
        if item.verified { badges.append((.verified, T.foodsVerified)) }
        if item.itemKind == .recipe { badges.append((.recipe, T.nutritionRecipe)) }
        if s.isFavorite(c.id) { badges.append((.favorite, T.nutritionFavorite)) }
        return MfpFoodItem(item.name, meta: meta, macros: macrosOf(item.values, nutrients: item.nutrients), badges: badges, selected: s.isChosen(c.id), action: { onDetail(c) }) {
            ChooseButton(model: model, s: s, c: c)
        }
    }
}

/// "+" of a row: adds to the chosen ones, or takes out (a check when chosen).
private struct ChooseButton: View {
    let model: AddFoodModel
    let s: AddFoodModel.State
    let c: Chosen
    var body: some View {
        let on = s.isChosen(c.id)
        MfpIconButton(on ? T.addFoodUnchoose(c.name) : T.addFoodChoose(c.name), glyph: on ? MfpGlyph.check : MfpGlyph.add, variant: on ? .filled : .tonal) {
            model.toggle(c)
        }
        .accessibilityAddTraits(on ? .isSelected : [])
        .disabled(s.full && !on)
    }
}

/// "Quanto?" of one item, a screen of its own as the prototype AdicionarAlimento (detalhe, liquido, receita): the meal above
/// the name, the heart, quantity and measure, the calories with the split and, for a food, its nutrition facts.
private struct HowMuchPage: View {
    let model: AddFoodModel
    let s: AddFoodModel.State
    let item: Chosen
    let snackbar: MfpSnackbarCenter
    let close: () -> Void
    @State private var measureId = ""
    @State private var quantity: String
    @State private var confirm = false
    @State private var picking = false
    /// The ingredients as the member changed them; nil until then (RF-ALI-DIARIO-019).
    @State private var changed: Dish?
    @Environment(\.horizontalSizeClass) private var sizeClass
    @Environment(\.dynamicTypeSize) private var typeSize

    init(model: AddFoodModel, s: AddFoodModel.State, item: Chosen, confirm: Bool = false, snackbar: MfpSnackbarCenter, close: @escaping () -> Void) {
        self.model = model; self.s = s; self.item = item; self.snackbar = snackbar; self.close = close
        _quantity = State(initialValue: HowMuch.typedText(item))
        _confirm = State(initialValue: confirm)
    }

    private var food: FoodDetail? { model.detailFood.flatMap { item.kind == .food && $0.foodId == item.itemId ? $0 : nil } }
    private var recipe: RecipeHit? { model.detailRecipe.flatMap { item.kind == .recipe && $0.recipeId == item.itemId ? $0 : nil } }
    /// With what the model has now, which may be more than when the screen was drawn.
    private var howMuch: HowMuch {
        HowMuch(item, food: food, recipe: recipe, measureId: measureId, quantity: quantity, excluded: (model.current ?? s).excluded, diet: (model.current ?? s).diet, changed: changed)
    }

    /// "Registrar": a dish with a restriction of the member asks first (RF-ALI-DIARIO-003 C06).
    private func log() async {
        if let s = model.current, s.menu != nil {
            let h = howMuch
            if h.quantity != nil { await model.addToMenu(s.choosing(h.chosen)) }
            return
        }
        let tapped = howMuch
        guard tapped.quantity != nil, await model.readyToLog(item, logging: tapped.chosen) else { return }
        let h = howMuch
        guard h.quantity != nil else { return }
        if h.conflicts.isEmpty && !h.dietConflict { await model.log([h.chosen]) } else { confirm = true }
    }

    var body: some View {
        let food = food
        let h = howMuch
        let measures = h.measures, chosenMeasureId = h.measureId, q = h.quantity, values = h.values, conflicts = h.conflicts
        let favorite = s.isFavorite(item.id)
        let foundCode = s.found.flatMap { $0.foodId == item.itemId && item.kind == .food ? $0.code : nil }
        let liquid = food?.liquid ?? false
        let options = measures.map { (id: $0.measureId, name: DiaryFmt.measureOption($0, liquid: liquid)) }
        // One warning per allergen and one for the diet: the banners and the confirmation title.
        let conflict = RestrictionConflict(item.name, allergens: conflicts, notForDiets: h.dietConflict ? [s.diet].compactMap { $0 } : [], own: s.own, member: s.memberName)
        // A family recipe says the restriction in its line, as the prototype (receita); a food warns in a banner.
        let recipeConflict = s.menu == nil && item.kind == .recipe && item.servings != nil ? conflicts.first : nil
        let note: String = {
            if item.kind == .recipe {
                guard let a = recipeConflict, let n = item.servings else { return "" }
                let name = Fmt.lower(Fmt.allergenName(a))
                return DiaryFmt.recipeSubtitle(servings: n, name, restrictionOf(a, s.restrictions).map { Fmt.lower(Fmt.restrictionName($0)) } ?? name, s.memberName)
            }
            return food.map { f in [f.category.map { Fmt.categoryName($0) }, f.branded ? f.brand : nil, f.branded ? f.barcode.map { T.foodsBarcodeLine($0) } : nil,
                                       f.liquid ? T.foodsLiquidHint : nil].compactMap { $0 }.joined(separator: " · ") } ?? ""
        }()
        func next() -> Chosen { h.chosen }
        // A meal of the menu warns about everyone who eats it (RF-ALI-CARDAPIO-021 C07).
        let reasons = s.menu == nil ? conflict.reasons
            : RestrictionConflict(item.name, ItemMarks(allergens: food?.allergens ?? recipe?.allergens ?? item.allergens, notForDiets: food?.notForDiets ?? recipe?.notForDiets ?? []),
                                  everyone: s.everyone).reasons
        let full = s.full && !s.isChosen(item.id)
        let overline = [DiaryFmt.mealName(s.meal), s.menu.map { DiaryFmt.menuDay($0.date) }].compactMap { $0 }.joined(separator: " · ")
        return FoodsPage(title: item.name, overline: overline, large: true, onBack: close, maxWidth: 720, spacing: MfpSpace.s3, snackbar: snackbar) {
            if h.dish != nil, let diary = s.diary { DaySummaryCompact(targets: diary.targets, totals: diary.totals.with(values)) }
            HStack(spacing: 6) {
                // With accessibility text the badge goes under the line: beside it, "Verificado" breaks inside the word.
                let stacked = typeSize.isAccessibilitySize
                let line = stacked ? AnyLayout(VStackLayout(alignment: .leading, spacing: 6)) : AnyLayout(HStackLayout(spacing: 6))
                line {
                    VStack(alignment: .leading, spacing: 0) {
                        Text(note + (food?.verified == true && !note.isEmpty && !stacked ? " ·" : "")).font(MfpFont.sans(13, .footnote)).foregroundStyle(MfpColor.textSecondary).mfpLineHeight(1.4, size: 13)
                        if let food, food.branded, food.allergens.isEmpty { Note(T.nutritionAllergensMissing) }
                    }
                    if food?.verified == true { MfpFoodBadge(.verified, T.foodsVerified) }
                }
                Spacer(minLength: MfpSpace.s2)
                Button { Task { await model.setFavorite(item, !favorite) } } label: {
                    // Marked: the filled heart in a tonal circle (prototype AdicionarAlimento `detalhe`).
                    ZStack {
                        if favorite { Circle().fill(MfpColor.actionSecondaryBg).frame(width: 44, height: 44) }
                        if favorite { SVGPathShape(FoodGlyph.heart).fill().frame(width: 22, height: 22) }
                        MfpStrokeIcon(FoodGlyph.heart, size: 22, lineWidth: 22 / 12)
                    }
                    .foregroundStyle(favorite ? MfpColor.actionSecondaryFg : MfpColor.textPrimary)
                }
                .buttonStyle(.mfpIcon())
                .accessibilityLabel(favorite ? T.nutritionUnmarkFavorite : T.nutritionMarkFavorite)
                .accessibilityAddTraits(favorite ? .isSelected : [])
            }
            // RF-ALI-ALIMENTO-002 C01: "Produto encontrado · código …", announced when it opens (ScannerFrame README).
            if let foundCode {
                Text("\(T.addFoodProductFound) · \(T.addFoodCodeLabel(foundCode))")
                    .font(MfpFont.sans(13, .footnote)).foregroundStyle(MfpColor.textSecondary)
                    .onAppear { AccessibilityNotification.Announcement(T.addFoodProductFoundAt(item.name)).post() }
            }
            if recipeConflict == nil { ForEach(reasons, id: \.self) { MfpBanner($0, tone: .warning, glyph: MfpGlyph.warning) } }
            MfpQuantityRow { width in
                // Grams or millilitres as the measure: the unit inside the field (prototype AdicionarAlimento `liquido`, "250 mL").
                MfpField(T.addFoodHowMuch, text: $quantity, error: q == nil ? FoodUnits.quantityError(quantity) : nil, kind: .decimal,
                         unit: FoodUnits.plainBase(chosenMeasureId))
                    .frame(width: width)
                if !measures.isEmpty {
                    PickerField(label: T.nutritionMeasure, value: chosenMeasureId, options: options, chevron: false) { picking = true }
                } else {
                    PickerField(label: T.nutritionMeasure, value: "one", options: [(id: "one", name: DiaryFmt.measureLabel(item.measureName, 1))], chevron: false) {}
                }
            }
            // RN-ALI-CARDAPIO-026: here the quantity is the starting portion, the same for everyone.
            if s.menu != nil { Note(full ? T.menuMealFull : T.addFoodStartingPortion) } else if let dish = h.dish { DishIngredients(dish: dish) { changed = $0 } }
            HowMuchCalories(values: values, split: (h.adjusted ? nil : food?.split).flatMap { $0.any ? $0 : nil } ?? FoodRules.calorieSplit(values),
                            line: measures.first { $0.measureId == chosenMeasureId }.map { m in
                                // The measure is the unit itself: only the amount, "250 mL" (no "250 mililitros · 250 mL").
                                FoodUnits.plainBase(m.measureId) != nil ? Fmt.amount(m.baseAmount * (q ?? 0), Fmt.unit(liquid)) :
                                T.foodsMeasureWithAmount(T.foodsMeasureLine(Fmt.num(q ?? 0, 2), Fmt.measureName(m)), Fmt.amount(m.baseAmount * (q ?? 0), Fmt.unit(liquid)))
                            } ?? T.foodsMeasureLine(Fmt.num(FoodUnits.typedQuantity(q ?? item.quantity, item.measureName), 2), DiaryFmt.measureLabel(item.measureName, q ?? item.quantity)))
            if let f = food {
                Panel {
                    PanelHeading(T.nutritionFactsPer(Fmt.basis(Fmt.unit(f.liquid))))
                    MfpNutritionFacts(factsRows(f))
                    if let source = sourceLine(f) { Note(source) }
                }
            }
            if let e = model.error { MfpBanner(commandErrorText(e), tone: .danger) }
        } dock: {
            MfpActionDock {
                MfpActionRow(spacing: 10) {
                    MfpButton(T.addFoodChooseOne, variant: .outline, large: true, fullWidth: typeSize.isAccessibilitySize) { model.choose(next()); close() }
                        .disabled(q == nil || full)
                    MfpButton(s.menu == nil ? T.nutritionLog : listTitle(s), busy: model.busy || model.checking || model.checkingChosen, large: true) { Task { await log() } }
                    .disabled(q == nil || full)
                    .frame(minWidth: sizeClass == .regular ? 280 : nil)
                }
            }
        }
        .mfpSheet(isPresented: picking) {
            PickerSheet(label: T.nutritionMeasure, value: chosenMeasureId, options: options, pick: { measureId = $0 }, close: { picking = false })
        }
        .mfpDialog(isPresented: $confirm) {
            RestrictionDialog(warning: RestrictionWarning(conflicts: [conflict], total: 1), onCancel: { confirm = false },
                              onLog: { confirm = false; Task { await model.log([next()]) } })
        }
    }
}

/// The calories of the chosen amount, its line and the split (prototype AdicionarAlimento, `sx-panel` of "Quanto?").
private struct HowMuchCalories: View {
    let values: Macros
    let split: Split
    let line: String
    var body: some View {
        Panel {
            HStack {
                BigCalories(value: DiaryFmt.kcal(values.kcal))
                Spacer(minLength: MfpSpace.s2)
                Text(line).font(MfpFont.sans(13, .footnote)).foregroundStyle(MfpColor.textSecondary)
            }
            if split.any {
                MfpMacroSplit([
                    MfpMacroSplitRow(.carbs, label: T.nutritionCarbs, percent: split.carbs, percentText: Fmt.percent(split.carbs), amount: "\(Fmt.grams(values.carbsG)) g"),
                    MfpMacroSplitRow(.protein, label: T.nutritionProtein, percent: split.protein, percentText: Fmt.percent(split.protein), amount: "\(Fmt.grams(values.proteinG)) g"),
                    MfpMacroSplitRow(.fat, label: T.nutritionFat, percent: split.fat, percentText: Fmt.percent(split.fat), amount: "\(Fmt.grams(values.fatG)) g"),
                ], label: T.nutritionSplitLabel(String(split.carbs), String(split.protein), String(split.fat)))
            }
        }
        .accessibilityElement(children: .contain)
        .accessibilityLabel(T.nutritionCalories)
    }
}

/// RF-ALI-DIARIO-007: quick calories, with the macros if known (prototype AdicionarAlimento `caloriasRapidas`: a page,
/// the meal above the title, calories first, "Registrar" in the dock).
private struct QuickCaloriesPage: View {
    let model: AddFoodModel
    let meal: Meal
    let snackbar: MfpSnackbarCenter
    let close: () -> Void
    @State private var form: QuickCalories
    @State private var tried = false

    init(model: AddFoodModel, meal: Meal, form: QuickCalories, snackbar: MfpSnackbarCenter, close: @escaping () -> Void) {
        self.model = model; self.meal = meal; self.snackbar = snackbar; self.close = close
        _form = State(initialValue: form)
    }

    var body: some View {
        FoodsPage(title: T.addFoodQuickCalories, overline: DiaryFmt.mealName(meal), large: true, onBack: close, maxWidth: 720,
                  spacing: MfpSpace.s3, snackbar: snackbar) {
            Note(T.addFoodQuickHint)
            QuickFields(form: $form, showErrors: tried)
            if let e = model.error { MfpBanner(commandErrorText(e), tone: .danger) }
        } dock: {
            FoodsDock(title: T.nutritionLog, busy: model.busy) {
                tried = true
                guard let q = form.input() else { return }
                Task { await model.logQuick(q.values, name: q.name, defaultName: T.addFoodQuickCalories) }
            }
        }
    }
}

/// The fields of quick calories, shared by "Calorias rápidas" and "Alterar registro" (RF-ALI-DIARIO-007, -020): calories,
/// description and macros, each typed on its own: none is worked out from the others (RN-ALI-DIARIO-023).
struct QuickFields: View {
    @Binding var form: QuickCalories
    let showErrors: Bool
    /// Over the macros on regular widths: in a page that starts at the top, the help text above ends 1 pt short of the prototype;
    /// the sheet, centered, is right without it.
    var macrosTop: CGFloat = 0
    @Environment(\.horizontalSizeClass) private var sizeClass

    @ViewBuilder var body: some View {
        let above = form.kcalOfMacrosAbove.map { T.addFoodMacrosAbove(DiaryFmt.kcal($0)) }
        MfpField(T.nutritionCalories, text: $form.kcal, error: showErrors && !form.kcalOk ? T.addFoodQuickLimit : nil, kind: .integer, unit: "kcal")
            // On one field only: around them all, it would speak once for each.
            .onChange(of: above) { _, text in if let text { AccessibilityNotification.Announcement(text).post() } }
        MfpField(T.addFoodDescription, text: $form.name, help: T.addFoodDescriptionHint, optionalLabel: T.nutritionOptional, maxLength: 60)
        // The macros two by two on regular widths, one under the other on the phone. `.sx-fields` keeps 16 pt between them in
        // both directions, more than the page's 12.
        VStack(alignment: .leading, spacing: MfpSpace.s4) {
            if sizeClass == .regular {
                HStack(alignment: .top, spacing: MfpSpace.s4) {
                    macro(T.nutritionCarbs, $form.carbs).frame(maxWidth: .infinity)
                    macro(T.nutritionProtein, $form.protein).frame(maxWidth: .infinity)
                }
                HStack(alignment: .top, spacing: MfpSpace.s4) {
                    macro(T.nutritionFat, $form.fat).frame(maxWidth: .infinity)
                    Color.clear.frame(maxWidth: .infinity, maxHeight: 0)
                }
            } else {
                macro(T.nutritionCarbs, $form.carbs)
                macro(T.nutritionProtein, $form.protein)
                macro(T.nutritionFat, $form.fat)
            }
        }
        .padding(.top, sizeClass == .regular ? macrosTop : 2)
        // It only tells: the calories typed count, and nothing stops saving.
        if let above { Note(above) }
    }

    private func macro(_ label: String, _ text: Binding<String>) -> some View {
        MfpField(label, text: text, error: showErrors && !QuickCalories.macroOk(text.wrappedValue) ? T.addFoodMacroLimit : nil, optionalLabel: T.nutritionOptional, kind: .decimal, unit: "g")
    }
}

/// The barcode reader (RF-ALI-DIARIO-004, RF-ALI-ALIMENTO-002, -008): camera, typed code and code not found. Shared by
/// Adicionar alimento and "Ler código de barras" of the food list.
struct ScanContent<Model: BarcodeScanning>: View {
    let model: Model
    let scan: Scan
    let showError: Bool
    let onCreateWithCode: (String) -> Void

    var body: some View {
        switch scan {
        case .camera: CameraReader(model: model)
        case .typing(let text, let tried):
            MfpField(T.addFoodBarcode, text: Binding(get: { text }, set: { model.setCode($0) }), help: T.addFoodCodeHint,
                     error: tried && Barcodes.typed(text) == nil ? T.foodsErrorBarcode : nil, kind: .integer, maxLength: 20)
        case .notFound(let code, let canCreate):
            MfpEmptyState(T.addFoodCodeNotFound(code), message: canCreate ? T.addFoodCodeNotFoundBody : T.addFoodOnlyAdultsCreate, glyph: FoodGlyph.barcode) {
                VStack(spacing: MfpSpace.s2) {
                    if canCreate { MfpButton(T.addFoodCreateWithCode) { onCreateWithCode(code) } }
                    MfpButton(T.addFoodSearchByName, variant: .outline) { model.closeScanner() }
                }
            }
        }
        if model.busy, !isTyping { FoodsWorking() }
        if showError, let e = model.error { MfpBanner(commandErrorText(e), tone: .danger) }
    }

    private var isTyping: Bool { if case .typing = scan { true } else { false } }
}

/// The camera with the frame, or why it is not there: the explanation before the system asks, or access denied.
private struct CameraReader<Model: BarcodeScanning>: View {
    let model: Model
    @Environment(\.barcodeReader) private var reader
    @State private var access: CameraAccess?
    @State private var torch = false
    @State private var dark = false
    /// Once offered it stays, as on Android, so the button does not come and go with the light.
    @State private var offered = false

    var body: some View {
        switch access ?? reader.access {
        case .granted:
            MfpScannerFrame(label: T.addFoodScannerLabel, hint: dark && !torch ? T.addFoodLowLight : T.addFoodScanHint) {
                reader.viewfinder(torch: torch, onRead: { raw, format in Task { await model.scanned(raw, format: format) } }, onLowLight: { dark = $0; if $0 { offered = true } })
            } actions: {
                // The flashlight is offered when it is dark, never turned on by itself (RF-ALI-DIARIO-004 C02, ADR-0048 item 5).
                if offered {
                    MfpButton(torch ? T.addFoodFlashlightOff : T.addFoodFlashlight, variant: .outline, glyph: FoodGlyph.flash) { torch.toggle() }
                }
                MfpButton(T.addFoodTypeCode, variant: .outline, glyph: FoodGlyph.keypad) { model.typeCode() }
            }
        case .notAsked:
            MfpEmptyState(T.addFoodCameraTitle, message: T.addFoodCameraBody, glyph: FoodGlyph.barcode) {
                VStack(spacing: MfpSpace.s2) {
                    MfpButton(T.addFoodCameraAllow) { Task { access = await reader.requestAccess() } }
                    MfpButton(T.addFoodTypeCode, variant: .outline, glyph: FoodGlyph.keypad) { model.typeCode() }
                }
            }
        // RF-ALI-ALIMENTO-002 C03: why, and the two ways without the camera.
        case .denied:
            MfpEmptyState(T.addFoodCameraDenied, message: T.addFoodCameraDeniedBody, glyph: FoodGlyph.barcode) {
                VStack(spacing: MfpSpace.s2) {
                    MfpButton(T.addFoodTypeCode, glyph: FoodGlyph.keypad) { model.typeCode() }
                    MfpButton(T.addFoodSearchByName, variant: .outline) { model.closeScanner() }
                }
            }
        }
    }
}
