import MFPCommon
import MFPDesignSystem
import SwiftUI

// Pieces shared by the recipe screens: frame, icons, panels and the texts of notices and refused commands (as the
// Android `RecipesUi`).

/// Line icons of the Receitas prototype (24x24, stroke 2).
enum RecipeGlyph {
    static let more = "M5 12h.01M12 12h.01M19 12h.01"
    /// Shopping cart, as the menu draws it (prototype Cardapio).
    static let cart = "M3 4h2.2l2.3 11h10.2l2-8H6.2M9 20h.01M17 20h.01"
    static let barcode = "M3 7V4h3M18 4h3v3M21 17v3h-3M6 20H3v-3M7 8v8M10 8v8M13 8v8M16 8v8"
    static let search = "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4"
    static let edit = "M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4"
    static let leaf = "M5 19c8 0 14-6 14-14-8 0-14 6-14 14zM5 19l7-7"
    static let trash = "M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"
    static let heart = "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"
    static let plus = "M12 5v14M5 12h14"
    static let diary = "M6 4h11a1 1 0 0 1 1 1v15H7a1 1 0 0 1-1-1zM9 8h6M9 12h6"
    static let warning = "M12 9v4M12 16.5v.5M10.3 4.2 2.6 18a2 2 0 0 0 1.7 3h15.4a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0z"
}

/// Width of the page of a recipe screen (the window less the rail). The prototype's breakpoints are by window width
/// (600, 840 and 1200); with the 80 pt rail they fall at 520, 760 and 1000 pt of page.
private struct RecipesViewportWidth: EnvironmentKey { static let defaultValue: CGFloat = 0 }
extension EnvironmentValues {
    var recipesViewportWidth: CGFloat {
        get { self[RecipesViewportWidth.self] }
        set { self[RecipesViewportWidth.self] = newValue }
    }
}

/// Reads the page width where it is drawn (inside `RecipesPage`), not in the screen that builds the content.
struct WithViewport<Content: View>: View {
    @Environment(\.recipesViewportWidth) private var viewport
    @ViewBuilder let content: (CGFloat) -> Content
    var body: some View { content(viewport) }
}

/// Frame of a recipe screen: large TopBar with the overline "Alimentação", optional section selector, the scrolling
/// column (720 pt), the dock at the bottom, the floating action and the Snackbar above the dock.
struct RecipesPage<Content: View, Dock: View>: View {
    let title: String
    var onBack: (() -> Void)?
    var onMore: (() -> Void)?
    /// Opens the shopping list, which the four sections of Alimentação show (RF-ALI-COMPRAS-008).
    var onList: (() -> Void)?
    var sectionNav: AnyView?
    var fab: (label: String, action: () -> Void)?
    var snackbar: MfpSnackbarCenter?
    /// Gap of the column: 16 (the page), 12 in a form (`.sx-stack`).
    var spacing: CGFloat = MfpSpace.s4
    @ViewBuilder let content: () -> Content
    @ViewBuilder let dock: () -> Dock
    @Environment(\.horizontalSizeClass) private var sizeClass

    var body: some View {
        let margin = sizeClass == .regular ? MfpSpace.s6 : MfpSpace.s4
        // The rail beside the page: none on the phone, the 80 pt rail, or the 320 pt drawer from 1200 of window.
        GeometryReader { geo in
            page(margin: margin, viewport: geo.size.width, leading: sizeClass != .regular ? 0 : geo.size.width >= 1000 ? 320 : 80)
        }
            .background(MfpColor.bgApp)
            // The food prototypes keep the snackbar 84 above the window's bottom edge, also beside the rail (DEC-751).
            .environment(\.mfpSnackbarBottom, 84)
    }

