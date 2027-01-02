import MFPCommon
import MFPDesignSystem
import SwiftUI

// Pieces shared by the food screens: the page frame, icons, loading and error states, panels and the texts of notices
// and refused commands (as the Android `FoodsUi`).

/// Line icons of the Alimentos prototype (24x24, stroke 2).
enum FoodGlyph {
    static let more = "M5 12h.01M12 12h.01M19 12h.01"
    /// Shopping cart, as the menu draws it (prototype Cardapio).
    static let cart = "M3 4h2.2l2.3 11h10.2l2-8H6.2M9 20h.01M17 20h.01"
    static let edit = "M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4"
    static let measure = "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2"
    static let leaf = "M5 19c8 0 14-6 14-14-8 0-14 6-14 14zM5 19l7-7"
    static let barcode = "M3 7V4h3M18 4h3v3M21 17v3h-3M6 20H3v-3M7 8v8M10 8v8M13 8v8M16 8v8"
    static let flash = "M13 3L5 14h6l-1 7 8-11h-6z"
    static let keypad = "M3 7h18v10H3zM7 11h.01M11 11h.01M15 11h.01M7 14h10"
    static let trash = "M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"
    /// The trash of a row (prototypes Alimentos `criarComposto` and MetaNutricional `diaADia`), a little wider at the base.
    static let trashInRow = "M4 7h16M10 11v6M14 11v6M5 7l1 13h12l1-13M9 7V4h6v3"
    static let heart = "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"
    static let search = "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4"
    static let copy = "M9 9h11v11H9zM5 15H4V4h11v1"
    static let calendar = "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"
    /// "Trocar" of "Registrar <refeição>" (two opposite arrows, as the web).
    static let swap = "M4 7h13l-3-3M20 17H7l3 3"
    static let target = "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2z"
}

/// Frame of a food screen: TopBar (large on a section root), optional section selector, the scrolling column (720 pt,
/// 560 in forms), the dock at the bottom, the floating action and the Snackbar above the dock.
struct FoodsPage<Content: View, Dock: View>: View {
    let title: String
    var overline: String?
    var large = false
    var onBack: (() -> Void)?
    var onMore: (() -> Void)?
    /// Opens the shopping list, which the four sections of Alimentação show (RF-ALI-COMPRAS-008).
    var onList: (() -> Void)?
    var sectionNav: AnyView?
    var maxWidth: CGFloat = 720
    var spacing: CGFloat = MfpSpace.s4
    /// Space above the content. 7 where the rounding of the lines above leaves the fields 1 pt lower than the prototype.
    var top: CGFloat = MfpSpace.s2
    var fab: (label: String, action: () -> Void)?
    var snackbar: MfpSnackbarCenter?
    @ViewBuilder let content: () -> Content
    @ViewBuilder let dock: () -> Dock
    @Environment(\.horizontalSizeClass) private var sizeClass

    var body: some View {
        let margin = sizeClass == .regular ? MfpSpace.s6 : MfpSpace.s4
        VStack(spacing: 0) {
            Group {
                if onMore != nil || onList != nil {
                    MfpTopBar(title, overline: overline ?? (large ? T.navNutrition : nil), large: large, backLabel: T.commonBack, onBack: onBack) {
                        if let onList { MfpIconButton(T.shoppingTitle, glyph: FoodGlyph.cart, action: onList) }
                        if let onMore {
                            Button(action: onMore) { MfpStrokeIcon(FoodGlyph.more, size: 24, lineWidth: 2.5) }
                                .buttonStyle(.mfpIcon())
                                .accessibilityLabel(T.nutritionMoreActions)
                        }
                    }
                } else {
                    MfpTopBar(title, overline: overline ?? (large ? T.navNutrition : nil), large: large, backLabel: T.commonBack, onBack: onBack)
                }
            }
            .frame(maxWidth: 720 + 2 * margin)
            .frame(maxWidth: .infinity)
            ScrollView {
                VStack(spacing: 0) {
                    VStack(alignment: .leading, spacing: spacing) {
                        if let sectionNav { sectionNav }
                        content()
                    }
                    .frame(maxWidth: maxWidth, alignment: .leading)
                    .padding(.horizontal, margin)
                    .padding(.top, top)
                    .padding(.bottom, fab == nil ? MfpSpace.s6 : 96)
                    .frame(maxWidth: .infinity)
                    MfpAction(.scrolls) { dock() }
                }
            }
            .mfpScrollsWithKeyboard()
            .mfpScrollsToTopOnReselect()
            .overlay(alignment: .bottomTrailing) {
                // The prototypes leave the FAB out while a snackbar shows (Diario `removido`, `comiPlanejado`): it would sit
                // half behind the message; it comes back when the message goes.
                if let fab, snackbar?.current == nil { MfpFab(fab.label, action: fab.action).padding(MfpSpace.s4) }
            }
            .safeAreaInset(edge: .bottom, spacing: 0) {
                // A real (zero-height) view even without a dock: with the bare EmptyView the ScrollView lost its height and
                // the FAB and the snackbar, anchored to its bottom, went up to the top of the screen.
                VStack(spacing: 0) { MfpAction(.fixed) { dock() } }
                    .frame(maxWidth: .infinity)
                    .overlay(alignment: .top) {
                        if let snackbar { Color.clear.frame(height: 0).frame(maxWidth: .infinity).mfpSnackbar(snackbar) }
                    }
            }
        }
        .background(MfpColor.bgApp)
        // The food prototypes keep the snackbar 84 above the window's bottom edge, also beside the rail (DEC-751).
        .environment(\.mfpSnackbarBottom, 84)
    }
}

