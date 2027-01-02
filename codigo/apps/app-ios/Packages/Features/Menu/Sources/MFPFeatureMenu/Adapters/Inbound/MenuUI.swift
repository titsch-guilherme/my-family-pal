import MFPCommon
import MFPDesignSystem
import SwiftUI

// Pieces shared by the menu screens: frame, icons, the family meal card, the coverage panel and the texts of notices,
// warnings and refused commands (as the Android `MenuUi`).

/// Line icons of the Cardapio prototype (24x24, stroke 2).
enum MenuGlyph {
    static let more = "M5 12h.01M12 12h.01M19 12h.01"
    static let copy = "M8 8h11v12H8zM5 16V4h11"
    static let calendar = "M5 5h14v15H5zM5 10h14M9 3v4M15 3v4"
    static let chevronLeft = "m15 18-6-6 6-6"
    static let search = MfpGlyph.search
    static let chevronRight = "m9 18 6-6-6-6"
    /// Warning triangle of the menu banners (prototype Cardapio, `avisos` and `refeicao`).
    static let warning = "M12 9v4M12 16.5v.5M10.3 4.2 2.6 18a2 2 0 0 0 1.7 3h15.4a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0z"
    /// Shopping list and its actions (prototypes Cardapio and ListaDeCompras).
    static let cart = "M3 4h2.2l2.3 11h10.2l2-8H6.2M9 20h.01M17 20h.01"
    static let remove = "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"
    static let plus = "M12 5v14M5 12h14"
    static let check = "M5 12.5l4.5 4.5L19 7.5"
    static let up = "M12 19V5M6 11l6-6 6 6"
    static let down = "M12 5v14M6 13l6 6 6-6"
    /// Clock of the past week banner (prototype Cardapio, `semanaPassada`).
    static let clock = "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2"
}

/// Width of the page of a menu screen (the window less the rail). The prototype's breakpoints are by window width
/// (600, 840); with the 80 pt rail 840 falls at 760 pt of page.
private struct MenuViewportWidth: EnvironmentKey { static let defaultValue: CGFloat = 0 }
extension EnvironmentValues {
    var menuViewportWidth: CGFloat {
        get { self[MenuViewportWidth.self] }
        set { self[MenuViewportWidth.self] = newValue }
    }
}

/// Reads the page width where it is drawn (inside `MenuPage`), not in the screen that builds the content.
struct MenuViewport<Content: View>: View {
    @Environment(\.menuViewportWidth) private var viewport
    @ViewBuilder let content: (CGFloat) -> Content
    var body: some View { content(viewport) }
}

/// Frame of a menu screen: large TopBar with the overline "Alimentação", optional section selector, the scrolling
/// column (720 pt), the dock at the bottom and the Snackbar above it.
struct MenuPage<Content: View, Dock: View>: View {
    let title: String
    var overline: String = T.navNutrition
    var onBack: (() -> Void)?
    var onMore: (() -> Void)?
    /// Opens the shopping list (RF-ALI-COMPRAS-001 C01).
    var onList: (() -> Void)?
    var sectionNav: AnyView?
    var snackbar: MfpSnackbarCenter?
    /// Height of the Snackbar over the bottom edge, when the screen has no room to keep for a TabBar.
    var snackbarBottom: CGFloat?
    /// Pull to refresh.
    var onRefresh: (() async -> Void)?
    /// Gap of the column: 16 (the page), 12 in the meal editor (`.mfp-nutri-stack`).
    var spacing: CGFloat = MfpSpace.s4
    @ViewBuilder let content: () -> Content
    @ViewBuilder let dock: () -> Dock
    @Environment(\.horizontalSizeClass) private var sizeClass

    var body: some View {
        let margin = sizeClass == .regular ? MfpSpace.s6 : MfpSpace.s4
        GeometryReader { geo in
            page(margin: margin, viewport: geo.size.width, leading: sizeClass != .regular ? 0 : geo.size.width >= 1000 ? 320 : 80)
        }
        .background(MfpColor.bgApp)
        // The food prototypes keep the snackbar 84 above the window's bottom edge, also beside the rail (DEC-751), or lower
        // in a screen that keeps no room for the tab bar (`proto-snackbar--no-tabbar`).
        .environment(\.mfpSnackbarBottom, snackbarBottom ?? 84)
    }