    private func page(margin: CGFloat, viewport: CGFloat, leading: CGFloat) -> some View {
        VStack(spacing: 0) {
            Group {
                if onMore != nil || onList != nil {
                    MfpTopBar(title, overline: T.navNutrition, large: true, backLabel: T.commonBack, onBack: onBack) {
                        if let onList { MfpIconButton(T.shoppingTitle, glyph: RecipeGlyph.cart, action: onList) }
                        if let onMore {
                            Button(action: onMore) { MfpStrokeIcon(RecipeGlyph.more, size: 24, lineWidth: 2.5) }
                                .buttonStyle(.mfpIcon())
                                .accessibilityLabel(T.nutritionMoreActions)
                        }
                    }
                } else {
                    MfpTopBar(title, overline: T.navNutrition, large: true, backLabel: T.commonBack, onBack: onBack)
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
                    .padding(.bottom, fab == nil ? MfpSpace.s6 : 96)
                    .frame(maxWidth: .infinity)
                    MfpAction(.scrolls) { dock() }
                }
            }
            .mfpScrollsWithKeyboard()
            .mfpScrollsToTopOnReselect()
            .environment(\.recipesViewportWidth, viewport)
            .overlay(alignment: .bottomTrailing) {
                if let fab { MfpFab(fab.label, action: fab.action).padding(MfpSpace.s4) }
            }
            // Without a dock the Snackbar floats over the content and the FAB, as proto.css `.proto-snackbar`: 84 pt from
            // the bottom (20 above the tab bar on the phone's root screens).
            .overlay(alignment: .bottom) {
                if Dock.self == EmptyView.self, let snackbar {
                    // Centred on the window, not on the page beside the rail (proto.css: left 0, right 0).
                    Color.clear.frame(height: 0).frame(maxWidth: .infinity).mfpSnackbar(snackbar)
                        .offset(x: -leading / 2)
                        .padding(.bottom, sizeClass != .regular && onBack == nil ? 4 : 68)  // the Snackbar keeps 16 of its own below it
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

extension RecipesPage where Dock == EmptyView {
    init(title: String, onBack: (() -> Void)? = nil, onMore: (() -> Void)? = nil, onList: (() -> Void)? = nil, sectionNav: AnyView? = nil,
         fab: (label: String, action: () -> Void)? = nil, snackbar: MfpSnackbarCenter? = nil, spacing: CGFloat = MfpSpace.s4,
         @ViewBuilder content: @escaping () -> Content) {
        self.init(title: title, onBack: onBack, onMore: onMore, onList: onList, sectionNav: sectionNav, fab: fab, snackbar: snackbar, spacing: spacing, content: content,
                  dock: { EmptyView() })
    }
}

/// First load of a recipe screen: nothing for 300 ms, then the skeleton of its own content (RF-APP-DADOS-001 C02 to C04,
/// RN-APP-DADOS-007). `what` names it for VoiceOver.
struct RecipesLoading: View {
    let shape: RecipesSkeleton.Shape
    var what: String = T.recipesTitle
    var body: some View {
        MfpFirstLoad { RecipesSkeleton(shape: shape, label: T.shellLoadingModule(what)) }
    }
}

/// `cards`: the recipes in the columns of the list; `item`: the panel, the title and the ingredients; `list`: rows of foods.
struct RecipesSkeleton: View {
    enum Shape { case cards, item, list }
    let shape: Shape
    let label: String

    var body: some View {
        switch shape {
        case .cards: MfpSkeleton(label: label) { RecipeColumns { ForEach(0..<6, id: \.self) { _ in MfpSkeletonCard() } } }
        case .item: MfpSkeletonDetail(label: label)
        case .list: MfpSkeletonList(label: label, leading: false, chip: false)
        }
    }
}

struct RecipesLoadError: View {
    var retry: (() -> Void)?
    var body: some View {
        MfpEmptyState(T.commonLoadError, tone: .danger) {
            if let retry { MfpButton(T.commonRetry, variant: .outline, fullWidth: false, action: retry) }
        }
    }
}

/// Small note under a block: 13 pt, secondary.
struct Note: View {
    let text: String
    init(_ text: String) { self.text = text }
    var body: some View {
        // `.sx-note` 400 13/1.4, broken into lines as the browser does.
        MfpParagraph(text, size: 13, style: .footnote, lineHeight: 1.4, color: MfpColor.textSecondary)
            .frame(maxWidth: .infinity, alignment: .leading)
    }
}

/// Group heading ("Ingredientes" in the form): 14 pt 600, secondary.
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

/// Surface block (mfp-nutri-panel): 16 pt corners, 1 pt border, padding 16, gap 12.
struct Panel<Content: View>: View {
    @ViewBuilder let content: () -> Content
    var body: some View {
        VStack(alignment: .leading, spacing: MfpSpace.s3) { content() }
            .padding(MfpSpace.s4)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(MfpColor.bgSurface, in: .rect(cornerRadius: MfpRadius.lg))
            .overlay { RoundedRectangle(cornerRadius: MfpRadius.lg).strokeBorder(MfpColor.borderDefault) }
    }
}

struct PanelHeading: View {
    let text: String
    init(_ text: String) { self.text = text }
    var body: some View {
        Text(text).font(MfpFont.sans(16, .body, .bold)).foregroundStyle(MfpColor.textPrimary).accessibilityAddTraits(.isHeader)
    }
}

/// A tappable row: the design system ListItem with the kcal on the right.
struct IngredientRow: View {
    let ingredient: RecipeIngredient
    /// "Flexível", on the family's recipe (RF-ALI-RECEITA-012).
    var badge = false
    /// nil: only read (a recipe of the app).
    var action: (() -> Void)?
    var body: some View {
        if let action { Button(action: action) { item }.buttonStyle(.plain) } else { item.accessibilityElement(children: .combine) }
    }

    private var item: some View {
        MfpListItem(ingredient.name, meta: RFmt.ingredientMeta(ingredient)) {
            EmptyView()
        } trailing: {
            if ingredient.flexible, badge { MfpBadge(T.recipesFlexible, tone: .info) }
            Text("\(RFmt.kcal(ingredient.values.kcal)) kcal").font(MfpFont.sans(14, .subheadline)).foregroundStyle(MfpColor.textSecondary)
        }
    }
}

/// An action of the recipe's sheet: a bordered list item (mfp-list-item) with the 22 pt icon; the danger one is red,
/// title included (prototype Receitas, `acoes`).
struct SheetAction: View {
    let glyph: String
    let title: String
    var danger = false
    let action: () -> Void
    var body: some View {
        let tint = danger ? MfpColor.dangerFg : MfpColor.textPrimary
        Button(action: action) {
            HStack(spacing: MfpSpace.s3) {
                MfpStrokeIcon(glyph, size: 22).foregroundStyle(tint)
                Text(title).font(MfpFont.sans(16, .body, .bold)).foregroundStyle(tint).lineLimit(1)
                    .frame(maxWidth: .infinity, alignment: .leading)
            }
            .padding(.horizontal, 15).padding(.vertical, 11)
            .frame(minHeight: 64)
            .background(MfpColor.bgSurface, in: .rect(cornerRadius: MfpRadius.lg))
            .overlay { RoundedRectangle(cornerRadius: MfpRadius.lg).strokeBorder(MfpColor.borderDefault) }
            .contentShape(.rect)
        }
        .buttonStyle(.plain)
    }
}

/// A choice field: read-only field that opens a sheet with the options.
struct PickerField: View {
    let label: String
    let value: String
    let options: [(id: String, name: String)]
    let open: () -> Void
    var body: some View {
        let shown = options.first { $0.id == value }?.name ?? ""
        Button(action: open) {
            VStack(alignment: .leading, spacing: 6) {
                Text(label).font(MfpFont.label).foregroundStyle(MfpColor.textPrimary)
                // Drawn as the prototype's select: an editable-looking field with no chevron.
                HStack {
                    Text(shown.isEmpty ? " " : shown).font(MfpFont.body).foregroundStyle(MfpColor.textPrimary).lineLimit(1)
                    Spacer(minLength: 0)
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
                    Button { pick(o.id); close() } label: { MfpListItem(o.name, selected: o.id == value) }
                        .buttonStyle(.plain)
                        .accessibilityAddTraits(o.id == value ? .isSelected : [])
                }
            }
            .padding(.horizontal, MfpSpace.s4)
        }
    }
}

/// "620 kcal por porção" big number, a note on the right and, optionally, the calorie split.
struct CaloriePanel: View {
    let values: Macros
    let note: String
    var split = true
    var body: some View {
        Panel {
            // `.sx-big`: Fraunces 600 34/1.1 with the unit in 500 14; the note centred on the row.
            HStack(alignment: .center) {
                HStack(alignment: .lastTextBaseline, spacing: 4) {
                    Text(RFmt.kcal(values.kcal)).font(MfpFont.serif(34, .largeTitle)).monospacedDigit().foregroundStyle(MfpColor.textPrimary)
                    Text(T.recipesPerServingUnit).font(MfpFont.sans(14, .subheadline, .medium)).foregroundStyle(MfpColor.textSecondary)
                }
                Spacer(minLength: MfpSpace.s2)
                Text(note).font(MfpFont.sans(13, .footnote)).foregroundStyle(MfpColor.textSecondary)
            }
            if split { SplitOf(values: values) }
        }
        .accessibilityElement(children: .contain)
        .accessibilityLabel(T.nutritionCalories)
    }
}

struct SplitOf: View {
    let values: Macros
    var body: some View {
        let s = RecipeRules.calorieSplit(values)
        if s.any {
            MfpMacroSplit([
                MfpMacroSplitRow(.carbs, label: T.nutritionCarbs, percent: s.carbs, percentText: RFmt.percent(s.carbs), amount: "\(RFmt.grams(values.carbsG)) g"),
                MfpMacroSplitRow(.protein, label: T.nutritionProtein, percent: s.protein, percentText: RFmt.percent(s.protein), amount: "\(RFmt.grams(values.proteinG)) g"),
                MfpMacroSplitRow(.fat, label: T.nutritionFat, percent: s.fat, percentText: RFmt.percent(s.fat), amount: "\(RFmt.grams(values.fatG)) g"),
            ], label: splitLabel(values))
        }
    }
}

/// "Carboidrato 43%, proteína 29%, gordura 28% das calorias".
func splitLabel(_ values: Macros) -> String {
    let s = RecipeRules.calorieSplit(values)
    return T.nutritionSplitLabel(String(s.carbs), String(s.protein), String(s.fat))
}

/// RF-ALI-RESTRICAO-005 C02: "Contém leite · Guilherme" when the member avoids it, "Contém ovo" otherwise.
func allergenBadgeTexts(_ allergens: [String], excluded: [String], member: String) -> [(text: String, avoided: Bool)] {
    allergens.map { a in
        let name = RFmt.lower(RFmt.allergenName(a))
        return excluded.contains(a) ? (T.recipesContainsFor(name, member), true) : (T.nutritionContains(name), false)
    }
}

struct AllergenBadges: View {
    let allergens: [String]
    let excluded: [String]
    let member: String
    /// "Na família", on a recipe of the app.
    var lead: String?
    var body: some View {
        let badges = allergenBadgeTexts(allergens, excluded: excluded, member: member)
        if lead != nil || !badges.isEmpty {
            // Wraps onto new lines as the food detail's badges (DIV-2040, PR 779): several allergens do not squeeze side by side.
            MfpCluster(spacing: MfpSpace.s2) {
                if let lead { MfpBadge(lead, tone: .success) }
                ForEach(badges, id: \.text) { MfpBadge($0.text, tone: .warning) }
            }
        }
    }
}

/// RF-ALI-RESTRICAO-005 C01: "Contém leite (creme de leite): atenção à intolerância à lactose de Guilherme."
func restrictionWarnings(_ recipe: RecipeDetail, restrictions: MemberRestrictions?, member: String) -> [String] {
    guard let restrictions else { return [] }
    return RecipeRules.restrictionConflicts(recipe, excluded: restrictions.excludedAllergens).map { c in
        let restriction = RFmt.restrictionFor(c.allergen, restrictions.restrictions)
        let allergen = RFmt.lower(RFmt.allergenName(c.allergen)) + (c.ingredients.isEmpty ? "" : " (\(c.ingredients.map(RFmt.lower).joined(separator: ", ")))")
        let what = RFmt.lower(restriction.map(RFmt.restrictionName) ?? RFmt.allergenName(c.allergen))
        return T.nutritionRestrictionWarning(allergen, what, member) + "."
    }
}

private let coreOrder = ["carbohydrate", "protein", "fat"]

/// A nutrient's name under its parent ("Saturada" under "Gordura"), as the prototype.
private func childName(_ id: String) -> String {
    switch id {
    case "saturated-fat": T.nutritionSaturated
    case "unsaturated-fat": T.nutritionUnsaturated
    default: RFmt.nutrientName(id)
    }
}

/// RF-ALI-RECEITA-009 C02: the facts of one serving; a nutrient some ingredient lacks gets "*".
func factsRows(_ recipe: RecipeDetail) -> [MfpNutritionRow] {
    let informed = recipe.nutrientsPerServing
    let partial = Set(recipe.partialNutrients)
    func label(_ id: String, _ name: String) -> String { partial.contains(id) ? "\(name) *" : name }
    func value(_ id: String, _ n: Double) -> String { "\(RFmt.num(n)) \(RFmt.nutrientUnit(id))" }
    let order = RFmt.nutrientOrder
    let ids = informed.keys.sorted { (order.firstIndex(of: $0) ?? 999, $0) < (order.firstIndex(of: $1) ?? 999, $1) }
    func children(_ parent: String) -> [MfpNutritionRow] {
        ids.filter { RFmt.nutrientParent($0) == parent }.map { MfpNutritionRow(id: $0, label: label($0, childName($0)), value: value($0, informed[$0]!), level: .child) }
    }
    let p = recipe.perServing
    let core = ["carbohydrate": p.carbsG, "protein": p.proteinG, "fat": p.fatG]
    var rows = [MfpNutritionRow(id: "energy", label: T.nutritionCalories, value: "\(RFmt.kcal(p.kcal)) kcal", level: .core)]
    for id in coreOrder {
        rows.append(MfpNutritionRow(id: id, label: RFmt.nutrientName(id), value: value(id, core[id]!), level: .core))
        rows += children(id)
    }
    for id in ids where RFmt.nutrientParent(id) == nil && !coreOrder.contains(id) && id != "energy" {
        rows.append(MfpNutritionRow(id: id, label: label(id, RFmt.nutrientName(id)), value: value(id, informed[id]!)))
    }
    return rows
}

/// Text of a refused command (problem+json `code`), as the web's recipes `error-text.ts`.
func commandErrorText(_ error: ActionError) -> String {
    switch error.code {
    case "network": T.commonNetwork
    case "adult-required", "user-required": T.foodsErrorAdultRequired
    case "ingredient-required": T.recipesAddOneIngredient
    case "meal-required": T.recipesPickOneMeal
    case "duplicate-ingredient": T.recipesDuplicateIngredient
    case "recipe-not-found", "base-recipe-not-found": T.recipesNotFound
    default: T.foodsErrorGeneric
    }
}

func noticeText(_ notice: RecipesNotice) -> String {
    switch notice {
    case .saved: T.recipesSaved
    case .deleted: T.recipesDeleted
    case .favorited: T.recipesMarkFavorite
    case .unfavorited: T.recipesUnmarkFavorite
    case .addedToFamily: T.recipesAddedToFamily
    }
}
