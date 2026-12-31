import SwiftUI

// TabBar, NavigationRail (rail e gaveta), TopBar e o seletor de seção como os protótipos aprovados desenham
// (05-design/design-system/componentes/3-aprovado/<Nome>, mfp-components.css), no lugar da barra de abas e da barra de
// navegação do sistema (decisão do responsável, 2026-12-11: "seguir o protótipo").

/// Um item da navegação principal: destino (ou "Mais") com ícone de traço, par do módulo e selo.
public struct MfpNavItem: Identifiable, Sendable {
    public let id: String
    public let label: String
    public let glyph: String
    public let module: MfpModule?
    /// Número do selo (só falha que exige ação) e o texto do leitor de tela ("1 convite falhou").
    public let badge: Int?
    public let badgeLabel: String?

    public init(id: String, label: String, glyph: String, module: MfpModule? = nil, badge: Int? = nil, badgeLabel: String? = nil) {
        self.id = id; self.label = label; self.glyph = glyph; self.module = module; self.badge = badge; self.badgeLabel = badgeLabel
    }
}

/// Como um item da barra aparece (RF-APP-NAV-004), fora da view para ser testado: o atual com a cor do módulo e o
/// rótulo em negrito (não depende só da cor), marcado como selecionado para o VoiceOver; rótulo de 12 pt em uma linha em
/// qualquer tamanho de fonte, como a barra do sistema (maior, seria cortado), e ampliado ao segurar com fonte grande.
public struct MfpTabBarItemLook: Equatable, Sendable {
    public let moduleColor: Bool
    public let boldLabel: Bool
    public let selectedTrait: Bool
    public let labelSize: CGFloat
    public let lineLimit: Int
    public let minimumScaleFactor: CGFloat
    public let largeContentViewer: Bool
    /// The label keeps 12 pt whatever the text size of the system.
    public let textSize: DynamicTypeSize

    public init(item: MfpNavItem, active: Bool) {
        moduleColor = active && item.module != nil
        boldLabel = active
        selectedTrait = active
        labelSize = 12
        lineLimit = 1
        minimumScaleFactor = 1
        largeContentViewer = true
        textSize = .large
    }
}

/// Ícone do item com a pílula (56 × 30 na barra, 56 × 32 no rail) e o selo.
private struct NavIcon: View {
    let item: MfpNavItem
    let active: Bool
    let pillHeight: CGFloat
    let pill: Bool

    var body: some View {
        StrokeGlyph(item.glyph, lineWidth: active ? 2.4 : 1.8)
            .frame(width: 24, height: 24)
            .foregroundStyle(active ? (item.module?.foreground ?? MfpColor.textPrimary) : MfpColor.textSecondary)
            .frame(width: pill ? 56 : 24, height: pill ? pillHeight : 24)
            .background(active && pill ? (item.module?.background ?? MfpColor.bgSubtle) : .clear, in: .capsule)
            .overlay(alignment: .topTrailing) {
                if let badge = item.badge {
                    Text("\(badge)")
                        .font(MfpFont.sans(10, .caption2, .bold))
                        .dynamicTypeSize(.large)  // as the label: a larger number would cover the icon
                        .foregroundStyle(MfpColor.bgSurface)
                        .padding(.horizontal, 4)
                        .frame(minWidth: 16, minHeight: 16)
                        .background(MfpColor.dangerFg, in: .capsule)
                        .offset(x: pill ? -8 : 10, y: pill ? 2 : -6)
                }
            }
            .accessibilityHidden(true)
    }
}

private extension MfpNavItem {
    var accessibilityText: String { badgeLabel.map { "\(label), \($0)" } ?? label }
}

/// TabBar (`compact`): `bg-surface` com linha superior, 6/4 pt de respiro mais a área segura, itens de 52 pt, rótulo
/// 12 pt (700 no ativo). Até cinco itens.
public struct MfpTabBar: View {
    let items: [MfpNavItem]
    public let selected: String?
    let label: String
    let onSelect: (MfpNavItem) -> Void

    public init(items: [MfpNavItem], selected: String?, label: String, onSelect: @escaping (MfpNavItem) -> Void) {
        self.items = items; self.selected = selected; self.label = label; self.onSelect = onSelect
    }

