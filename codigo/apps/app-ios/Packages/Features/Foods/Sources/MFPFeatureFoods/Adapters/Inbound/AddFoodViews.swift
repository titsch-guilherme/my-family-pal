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
    @State private var discardOpen = false

    var body: some View {
        let s = model.current
        let chosenCount = s?.chosen.count ?? 0
        let scan = s?.scan
        FoodsPage(title: title(scan), onBack: { back(scan, chosenCount) }, maxWidth: 720, snackbar: snackbar) {
            switch model.state {
            case .loading: FoodsLoading()
            case .failed: FoodsLoadError { Task { await model.retry() } }
            case .ready(let s):
                if let scan = s.scan {
                    ScanContent(model: model, scan: scan, showError: detail == nil) { onNavigate(.create(barcode: $0)) }
                } else {
                    AddFoodContent(model: model, s: s, showError: detail == nil && !quickOpen, onDetail: open, onQuick: { quickOpen = true },
                                   onCreate: { createOpen = true })
                }
            }
        } dock: {
            if case .typing = scan {
                FoodsDock(title: T.addFoodSearch, busy: model.busy) { Task { await model.searchTyped() } }
            } else if scan == nil, chosenCount > 0, let s {
                FoodsDock(title: T.addFoodLogCount(String(chosenCount)), busy: model.busy) { Task { await model.log(s.chosen) } }
            }
        }
        .overlay { if let s { sheets(s) } }
        .mfpDialog(isPresented: $discardOpen) {
            MfpDialog(T.addFoodDiscardTitle(String(chosenCount)), danger: true, actions: [
                MfpDialogAction(T.addFoodKeepChoosing) { discardOpen = false },
                MfpDialogAction(T.addFoodDiscard, variant: .danger) { discardOpen = false; onBack() },
            ], onDismiss: { discardOpen = false }) {
                MfpDialogBody(T.addFoodDiscardBody(Fmt.joinNames(s?.chosen.map(\.name) ?? [])))
            }
        }
        .task { await model.load() }
        .onChange(of: model.done) { _, done in if done { onBack() } }
        .onChange(of: model.opening) { _, c in if let c { model.opening = nil; detail = c } }
    }

    private func title(_ scan: Scan?) -> String {
        switch scan {
        case nil: T.addFoodTitle
        case .typing: T.addFoodTypeCode
        default: T.addFoodScanTitle
        }
    }

    /// The reader's states go back to the camera, and the camera back to the search (prototype `leitor`, `digitarCodigo`).
    private func back(_ scan: Scan?, _ chosenCount: Int) {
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

    @ViewBuilder private func sheets(_ s: AddFoodModel.State) -> some View {
        if let item = detail {
            HowMuchSheet(model: model, s: s, item: s.current(item), close: { detail = nil; model.clearError() })
        } else if createOpen {
            MfpContainedSheet(T.addFoodCreateWhat, closeLabel: T.commonClose, onDismiss: { createOpen = false }) {
                VStack(spacing: 4) {
                    TapRow(title: T.addFoodNewFood, meta: T.addFoodNewFoodHint) { createOpen = false; onNavigate(.create(barcode: nil)) }
                    if navigator?.allows(.recipes) != false {
                        TapRow(title: T.addFoodNewRecipe, meta: T.addFoodNewRecipeHint) { createOpen = false; navigator?.go(to: .recipes) }
                    }
                }
                .padding(.horizontal, MfpSpace.s4)
            }
        } else if quickOpen {
            QuickCaloriesSheet(model: model, close: { quickOpen = false; model.clearError() })
        }
    }
}

private func macrosOf(_ m: Macros) -> [MfpFoodMacro] {
    [MfpFoodMacro(T.foodsCarbsShort(Fmt.num(m.carbsG, 0)), kind: .carbs), MfpFoodMacro(T.foodsProteinShort(Fmt.num(m.proteinG, 0)), kind: .protein),
     MfpFoodMacro(T.foodsFatShort(Fmt.num(m.fatG, 0)), kind: .fat)]
}

