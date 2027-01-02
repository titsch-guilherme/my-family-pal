import SwiftUI

// Components of the nutrition screens (module 02): FoodBadge, FoodItem, MacroSplit, NutritionFacts, Fab,
// EnergySummary, EnergySummaryCompact, MealLog, MealCard and SegmentedControl (filter variant). Measures from
// mfp-components.css (05-design/design-system/componentes/3-aprovado/<Name>; specs in
// 11-especificacoes/00-design-system/<Name>/app-ios.md), the same as the Android `MfpNutrition.kt`. Texts always come
// from the caller (catalog). The Chip is `MfpChip` (Health.swift).

extension MfpMacroBar.Kind {
    /// Color of the macro (tokens `macro-*`).
    public var tint: Color { color }
}

private func sans(_ size: CGFloat, _ weight: Font.Weight = .regular) -> Font {
    let style: Font.TextStyle = size >= 17 ? .headline : size >= 15 ? .body : size >= 14 ? .subheadline : size >= 13 ? .footnote : size >= 12 ? .caption : .caption2
    return MfpFont.sans(size, style, weight)
}

private enum NutritionGlyph {
    static let verified = "M12 3l2.4 1.8 3-.2.8 2.9 2.4 1.8-1 2.8 1 2.8-2.4 1.8-.8 2.9-3-.2L12 21l-2.4-1.8-3 .2-.8-2.9-2.4-1.8 1-2.8-1-2.8 2.4-1.8.8-2.9 3 .2zM8.5 12l2.5 2.5 4.5-5"
    static let favorite = "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"
}

// MARK: - FoodBadge

public enum MfpFoodBadgeKind: Sendable { case verified, favorite, recipe }

/// Seal inside the FoodItem meta line or a detail header: "Verificado", "Favorito", "Receita" (11 pt 600, pill).
public struct MfpFoodBadge: View {
    let kind: MfpFoodBadgeKind
    let text: String
    public init(_ kind: MfpFoodBadgeKind, _ text: String) { self.kind = kind; self.text = text }
    public var body: some View {
        let (bg, fg): (Color, Color) = switch kind {
        case .verified: (MfpColor.infoBg, MfpColor.infoFg)
        case .favorite: (MfpColor.accentBg, MfpColor.accentFg)
        case .recipe: (MfpColor.moduleAlimentacaoBg, MfpColor.moduleAlimentacaoFg)
        }
        HStack(spacing: 3) {
            if kind != .recipe { MfpStrokeIcon(kind == .verified ? NutritionGlyph.verified : NutritionGlyph.favorite, size: 12) }
            Text(text).font(sans(11, .semibold))
        }
        .foregroundStyle(fg)
        .padding(.horizontal, 6).padding(.vertical, 1)
        .background(bg, in: .capsule)
    }
}

// MARK: - FoodItem

/// One nutrient of the FoodItem macro line: colored dot for the three macros, neutral for others ("Fibras 2 g").
public struct MfpFoodMacro: Hashable, Sendable {
    public let text: String
    public let kind: MfpMacroBar.Kind?
    public init(_ text: String, kind: MfpMacroBar.Kind? = nil) { self.text = text; self.kind = kind }
}

/// A food or recipe in a search, recents or favorites list: name, meta ("1 unidade · 40 g · 120 kcal") with badges and
/// the macro line. The whole card is one target (`action`); `trailing` is the optional button ("+").
public struct MfpFoodItem<Trailing: View>: View {
    let name: String
    let meta: String
    let macros: [MfpFoodMacro]
    let badges: [(MfpFoodBadgeKind, String)]
    let selected: Bool
    let action: (() -> Void)?
    let trailing: Trailing

    public init(_ name: String, meta: String, macros: [MfpFoodMacro], badges: [(MfpFoodBadgeKind, String)] = [], selected: Bool = false,
                action: (() -> Void)? = nil, @ViewBuilder trailing: () -> Trailing) {
        self.name = name; self.meta = meta; self.macros = macros; self.badges = badges; self.selected = selected; self.action = action; self.trailing = trailing()
    }

    public var body: some View {
        HStack(spacing: MfpSpace.s3) {
            Group {
                if let action {
                    Button(action: action) { info }.buttonStyle(.plain)
                } else {
                    info
                }
            }
            trailing
        }
        .padding(.horizontal, 17).padding(.vertical, 13)
        .background(MfpColor.bgSurface, in: .rect(cornerRadius: MfpRadius.lg))
        .overlay {
            RoundedRectangle(cornerRadius: MfpRadius.lg)
                .strokeBorder(selected ? MfpColor.actionPrimaryBg : MfpColor.borderDefault, lineWidth: selected ? 2 : 1)
        }
    }

    private var info: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(name).font(sans(15, .bold)).foregroundStyle(MfpColor.textPrimary).multilineTextAlignment(.leading)
            MfpCluster(spacing: 6) {
                Text(meta).font(sans(13)).monospacedDigit().foregroundStyle(MfpColor.textSecondary)
                ForEach(Array(badges.enumerated()), id: \.offset) { _, b in MfpFoodBadge(b.0, b.1) }
            }
            MfpCluster(spacing: 10) {
                ForEach(macros, id: \.self) { m in
                    HStack(spacing: 4) {
                        Circle().fill(m.kind?.tint ?? MfpColor.borderStrong).frame(width: 8, height: 8)
                        Text(m.text).font(sans(12, .medium)).monospacedDigit().foregroundStyle(MfpColor.textPrimary)
                    }
                }
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .contentShape(.rect)
        .accessibilityElement(children: .combine)
    }
}

public extension MfpFoodItem where Trailing == EmptyView {
    init(_ name: String, meta: String, macros: [MfpFoodMacro], badges: [(MfpFoodBadgeKind, String)] = [], selected: Bool = false, action: (() -> Void)? = nil) {
        self.init(name, meta: meta, macros: macros, badges: badges, selected: selected, action: action) { EmptyView() }
    }
}

// MARK: - MacroSplit

/// One row of the MacroSplit legend: the macro, its whole percent of the calories and the written texts.
public struct MfpMacroSplitRow: Hashable, Sendable {
    public let kind: MfpMacroBar.Kind, label: String, percent: Int, percentText: String, amount: String
    public init(_ kind: MfpMacroBar.Kind, label: String, percent: Int, percentText: String, amount: String) {
        self.kind = kind; self.label = label; self.percent = percent; self.percentText = percentText; self.amount = amount
    }
}

/// Donut of the calorie split per macro (96 pt) with its legend. Hide it when the three are 0 (RF-ALI-ALIMENTO-014 C02).
public struct MfpMacroSplit: View {
    let rows: [MfpMacroSplitRow]
    let label: String
    let center: String?
    /// `center`: a short text inside the ring, such as the sum of a split that is not 100% (RF-ALI-MACRO-009 C02), as the
    /// Android `center`. It stays in the ring wherever the legend goes.
    public init(_ rows: [MfpMacroSplitRow], label: String, center: String? = nil) {
        self.rows = rows; self.label = label; self.center = center
    }