    public var body: some View {
        HStack(spacing: 0) {
            ForEach(items) { item in
                let active = item.id == selected
                let look = MfpTabBarItemLook(item: item, active: active)
                Button { onSelect(item) } label: {
                    VStack(spacing: 3) {
                        NavIcon(item: item, active: active, pillHeight: 30, pill: true)
                        Text(item.label)
                            .font(MfpFont.sans(look.labelSize, .caption, look.boldLabel ? .bold : .medium))
                            .foregroundStyle(active ? MfpColor.textPrimary : MfpColor.textSecondary)
                            .lineLimit(look.lineLimit)
                            .minimumScaleFactor(look.minimumScaleFactor)
                            .dynamicTypeSize(look.textSize)
                            // "Alimentação" in bold is a little wider than its fifth of a 393 pt bar: as in the prototype,
                            // the label overflows into the item's margin instead of ending in "…".
                            .fixedSize(horizontal: true, vertical: false)
                    }
                    .padding(.vertical, 4)
                    .padding(.horizontal, 2)
                    .frame(maxWidth: .infinity, minHeight: 52)
                    .contentShape(.rect)
                }
                .buttonStyle(.plain)
                .accessibilityLabel(item.accessibilityText)
                .accessibilityAddTraits(look.selectedTrait ? [.isSelected, .isButton] : .isButton)
                // Fonte grande: segurar mostra o rótulo ampliado (RF-APP-NAV-004).
                .accessibilityShowsLargeContentViewer { Text(item.accessibilityText) }
            }
        }
        .padding(.horizontal, 4)
        .padding(.top, 6)
        .padding(.bottom, 6)
        .background(alignment: .top) {
            MfpColor.bgSurface.ignoresSafeArea(edges: .bottom)
                .overlay(alignment: .top) { Rectangle().fill(MfpColor.borderDefault).frame(height: 1) }
        }
        .accessibilityElement(children: .contain)
        .accessibilityLabel(label)
    }
}

/// NavigationRail (`medium`/`expanded`, 80 pt, ícone sobre rótulo, itens de 60 pt) e gaveta permanente (`expanded`
/// = true: `large`/`xlarge`, 320 pt, ícone ao lado do rótulo 15 pt, linha de 56 pt com a pílula do módulo). A gaveta
/// abre com a marca (`mfp-nav-rail__header`) e lista as seções do destino atual abaixo dele (`mfp-nav-rail__section`,
/// RF-APP-NAV-007): linha de 48 pt, recuo de 52 pt, a seção atual em text-primary 700.
public struct MfpNavRail: View {
    public struct Section: Identifiable, Sendable {
        public let id: String
        public let label: String
        public let selected: Bool
        public init(id: String, label: String, selected: Bool) { self.id = id; self.label = label; self.selected = selected }
    }

    let items: [MfpNavItem]
    public let selected: String?
    let expanded: Bool
    let label: String
    let sections: [Section]
    let brand: String?
    let onSelect: (MfpNavItem) -> Void
    let onSelectSection: (Section) -> Void

