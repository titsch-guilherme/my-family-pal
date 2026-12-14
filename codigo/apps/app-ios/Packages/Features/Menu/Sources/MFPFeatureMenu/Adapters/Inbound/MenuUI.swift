import MFPCommon
import MFPDesignSystem
import SwiftUI

// Pieces shared by the menu screens: frame, icons, the family meal card, the coverage panel and the texts of notices,
// warnings and refused commands (as the Android `MenuUi`).

/// Line icons of the Cardapio prototype (24x24, stroke 2).
enum MenuGlyph {
    static let more = "M5 12h.01M12 12h.01M19 12h.01"
    static let swap = "M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"
    static let copy = "M8 8h11v12H8zM5 16V4h11"
    static let clear = "M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"
    static let calendar = "M5 5h14v15H5zM5 10h14M9 3v4M15 3v4"
    static let chevronLeft = "m15 18-6-6 6-6"
    static let chevronRight = "m9 18 6-6-6-6"
}

/// Frame of a menu screen: large TopBar with the overline "Alimentação", optional section selector, the scrolling
/// column (720 pt), the dock at the bottom and the Snackbar above it.
struct MenuPage<Content: View, Dock: View>: View {
    let title: String
    var onBack: (() -> Void)?
    var onMore: (() -> Void)?
    var sectionNav: AnyView?
    var snackbar: MfpSnackbarCenter?
    @ViewBuilder let content: () -> Content
    @ViewBuilder let dock: () -> Dock
    @Environment(\.horizontalSizeClass) private var sizeClass

    var body: some View {
        let margin = sizeClass == .regular ? MfpSpace.s6 : MfpSpace.s4
        VStack(spacing: 0) {
            Group {
                if let onMore {
                    MfpTopBar(title, overline: T.navNutrition, large: true, backLabel: T.commonBack, onBack: onBack) {
                        Button(action: onMore) { MfpStrokeIcon(MenuGlyph.more, size: 24, lineWidth: 2.5) }
                            .buttonStyle(.mfpIcon())
                            .accessibilityLabel(T.nutritionMoreActions)
                    }
                } else {
                    MfpTopBar(title, overline: T.navNutrition, large: true, backLabel: T.commonBack, onBack: onBack)
                }
            }
            .frame(maxWidth: 720 + 2 * margin)
            .frame(maxWidth: .infinity)
            ScrollView {
                VStack(alignment: .leading, spacing: MfpSpace.s4) {
                    if let sectionNav { sectionNav }
                    content()
                }
                .frame(maxWidth: 720, alignment: .leading)
                .padding(.horizontal, margin)
                .padding(.top, MfpSpace.s2)
                .padding(.bottom, MfpSpace.s6)
                .frame(maxWidth: .infinity)
            }
            .scrollDismissesKeyboard(.immediately)
            .mfpScrollsToTopOnReselect()
            .safeAreaInset(edge: .bottom, spacing: 0) {
                // A real (zero-height) view even without a dock: with the bare EmptyView the ScrollView lost its height and
                // the FAB and the snackbar, anchored to its bottom, went up to the top of the screen.
                VStack(spacing: 0) { dock() }
                    .frame(maxWidth: .infinity)
                    .overlay(alignment: .top) {
                        if let snackbar { Color.clear.frame(height: 0).frame(maxWidth: .infinity).mfpSnackbar(snackbar) }
                    }
            }
        }
        .background(MfpColor.bgApp)
    }
}

extension MenuPage where Dock == EmptyView {
    init(title: String, onBack: (() -> Void)? = nil, onMore: (() -> Void)? = nil, sectionNav: AnyView? = nil,
         snackbar: MfpSnackbarCenter? = nil, @ViewBuilder content: @escaping () -> Content) {
        self.init(title: title, onBack: onBack, onMore: onMore, sectionNav: sectionNav, snackbar: snackbar, content: content, dock: { EmptyView() })
    }
}

struct MenuLoading: View {
    var body: some View {
        ProgressView().controlSize(.large).tint(MfpColor.actionPrimaryBg)
            .frame(maxWidth: .infinity).padding(.vertical, 48)
            .accessibilityLabel(T.commonLoading)
    }
}

struct MenuLoadError: View {
    var retry: (() -> Void)?
    var body: some View {
        MfpEmptyState(T.commonLoadError, tone: .danger) {
            if let retry { MfpButton(T.commonRetry, variant: .outline, fullWidth: false, action: retry) }
        }
    }
}