extension FoodsPage where Dock == EmptyView {
    init(title: String, overline: String? = nil, large: Bool = false, onBack: (() -> Void)? = nil, onMore: (() -> Void)? = nil, onList: (() -> Void)? = nil, sectionNav: AnyView? = nil,
         maxWidth: CGFloat = 720, spacing: CGFloat = MfpSpace.s4, fab: (label: String, action: () -> Void)? = nil,
         snackbar: MfpSnackbarCenter? = nil, @ViewBuilder content: @escaping () -> Content) {
        self.init(title: title, overline: overline, large: large, onBack: onBack, onMore: onMore, onList: onList, sectionNav: sectionNav, maxWidth: maxWidth, spacing: spacing,
                  fab: fab, snackbar: snackbar, content: content, dock: { EmptyView() })
    }
}

/// The dock of a food screen: one large primary button (full width on the phone).
struct FoodsDock: View {
    let title: String
    var busy = false
    let action: () -> Void
    @Environment(\.horizontalSizeClass) private var sizeClass
    var body: some View {
        // The food screens' dock button is at least 280 pt wide on regular widths (prototype `.sx-dock`).
        MfpActionDock {
            MfpButton(title, busy: busy, large: true, action: action)
                .frame(minWidth: sizeClass == .regular ? 280 : nil)
        }
            .accessibilityElement(children: .contain)
            .accessibilityLabel(T.commonMainAction)
    }
}

/// First load of a food screen: nothing for 300 ms, then the skeleton of its own content (RF-APP-DADOS-001 C02 to C04,
/// RN-APP-DADOS-007). `what` names it for VoiceOver.
struct FoodsLoading: View {
    var shape: FoodsSkeleton.Shape = .list
    var what: String = T.foodsTitle
    var body: some View {
        MfpFirstLoad { FoodsSkeleton(shape: shape, label: T.shellLoadingModule(what)) }
    }
}

/// `list`: the rows of foods; `item`: the panel, the title and its lines; `day`: the day's summary and the meals.
struct FoodsSkeleton: View {
    enum Shape { case list, item, day }
    let shape: Shape
    let label: String

    var body: some View {
        switch shape {
        case .list: MfpSkeleton(label: label) { ForEach(0..<5, id: \.self) { _ in MfpSkeletonCard() } }
        case .item: MfpSkeletonDetail(label: label)
        case .day:
            MfpSkeleton(label: label) {
                MfpSkeletonShapeView(.block, height: 180)
                ForEach(0..<4, id: \.self) { _ in MfpSkeletonCard() }
            }
        }
    }
}

/// An action in progress over content already on screen (the lookup of a scanned code).
struct FoodsWorking: View {
    var body: some View {
        ProgressView().controlSize(.large).tint(MfpColor.actionPrimaryBg)
            .frame(maxWidth: .infinity).padding(.vertical, 48)
            .accessibilityLabel(T.commonLoading)
    }
}

struct FoodsLoadError: View {
    var retry: (() -> Void)?
    var body: some View {
        MfpEmptyState(T.commonLoadError, tone: .danger) {
            if let retry { MfpButton(T.commonRetry, variant: .outline, fullWidth: false, action: retry) }
        }
    }
}