    public var body: some View {
        // As the Android (PR 773) and adaptatividade.md, section 6, rule 3: beside the donut while the name fits with at
        // most a small shrink; with a large font the legend goes below the donut and, if it still does not fit, the
        // numbers go below the name. No name is cut or breaks in the middle of the word.
        ViewThatFits(in: .horizontal) {
            // Beside the donut, the name in 14 pt or, in a narrow column, a little smaller (down to 9 pt, as the prototype
            // squeezes "Carboidrato" in the recipe detail; a floor of 11 pt waits for a prototype round). Discrete sizes keep
            // the ideal width exact, so the full size wins whenever it fits.
            ForEach(Self.nameSizes, id: \.self) { size in HStack(spacing: MfpSpace.s4) { donut; legend(nameSize: size) } }
            // The narrowest card (meta in the side column at large sizes): the numbers shrink too and the gaps close.
            HStack(spacing: MfpSpace.s3) { donut; legend(nameSize: 9, numberSize: 11, gap: MfpSpace.s2) }
            VStack(alignment: .leading, spacing: MfpSpace.s3) { donut; legend(nameSize: 14) }
            VStack(alignment: .leading, spacing: MfpSpace.s3) { donut; legendInTwoLines }
        }
    }

    private var donut: some View {
        let order: [MfpMacroBar.Kind] = [.carbs, .protein, .fat]
        return ZStack {
            // mask radial-gradient(circle, transparent 54%, #000 55%): the hole is 54% of the distance to the corner.
            let thickness = 48 * (1 - 0.545 * 1.4142)
            ForEach(Array(order.enumerated()), id: \.offset) { i, kind in
                let start = order.prefix(i).reduce(0) { $0 + percent($1) }
                let p = percent(kind)
                if p > 0 {
                    Circle().trim(from: start / 100, to: (start + p) / 100)
                        .stroke(kind.tint, style: StrokeStyle(lineWidth: thickness))
                        .rotationEffect(.degrees(-90))
                        .padding(thickness / 2)
                }
            }
        }
        .frame(width: 96, height: 96)
        .overlay {
            if let center {
                Text(center).font(MfpFont.sans(15, .headline, .bold)).foregroundStyle(MfpColor.textPrimary)
                    .lineLimit(1).minimumScaleFactor(0.5).frame(width: 96 - 2 * 48 * (1 - 0.545 * 1.4142))
            }
        }
        .accessibilityElement()
        .accessibilityLabel(label)
        .accessibilityAddTraits(.isImage)
    }

    /// Dot and name, on one line at `size`.
    private func name(_ r: MfpMacroSplitRow, size: CGFloat) -> some View {
        HStack(spacing: MfpSpace.s2) {
            Circle().fill(r.kind.tint).frame(width: 10, height: 10)
            Text(r.label).font(sans(size, .medium)).foregroundStyle(MfpColor.textPrimary).fixedSize()
        }
    }

    private func numbers(_ r: MfpMacroSplitRow) -> some View {
        HStack(spacing: MfpSpace.s3) {
            Text(r.percentText).font(sans(14, .medium)).monospacedDigit().foregroundStyle(MfpColor.textPrimary)
            Text(r.amount).font(sans(14, .medium)).monospacedDigit().foregroundStyle(MfpColor.textSecondary)
        }
        .fixedSize()
    }

    private func legend(nameSize: CGFloat, numberSize: CGFloat = 14, gap: CGFloat = MfpSpace.s3) -> some View {
        // Percentages and amounts in columns, right-aligned (`mfp-macro-split__legend`).
        Grid(alignment: .leading, horizontalSpacing: gap, verticalSpacing: 6) {
            ForEach(rows, id: \.self) { r in
                GridRow {
                    name(r, size: nameSize).frame(maxWidth: .infinity, alignment: .leading)
                    Text(r.percentText).font(sans(numberSize, .medium)).monospacedDigit().foregroundStyle(MfpColor.textPrimary)
                        .fixedSize().gridColumnAlignment(.trailing)
                    Text(r.amount).font(sans(numberSize, .medium)).monospacedDigit().foregroundStyle(MfpColor.textSecondary)
                        .fixedSize().gridColumnAlignment(.trailing)
                }
            }
        }
        .accessibilityHidden(true)
    }

    private var legendInTwoLines: some View {
        VStack(alignment: .leading, spacing: 6) {
            ForEach(rows, id: \.self) { r in
                VStack(alignment: .leading, spacing: 2) {
                    name(r, size: 14)
                    numbers(r).padding(.leading, 10 + MfpSpace.s2)
                }
            }
        }
        .accessibilityHidden(true)
    }

    static let nameSizes: [CGFloat] = [14, 13, 12, 11, 10, 9]

    private func percent(_ kind: MfpMacroBar.Kind) -> Double { Double(rows.first { $0.kind == kind }?.percent ?? 0) }
}

// MARK: - NutritionFacts

public enum MfpNutritionLevel: Sendable { case normal, core, child, grandchild }

/// One line of the nutrient table; `partial` adds " *" (value missing in some ingredient or entry).
public struct MfpNutritionRow: Hashable, Sendable, Identifiable {
    public let id: String, label: String, value: String, level: MfpNutritionLevel, partial: Bool
    public init(id: String, label: String, value: String, level: MfpNutritionLevel = .normal, partial: Bool = false) {
        self.id = id; self.label = label; self.value = value; self.level = level; self.partial = partial
    }
}

/// Nutrient table: calories and macros in bold, children indented with a dotted rule, optional note below.
public struct MfpNutritionFacts: View {
    let rows: [MfpNutritionRow]
    let notes: [String]
    public init(_ rows: [MfpNutritionRow], note: String? = nil) { self.rows = rows; self.notes = note.map { [$0] } ?? [] }
    /// Several notes under the rows, one paragraph each (the diary's partial notes per count of items, DIV-199).
    public init(_ rows: [MfpNutritionRow], notes: [String]) { self.rows = rows; self.notes = notes }

    public var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            ForEach(rows) { r in
                let core = r.level == .core
                let child = r.level == .child || r.level == .grandchild
                let font = sans(core ? 15 : 14, core ? .bold : .regular)
                let color = child ? MfpColor.textSecondary : MfpColor.textPrimary
                VStack(spacing: 0) {
                    Line().stroke(MfpColor.borderDefault, style: StrokeStyle(lineWidth: 1, dash: child ? [1.5, 2.5] : []))
                        .frame(height: 1)
                    HStack {
                        Text(r.label + (r.partial ? " *" : "")).padding(.leading, r.level == .child ? 16 : r.level == .grandchild ? 32 : 0)
                            .frame(maxWidth: .infinity, alignment: .leading)
                        Text(r.value).multilineTextAlignment(.trailing)
                    }
                    .font(font).monospacedDigit().foregroundStyle(color)
                    .padding(.vertical, 7)
                }
                .accessibilityElement(children: .combine)
            }
            ForEach(notes, id: \.self) { note in
                Text(note).font(sans(12)).foregroundStyle(MfpColor.textSecondary).padding(.top, MfpSpace.s2)
            }
        }
    }

    private struct Line: Shape {
        func path(in rect: CGRect) -> Path { Path { p in p.move(to: CGPoint(x: 0, y: 0.5)); p.addLine(to: CGPoint(x: rect.width, y: 0.5)) } }
    }
}