    private func page(margin: CGFloat, viewport: CGFloat, leading: CGFloat) -> some View {
        VStack(spacing: 0) {
            Group {
                if onMore != nil || onList != nil {
                    MfpTopBar(title, overline: overline, large: true, backLabel: T.commonBack, onBack: onBack) {
                        if let onList { MfpIconButton(T.shoppingTitle, glyph: MenuGlyph.cart, action: onList) }
                        if let onMore {
                            Button(action: onMore) { MfpStrokeIcon(MenuGlyph.more, size: 24, lineWidth: 2.5) }
                                .buttonStyle(.mfpIcon())
                                .accessibilityLabel(T.nutritionMoreActions)
                        }
                    }
                } else {
                    MfpTopBar(title, overline: overline, large: true, backLabel: T.commonBack, onBack: onBack)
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
                    .frame(maxWidth: 720, alignment: .leading)
                    .padding(.horizontal, margin)
                    .padding(.top, MfpSpace.s2)
                    .padding(.bottom, MfpSpace.s6)
                    .frame(maxWidth: .infinity)
                    MfpAction(.scrolls) { dock() }
                }
            }
            .modifier(PullToRefresh(action: onRefresh))
            .mfpScrollsWithKeyboard()
            .mfpScrollsToTopOnReselect()
            .environment(\.menuViewportWidth, viewport)
            // Without a dock the Snackbar floats over the content, as proto.css `.proto-snackbar`: 84 pt from the bottom
            // (20 above the tab bar on the phone's root screens).
            .overlay(alignment: .bottom) {
                if Dock.self == EmptyView.self, let snackbar {
                    // Centred on the window, not on the page beside the rail (proto.css: left 0, right 0).
                    Color.clear.frame(height: 0).frame(maxWidth: .infinity).mfpSnackbar(snackbar)
                        .offset(x: -leading / 2)
                        .padding(.bottom, snackbarBottom.map { $0 - 12 } ?? (sizeClass != .regular && onBack == nil ? 4 : 68))  // the Snackbar keeps 12 of its own below it
                }
            }
            .safeAreaInset(edge: .bottom, spacing: 0) {
                // A real (zero-height) view even without a dock, so the snackbar has a place at the bottom.
                VStack(spacing: 0) { MfpAction(.fixed) { dock() } }
                    .frame(maxWidth: .infinity)
                    .overlay(alignment: .top) {
                        if Dock.self != EmptyView.self, let snackbar { Color.clear.frame(height: 0).frame(maxWidth: .infinity).mfpSnackbar(snackbar) }
                    }
            }
        }
    }
}

extension MenuPage where Dock == EmptyView {
    init(title: String, onBack: (() -> Void)? = nil, onMore: (() -> Void)? = nil, onList: (() -> Void)? = nil, sectionNav: AnyView? = nil,
         snackbar: MfpSnackbarCenter? = nil, snackbarBottom: CGFloat? = nil, onRefresh: (() async -> Void)? = nil,
         spacing: CGFloat = MfpSpace.s4, @ViewBuilder content: @escaping () -> Content) {
        self.init(title: title, onBack: onBack, onMore: onMore, onList: onList, sectionNav: sectionNav, snackbar: snackbar, snackbarBottom: snackbarBottom,
                  onRefresh: onRefresh, spacing: spacing, content: content, dock: { EmptyView() })
    }
}

private struct PullToRefresh: ViewModifier {
    let action: (() async -> Void)?
    func body(content: Content) -> some View {
        if let action { content.refreshable { await action() } } else { content }
    }
}

/// First load of a menu screen: nothing for 300 ms, then the skeleton of its own content (RF-APP-DADOS-001 C02 to C04,
/// RN-APP-DADOS-007). `what` names it for VoiceOver.
struct MenuLoading: View {
    let shape: MenuSkeleton.Shape
    var what: String = T.navMenuSection
    var body: some View {
        MfpFirstLoad { MenuSkeleton(shape: shape, label: T.shellLoadingModule(what)) }
    }
}