    /// `brand`: nome ao lado do símbolo no topo da gaveta (`nil` tira a marca).
    public init(items: [MfpNavItem], selected: String?, expanded: Bool, label: String, sections: [Section] = [],
                brand: String? = "My Family Pal",
                onSelect: @escaping (MfpNavItem) -> Void, onSelectSection: @escaping (Section) -> Void = { _ in }) {
        self.items = items; self.selected = selected; self.expanded = expanded; self.label = label; self.sections = sections
        self.brand = brand; self.onSelect = onSelect; self.onSelectSection = onSelectSection
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: MfpSpace.s1) {
            if expanded, let brand {
                // .mfp-nav-rail__header: recuo de 8 e margem de 16 abaixo (mais os 4 do gap).
                MfpBrandLogo(brand).padding(.horizontal, MfpSpace.s2).padding(.bottom, MfpSpace.s4)
            }
            ForEach(items) { item in
                let active = item.id == selected
                Button { onSelect(item) } label: { row(item, active: active) }
                    .buttonStyle(.plain)
                    .accessibilityLabel(item.accessibilityText)
                    .accessibilityAddTraits(active ? [.isSelected, .isButton] : .isButton)
                    .accessibilityShowsLargeContentViewer { Text(item.accessibilityText) }
                if expanded && active {
                    ForEach(sections) { section in
                        Button { onSelectSection(section) } label: {
                            Text(section.label)
                                .font(MfpFont.sans(14, .subheadline, section.selected ? .bold : .medium))
                                .foregroundStyle(section.selected ? MfpColor.textPrimary : MfpColor.textSecondary)
                                .mfpLineHeight(1.2, size: 14)
                                .padding(.leading, 52).padding(.trailing, MfpSpace.s4)
                                .frame(maxWidth: .infinity, minHeight: 48, alignment: .leading)
                                .background(section.selected ? MfpColor.bgSubtle : .clear, in: .capsule)
                                .contentShape(.capsule)
                        }
                        .buttonStyle(.plain)
                        .accessibilityAddTraits(section.selected ? [.isSelected, .isButton] : .isButton)
                    }
                }
            }
            Spacer(minLength: 0)
        }
        .padding(.vertical, MfpSpace.s3)
        .padding(.horizontal, expanded ? MfpSpace.s3 : 0)
        .frame(width: Self.width(expanded: expanded))
        .frame(maxHeight: .infinity, alignment: .top)
        .background(MfpColor.bgSurface.ignoresSafeArea())
        .overlay(alignment: .trailing) { Rectangle().fill(MfpColor.borderDefault).frame(width: 1).ignoresSafeArea() }
        .accessibilityElement(children: .contain)
        .accessibilityLabel(label)
    }

    @ViewBuilder private func row(_ item: MfpNavItem, active: Bool) -> some View {
        if expanded {
            HStack(spacing: MfpSpace.s3) {
                NavIcon(item: item, active: active, pillHeight: 32, pill: false)
                Text(item.label).font(MfpFont.sans(15, .body, active ? .bold : .medium)).lineLimit(1)
                Spacer(minLength: 0)
            }
            .foregroundStyle(active ? (item.module?.foreground ?? MfpColor.textPrimary) : MfpColor.textSecondary)
            .padding(.horizontal, MfpSpace.s4)
            .frame(minHeight: 56)
            .background(active ? (item.module?.background ?? MfpColor.bgSubtle) : .clear, in: .capsule)
            .contentShape(.capsule)
        } else {
            VStack(spacing: 3) {
                NavIcon(item: item, active: active, pillHeight: 32, pill: true)
                Text(item.label)
                    .font(MfpFont.sans(12, .caption, active ? .bold : .medium))
                    .foregroundStyle(active ? MfpColor.textPrimary : MfpColor.textSecondary)
                    .lineLimit(1)
                    .dynamicTypeSize(MfpTabBarItemLook(item: item, active: active).textSize)
            }
            .frame(maxWidth: .infinity, minHeight: 60)
            .contentShape(.rect)
        }
    }
}

/// TopBar (`mfp-top-bar`): voltar em IconButton de contorno, título em Fraunces (22 pt; 28 pt com `large`, telas
/// raiz), sobrelinha e subtítulo opcionais e ações à direita; `bg-app`, 64 pt de altura mínima, margem 16 (24 a partir
/// de 600 pt). O título é cabeçalho para o VoiceOver.
public struct MfpTopBar<Actions: View>: View {
    let title: String
    let overline: String?
    let subtitle: String?
    let large: Bool
    let backLabel: String?
    let onBack: (() -> Void)?
    let actions: Actions
    @Environment(\.horizontalSizeClass) private var sizeClass

    public init(_ title: String, overline: String? = nil, subtitle: String? = nil, large: Bool = false, backLabel: String? = nil,
                onBack: (() -> Void)? = nil, @ViewBuilder actions: () -> Actions = { EmptyView() }) {
        self.title = title; self.overline = overline; self.subtitle = subtitle; self.large = large
        self.backLabel = backLabel; self.onBack = onBack; self.actions = actions()
    }