// MARK: - Fab

/// Main creation action of a screen (56 pt, radius-lg, raised). When creating is not possible, hide it.
public struct MfpFab: View {
    let label: String
    let glyph: String
    let iconOnly: Bool
    let action: () -> Void
    public init(_ label: String, glyph: String = MfpGlyph.add, iconOnly: Bool = false, action: @escaping () -> Void) {
        self.label = label; self.glyph = glyph; self.iconOnly = iconOnly; self.action = action
    }
    public var body: some View {
        Button(action: action) {
            HStack(spacing: MfpSpace.s2) {
                MfpStrokeIcon(glyph, size: 22)
                if !iconOnly { Text(label).font(sans(15, .bold)) }
            }
            .foregroundStyle(MfpColor.actionPrimaryFg)
            .padding(.leading, iconOnly ? 0 : 16).padding(.trailing, iconOnly ? 0 : 20)
            .frame(minWidth: 56, minHeight: 56)
            .background(MfpColor.actionPrimaryBg, in: .rect(cornerRadius: MfpRadius.lg))
            .shadow(color: .black.opacity(0.18), radius: 6, y: 3)
            .contentShape(.rect(cornerRadius: MfpRadius.lg))
        }
        .buttonStyle(.plain)
        .accessibilityLabel(label)
    }
}

// MARK: - EnergySummary

/// One macro bar of the EnergySummary: label, written text ("172 / 248 g"), consumed share of the target (0–100+).
public struct MfpEnergyMacro: Hashable, Sendable {
    public let kind: MfpMacroBar.Kind, label: String, text: String, percent: Int, description: String, short: String
    public init(_ kind: MfpMacroBar.Kind, label: String, text: String, percent: Int, description: String, short: String = "") {
        self.kind = kind; self.label = label; self.text = text; self.percent = percent; self.description = description; self.short = short
    }
}

private struct EnergyRing: View {
    let value: Double
    let stroke: CGFloat
    var body: some View {
        ZStack {
            Circle().stroke(MfpColor.progressTrack, lineWidth: stroke)
            if value > 0 {
                Circle().trim(from: 0, to: min(value, 1)).stroke(MfpColor.actionPrimaryBg, lineWidth: stroke).rotationEffect(.degrees(-90))
            }
        }
        .padding(stroke / 2)
    }
}

private struct MacroTrack: View {
    let percent: Int
    let color: Color
    let height: CGFloat
    let description: String
    var body: some View {
        let v = Double(min(max(percent, 0), 100)) / 100
        GeometryReader { geo in
            ZStack(alignment: .leading) {
                Capsule().fill(MfpColor.progressTrack)
                if v > 0 { Capsule().fill(color).frame(width: geo.size.width * v) }
            }
        }
        .frame(height: height)
        .accessibilityElement()
        .accessibilityLabel(description)
        .accessibilityValue("\(Int(v * 100))%")
    }
}

/// Day summary of the diary (EnergySummary, 3-aprovado): the calorie ring (148 pt, 112 in a box up to 360 pt) between
/// "Consumido" and "Meta", one bar per macro of the target, and the hint and action. Without a target there are no
/// sides and no bars, and the center shows "Consumido". Past the target the ring is full, with no error color
/// (RN-ALI-DIARIO-003). With a font over the usual size, the ring grows with its text, and what does not fit goes down: the
/// sides below the ring and the macros one under the other (RNF-USAB-005, DIV-2394).
public struct MfpEnergySummary<Action: View>: View {
    let label: String
    let progress: Double
    let centerLabel: String, centerValue: String, centerUnit: String
    let ringLabel: String?
    let sides: (left: (String, String), right: (String, String))?
    let over: Bool
    let macros: [MfpEnergyMacro]
    let hint: String?
    let action: Action
    @State private var width: CGFloat = 400
    @Environment(\.dynamicTypeSize) private var typeSize

    public init(label: String, progress: Double, centerLabel: String, centerValue: String, centerUnit: String, ringLabel: String? = nil,
                sides: (left: (String, String), right: (String, String))? = nil, over: Bool = false, macros: [MfpEnergyMacro] = [], hint: String? = nil,
                @ViewBuilder action: () -> Action) {
        self.label = label; self.progress = progress; self.centerLabel = centerLabel; self.centerValue = centerValue; self.centerUnit = centerUnit
        self.ringLabel = ringLabel; self.sides = sides; self.over = over; self.macros = macros; self.hint = hint; self.action = action()
    }

    public var body: some View {
        let narrow = width <= 360
        let large = typeSize > .large
        VStack(spacing: MfpSpace.s4) {
            if large {
                ViewThatFits(in: .horizontal) {
                    ringRow(narrow)
                    VStack(spacing: MfpSpace.s3) {
                        ring(narrow)
                        if let sides {
                            ViewThatFits(in: .horizontal) {
                                HStack(alignment: .top, spacing: MfpSpace.s3) { side(sides.left, narrow); side(sides.right, narrow) }
                                VStack(spacing: MfpSpace.s2) { side(sides.left, narrow); side(sides.right, narrow) }
                            }
                        }
                    }
                }
            } else {
                ringRow(narrow)
            }
            if !macros.isEmpty {
                if large {
                    ViewThatFits(in: .horizontal) {
                        macroRow(narrow)
                        VStack(spacing: narrow ? 6 : 8) { macroTiles(narrow) }.fixedSize(horizontal: false, vertical: true)
                    }
                } else {
                    macroRow(narrow)
                }
            }
            if let hint {
                Text(hint).font(sans(14)).foregroundStyle(MfpColor.moduleAlimentacaoFg).multilineTextAlignment(.center).frame(maxWidth: .infinity)
            }
            action
        }
        .padding(.horizontal, MfpSpace.s4).padding(.vertical, MfpSpace.s5)
        .frame(maxWidth: .infinity)
        .background(MfpColor.moduleAlimentacaoBg, in: .rect(cornerRadius: 20))
        .onGeometryChange(for: CGFloat.self, of: { $0.size.width }) { width = $0 }
        .accessibilityElement(children: .contain)
        .accessibilityLabel(label)
    }

    private func ringRow(_ narrow: Bool) -> some View {
        HStack(spacing: MfpSpace.s3) {
            side(sides?.left, narrow)
            ring(narrow).layoutPriority(1)  // the width its text needs, before the sides share the rest
            side(sides?.right, narrow)
        }
    }

    private func ring(_ narrow: Bool) -> some View {
        MfpRingLayout(side: narrow ? 112 : 148, stroke: 12, grows: typeSize > .large) {
            EnergyRing(value: sides == nil ? 0 : over ? 1 : min(max(progress, 0), 1), stroke: 12)
            VStack(spacing: 0) {
                Text(centerLabel.uppercased()).font(sans(12, .semibold)).tracking(0.72).foregroundStyle(MfpColor.moduleAlimentacaoFg)
                Text(centerValue).font(MfpFont.serif(narrow ? 26 : 34, .largeTitle)).monospacedDigit().foregroundStyle(MfpColor.textPrimary)
                Text(centerUnit).font(sans(12, .medium)).foregroundStyle(MfpColor.moduleAlimentacaoFg).padding(.top, 2)
            }
            .accessibilityElement(children: .ignore)
            .accessibilityLabel("\(centerLabel) \(centerValue) \(centerUnit)")
        }
        .accessibilityElement(children: .contain)
        .accessibilityLabel(ringLabel ?? "")
    }