/// `week`: the coverage panel and the day's meal cards, side by side where the page draws them so; `day`: the title and
/// the cards; `meal`: one meal; `list`: the rows of a sheet.
struct MenuSkeleton: View {
    enum Shape { case week, day, meal, list }
    let shape: Shape
    let label: String

    var body: some View {
        switch shape {
        case .list: MfpSkeletonList(label: label, leading: false, chip: false)
        case .meal: MfpSkeletonDetail(label: label)
        case .day: MfpSkeleton(label: label) { dayCards }
        case .week:
            MenuViewport { viewport in
                MfpSkeleton(label: label) {
                    if viewport >= menuSplitWidth {
                        HStack(alignment: .top, spacing: MfpSpace.s4) {
                            coverage.frame(width: menuCoverageWidth(viewport))
                            VStack(alignment: .leading, spacing: MfpSpace.s3) { dayCards }
                        }
                    } else {
                        coverage
                        dayCards
                    }
                }
            }
        }
    }

    private var coverage: some View { MfpSkeletonShapeView(.block, height: 180) }

    @ViewBuilder private var dayCards: some View {
        MfpSkeletonShapeView(.title)
        ForEach(0..<3, id: \.self) { _ in MfpSkeletonCard() }
    }
}

/// From 840 of window (760 of page beside the rail) the coverage sits beside the meals (`mfp-nutri-split`).
let menuSplitWidth: CGFloat = 760
/// Width of the coverage there: 2fr, at least 300.
func menuCoverageWidth(_ viewport: CGFloat) -> CGFloat { max(300, (min(viewport - 2 * MfpSpace.s6, 720) - MfpSpace.s4) * 2 / 5) }

struct MenuLoadError: View {
    var retry: (() -> Void)?
    var body: some View {
        MfpEmptyState(T.commonLoadError, tone: .danger) {
            if let retry { MfpButton(T.commonRetry, variant: .outline, fullWidth: false, action: retry) }
        }
    }
}

/// Small note (`.mfp-nutri-note`): 13/1.4, secondary.
struct Note: View {
    let text: String
    init(_ text: String) { self.text = text }
    var body: some View {
        Text(text).font(MfpFont.sans(13, .footnote)).foregroundStyle(MfpColor.textSecondary).mfpLineHeight(1.4, size: 13)
            .frame(maxWidth: .infinity, alignment: .leading).fixedSize(horizontal: false, vertical: true)
    }
}

/// Name of a dish, or of the day being planned (`.mfp-menu-dish`): 600 20/1.25 display.
struct DishTitle: View {
    let text: String
    init(_ text: String) { self.text = text }
    var body: some View {
        MfpParagraph(text, .serif, size: 20, style: .title3, lineHeight: 1.25).accessibilityAddTraits(.isHeader)
    }
}

/// Day group heading ("SÁBADO, 12 · HOJE").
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

/// Surface block (mfp-nutri-panel): 16 pt corners, 1 pt border, padding 16, gap 12; `label` names the region.
struct Panel<Content: View>: View {
    var label: String?
    var spacing: CGFloat = MfpSpace.s3
    @ViewBuilder let content: () -> Content
    var body: some View {
        VStack(alignment: .leading, spacing: spacing) { content() }
            .padding(MfpSpace.s4 + 1)  // 16 and the border
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(MfpColor.bgSurface, in: .rect(cornerRadius: MfpRadius.lg))
            .overlay { RoundedRectangle(cornerRadius: MfpRadius.lg).strokeBorder(MfpColor.borderDefault) }
            .accessibilityElement(children: .contain)
            .accessibilityLabel(label ?? "")
    }
}

struct PanelHeading: View {
    let text: String
    init(_ text: String) { self.text = text }
    var body: some View {
        Text(text).font(MfpFont.sans(16, .body, .bold)).foregroundStyle(MfpColor.textPrimary).mfpLineHeight(1.3, size: 16).accessibilityAddTraits(.isHeader)
    }
}

/// Avatar tones in the family's order, as the prototype (G tone 1, M tone 2, L tone 4).
private let tones = [1, 2, 4, 3]
func toneOf(_ context: MenuContext, _ memberId: String) -> Int {
    tones[max(0, context.members.firstIndex { $0.memberId == memberId } ?? 0) % tones.count]
}