    public var body: some View {
        HStack(spacing: MfpSpace.s2) {
            if let onBack {
                Button(action: onBack) { MfpChevron(back: true) }
                    .buttonStyle(.mfpIconOutline)
                    .accessibilityLabel(backLabel ?? "Voltar")
            }
            VStack(alignment: .leading, spacing: 0) {
                if let overline { Text(overline).font(MfpFont.sans(13, .footnote, .medium)).foregroundStyle(MfpColor.textSecondary) }
                // Título vazio (só a linha de contexto, como no ResumoTreino): a linha fica centrada no botão voltar.
                if !title.isEmpty {
                    if large {
                        // Cabe numa linha: o Text de sempre. Quebra: o MfpParagraph, que quebra como o navegador
                        // ("Novo exercício da / família"); o Text evitaria a palavra sozinha na última linha.
                        ViewThatFits(in: .horizontal) {
                            Text(title)
                                .font(MfpFont.h1)
                                .foregroundStyle(MfpColor.textPrimary)
                                .lineLimit(1)
                                .fixedSize(horizontal: true, vertical: false)
                                .mfpLineHeight(1.15, size: 28, serif: true)
                            MfpParagraph(title, .serif, size: 28, style: .title, lineHeight: 1.15)
                        }
                        .accessibilityAddTraits(.isHeader)
                    } else {
                        Text(title)
                            .font(MfpFont.h2)
                            .foregroundStyle(MfpColor.textPrimary)
                            .lineLimit(1)
                            .allowsTightening(true)
                            .mfpLineHeight(1.2, size: 22, serif: true)
                            .accessibilityAddTraits(.isHeader)
                    }
                }
                if let subtitle { Text(subtitle).font(MfpFont.meta).foregroundStyle(MfpColor.textSecondary).padding(.top, 2) }
            }
            // O bloco do título ocupa o que sobra (um Spacer ao lado disputaria a largura e quebraria títulos que cabem).
            .frame(maxWidth: .infinity, alignment: .leading)
            .layoutPriority(1)
            // Sem ações, o título usa a largura toda (sem o vão do HStack vazio).
            if Actions.self != EmptyView.self { HStack(spacing: MfpSpace.s1) { actions } }
        }
        .padding(.horizontal, sizeClass == .regular ? MfpSpace.s6 : MfpSpace.s4)
        .padding(.vertical, MfpSpace.s2)
        .frame(minHeight: 64)
        .background(MfpColor.bgApp)
    }
}

private struct MfpTopBarModifier<Actions: View>: ViewModifier {
    let title: String
    let overline: String?
    let subtitle: String?
    let large: Bool
    let back: Bool
    let backLabel: String
    let actions: Actions
    @Environment(\.dismiss) private var dismiss

    func body(content: Content) -> some View {
        content
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .top)
            .safeAreaInset(edge: .top, spacing: 0) {
                MfpTopBar(title, overline: overline, subtitle: subtitle, large: large, backLabel: backLabel,
                          onBack: back ? { dismiss() } : nil) { actions }
            }
            .background(MfpColor.bgApp)
            #if os(iOS)
            .toolbar(.hidden, for: .navigationBar)
            #endif
            .navigationTitle(title)
    }
}

extension View {
    /// Puts the prototype's TopBar on a screen in place of the system navigation bar (iOS follows the prototype):
    /// `back` shows the outline back button, which pops the stack or closes the cover; `large` for root screens.
    public func mfpTopBar<Actions: View>(_ title: String, overline: String? = nil, subtitle: String? = nil, large: Bool = false,
                                         back: Bool = true, backLabel: String = "Voltar",
                                         @ViewBuilder actions: () -> Actions = { EmptyView() }) -> some View {
        modifier(MfpTopBarModifier(title: title, overline: overline, subtitle: subtitle, large: large, back: back, backLabel: backLabel,
                                   actions: actions()))
    }
}

/// SegmentedControl, variante navegação (`mfp-segmented`): seções de um destino no topo da tela raiz. Trilha
/// `bg-subtle` em pílula com 4 pt de respiro; segmento de 40 pt (alvo de 48), 14 pt 500; selecionado em
/// `action-secondary`, 700. Labels that do not fit (large font, narrow window) scroll sideways, whole, from the selected
/// one: the README asks not to cut nor shrink them (RNF-USAB-005, DIV-2394).
public struct MfpSectionNav: View {
    let label: String
    let sections: [(label: String, selected: Bool)]
    let onSelect: (Int) -> Void

    public init(label: String, sections: [(label: String, selected: Bool)], onSelect: @escaping (Int) -> Void) {
        self.label = label; self.sections = sections; self.onSelect = onSelect
    }

    public var body: some View {
        ViewThatFits(in: .horizontal) {
            row
            ScrollViewReader { scroll in
                ScrollView(.horizontal, showsIndicators: false) { row }
                    .onAppear { show(scroll) }
                    .onChange(of: sections.firstIndex { $0.selected }) { show(scroll) }
            }
        }
        .background(MfpColor.bgSubtle, in: .capsule)
        .clipShape(.capsule)
        .accessibilityElement(children: .contain)
        .accessibilityLabel(label)
    }