private struct AddFoodContent: View {
    let model: AddFoodModel
    let s: AddFoodModel.State
    let showError: Bool
    let onDetail: (Chosen) -> Void
    let onQuick: () -> Void
    let onCreate: () -> Void
    @State private var pickingMeal = false

    var body: some View {
        CompactSummary(s: s)
        PickerField(label: T.nutritionMeal, value: s.meal.rawValue, options: Meal.allCases.map { (id: $0.rawValue, name: DiaryFmt.mealName($0)) }) { pickingMeal = true }
        MfpSearchField(T.addFoodSearchPlaceholder, text: Binding(get: { s.text }, set: { model.setText($0) }), placeholder: T.addFoodSearchPlaceholder)
        ScrollView(.horizontal, showsIndicators: false) {
            HStack(spacing: MfpSpace.s2) {
                // RF-ALI-DIARIO-004: the reader is the app's (the web only types the code, ADR-0048).
                MfpChip(T.addFoodBarcode, action: { model.openScanner() }) { MfpStrokeIcon(FoodGlyph.barcode, size: 18, lineWidth: 2) }
                MfpChip(T.addFoodQuickCalories, action: onQuick)
                if s.context.canEdit { MfpChip(T.addFoodCreate, action: onCreate) }
            }
        }
        if showError, let e = model.error { MfpBanner(commandErrorText(e), tone: .danger) }
        let tabs = [T.addFoodTabRecent, T.addFoodTabFavorites, s.chosen.isEmpty ? T.addFoodTabChosen : T.addFoodTabChosenCount(String(s.chosen.count))]
        MfpSegmentedControl(T.addFoodTitle, options: tabs, selected: s.searching ? -1 : s.tab.rawValue) { i in
            if let tab = AddFoodModel.Tab(rawValue: i) { model.setTab(tab) }
        }
        list
            .overlay {
                if pickingMeal {
                    PickerSheet(label: T.nutritionMeal, value: s.meal.rawValue, options: Meal.allCases.map { (id: $0.rawValue, name: DiaryFmt.mealName($0)) },
                                pick: { if let m = Meal(rawValue: $0) { model.setMeal(m) } }, close: { pickingMeal = false })
                }
            }
    }