/// "Marina, 1,75 porções": the label of a member's serving chip.
func servingChips(_ meal: MenuMeal, _ context: MenuContext) -> [MfpMealServing] {
    context.members.map { m in
        let servings = MenuRules.servingOf(meal, m.memberId)
        let text = MFmt.servingText(servings)
        return MfpMealServing(name: m.displayName, servings: text, tone: toneOf(context, m.memberId),
                              label: T.menuServingChip(m.displayName, text, MFmt.servingUnit(servings)))
    }
}

/// A meal of the family menu (MealCard): servings of each member; `onAdjust` shows the "Ajustar" button.
struct FamilyMealCard: View {
    let meal: MenuMeal
    let context: MenuContext
    var onAdjust: (() -> Void)?

    var body: some View {
        let s = MFmt.macroShares(meal.perServing)
        MfpMealCard(
            time: MFmt.mealName(meal.meal), name: MFmt.mealTitle(meal), kcal: MFmt.perServing(meal),
            macros: [MfpMacroBar.Macro(.protein, label: "\(T.nutritionProtein) \(s.protein)%", grams: Double(s.protein)),
                     MfpMacroBar.Macro(.carbs, label: "\(T.nutritionCarbs) \(s.carbs)%", grams: Double(s.carbs)),
                     MfpMacroBar.Macro(.fat, label: "\(T.nutritionFat) \(s.fat)%", grams: Double(s.fat))],
            macrosLabel: T.menuMacroBarLabel(String(s.protein), String(s.carbs), String(s.fat)),
            servings: servingChips(meal, context),
            note: MFmt.ownAmounts(meal, context.memberId)
        ) {
            if let onAdjust {
                Button(action: onAdjust) { MfpStrokeIcon(MenuGlyph.more, size: 24, lineWidth: 2.5) }
                    .buttonStyle(.mfpIcon())
                    .accessibilityLabel(T.menuAdjustNamed(MFmt.mealTitle(meal)))
            }
        }
    }
}

/// One row of "Cobertura das metas hoje": the member's percent of the target, or "sem meta" (RF-ALI-CARDAPIO-003).
struct CoverageRow: Equatable, Identifiable {
    let id: String
    let name: String
    let value: String
    /// Accessible name of the bar ("Marina: 101% da meta"); nil without a target or without calories in it.
    let barLabel: String?
    let progress: Double?
    let macros: [Macro]
    let note: String?
    /// "Meta atendida": the calories and every macro of the target are met (RN-ALI-CARDAPIO-005, DEC-1954).
    let met: Bool

    struct Macro: Equatable { let text: String, met: Bool }
}

func coverageRows(_ context: MenuContext, _ coverage: [Coverage], date: MenuDay) -> [CoverageRow] {
    let visible = context.canEdit ? context.members : context.members.filter { $0.memberId == context.memberId }
    return visible.map { m in
        let name = MFmt.memberName(context, m.memberId, me: context.memberId)
        guard let c = coverage.first(where: { $0.memberId == m.memberId && $0.date == date }) else {
            return CoverageRow(id: m.memberId, name: name, value: T.menuNoTarget, barLabel: nil, progress: nil, macros: [],
                               note: T.menuNoTargetNote(m.displayName), met: false)
        }
        let pct = MFmt.pct(c.kcal)
        let macros = macroCoverage(c)
        return CoverageRow(id: m.memberId, name: name, value: c.hasKcalTarget ? T.menuCoveragePercent(pct) : "",
                           barLabel: c.hasKcalTarget ? T.menuMemberCoverage(name, pct) : nil,
                           progress: c.hasKcalTarget ? min(max(c.kcal / 100, 0), 1) : nil, macros: macros, note: nil,
                           met: c.isTargetMet)
    }
}

/// What VoiceOver reads for the macros, as on Android: "Atendido Prot. 95% · Carb. 82% · Gord. 127%".
func spokenMacros(_ macros: [CoverageRow.Macro]) -> String {
    macros.map { $0.met ? "\(T.menuMacroMet) \($0.text)" : $0.text }.joined(separator: " · ")
}