    private func show(_ scroll: ScrollViewProxy) {
        if let selected = sections.firstIndex(where: { $0.selected }) { scroll.scrollTo(selected, anchor: .center) }
    }

    private var row: some View {
        SegmentRow(spacing: 4) {
            ForEach(Array(sections.enumerated()), id: \.offset) { index, section in
                Button { onSelect(index) } label: {
                    Text(section.label)
                        .font(MfpFont.sans(14, .subheadline, section.selected ? .bold : .medium))
                        .foregroundStyle(section.selected ? MfpColor.actionSecondaryFg : MfpColor.textSecondary)
                        .lineLimit(1)
                        .padding(.horizontal, MfpSpace.s2)
                        .frame(maxWidth: .infinity, minHeight: 40)
                        .background(section.selected ? MfpColor.actionSecondaryBg : .clear, in: .capsule)
                        .contentShape(.capsule)
                }
                .buttonStyle(.plain)
                .accessibilityAddTraits(section.selected ? [.isSelected, .isButton] : .isButton)
                .id(index)
            }
        }
        .padding(4)
    }
}

/// `.mfp-segmented__item { flex: 1 }`: each item gets an equal share of the row but never less than its own label (the
/// flex item's automatic minimum width), so "Alimentos" in bold is not cut while a short label still grows. When even
/// the labels do not fit, every item shrinks in proportion.
private struct SegmentRow: Layout {
    let spacing: CGFloat

    private func widths(_ width: CGFloat?, _ subviews: Subviews) -> [CGFloat] {
        let ideal = subviews.map { ceil($0.sizeThatFits(.unspecified).width) }
        guard let width, !subviews.isEmpty else { return ideal }
        let available = max(0, width - spacing * CGFloat(subviews.count - 1))
        let total = ideal.reduce(0, +)
        if total >= available { return ideal.map { total > 0 ? $0 * available / total : 0 } }
        var fixed = Set<Int>()
        while true {
            let rest = available - fixed.reduce(0) { $0 + ideal[$1] }
            let share = rest / CGFloat(subviews.count - fixed.count)
            let grown = subviews.indices.filter { !fixed.contains($0) && ideal[$0] > share }
            if grown.isEmpty { return subviews.indices.map { fixed.contains($0) ? ideal[$0] : share } }
            fixed.formUnion(grown)
        }
    }

    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        let w = widths(proposal.width, subviews)
        let h = zip(subviews, w).map { $0.sizeThatFits(ProposedViewSize(width: $1, height: nil)).height }.max() ?? 0
        return CGSize(width: proposal.width ?? (w.reduce(0, +) + spacing * CGFloat(max(0, subviews.count - 1))), height: h)
    }

    func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        var x = bounds.minX
        for (view, w) in zip(subviews, widths(bounds.width, subviews)) {
            view.place(at: CGPoint(x: x, y: bounds.minY), proposal: ProposedViewSize(width: w, height: bounds.height))
            x += w + spacing
        }
    }
}

extension MfpGlyph {
    /// "Mais" (RN-APP-NAV-002): reticências.
    public static let more = "M12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM19 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM5 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2z"
    public static let arrowUp = "M12 19V5M5 12l7-7 7 7"
    public static let arrowDown = "M12 5v14M19 12l-7 7-7-7"
    /// "Atualizar" (DadosEConexao; Início from 600 pt).
    public static let refresh = "M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"
    /// Medidas (Home shortcut of the Measurements section).
    public static let measurements = "M4 17 17 4l3 3L7 20zM8 13l2 2M11 10l2 2M14 7l2 2"
}

public extension MfpNavRail {
    /// Largura do rail (80) ou da gaveta (320).
    static func width(expanded: Bool) -> CGFloat { expanded ? 320 : 80 }
}

/// Quanto a navegação (rail ou gaveta) ocupa à esquerda do conteúdo; 0 no celular. Quem monta o rail informa, para o
/// que se centra na janela inteira (como o snackbar do protótipo) saber o deslocamento.
public extension EnvironmentValues {
    @Entry var mfpLeadingNavigationWidth: CGFloat = 0
}