/// Group heading of a list ("Da família (3)", "Catálogo base"): 14 pt 600, secondary.
struct GroupHeading: View {
    let text: String
    init(_ text: String) { self.text = text }
    var body: some View {
        // `.mfp-nutri-group`: 700 12/1.3, .06em, upper case, secondary, 6 pt above.
        Text(text.uppercased(with: Locale(identifier: "pt_BR"))).font(MfpFont.sans(12, .caption, .bold)).tracking(0.72)
            .foregroundStyle(MfpColor.textSecondary)
            .frame(maxWidth: .infinity, alignment: .leading).padding(.top, 6)
            .accessibilityAddTraits(.isHeader)
    }
}

/// Small note under a block ("Fonte: catálogo base…"): 13 pt, secondary.
struct Note: View {
    let text: String
    init(_ text: String) { self.text = text }
    var body: some View {
        Text(text).font(MfpFont.sans(13, .footnote)).foregroundStyle(MfpColor.textSecondary).mfpLineHeight(1.4, size: 13)
            .frame(maxWidth: .infinity, alignment: .leading).fixedSize(horizontal: false, vertical: true)
    }
}

/// Surface block of a detail (mfp-nutri-panel): 16 pt corners, 1 pt border, padding 16, gap 12.
struct Panel<Content: View>: View {
    @ViewBuilder let content: () -> Content
    var body: some View {
        VStack(alignment: .leading, spacing: MfpSpace.s3) { content() }
            .padding(MfpSpace.s4 + 1)  // the padding and the border, which takes room in the CSS
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(MfpColor.bgSurface, in: .rect(cornerRadius: MfpRadius.lg))
            .overlay { RoundedRectangle(cornerRadius: MfpRadius.lg).strokeBorder(MfpColor.borderDefault) }
    }
}

/// The big number of a panel and its unit (`.sx-big`): Fraunces 34/1.1, the unit in 14 pt.
struct BigCalories: View {
    let value: String
    var unit = "kcal"
    var body: some View {
        HStack(alignment: .lastTextBaseline, spacing: 4) {
            Text(value).font(MfpFont.serif(34, .largeTitle)).monospacedDigit().foregroundStyle(MfpColor.textPrimary)
                .mfpLineHeight(1.1, size: 34, serif: true)
            Text(unit).font(MfpFont.sans(14, .subheadline, .medium)).foregroundStyle(MfpColor.textSecondary)
        }
    }
}

struct PanelHeading: View {
    let text: String
    init(_ text: String) { self.text = text }
    var body: some View {
        Text(text).font(MfpFont.sans(16, .body, .semibold)).foregroundStyle(MfpColor.textPrimary).accessibilityAddTraits(.isHeader)
    }
}

/// A tappable row of a list: the design system ListItem inside a plain button.
struct TapRow: View {
    let title: String
    var meta: String?
    var selected = false
    var chevron = false
    /// The destructive option of a sheet, in `danger-fg` (prototype Diario, `itemAcoes`: "Remover").
    var danger = false
    var action: (() -> Void)?
    var body: some View {
        if let action {
            Button(action: action) { MfpListItem(title, meta: meta, selected: selected, chevron: chevron, danger: danger) }
                .buttonStyle(.plain)
                .accessibilityAddTraits(selected ? .isSelected : [])
        } else {
            MfpListItem(title, meta: meta, selected: selected, chevron: chevron)
        }
    }
}

/// A choice field (category, kind of measure): read-only field that opens a sheet with the options.
struct PickerField: View {
    let label: String
    let value: String
    let options: [(id: String, name: String)]
    var chevron = true
    let open: () -> Void
    @Environment(\.dynamicTypeSize) private var typeSize
    var body: some View {
        let shown = options.first { $0.id == value }?.name ?? ""
        Button(action: open) {
            VStack(alignment: .leading, spacing: 6) {
                Text(label).font(MfpFont.label).foregroundStyle(MfpColor.textPrimary)
                HStack {
                    // One line, as a `select`: a long name shrinks a little. Large text wraps.
                    Text(shown.isEmpty ? " " : shown).font(MfpFont.body).foregroundStyle(MfpColor.textPrimary)
                        .lineLimit(typeSize.isAccessibilitySize ? nil : 1).minimumScaleFactor(0.8)
                    Spacer(minLength: 0)
                    if chevron { MfpChevron().foregroundStyle(MfpColor.textSecondary) }
                }
                .padding(.horizontal, 14)
                .frame(minHeight: 48)
                .background(MfpColor.bgSurface, in: .rect(cornerRadius: MfpRadius.md))
                .overlay { RoundedRectangle(cornerRadius: MfpRadius.md).strokeBorder(MfpColor.borderControl) }
            }
        }
        .buttonStyle(.plain)
        .accessibilityLabel(label)
        .accessibilityValue(shown)
    }
}