    private func macroRow(_ narrow: Bool) -> some View {
        HStack(alignment: .top, spacing: narrow ? 6 : 8) { macroTiles(narrow) }.fixedSize(horizontal: false, vertical: true)
    }

    private func macroTiles(_ narrow: Bool) -> some View {
        ForEach(macros, id: \.self) { m in
            VStack(alignment: .leading, spacing: 0) {
                // One line, as the prototype ("Carboidrato" in the 300 pt column of the wide layout).
                Text(m.label).font(sans(13, .medium)).foregroundStyle(MfpColor.textSecondary).lineLimit(1).fixedSize()
                Text(m.text).font(sans(narrow ? 13 : 14, .semibold)).monospacedDigit().foregroundStyle(MfpColor.textPrimary)
                    .padding(.top, 2).padding(.bottom, 8)
                Spacer(minLength: 0)
                MacroTrack(percent: m.percent, color: m.kind.tint, height: 6, description: m.description)
            }
            .padding(narrow ? 8 : 10)
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
            .background(MfpColor.bgSurface, in: .rect(cornerRadius: MfpRadius.md))
        }
    }

    @ViewBuilder private func side(_ s: (String, String)?, _ narrow: Bool) -> some View {
        VStack(spacing: 0) {
            if let s {
                Text(s.0).font(sans(13, .medium)).foregroundStyle(MfpColor.moduleAlimentacaoFg).multilineTextAlignment(.center).lineLimit(1).fixedSize()
                Text(s.1).font(MfpFont.serif(narrow ? 18 : 22, .title2)).monospacedDigit().foregroundStyle(MfpColor.textPrimary)
                    .fixedSize(horizontal: typeSize > .large, vertical: false)
            }
        }
        .frame(maxWidth: .infinity)
        .accessibilityElement(children: .combine)
    }
}

/// The ring and the text in its middle: a square of `side`, or, when it `grows`, as wide as the text needs inside the stroke,
/// up to the width there is.
struct MfpRingLayout: Layout {
    let side: CGFloat, stroke: CGFloat
    let grows: Bool

    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        guard grows else { return CGSize(width: side, height: side) }
        let text = subviews[1].sizeThatFits(.unspecified)
        let needed = max(side, (hypot(text.width, text.height) + 2 * stroke + 8).rounded(.up))
        let square = min(needed, max(side, proposal.width ?? .infinity))
        return CGSize(width: square, height: square)
    }

    func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        subviews[0].place(at: bounds.origin, proposal: ProposedViewSize(bounds.size))
        subviews[1].place(at: CGPoint(x: bounds.midX, y: bounds.midY), anchor: .center, proposal: grows ? .unspecified : ProposedViewSize(bounds.size))
    }
}

public extension MfpEnergySummary where Action == EmptyView {
    init(label: String, progress: Double, centerLabel: String, centerValue: String, centerUnit: String, ringLabel: String? = nil,
         sides: (left: (String, String), right: (String, String))? = nil, over: Bool = false, macros: [MfpEnergyMacro] = [], hint: String? = nil) {
        self.init(label: label, progress: progress, centerLabel: centerLabel, centerValue: centerValue, centerUnit: centerUnit, ringLabel: ringLabel,
                  sides: sides, over: over, macros: macros, hint: hint) { EmptyView() }
    }
}

/// One-line day summary at the top of "Adicionar alimento" (RF-ALI-DIARIO-014 C05): 44 pt ring, text and bars only.
public struct MfpEnergySummaryCompact: View {
    let label: String
    let progress: Double
    let main: AttributedString
    let ringLabel: String?
    let sub: String?
    let over: Bool
    let macros: [MfpEnergyMacro]
    /// 28 pt on the Home panel, among the widgets.
    let corner: CGFloat
    private var plain = false
    private var padY: CGFloat = 10

    public init(label: String, progress: Double, main: AttributedString, ringLabel: String? = nil, sub: String? = nil, over: Bool = false,
                macros: [MfpEnergyMacro] = [], corner: CGFloat = MfpRadius.lg) {
        self.label = label; self.progress = progress; self.main = main; self.ringLabel = ringLabel; self.sub = sub; self.over = over; self.macros = macros
        self.corner = corner
    }

    /// Width of the grid (the content box), for the macros' `minmax(88px, 34%)`.
    @State private var gridWidth: CGFloat = 324
    /// Side of a macro's letter: 10 pt at the usual size, and it grows with the letter, so the rows never overlap (DIV-2392).
    @ScaledMetric(relativeTo: .caption2) private var letterSide: CGFloat = 10

    /// Without its own card, inside another one (prototype Cardapio, `sx-impact`).
    public func inCard() -> Self { var c = self; c.plain = true; return c }

    /// The first thing of a sheet that logs a meal (prototype Diario, `.sx-logsheet`: 8 pt and the border).
    public func inSheet() -> Self { var c = self; c.padY = 9; return c }

    /// The word and the number stay on one line, as in the browser: SwiftUI would send both the number and "kcal" down.
    private var mainKept: AttributedString {
        var a = main
        if let space = a.range(of: " ") { a.characters.replaceSubrange(space, with: "\u{00A0}") }
        return a
    }

    /// The strong part of the main line ("Restam **953** kcal"): Fraunces 20.
    public static func strong(_ text: String) -> AttributedString {
        var a = AttributedString(text)
        a.font = MfpFont.serif(20, .title3)
        return a
    }

    public var body: some View {
        HStack(spacing: MfpSpace.s3) {
            EnergyRing(value: over ? 1 : min(max(progress, 0), 1), stroke: 6)
                .frame(width: 44, height: 44)
                .accessibilityElement()
                .accessibilityLabel(ringLabel ?? "")
                .accessibilityHidden(ringLabel == nil)
            VStack(alignment: .leading, spacing: 2) {
                Text(mainKept).font(sans(14, .medium)).foregroundStyle(MfpColor.textPrimary)
                    .accessibilityLabel(String(main.characters))
                if let sub { Text(sub).font(sans(12)).monospacedDigit().foregroundStyle(MfpColor.textSecondary) }
            }
            // The strong number does not make the lines taller in the CSS; on one line the ring still sets the height.
            .padding(.vertical, -3)
            .frame(maxWidth: .infinity, alignment: .leading)
            if !macros.isEmpty {
                VStack(spacing: 5) {
                    ForEach(macros, id: \.self) { m in
                        HStack(spacing: 6) {
                            // 10/1 as the CSS: each row is 10 pt high at the usual size, 5 pt apart.
                            Text(m.short).font(sans(10, .semibold)).foregroundStyle(MfpColor.textSecondary).frame(width: letterSide, height: letterSide).accessibilityHidden(true)
                            MacroTrack(percent: m.percent, color: m.kind.tint, height: 5, description: m.description)
                        }
                    }
                }
                // `minmax(88px, 34%)` of the grid: 110 pt on the phone, wider on the iPad.
                .frame(width: max(88, (gridWidth * 0.34).rounded()))
            }
        }
        .onGeometryChange(for: CGFloat.self) { $0.size.width } action: { gridWidth = $0 }
        .padding(.horizontal, plain ? 0 : MfpSpace.s3).padding(.vertical, plain ? 0 : padY)
        // Circular, as the CSS: with 28 pt the continuous curve does not fit the height of the card and draws a line outside it.
        .background { if !plain { RoundedRectangle(cornerRadius: corner, style: .circular).fill(MfpColor.bgSurface) } }
        .overlay { if !plain { RoundedRectangle(cornerRadius: corner, style: .circular).strokeBorder(MfpColor.borderDefault) } }
        .accessibilityElement(children: .contain)
        .accessibilityLabel(label)
    }
}