struct CoveragePanel: View {
    let rows: [CoverageRow]
    let title: String

    var body: some View {
        Panel(label: title) {
            PanelHeading(title)
            ForEach(rows) { r in
                // Row (15/21), the bar 2 below, the macros 4 below; without a target the note follows 14 below (prototype
                // Cardapio, `semana`).
                VStack(alignment: .leading, spacing: 0) {
                    HStack {
                        Text(r.name).font(MfpFont.sans(15, .body)).foregroundStyle(MfpColor.textPrimary)
                        Spacer()
                        if r.met {
                            // Badge and percent side by side, 8 apart; one over the other when they do not fit (`sx-seal`).
                            ViewThatFits(in: .horizontal) {
                                HStack(spacing: MfpSpace.s2) { MfpBadge(T.menuTargetMet, tone: .success); value(r) }
                                VStack(alignment: .trailing, spacing: 4) { MfpBadge(T.menuTargetMet, tone: .success); value(r) }
                            }
                            .padding(.bottom, 4)
                        } else {
                            value(r)
                        }
                    }
                    .frame(minHeight: 21)
                    if let p = r.progress, let label = r.barLabel { MfpProgressBar(label, value: p, showLabel: false).padding(.top, r.met ? 0 : 2) }
                    if !r.macros.isEmpty { CoverageMacros(macros: r.macros).padding(.top, 4) }
                    if let n = r.note { Note(n).padding(.top, 14) }
                }
                .padding(.top, r.met ? 0 : 1)  // the row of the badge has its own height, 23.6 + 4
            }
        }
    }

    private func value(_ r: CoverageRow) -> some View {
        Text(r.value).font(MfpFont.sans(13, .footnote)).foregroundStyle(MfpColor.textSecondary)
    }
}

/// "✓ 95%" of a macro or of the day: met, in the success color.
struct MetText: View {
    let text: String, met: Bool
    var weight: Font.Weight = .regular, color = MfpColor.textSecondary
    var body: some View {
        HStack(spacing: 0) {
            if met { MfpStrokeIcon(MenuGlyph.check, size: 14, lineWidth: 1.75).foregroundStyle(MfpColor.successFg).padding(.trailing, 2) }
            Text(text).font(MfpFont.sans(13, .footnote, met ? .bold : weight)).monospacedDigit().foregroundStyle(met ? MfpColor.successFg : color)
        }
    }
}

/// The macros of the target, in percent, with what is met.
func macroCoverage(_ c: Coverage) -> [CoverageRow.Macro] {
    [(c.protein, T.menuProteinCoverage), (c.carbs, T.menuCarbsCoverage), (c.fat, T.menuFatCoverage)].compactMap { percent, text in
        percent.map { CoverageRow.Macro(text: text(MFmt.pct($0)), met: MenuRules.isMet($0)) }
    }
}

/// A member's share of the calories of a day, in one line: the face and "95%", with the check when the target is met.
struct MemberShare: View {
    let context: MenuContext, member: Member, coverage: Coverage
    var body: some View {
        HStack(spacing: 6) {
            MfpMiniAvatar(member.displayName, tone: toneOf(context, member.memberId))
            MetText(text: "\(MFmt.pct(coverage.kcal))%", met: coverage.isTargetMet, weight: .medium, color: MfpColor.textPrimary)
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(memberShareText(context, member, coverage))
    }
}

/// "Marina: Meta atendida 95%", as VoiceOver reads it.
func memberShareText(_ context: MenuContext, _ member: Member, _ c: Coverage) -> String {
    "\(MFmt.memberName(context, member.memberId, me: context.memberId)): \(c.isTargetMet ? "\(T.menuTargetMet) " : "")\(MFmt.pct(c.kcal))%"
}

/// "✓ Prot. 95% · Carb. 82% · Gord. 127%": the macros that are met in the success color, with the check read as "Atendido".
/// `dots: false`: 12 apart instead, as in the step by step (`sx-mac`).
struct CoverageMacros: View {
    let macros: [CoverageRow.Macro]
    var dots = true