/// Toques no destino atual (RF-APP-NAV-003, APP-P-01): o app informa a contagem do destino de cada tela. A rolagem da
/// raiz volta ao topo (`mfpScrollsToTopOnReselect`) e, onde a feature tem pilha própria, ela volta à raiz.
public extension EnvironmentValues {
    @Entry var mfpReselections: Int = 0
}

public extension View {
    /// Rola esta rolagem ao topo quando o membro toca no destino atual (RN-APP-NAV-005). Só reage a toques depois de
    /// montada: uma tela que aparece já começa no topo.
    func mfpScrollsToTopOnReselect() -> some View { modifier(ScrollsToTopOnReselect()) }
}

private struct ScrollsToTopOnReselect: ViewModifier {
    @Environment(\.mfpReselections) private var reselections
    @State private var position = ScrollPosition(edge: .top)

    func body(content: Content) -> some View {
        content
            .scrollPosition($position)
            .onChange(of: reselections) { _, _ in withAnimation { position.scrollTo(edge: .top) } }
    }
}

extension View {
    /// Swiping the content sideways moves to the next or the previous page of a sequence (the diary's day, the menu's week,
    /// the exercise of a running workout; RF-ALI-DIARIO-002 C06, RF-ALI-CARDAPIO-008 C03, RF-SAU-EXECUCAO-005 C05, DEC-526):
    /// right to left is `onNext`, left to right `onPrevious`. Only a clearly horizontal drag counts, so vertical scrolling
    /// and the rows' taps stay as they were; the arrows remain for who does not swipe. The drag takes the touch from the
    /// button under the finger: lifting it over a meal does not open the meal (DIV-2520), nor over "Salvar treino" save the
    /// workout (DIV-2445).
    public func mfpSwipePages(_ reach: MfpSwipe.Reach = .page, onPrevious: (() -> Void)?, onNext: (() -> Void)?) -> some View {
        #if os(iOS)
        gesture(MfpSidewaysPan { t in
            switch MfpSwipe.page(t, reach) {
            case .next: onNext?()
            case .previous: onPrevious?()
            case nil: break
            }
        })
        #else
        self
        #endif
    }
}

#if os(iOS)
/// A pan that only begins sideways. As a recognizer of its own it cancels the touch of the button under the finger, which
/// a simultaneous `DragGesture` does not, and leaves every other direction to the scroll view.
private struct MfpSidewaysPan: UIGestureRecognizerRepresentable {
    let onEnded: (CGSize) -> Void

    final class Coordinator: NSObject, UIGestureRecognizerDelegate {
        func gestureRecognizerShouldBegin(_ recognizer: UIGestureRecognizer) -> Bool {
            guard let pan = recognizer as? UIPanGestureRecognizer else { return true }
            let v = pan.velocity(in: pan.view)
            return MfpSwipe.begins(CGSize(width: v.x, height: v.y))
        }
    }

    func makeCoordinator(converter: CoordinateSpaceConverter) -> Coordinator { Coordinator() }

    func makeUIGestureRecognizer(context: Context) -> UIPanGestureRecognizer {
        let pan = UIPanGestureRecognizer()
        pan.delegate = context.coordinator
        return pan
    }

    func handleUIGestureRecognizerAction(_ recognizer: UIPanGestureRecognizer, context: Context) {
        guard recognizer.state == .ended else { return }
        let t = recognizer.translation(in: recognizer.view)
        onEnded(CGSize(width: t.x, height: t.y))
    }
}
#endif

/// The page a sideways drag asks for (`mfpSwipePages`).
public enum MfpSwipe: Equatable, Sendable {
    case previous, next

    /// How far across a drag goes to turn the page, and how many times more across than down.
    public struct Reach: Equatable, Sendable {
        let distance: CGFloat, slope: CGFloat

        /// The diary and the menu.
        public static let page = Reach(distance: 60, slope: 1.5)
        /// A running workout asks for a longer and straighter drag.
        public static let workout = Reach(distance: 80, slope: 2)
    }

    /// Whether a drag that starts at this velocity is a swipe; otherwise it belongs to the scrolling.
    static func begins(_ velocity: CGSize) -> Bool { abs(velocity.width) > abs(velocity.height) * 1.5 }

    public static func page(_ t: CGSize, _ reach: Reach = .page) -> MfpSwipe? {
        guard abs(t.width) >= reach.distance, abs(t.width) > abs(t.height) * reach.slope else { return nil }
        return t.width < 0 ? .next : .previous
    }
}