// MARK: - MealLog

/// One item of a MealLog: name, meta ("2 fatias · 100 g"), calories; `action` opens the item actions.
public struct MfpMealLogItem: Identifiable {
    public let id: String, name: String, kcal: String, meta: String?
    /// What the dish is made of, under it (RF-ALI-DIARIO-018).
    public let ingredients: MfpMealLogIngredients?
    public let action: (() -> Void)?
    public init(id: String, name: String, kcal: String, meta: String? = nil, ingredients: MfpMealLogIngredients? = nil, action: (() -> Void)? = nil) {
        self.id = id; self.name = name; self.kcal = kcal; self.meta = meta; self.ingredients = ingredients; self.action = action
    }
}

/// The ingredients of an item of a MealLog; past `shown`, the rest is behind `more` ("Mais 3 ingredientes").
public struct MfpMealLogIngredients: Equatable, Sendable {
    public struct Row: Hashable, Sendable {
        public let id: String, name: String, amount: String, kcal: String
        public init(id: String, name: String, amount: String, kcal: String) { self.id = id; self.name = name; self.amount = amount; self.kcal = kcal }
    }
    public let label: String, items: [Row], shown: Int, more: String, less: String
    public init(label: String, items: [Row], shown: Int, more: String, less: String) {
        self.label = label; self.items = items; self.shown = shown; self.more = more; self.less = less
    }
}

/// Situation of a meal against its range: "Dentro da faixa" in the success pair, the others neutral.
public struct MfpMealStatus: Sendable {
    public let text: String, within: Bool
    public init(_ text: String, within: Bool) { self.text = text; self.within = within }
}

/// One meal of the diary (MealLog, 3-aprovado): name (heading), recommended range, total, situation, items, the planned
/// strip ("No cardápio: Omelete · 1 porção · 410 kcal" with "Comi o planejado") and the bottom actions.
public struct MfpMealLog<PlannedAction: View, Actions: View>: View {
    let name: String, total: String, unit: String
    let items: [MfpMealLogItem]
    let range: String?
    let status: MfpMealStatus?
    let onHead: (() -> Void)?
    let planned: AttributedString?
    let plannedAction: PlannedAction
    let actions: Actions
    let hasActions: Bool

    public init(name: String, total: String, unit: String, items: [MfpMealLogItem], range: String? = nil, status: MfpMealStatus? = nil,
                onHead: (() -> Void)? = nil, planned: AttributedString? = nil, hasActions: Bool = true,
                @ViewBuilder plannedAction: () -> PlannedAction, @ViewBuilder actions: () -> Actions) {
        self.name = name; self.total = total; self.unit = unit; self.items = items; self.range = range; self.status = status; self.onHead = onHead
        self.planned = planned; self.hasActions = hasActions; self.plannedAction = plannedAction(); self.actions = actions()
    }

    public var body: some View {
        VStack(spacing: 0) {
            Group {
                if let onHead { Button(action: onHead) { head }.buttonStyle(.plain) } else { head }
            }
            if !items.isEmpty {
                rule
                MfpMealLogItems(items)
            }
            if let planned {
                Rectangle().fill(.clear).frame(height: 1)
                    .overlay { DashedRule().stroke(MfpColor.borderStrong, style: StrokeStyle(lineWidth: 1, dash: [4, 3])) }
                HStack(spacing: MfpSpace.s3) {
                    Text(planned).font(sans(13)).foregroundStyle(MfpColor.textSecondary).frame(maxWidth: .infinity, alignment: .leading)
                    plannedAction
                }
                .padding(.horizontal, MfpSpace.s4).padding(.vertical, 10)
                .background(MfpColor.bgSubtle)
            }
            if hasActions {
                rule
                HStack(spacing: MfpSpace.s2) { actions }
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .padding(.horizontal, MfpSpace.s3).padding(.vertical, MfpSpace.s2)
            }
        }
        .padding(1)   // the border takes its own room, as in the browser: without it each card of the day was 2 pt shorter
        .background(MfpColor.bgSurface)
        .clipShape(.rect(cornerRadius: MfpRadius.lg))
        .overlay { RoundedRectangle(cornerRadius: MfpRadius.lg).strokeBorder(MfpColor.borderDefault) }
    }

    private var rule: some View { Rectangle().fill(MfpColor.borderDefault).frame(height: 1) }

    /// The total spans the name and range rows only (`grid-row: 1 / span 2`); the status goes below, under the name.
    private var head: some View {
        VStack(alignment: .leading, spacing: 0) {
            // Without a range the browser splits the spare height of the total between the two rows: the name stays 3 pt from the top.
            HStack(alignment: range == nil ? .top : .center, spacing: MfpSpace.s3) {
                VStack(alignment: .leading, spacing: 2) {
                    Text(name).font(sans(17, .bold)).foregroundStyle(MfpColor.textPrimary).accessibilityAddTraits(.isHeader)
                    if let range { Text(range).font(sans(13)).foregroundStyle(MfpColor.textSecondary).fixedSize(horizontal: false, vertical: true) }
                }
                .padding(.top, range == nil ? 3 : 0)
                .frame(maxWidth: .infinity, alignment: .leading)
                VStack(alignment: .trailing, spacing: 0) {
                    Text(total).font(sans(17, .semibold)).monospacedDigit().foregroundStyle(MfpColor.textPrimary).mfpLineHeight(1.2, size: 17)
                    Text(unit).font(sans(12)).foregroundStyle(MfpColor.textSecondary)
                }
            }
            if let status {
                Text(status.text).font(sans(12, .semibold))
                    .foregroundStyle(status.within ? MfpColor.successFg : MfpColor.textSecondary)
                    .padding(.horizontal, 8).padding(.vertical, 2)
                    .background(status.within ? MfpColor.successBg : MfpColor.bgSubtle, in: .capsule)
                    .padding(.top, 6)
            }
        }
        .padding(MfpSpace.s4)
        .contentShape(.rect)
    }

    private struct DashedRule: Shape {
        func path(in rect: CGRect) -> Path { Path { p in p.move(to: CGPoint(x: 0, y: 0.5)); p.addLine(to: CGPoint(x: rect.width, y: 0.5)) } }
    }
}

public extension MfpMealLog where PlannedAction == EmptyView {
    init(name: String, total: String, unit: String, items: [MfpMealLogItem], range: String? = nil, status: MfpMealStatus? = nil,
         onHead: (() -> Void)? = nil, hasActions: Bool = true, @ViewBuilder actions: () -> Actions) {
        self.init(name: name, total: total, unit: unit, items: items, range: range, status: status, onHead: onHead, planned: nil, hasActions: hasActions,
                  plannedAction: { EmptyView() }, actions: actions)
    }
}