/// Small note: 13 pt, secondary.
struct Note: View {
    let text: String
    init(_ text: String) { self.text = text }
    var body: some View {
        Text(text).font(MfpFont.sans(13, .footnote)).foregroundStyle(MfpColor.textSecondary)
            .frame(maxWidth: .infinity, alignment: .leading).fixedSize(horizontal: false, vertical: true)
    }
}

/// Day group heading ("Hoje, sábado 12"): 14 pt 600, secondary.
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
    @ViewBuilder let content: () -> Content
    var body: some View {
        VStack(alignment: .leading, spacing: MfpSpace.s3) { content() }
            .padding(MfpSpace.s4)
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
        Text(text).font(MfpFont.sans(16, .body, .semibold)).foregroundStyle(MfpColor.textPrimary).accessibilityAddTraits(.isHeader)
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
            time: MFmt.mealName(meal.meal), name: meal.recipeName, kcal: T.nutritionKcalPerServing(MFmt.kcal(meal.perServing.kcal)),
            macros: [MfpMacroBar.Macro(.protein, label: "\(T.nutritionProtein) \(s.protein)%", grams: Double(s.protein)),
                     MfpMacroBar.Macro(.carbs, label: "\(T.nutritionCarbs) \(s.carbs)%", grams: Double(s.carbs)),
                     MfpMacroBar.Macro(.fat, label: "\(T.nutritionFat) \(s.fat)%", grams: Double(s.fat))],
            macrosLabel: T.menuMacroBarLabel(String(s.protein), String(s.carbs), String(s.fat)),
            servings: servingChips(meal, context)
        ) {
            if let onAdjust {
                Button(action: onAdjust) { MfpStrokeIcon(MenuGlyph.more, size: 24, lineWidth: 2.5) }
                    .buttonStyle(.mfpIcon())
                    .accessibilityLabel(T.menuAdjustNamed(meal.recipeName))
            }
        }
    }
}

/// One row of "Cobertura das metas hoje": the member's percent of the target, or "sem meta" (RF-ALI-CARDAPIO-003).
struct CoverageRow: Equatable, Identifiable {
    let id: String
    let name: String
    let value: String
    /// Accessible name of the bar ("Marina: 101% da meta"); nil without a target.
    let barLabel: String?
    let progress: Double?
    let macros: String?
    let note: String?
    let met: Bool
}

func coverageRows(_ context: MenuContext, _ coverage: [Coverage], date: MenuDay) -> [CoverageRow] {
    let visible = context.canEdit ? context.members : context.members.filter { $0.memberId == context.memberId }
    return visible.map { m in
        let name = MFmt.memberName(context, m.memberId, me: context.memberId)
        guard let c = coverage.first(where: { $0.memberId == m.memberId && $0.date == date }) else {
            return CoverageRow(id: m.memberId, name: name, value: T.menuNoTarget, barLabel: nil, progress: nil, macros: nil,
                               note: T.menuNoTargetNote(m.displayName), met: false)
        }
        let pct = MFmt.pct(c.kcal)
        let macros = [c.protein.map { T.menuProteinCoverage(MFmt.pct($0)) }, c.carbs.map { T.menuCarbsCoverage(MFmt.pct($0)) },
                      c.fat.map { T.menuFatCoverage(MFmt.pct($0)) }].compactMap { $0 }
        return CoverageRow(id: m.memberId, name: name, value: T.menuCoveragePercent(pct), barLabel: T.menuMemberCoverage(name, pct),
                           progress: min(max(c.kcal / 100, 0), 1), macros: macros.isEmpty ? nil : macros.joined(separator: " · "), note: nil,
                           met: MenuRules.isMet(c.kcal))
    }
}

struct CoveragePanel: View {
    let rows: [CoverageRow]
    let title: String

    var body: some View {
        Panel(label: title) {
            PanelHeading(title)
            ForEach(rows) { r in
                VStack(alignment: .leading, spacing: r.progress == nil ? 4 : 6) {
                    HStack {
                        Text(r.name).font(MfpFont.sans(15, .body, .semibold)).foregroundStyle(MfpColor.textPrimary)
                        Spacer()
                        Text(r.value).font(MfpFont.sans(13, .footnote)).foregroundStyle(MfpColor.textSecondary)
                    }
                    if let p = r.progress, let label = r.barLabel { MfpProgressBar(label, value: p, showLabel: false) }
                    if let m = r.macros { Note(m) }
                    if let n = r.note { Note(n) }
                }
            }
        }
    }
}

struct SheetAction: View {
    let glyph: String
    let title: String
    let action: () -> Void
    var body: some View { MfpSheetRow(glyph: glyph, title: title, action: action) }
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
    case "meal-not-found", "menu-not-found": T.menuMealNotFound
    default: T.menuErrorGeneric
    }
}