/// The options sheet of a PickerField.
struct PickerSheet: View {
    let label: String
    let value: String
    let options: [(id: String, name: String)]
    let pick: (String) -> Void
    /// Opened from a field of another sheet: closing it goes back there.
    var nested = false
    let close: () -> Void
    var body: some View {
        MfpContainedSheet(label, closeLabel: T.commonClose, nested: nested, onDismiss: close) {
            VStack(spacing: 4) {
                ForEach(options, id: \.id) { o in
                    TapRow(title: o.name.isEmpty ? "—" : o.name, selected: o.id == value) { pick(o.id); close() }
                }
            }
            .padding(.horizontal, MfpSpace.s4)
        }
    }
}

/// Text of a refused command (problem+json `code`); anything unknown is a generic failure, as the web's `error-text.ts`.
func commandErrorText(_ error: ActionError) -> String {
    switch error.code {
    case "network": T.commonNetwork
    case "adult-required", "user-required": T.foodsErrorAdultRequired
    case "macros-over-100": T.foodsErrorMacrosOver100
    case "too-many-measures": T.foodsErrorTooManyMeasures
    case "measure-exists": T.foodsErrorMeasureExists
    case "base-food-inactive", "base-food-not-found": T.foodsErrorBaseFoodInactive
    case "food-not-found": T.foodsNotFound
    case "concurrent-update": T.foodsErrorConcurrent
    case "barcode-in-family": T.foodsErrorBarcodeTaken
    case "food-in-recipe": T.foodsErrorInRecipes(Fmt.joinNames(error.details.map { "“\($0)”" }))
    case "food-in-composite": T.foodsErrorInComposites(Fmt.joinNames(error.details.map { "“\($0)”" }))
    case "composite-cycle": T.foodsErrorCompositeCycle
    case "composite-food": T.foodsErrorCompositeFood
    case "serving-too-large": T.foodsErrorServingTooLarge
    case "already-in-family": T.foodsAlreadyInFamily
    case "too-many-daily-foods": T.targetsErrorTooManyDailyFoods
    default: T.foodsErrorGeneric
    }
}

extension FoodsChanges.Said {
    public var text: String { noticeText(notice) }
    /// "Desfazer" when it can be undone; else "Ver diário", when there is something new to see there.
    public var actionLabel: String? { undoes ? T.nutritionUndo : logged ? T.addFoodViewDiary : nil }
}

func noticeText(_ notice: FoodsNotice) -> String {
    switch notice {
    case .addedToFamily(let name): T.foodsAddedToFamily(name)
    case .saved, .createdWithCode: T.foodsSaved
    case .refused(let error): commandErrorText(error)
    case .deleted: T.foodsDeleted
    case .measureAdded: T.foodsMeasureAdded
    case .allergensSaved: T.foodsAllergensSaved
    case .menuMealsSaved: T.foodsMenuMealsSaved
    case .itemRemoved: T.diaryItemRemoved
    case .entryRestored: T.diaryEntryRestored
    case .plannedLogged(let meal, let recipe, let amount): T.diaryPlannedLogged(DiaryFmt.mealName(meal), recipe, amount)
    case .targetsSaved: T.targetsSaved
    case .targetsRemoved: T.targetsRemoved
    case .restrictionsSaved: T.restrictionsSaved
    case .logged(let count, let name, let meal):
        name.map { T.addFoodLoggedOne($0, Fmt.lower(DiaryFmt.mealName(meal))) } ?? T.addFoodLoggedCount(String(count), Fmt.lower(DiaryFmt.mealName(meal)))
    case .notLoggedRestriction(let count, let name): name.map { T.addFoodNotLoggedRestriction($0) } ?? T.addFoodNotLoggedRestrictionCount(String(count))
    case .notLogged(let count, let name): name.map { T.addFoodNotLogged($0) } ?? T.addFoodNotLoggedCount(String(count))
    case .copied(let count, let meal): DiaryFmt.copied(count, to: meal)
    case .offline: T.dataOfflineAction
    }
}