/// Item list of a MealLog (also used alone on the meal detail): 52 pt rows. No rule between them: each prototype row is
/// the first child of its own `li`, so `.mfp-meal-log__item:first-child { border-top: 0 }` leaves them all without one.
public struct MfpMealLogItems: View {
    let items: [MfpMealLogItem]
    public init(_ items: [MfpMealLogItem]) { self.items = items }
    public var body: some View {
        VStack(spacing: 0) {
            ForEach(items, id: \.id) { item in
                VStack(spacing: 0) {
                    if let action = item.action { Button(action: action) { row(item) }.buttonStyle(.plain) } else { row(item) }
                    if let ingredients = item.ingredients { IngredientRows(dish: item.name, ingredients) }
                }
            }
        }
    }

    private func row(_ item: MfpMealLogItem) -> some View {
        HStack(spacing: MfpSpace.s3) {
            VStack(alignment: .leading, spacing: 0) {
                Text(item.name).font(sans(15, .medium)).foregroundStyle(MfpColor.textPrimary)
                if let meta = item.meta { Text(meta).font(sans(13)).foregroundStyle(MfpColor.textSecondary) }
            }
            .fixedSize(horizontal: false, vertical: true)
            .frame(maxWidth: .infinity, alignment: .leading)
            Text(item.kcal).font(sans(14, .medium)).monospacedDigit().foregroundStyle(MfpColor.textPrimary)
        }
        // 8 pt in the CSS: each of the two lines rounds up to the pixel, and the row of 52.4 pt became 53, adding up down the day.
        .padding(.horizontal, MfpSpace.s4).padding(.vertical, 7.7)
        .frame(minHeight: 52)
        .contentShape(.rect)
        .accessibilityElement(children: .combine)
    }
}

public extension EnvironmentValues {
    /// The ingredients of the dishes start all shown ("Mostrar menos"), as in the open state of the prototype.
    @Entry var mfpIngredientsOpen = false
}

/// `mfp-meal-log__ingredients`: indented under the item, with a line on the left.
private struct IngredientRows: View {
    let dish: String
    let ingredients: MfpMealLogIngredients
    @State private var toggled = false
    @Environment(\.mfpIngredientsOpen) private var startsOpen
    private var open: Bool { toggled != startsOpen }
    init(dish: String, _ ingredients: MfpMealLogIngredients) { self.dish = dish; self.ingredients = ingredients }

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            ForEach(Array((open ? ingredients.items : Array(ingredients.items.prefix(ingredients.shown))).enumerated()), id: \.offset) { _, i in
                HStack(alignment: .firstTextBaseline, spacing: MfpSpace.s2) {
                    Text(i.name).foregroundStyle(MfpColor.textPrimary).frame(maxWidth: .infinity, alignment: .leading)
                    Text(i.amount)
                    Text(i.kcal).frame(minWidth: 68, alignment: .trailing)
                }
                .font(sans(13)).monospacedDigit().foregroundStyle(MfpColor.textSecondary)
                .frame(minHeight: 17.5)   // 13/1.35 as the CSS
                .padding(.vertical, 3)
                .accessibilityElement(children: .combine)
            }
            if ingredients.items.count > ingredients.shown {
                let text = open ? ingredients.less : ingredients.more
                Button { toggled.toggle() } label: {
                    Text(text).font(sans(13, .semibold)).underline().foregroundStyle(MfpColor.textLink)
                        .frame(minHeight: 44, alignment: .leading).contentShape(.rect)
                }
                .buttonStyle(.plain)
                .accessibilityLabel("\(dish): \(text)")
                .padding(.bottom, -10)   // `.mfp-meal-log__more`: the 44 pt target goes into the margin of the list
            }
        }
        .padding(.leading, 12)
        .overlay(alignment: .leading) { Rectangle().fill(MfpColor.borderDefault).frame(width: 2) }
        .padding(.horizontal, MfpSpace.s4).padding(.bottom, 10)
        .accessibilityElement(children: .contain)
        .accessibilityLabel(ingredients.label)
    }
}

// MARK: - MealCard

/// Serving of one member on a MealCard chip: avatar initial and the written serving ("1,5").
public struct MfpMealServing: Hashable, Sendable {
    public let name: String, servings: String, tone: Int, label: String?
    public init(name: String, servings: String, tone: Int = 1, label: String? = nil) { self.name = name; self.servings = servings; self.tone = tone; self.label = label }
}

/// A meal of the weekly menu (MealCard, DS-COMP-MEALCARD): overline with the meal, recipe name, calories per serving,
/// the macro bar and the servings of each member. `trailing` is the swap/adjust button; absent when read-only.
public struct MfpMealCard<Trailing: View>: View {
    let time: String, name: String, kcal: String
    let macros: [MfpMacroBar.Macro]
    let macrosLabel: String?
    let servings: [MfpMealServing]
    /// Line under the servings, e.g. what the reader eats differently from the recipe ("Para você: 60 g de arroz").
    let note: String?
    let action: (() -> Void)?
    let trailing: Trailing

    public init(time: String, name: String, kcal: String, macros: [MfpMacroBar.Macro] = [], macrosLabel: String? = nil, servings: [MfpMealServing] = [],
                note: String? = nil, action: (() -> Void)? = nil, @ViewBuilder trailing: () -> Trailing) {
        self.note = note
        self.time = time; self.name = name; self.kcal = kcal; self.macros = macros; self.macrosLabel = macrosLabel; self.servings = servings
        self.action = action; self.trailing = trailing()
    }

    /// mfp-meal-card: the macro bar (12 pt) and the servings 12 below the heading.
    public var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            HStack(alignment: .top, spacing: MfpSpace.s2) {
                Group {
                    if let action { Button(action: action) { info }.buttonStyle(.plain) } else { info }
                }
                trailing
            }
            if !macros.isEmpty {
                let total = max(macros.reduce(0) { $0 + max($1.grams, 0) }, 0.0001)
                GeometryReader { geo in
                    HStack(spacing: 2) {
                        ForEach(macros.filter { $0.grams > 0 }, id: \.self) { m in
                            Rectangle().fill(m.kind.tint).frame(width: max((geo.size.width - 4) * m.grams / total, 0))
                        }
                    }
                }
                .frame(height: 12)
                .clipShape(.capsule)
                .padding(.top, MfpSpace.s3)
                .accessibilityElement()
                .accessibilityLabel(macrosLabel ?? "")
                .accessibilityAddTraits(.isImage)
            }
            if !servings.isEmpty {
                MfpCluster(spacing: 6) {
                    ForEach(servings, id: \.self) { s in
                        HStack(spacing: 6) {
                            // The 24 pt avatar of the chip: the small one (32) scaled, so the initial keeps its 40% of the side
                            // (a bare 24 pt frame left the 32 pt circle overflowing it).
                            MfpAvatar(s.name, tone: s.tone, size: .small).scaleEffect(0.75).frame(width: 24, height: 24)
                            Text(s.servings).font(sans(13, .medium)).foregroundStyle(MfpColor.textPrimary)
                        }
                        .padding(.leading, 2).padding(.trailing, 10).padding(.vertical, 2)
                        .background(MfpColor.bgSubtle, in: .capsule)
                        .accessibilityElement(children: .ignore)
                        .accessibilityLabel(s.label ?? "\(s.name) \(s.servings)")
                    }
                }
                .padding(.top, MfpSpace.s3)
            }
            if let note {
                Text(note).font(sans(13, .regular)).foregroundStyle(MfpColor.textSecondary).mfpLineHeight(1.4, size: 13)
                    .frame(maxWidth: .infinity, alignment: .leading).fixedSize(horizontal: false, vertical: true)
                    .padding(.top, MfpSpace.s2)
            }
        }
        .mfpCard(.outlined)
    }

    private var info: some View {
        VStack(alignment: .leading, spacing: 0) {
            Text(time.uppercased()).font(sans(12, .bold)).tracking(0.72).foregroundStyle(MfpColor.textSecondary)
            Text(name).font(sans(17, .bold)).foregroundStyle(MfpColor.textPrimary).padding(.top, 3).padding(.bottom, 4).accessibilityAddTraits(.isHeader)
            Text(kcal).font(sans(13, .medium)).foregroundStyle(MfpColor.textSecondary)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .contentShape(.rect)
    }
}