    @ViewBuilder private var list: some View {
        VStack(alignment: .leading, spacing: MfpSpace.s2) {
            if s.searching {
                switch s.search {
                case nil, .loading?: FoodsLoading()
                case .failed?: FoodsLoadError()
                case .ready(let r)?:
                    if r.foods.isEmpty && r.recipes.isEmpty {
                        MfpEmptyState(T.addFoodNothingFound(s.text.trimmingCharacters(in: .whitespaces)), message: T.addFoodNothingFoundBody, glyph: FoodGlyph.search) {
                            MfpButton(T.addFoodCreate, fullWidth: false, action: onCreate)
                        }
                    } else {
                        ForEach(r.recipes) { item in
                            let c = s.current(.of(item))
                            MfpFoodItem(item.name, meta: "\(Fmt.num(1)) \(T.nutritionServing) · \(DiaryFmt.kcal(item.perServing.kcal)) kcal",
                                        macros: macrosOf(item.perServing), badges: [(.recipe, T.nutritionRecipe)], selected: s.isChosen(c.id),
                                        action: { onDetail(c) }) { ChooseButton(model: model, s: s, c: c) }
                        }
                        ForEach(r.foods) { f in
                            let c = s.current(.of(f))
                            MfpFoodItem(f.name, meta: foodMeta(f), macros: foodMacros(f.perDefault, nutrients: f.nutrients),
                                        badges: f.verified ? [(.verified, T.foodsVerified)] : [], selected: s.isChosen(c.id),
                                        action: { onDetail(c) }) { ChooseButton(model: model, s: s, c: c) }
                        }
                    }
                }
            } else if s.tab == .chosen {
                Note(T.addFoodChosenSummary(String(s.chosen.count), DiaryFmt.kcal(s.chosen.reduce(0) { $0 + $1.values.kcal })))
                ForEach(s.chosen) { c in
                    MfpFoodItem(c.name, meta: "\(Fmt.num(c.quantity, 2)) \(DiaryFmt.measureLabel(c.measureName, c.quantity)) · \(DiaryFmt.kcal(c.values.kcal)) kcal",
                                macros: macrosOf(c.values), selected: true, action: { onDetail(c) }) { ChooseButton(model: model, s: s, c: c) }
                }
            } else {
                let recent = s.tab == .recent
                GroupHeading(recent ? T.addFoodTabRecent : T.addFoodTabFavorites)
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
        return MfpFoodItem(item.name, meta: meta, macros: macrosOf(item.values), badges: badges, selected: s.isChosen(c.id), action: { onDetail(c) }) {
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
        MfpIconButton(on ? T.addFoodUnchoose(c.name) : T.addFoodChoose(c.name), glyph: on ? MfpGlyph.check : MfpGlyph.add, variant: on ? .filled : .outline) {
            model.toggle(c)
        }
        .accessibilityAddTraits(on ? .isSelected : [])
    }
}

/// RF-ALI-DIARIO-014 C05: the compact summary at the top.
private struct CompactSummary: View {
    let s: AddFoodModel.State
    var body: some View {
        let d = s.diary
        let n = DiaryFmt.summaryNumbers(d.targets, d.totals)
        if let target = n.target {
            let remaining = n.remaining ?? 0
            let word = n.over ? T.diaryAbove : T.diaryRemaining
            MfpEnergySummaryCompact(
                label: T.diaryDaySummary,
                progress: target > 0 ? n.consumed / target : 0,
                main: AttributedString("\(word) ") + MfpEnergySummaryCompact.strong(n.over ? "+\(DiaryFmt.kcal(-remaining))" : DiaryFmt.kcal(remaining))
                    + AttributedString(" kcal"),
                ringLabel: T.diaryConsumedOf(DiaryFmt.kcal(n.consumed), DiaryFmt.kcal(target)),
                sub: T.diaryKcalOf(DiaryFmt.kcal(n.consumed), DiaryFmt.kcal(target)),
                over: n.over,
                macros: DiaryFmt.macroLines(d.targets, d.totals).map { m in
                    MfpEnergyMacro(m.kind, label: m.label, text: "", percent: m.percent,
                                   description: T.diaryMacroOf(m.label, DiaryFmt.kcal(m.consumed), DiaryFmt.kcal(m.target)), short: String(m.label.prefix(1)))
                }
            )
        } else {
            MfpEnergySummaryCompact(label: T.diaryDaySummary, progress: 0,
                                    main: AttributedString("\(T.diaryConsumed) ") + MfpEnergySummaryCompact.strong(DiaryFmt.kcal(n.consumed)) + AttributedString(" kcal"))
        }
    }
}

/// "Quanto?" of one item: quantity, measure, the heart, the restriction warning, "Escolher" and "Registrar".
private struct HowMuchSheet: View {
    let model: AddFoodModel
    let s: AddFoodModel.State
    let item: Chosen
    let close: () -> Void
    @State private var measureId = ""
    @State private var quantity: String
    @State private var confirm = false
    @State private var picking = false

    init(model: AddFoodModel, s: AddFoodModel.State, item: Chosen, close: @escaping () -> Void) {
        self.model = model; self.s = s; self.item = item; self.close = close
        _quantity = State(initialValue: Fmt.num(item.quantity, 2))
    }

    var body: some View {
        let food = model.detailFood.flatMap { item.kind == .food && $0.foodId == item.itemId ? $0 : nil }
        let measures = food.map(DiaryFmt.recordableMeasures) ?? []
        let initialMeasure = item.measureId
            ?? measures.first { $0.name == item.measureName || $0.kind == item.measureName }?.measureId
            ?? food?.defaultMeasure?.measureId
            ?? measures.first?.measureId
            ?? ""
        let chosenMeasureId = measureId.isEmpty ? initialMeasure : measureId
        let measure = measures.first { $0.measureId == chosenMeasureId }
        let q = DiaryFmt.parseQuantity(quantity)
        let unitValues = food.flatMap { f in measure.map { f.per100 * ($0.baseAmount / 100) } } ?? item.unitValues
        let values = unitValues * (q ?? 0)
        let conflicts = (food?.allergens ?? item.allergens).filter { s.excluded.contains($0) }
        let conflictNames = Fmt.lower(Fmt.joinNames(conflicts.map(Fmt.allergenName)))
        let favorite = s.isFavorite(item.id)
        let foundCode = s.found.flatMap { $0.foodId == item.itemId && item.kind == .food ? $0.code : nil }
        let options = measures.map { (id: $0.measureId, name: DiaryFmt.measureOption($0, liquid: food?.liquid ?? false)) }
        func next() -> Chosen {
            var c = item
            c.unitValues = unitValues
            c.quantity = q ?? item.quantity
            c.measureId = measure?.measureId ?? item.measureId
            c.measureName = measure.map { $0.name ?? $0.kind } ?? item.measureName
            return c
        }
        return Group {
            if picking {
                PickerSheet(label: T.nutritionMeasure, value: chosenMeasureId, options: options, pick: { measureId = $0 }, close: { picking = false })
            } else {
                MfpContainedSheet(T.addFoodHowMuch, closeLabel: T.commonClose, onDismiss: close) {
                    VStack(alignment: .leading, spacing: MfpSpace.s4) {
                        HStack {
                            Text(item.name).font(MfpFont.sans(16, .callout, .bold)).foregroundStyle(MfpColor.textPrimary)
                            Spacer(minLength: MfpSpace.s2)
                            Button { Task { await model.setFavorite(item, !favorite) } } label: {
                                ZStack {
                                    if favorite { SVGPathShape(FoodGlyph.heart).fill().frame(width: 24, height: 24) }
                                    MfpStrokeIcon(FoodGlyph.heart, size: 24, lineWidth: 2)
                                }
                                .foregroundStyle(favorite ? MfpColor.dangerFg : MfpColor.textPrimary)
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
                        if !conflicts.isEmpty { MfpBanner(T.diaryAllergyWarning(conflictNames, s.memberName), tone: .warning) }
                        MfpField(T.diaryQuantity, text: $quantity, error: q == nil ? T.addFoodQuantityInvalid : nil, kind: .decimal)
                        if !measures.isEmpty {
                            PickerField(label: T.nutritionMeasure, value: chosenMeasureId, options: options) { picking = true }
                        } else {
                            MfpField(T.nutritionMeasure, text: .constant(DiaryFmt.measureLabel(item.measureName, item.quantity)), readOnly: true)
                        }
                        VStack(alignment: .leading, spacing: 2) {
                            HStack(alignment: .lastTextBaseline, spacing: 4) {
                                Text(DiaryFmt.kcal(values.kcal)).font(MfpFont.sans(32, .largeTitle, .bold)).monospacedDigit().foregroundStyle(MfpColor.textPrimary)
                                Text("kcal").font(MfpFont.sans(15, .subheadline)).foregroundStyle(MfpColor.textSecondary)
                            }
                            Note(macrosOf(values).map(\.text).joined(separator: " · "))
                        }
                        .accessibilityElement(children: .combine)
                        if let e = model.error { MfpBanner(commandErrorText(e), tone: .danger) }
                        HStack(spacing: MfpSpace.s2) {
                            MfpButton(T.addFoodChooseOne, variant: .outline) { model.choose(next()); close() }
                                .disabled(q == nil)
                            MfpButton(T.nutritionLog, busy: model.busy) {
                                if conflicts.isEmpty { Task { await model.log([next()]) } } else { confirm = true }
                            }
                            .disabled(q == nil)
                        }
                    }
                    .padding(.horizontal, MfpSpace.s4)
                }
            }
        }
        .mfpDialog(isPresented: $confirm) {
            MfpDialog(T.addFoodRestrictionConfirm(item.name, conflictNames), actions: [
                MfpDialogAction(T.commonCancel) { confirm = false },
                MfpDialogAction(T.nutritionLog) { confirm = false; Task { await model.log([next()]) } },
            ], onDismiss: { confirm = false }) { EmptyView() }
        }
    }
}

/// RF-ALI-DIARIO-007: quick calories, with the macros if known.
private struct QuickCaloriesSheet: View {
    let model: AddFoodModel
    let close: () -> Void
    @State private var name = ""
    @State private var kcalText = ""
    @State private var carbs = ""
    @State private var protein = ""
    @State private var fat = ""
    @State private var tried = false

    private func number(_ text: String) -> Double? {
        let t = text.trimmingCharacters(in: .whitespaces)
        return t.isEmpty ? nil : Double(t.replacingOccurrences(of: ",", with: ".")) ?? .nan
    }
    private func macroOk(_ text: String) -> Bool { number(text).map { !$0.isNaN && $0 >= 0 && $0 <= 500 } ?? true }

    var body: some View {
        let k = number(kcalText)
        let kcalOk = k.map { !$0.isNaN && $0 == $0.rounded(.down) && $0 >= 1 && $0 <= 5000 } ?? false
        let valid = kcalOk && macroOk(carbs) && macroOk(protein) && macroOk(fat) && name.trimmingCharacters(in: .whitespaces).count <= 60
        MfpContainedSheet(T.addFoodQuickCalories, closeLabel: T.commonClose, onDismiss: close) {
            ScrollView {
                VStack(alignment: .leading, spacing: MfpSpace.s4) {
                    Note(T.addFoodQuickHint)
                    MfpField(T.addFoodDescription, text: $name, help: T.addFoodDescriptionHint, optionalLabel: T.nutritionOptional, maxLength: 60)
                    MfpField(T.nutritionCalories, text: $kcalText, error: tried && !kcalOk ? T.addFoodQuickLimit : nil, kind: .integer, unit: "kcal")
                    macro(T.nutritionCarbs, $carbs)
                    macro(T.nutritionProtein, $protein)
                    macro(T.nutritionFat, $fat)
                    if let e = model.error { MfpBanner(commandErrorText(e), tone: .danger) }
                    MfpButton(T.nutritionLog, busy: model.busy) {
                        tried = true
                        guard valid, let k else { return }
                        let trimmed = name.trimmingCharacters(in: .whitespaces)
                        Task {
                            await model.logQuick(Macros(k, number(protein) ?? 0, number(carbs) ?? 0, number(fat) ?? 0), name: trimmed.isEmpty ? nil : trimmed,
                                                 defaultName: T.addFoodQuickCalories)
                        }
                    }
                }
                .padding(.horizontal, MfpSpace.s4)
            }
            .frame(maxHeight: 560)
        }
    }

    private func macro(_ label: String, _ text: Binding<String>) -> some View {
        MfpField(label, text: text, error: tried && !macroOk(text.wrappedValue) ? T.addFoodMacroLimit : nil, optionalLabel: T.nutritionOptional, kind: .decimal, unit: "g")
    }
}

/// The barcode reader (RF-ALI-DIARIO-004, RF-ALI-ALIMENTO-002, -008): camera, typed code and code not found.
private struct ScanContent: View {
    let model: AddFoodModel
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
        if model.busy, !isTyping { FoodsLoading() }
        if showError, let e = model.error { MfpBanner(commandErrorText(e), tone: .danger) }
    }

    private var isTyping: Bool { if case .typing = scan { true } else { false } }
}

/// The camera with the frame, or why it is not there: the explanation before the system asks, or access denied.
private struct CameraReader: View {
    let model: AddFoodModel
    @Environment(\.barcodeReader) private var reader
    @State private var access: CameraAccess?
    @State private var torch = false
    @State private var dark = false

    var body: some View {
        switch access ?? reader.access {
        case .granted:
            MfpScannerFrame(label: T.addFoodScannerLabel, hint: dark && !torch ? T.addFoodLowLight : T.addFoodScanHint) {
                reader.viewfinder(torch: torch, onRead: { raw, format in Task { await model.scanned(raw, format: format) } }, onLowLight: { dark = $0 })
            } actions: {
                // The flashlight is offered when it is dark, never turned on by itself (RF-ALI-DIARIO-004 C02, ADR-0048 item 5).
                if dark || torch {
                    MfpButton(torch ? T.addFoodFlashlightOff : T.addFoodFlashlight, variant: .outline, glyph: FoodGlyph.flash, fullWidth: false) { torch.toggle() }
                }
                MfpButton(T.addFoodTypeCode, variant: .outline, glyph: FoodGlyph.keypad, fullWidth: false) { model.typeCode() }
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