    var body: some View {
        MfpCluster(spacing: 0) {
            ForEach(Array(macros.enumerated()), id: \.offset) { i, m in
                HStack(spacing: 0) {
                    MetText(text: m.text, met: m.met)
                    if dots, i < macros.count - 1 { Text(verbatim: " · ").font(MfpFont.sans(13, .footnote)).foregroundStyle(MfpColor.textSecondary) }
                }
                .mfpLineHeight(1.4, size: 13)
                .padding(.trailing, dots ? 0 : MfpSpace.s3)
            }
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(spokenMacros(macros))
    }
}

struct SheetAction: View {
    let title: String
    var meta: String?
    var danger = false
    let action: () -> Void
    var body: some View {
        Button(action: action) { MfpListItem(title, meta: meta, showsTrailing: false, danger: danger) }.buttonStyle(.plain)
    }
}

/// "a, b e c" in the language of the device.
func listText(_ items: [String]) -> String { items.formatted(.list(type: .and).locale(MFmt.locale)) }

/// What the generator respects, per member (prototype Cardapio, `gerando`): "sem leite para Guilherme, dieta vegetariana
/// para Marina e sem amendoim para Lia", as the web's `tableRestrictionsText`.
func tableRestrictionsText(_ members: [Member], _ restrictions: [MemberRestrictions]) -> String {
    let parts = members.flatMap { m -> [String] in
        guard let r = restrictions.first(where: { $0.memberId == m.memberId }) else { return [] }
        return (r.excludedAllergens.isEmpty ? [] : [T.menuWithoutFor(listText(r.excludedAllergens.map(MFmt.allergenName)), m.displayName)])
            + (r.diet.map { [T.menuDietFor(MFmt.dietName($0), m.displayName)] } ?? [])
    }
    return parts.isEmpty ? T.menuNoRestrictionsAtTable : listText(parts)
}

/// "Contém leite (creme de leite): atenção à intolerância à lactose de Guilherme" (RN-ALI-RESTRICAO-006).
func conflictTexts(_ conflicts: [Conflict], _ context: MenuContext) -> [String] {
    conflicts.map { c in
        switch c {
        case let .allergen(allergen, sources, restriction, memberId):
            let a = MFmt.allergenName(allergen)
            let what = sources.isEmpty ? a : "\(a) (\(sources.joined(separator: ", ")))"
            return T.nutritionRestrictionWarning(what, restriction.map(MFmt.restrictionName) ?? a, context.name(memberId))
        case let .diet(diet, memberId):
            return T.diaryDietWarning(MFmt.dietName(diet), context.name(memberId))
        }
    }
}

func noticeText(_ notice: MenuNotice) -> String {
    switch notice {
    case .generated(let w): T.menuGenerated(MFmt.weekRangeShort(w))
    case .approved(let w): T.menuApproved(MFmt.weekRangeShort(w))
    case .weekRepeated(let w): T.menuWeekRepeated(MFmt.weekRangeShort(w))
    case .mealSaved: T.menuMealSaved
    case .mealCleared: T.menuMealCleared
    case .dayCleared(let d): T.menuDayCleared(MFmt.dayLong(d))
    case .discarded(let w): T.menuDiscarded(MFmt.weekRangeShort(w))
    case .planCreated(let w): T.menuPlanCreated(MFmt.weekRangeShort(w))
    case .mealRepeated(let n): n == 1 ? T.menuMealRepeated(String(n)) : T.menuMealRepeatedPlural(String(n))
    }
}

/// Text of a refused command (problem+json `code`), as the web's menu `error-text.ts`.
func commandErrorText(_ e: ActionError) -> String {
    switch e.code {
    case "network": T.commonNetwork
    case "adult-required", "user-required": T.foodsErrorAdultRequired
    case "past-week": T.menuErrorPastWeek
    case "menu-exists": T.menuErrorMenuExists
    case "no-recipes": T.menuNoRecipesBody
    case "meal-full": T.menuMealFull
    case "week-full": T.menuWeekFull
    case "menu-too-large": T.menuMenuTooLarge
    case "meal-not-found", "menu-not-found": T.menuMealNotFound
    case ShoppingModel.listFull: T.shoppingFull
    case "shopping-item-not-found": T.shoppingGone
    default: T.menuErrorGeneric
    }
}