public extension MfpMealCard where Trailing == EmptyView {
    init(time: String, name: String, kcal: String, macros: [MfpMacroBar.Macro] = [], macrosLabel: String? = nil, servings: [MfpMealServing] = [],
         note: String? = nil, action: (() -> Void)? = nil) {
        self.init(time: time, name: name, kcal: kcal, macros: macros, macrosLabel: macrosLabel, servings: servings, note: note, action: action) { EmptyView() }
    }
}

// MARK: - SegmentedControl (filter)

/// SegmentedControl, filter variant (mfp-segmented): mutually exclusive options on a `bg-subtle` pill; `inline` keeps the
/// natural width instead of filling the row; `wraps` breaks a long option in lines instead of cutting it and, with a large
/// font, puts one option under the other. The navigation variant is `MfpSectionNav`.
public struct MfpSegmentedControl: View {
    let label: String
    let options: [String]
    let selected: Int
    let inline: Bool
    let wraps: Bool
    let onSelect: (Int) -> Void
    @Environment(\.dynamicTypeSize) private var typeSize
    public init(_ label: String, options: [String], selected: Int, inline: Bool = false, wraps: Bool = false, onSelect: @escaping (Int) -> Void) {
        self.label = label; self.options = options; self.selected = selected; self.inline = inline; self.wraps = wraps; self.onSelect = onSelect
    }
    /// With large text, labels that do not fit side by side become tabs that scroll (README of SegmentedControl).
    public var body: some View {
        if inline && !wraps && typeSize > .large {
            ViewThatFits(in: .horizontal) {
                segments
                MfpTabs(label, options: options, selected: selected, onSelect: onSelect)
            }
        } else {
            segments
        }
    }

    private var segments: some View {
        // Three options side by side on a phone fit their longest word up to this size.
        let stacked = wraps && typeSize > .xLarge
        let layout = stacked ? AnyLayout(VStackLayout(spacing: 4)) : AnyLayout(HStackLayout(spacing: 4))
        return layout {
            ForEach(Array(options.enumerated()), id: \.offset) { i, text in
                let on = i == selected
                Button { onSelect(i) } label: {
                    Text(text).font(sans(14, on ? .bold : .medium)).lineLimit(wraps ? nil : 1).multilineTextAlignment(.center)
                        .foregroundStyle(on ? MfpColor.actionSecondaryFg : MfpColor.textSecondary)
                        .padding(.horizontal, wraps ? MfpSpace.s1 : MfpSpace.s4)
                        .frame(maxWidth: inline ? nil : .infinity, minHeight: 40)
                        .background(on ? MfpColor.actionSecondaryBg : .clear, in: .capsule)
                        .contentShape(.capsule)
                }
                .buttonStyle(.plain)
                .accessibilityAddTraits(on ? [.isSelected, .isButton] : .isButton)
            }
        }
        .padding(4)
        .frame(maxWidth: inline ? nil : .infinity)
        .background(MfpColor.bgSubtle, in: .rect(cornerRadius: stacked ? 24 : 1000))
        .accessibilityElement(children: .contain)
        .accessibilityLabel(label)
    }
}

// MARK: - Tabs

/// Tabs (mfp-tabs, DS-COMP-TABS): a row over a 1 pt rule; each tab 48 pt high with 16 pt sides, 15 pt 500 secondary; the
/// selected one 700 primary with a 3 pt underline in the primary action color. `selected` −1 leaves none selected (the
/// search results replace the tabs' lists). Scrolls sideways when the tabs do not fit. Port of the Android `MfpTabs`.
public struct MfpTabs: View {
    let label: String
    let options: [String]
    let selected: Int
    let onSelect: (Int) -> Void
    public init(_ label: String, options: [String], selected: Int, onSelect: @escaping (Int) -> Void) {
        self.label = label; self.options = options; self.selected = selected; self.onSelect = onSelect
    }
    public var body: some View {
        // The tab just chosen comes whole into view when the row scrolls.
        ScrollViewReader { proxy in
            row.onChange(of: selected) { withAnimation { proxy.scrollTo(selected) } }
        }
    }

    private var row: some View {
        ScrollView(.horizontal, showsIndicators: false) {
            HStack(spacing: 4) {
                ForEach(Array(options.enumerated()), id: \.offset) { i, text in
                    let on = i == selected
                    Button { onSelect(i) } label: {
                        Text(text).font(sans(15, on ? .bold : .medium)).lineLimit(1)
                            .foregroundStyle(on ? MfpColor.textPrimary : MfpColor.textSecondary)
                            .padding(.horizontal, MfpSpace.s4)
                            .frame(minHeight: 48)
                            .overlay(alignment: .bottom) { if on { Rectangle().fill(MfpColor.actionPrimaryBg).frame(height: 3) } }
                            .contentShape(.rect)
                    }
                    .buttonStyle(.plain)
                    .accessibilityAddTraits(on ? [.isSelected, .isButton] : .isButton)
                }
            }
        }
        .scrollBounceBehavior(.basedOnSize, axes: .horizontal)
        .frame(maxWidth: .infinity, alignment: .leading)
        .overlay(alignment: .bottom) { Rectangle().fill(MfpColor.borderDefault).frame(height: 1) }
        .accessibilityElement(children: .contain)
        .accessibilityLabel(label)
    }
}

// MARK: - ScannerFrame

/// The barcode reader's frame (componente ScannerFrame, prototype AdicionarAlimento `leitor`): the camera behind, the
/// four white corners with the reading line, the hint at the bottom (announced when it changes) and the actions in
/// white over a dark band. Port of the Android `MfpScannerFrame`.
public struct MfpScannerFrame<Camera: View, Actions: View>: View {
    let label: String
    let hint: String
    let camera: Camera
    let actions: Actions
    private static var background: Color { Color(red: 0x10 / 255, green: 0x14 / 255, blue: 0x12 / 255) }
    private static var glow: Color { Color(red: 0x2B / 255, green: 0x33 / 255, blue: 0x2F / 255) }

    public init(label: String, hint: String, @ViewBuilder camera: () -> Camera, @ViewBuilder actions: () -> Actions) {
        self.label = label; self.hint = hint; self.camera = camera(); self.actions = actions()
    }

    public var body: some View {
        VStack(spacing: 0) {
            ZStack {
                RadialGradient(colors: [Self.glow, Self.background], center: .center, startRadius: 0, endRadius: 260)
                camera
                GeometryReader { g in
                    let width = min(g.size.width * 0.72, 300)
                    ScannerCorners().frame(width: width, height: width * 9 / 16).position(x: g.size.width / 2, y: g.size.height / 2)
                }
                VStack {
                    Spacer()
                    Text(hint)
                        .font(MfpFont.sans(15, .subheadline, .medium))
                        .foregroundStyle(.white)
                        .multilineTextAlignment(.center)
                        .padding(.horizontal, 16)
                        .padding(.bottom, 18)
                        .accessibilityAddTraits(.updatesFrequently)
                }
            }
            .frame(minHeight: 340)
            .clipped()
            ScannerBar { actions }
                .padding(16)
                .background(Color.black.opacity(0.45))
                .environment(\.colorScheme, .dark)
        }
        .frame(minHeight: 420)
        .background(Self.background)
        .clipShape(.rect(cornerRadius: 20))
        .accessibilityElement(children: .contain)
        .accessibilityLabel(label)
        .onChange(of: hint) { _, text in AccessibilityNotification.Announcement(text).post() }
    }
}

/// `.mfp-scanner__bar`: the buttons at the two ends, never closer than 12 pt; one alone stays at the start. When the labels
/// do not fit in one line, the last button takes the width that is left and wraps, as the flex item of the prototype. Give
/// it full-width buttons: the bar is what says how wide each one is.
struct ScannerBar: Layout {
    static let gap: CGFloat = 12

    /// The width of each button in a bar of `width`. The first ones keep their own, up to an equal share of the bar when the
    /// text is too large, so the last one never disappears.
    static func widths(ideal: [CGFloat], in width: CGFloat) -> [CGFloat] {
        guard let last = ideal.last else { return [] }
        let available = max(0, width - gap * CGFloat(ideal.count - 1))
        if ideal.reduce(0, +) <= available { return ideal }
        let share = available / CGFloat(ideal.count)
        let first = ideal.dropLast().map { min($0, max(share, available - last)) }
        return first + [max(0, available - first.reduce(0, +))]
    }

    private func labels(_ subviews: Subviews) -> [CGFloat] { subviews.map { ceil($0.sizeThatFits(.unspecified).width) } }

    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        let ideal = labels(subviews)
        let width = proposal.replacingUnspecifiedDimensions(by: CGSize(width: ideal.reduce(0, +) + Self.gap * CGFloat(max(0, ideal.count - 1)), height: 0)).width
        let heights = zip(subviews, Self.widths(ideal: ideal, in: width)).map { $0.sizeThatFits(ProposedViewSize(width: $1, height: nil)).height }
        return CGSize(width: width, height: heights.max() ?? 0)
    }

    func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        let widths = Self.widths(ideal: labels(subviews), in: bounds.width)
        let free = max(0, bounds.width - widths.reduce(0, +))
        let between = subviews.count > 1 ? free / CGFloat(subviews.count - 1) : 0
        var x = bounds.minX
        for (button, width) in zip(subviews, widths) {
            button.place(at: CGPoint(x: x, y: bounds.midY), anchor: .leading, proposal: ProposedViewSize(width: width, height: nil))
            x += width + between
        }
    }
}

/// The four corners (28 pt each, 3 pt white, radius 14) and the reading line, still when Reduce Motion is on.
private struct ScannerCorners: View {
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    private static var line: Color { Color(red: 0x9F / 255, green: 0xC5 / 255, blue: 0xA8 / 255) }

    var body: some View {
        GeometryReader { g in
            let corner: CGFloat = 28
            ZStack {
                ForEach(0..<4, id: \.self) { i in
                    RoundedRectangle(cornerRadius: 14)
                        .inset(by: 1.5)
                        .stroke(.white, lineWidth: 3)
                        .mask(alignment: i < 2 ? (i == 0 ? .topLeading : .topTrailing) : (i == 2 ? .bottomLeading : .bottomTrailing)) {
                            Rectangle().frame(width: corner, height: corner)
                        }
                }
                // From the middle, 36 pt up and down every 2.4 s, as `mfp-scan` in the prototype.
                Rectangle()
                    .fill(Self.line)
                    .frame(width: g.size.width * 0.84, height: 2)
                    .keyframeAnimator(initialValue: CGFloat.zero, repeating: !reduceMotion) { line, y in
                        line.offset(y: y)
                    } keyframes: { _ in
                        KeyframeTrack {
                            CubicKeyframe(reduceMotion ? 0 : 36, duration: 1.2)
                            CubicKeyframe(reduceMotion ? 0 : -36, duration: 2.4)
                            CubicKeyframe(0, duration: 1.2)
                        }
                    }
                    .position(x: g.size.width / 2, y: g.size.height / 2)
            }
        }
        .accessibilityHidden(true)
    }
}

/// "Quantidade" and "Medida" side by side (`.sx-qty`: 120 pt, the second field takes the rest, 12 apart). With accessibility
/// text the label breaks inside a word at 120 pt, so the fields go one below the other.
public struct MfpQuantityRow<Fields: View>: View {
    private let fields: (_ firstWidth: CGFloat?) -> Fields
    @Environment(\.dynamicTypeSize) private var typeSize

    /// - Parameter fields: the two fields; the first takes the width it is given (nil: the whole row).
    public init(@ViewBuilder fields: @escaping (_ firstWidth: CGFloat?) -> Fields) { self.fields = fields }

    public var body: some View {
        let stacked = typeSize.isAccessibilitySize
        let layout = stacked ? AnyLayout(VStackLayout(alignment: .leading, spacing: MfpSpace.s3)) : AnyLayout(HStackLayout(alignment: .top, spacing: MfpSpace.s3))
        layout { fields(stacked ? nil : 120) }
    }
}

/// Buttons side by side; with accessibility text, one below the other when their labels do not fit in one line each (at half
/// the width of a phone, "Adicionar" breaks inside the word).
public struct MfpActionRow<Actions: View>: View {
    private let spacing: CGFloat
    private let stackedAlignment: HorizontalAlignment
    private let actions: Actions
    @Environment(\.dynamicTypeSize) private var typeSize

    public init(spacing: CGFloat, stackedAlignment: HorizontalAlignment = .center, @ViewBuilder actions: () -> Actions) {
        self.spacing = spacing; self.stackedAlignment = stackedAlignment; self.actions = actions()
    }

    public var body: some View {
        if typeSize.isAccessibilitySize {
            ViewThatFits(in: .horizontal) {
                row
                VStack(alignment: stackedAlignment, spacing: spacing) { actions }
            }
        } else {
            row
        }
    }

    private var row: some View { HStack(spacing: spacing) { actions } }
}
