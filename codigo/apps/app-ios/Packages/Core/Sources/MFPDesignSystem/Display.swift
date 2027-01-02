import SwiftUI

// Avatar, Badge, ListItem e ProgressBar (05-design/design-system/componentes/3-aprovado).
// Espelham o `@mfp/ui` do web-app e o `:core:designsystem` do Android.

/// Tons de feedback (`success`, `warning`, `danger`, `info`) e neutro.
public enum MfpTone: Sendable {
    case neutral, success, warning, danger, info

    public var background: Color {
        switch self {
        case .neutral: MfpColor.bgSubtle
        case .success: MfpColor.successBg
        case .warning: MfpColor.warningBg
        case .danger: MfpColor.dangerBg
        case .info: MfpColor.infoBg
        }
    }

    public var foreground: Color {
        switch self {
        case .neutral: MfpColor.textSecondary
        case .success: MfpColor.successFg
        case .warning: MfpColor.warningFg
        case .danger: MfpColor.dangerFg
        case .info: MfpColor.infoFg
        }
    }

    /// Ícone do tom: a cor nunca é o único sinal.
    public var systemImage: String {
        switch self {
        case .success: "checkmark.circle.fill"
        case .warning, .danger: "exclamationmark.triangle.fill"
        case .info, .neutral: "info.circle.fill"
        }
    }
}

/// Módulos com par de cores próprio (pílula da navegação, selos, ilustrações, barras).
public enum MfpModule: Sendable, CaseIterable {
    case alimentacao, saude, assistente

    public var background: Color {
        switch self {
        case .alimentacao: MfpColor.moduleAlimentacaoBg
        case .saude: MfpColor.moduleSaudeBg
        case .assistente: MfpColor.moduleAssistenteBg
        }
    }

    public var foreground: Color {
        switch self {
        case .alimentacao: MfpColor.moduleAlimentacaoFg
        case .saude: MfpColor.moduleSaudeFg
        case .assistente: MfpColor.moduleAssistenteFg
        }
    }
}

// MARK: - Avatar

/// Avatar com a inicial do nome (padrão da política de privacidade); o tom (1–4) vem do id e é estável entre telas
/// e plataformas.
public struct MfpAvatar: View {
    public enum Size: CGFloat, Sendable { case small = 32, medium = 40, large = 56, xLarge = 72 }
    let name: String
    let tone: Int
    let size: Size
    let placeholder: Bool
    let ring: Bool
    let label: String?
    /// O que o placeholder mostra: "?" (convidado ainda sem conta) ou "+" ("Novo membro" na lista-detalhe).
    var symbol = "?"

    /// - Parameters:
    ///   - tone: 1 a 4 (valores fora do intervalo dão a volta).
    ///   - label: nome acessível quando o avatar aparece sozinho; sem ele o avatar é decorativo (o nome está ao lado).
    public init(_ name: String, tone: Int = 1, size: Size = .medium, placeholder: Bool = false, ring: Bool = false,
                label: String? = nil) {
        self.name = name; self.tone = tone; self.size = size; self.placeholder = placeholder; self.ring = ring
        self.label = label
    }

    /// Símbolo do placeholder no lugar do "?" padrão.
    public func symbol(_ text: String) -> Self { var c = self; c.symbol = text; return c }

    /// Mesmo cálculo do `avatarToneFor` do `@mfp/ui` (hash 31 em 32 bits sobre UTF-16, valor absoluto, mod 4, + 1).
    public static func tone(for id: String) -> Int {
        var hash: Int32 = 0
        for unit in id.utf16 { hash = hash &* 31 &+ Int32(unit) }
        return Int(Int(hash).magnitude % 4) + 1
    }

    /// Primeira letra do nome, em maiúscula; "?" quando não há nome.
    public static func initial(_ name: String) -> String {
        let trimmed = name.trimmingCharacters(in: .whitespacesAndNewlines)
        return trimmed.isEmpty ? "?" : String(trimmed.prefix(1)).uppercased()
    }

    static func colors(_ tone: Int) -> (Color, Color) {
        switch ((tone - 1) % 4 + 4) % 4 {
        case 0: (MfpColor.avatar1Bg, MfpColor.avatar1Fg)
        case 1: (MfpColor.avatar2Bg, MfpColor.avatar2Fg)
        case 2: (MfpColor.avatar3Bg, MfpColor.avatar3Fg)
        default: (MfpColor.avatar4Bg, MfpColor.avatar4Fg)
        }
    }

    public var body: some View {
        let (bg, fg) = Self.colors(tone)
        Text(placeholder ? symbol : Self.initial(name))
            .font(MfpFont.sans(size.rawValue * 0.4, .body, .bold))
            .dynamicTypeSize(...DynamicTypeSize.accessibility1)  // the circle does not grow, so the letter stops inside it
            .foregroundStyle(placeholder ? MfpColor.textSecondary : fg)
            .frame(width: size.rawValue, height: size.rawValue)
            .background(placeholder ? MfpColor.bgSubtle : bg, in: .circle)
            .overlay {
                if placeholder { Circle().strokeBorder(MfpColor.borderControl, style: StrokeStyle(lineWidth: 1.5, dash: [4, 3])) }
            }
            // Focus ring of mfp-avatar--ring: 2 pt gap in bg-app, then 2 pt border-focus.
            .overlay { if ring { Circle().inset(by: -3).stroke(MfpColor.bgApp, lineWidth: 2) } }
            .overlay { if ring { Circle().inset(by: -5).stroke(MfpColor.borderFocus, lineWidth: 2) } }
            .accessibilityHidden(label == nil)
            .accessibilityLabel(label ?? "")
    }
}

/// Pilha de avatares (participantes de um cardápio, membros): sobreposição de 22 % e "+N" além de `max`.
public struct MfpAvatarStack: View {
    public struct Person: Sendable, Hashable { public let id: String; public let name: String
        public init(id: String, name: String) { self.id = id; self.name = name } }
    let people: [Person]
    let label: String
    let size: MfpAvatar.Size
    let max: Int

    public init(_ people: [Person], label: String, size: MfpAvatar.Size = .small, max: Int = 4) {
        self.people = people; self.label = label; self.size = size; self.max = max
    }

    public var body: some View {
        let shown = people.prefix(people.count > max ? max - 1 : max)
        HStack(spacing: -size.rawValue * 0.22) {
            ForEach(shown, id: \.self) {
                MfpAvatar($0.name, tone: MfpAvatar.tone(for: $0.id), size: size)
                    .overlay { Circle().inset(by: -1.5).stroke(MfpColor.bgApp, lineWidth: 3) }
            }
            if people.count > shown.count {
                Text("+\(people.count - shown.count)")
                    .font(.system(size: size.rawValue * 0.36, weight: .bold))
                    .foregroundStyle(MfpColor.textSecondary)
                    .frame(width: size.rawValue, height: size.rawValue)
                    .background(MfpColor.bgSubtle, in: .circle)
                    .overlay { Circle().stroke(MfpColor.bgApp, lineWidth: 3) }
            }
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(label)
    }
}

// MARK: - Badge

/// Selo de estado ou de módulo: 12 pt 700, cantos de 12 pt (16 no grande), 10×4 pt. O texto diz o estado.
public struct MfpBadge: View {
    let text: String
    let colors: (Color, Color)
    let large: Bool
    let systemImage: String?

    public init(_ text: String, tone: MfpTone = .neutral, large: Bool = false, systemImage: String? = nil) {
        self.text = text; self.colors = (tone.background, tone.foreground); self.large = large; self.systemImage = systemImage
    }

    public init(_ text: String, module: MfpModule, large: Bool = false, systemImage: String? = nil) {
        self.text = text; self.colors = (module.background, module.foreground); self.large = large; self.systemImage = systemImage
    }

    public var body: some View {
        HStack(spacing: 4) {
            if let systemImage { Image(systemName: systemImage).font(.system(size: 12, weight: .bold)).accessibilityHidden(true) }
            Text(text)
        }
        .font(large ? MfpFont.sans(14, .footnote, .bold) : MfpFont.badge)
        .foregroundStyle(colors.1)
        .padding(.horizontal, large ? 16 : 10)
        .padding(.vertical, large ? 10 : 4)
        .background(colors.0, in: .rect(cornerRadius: large ? 16 : 12))
    }
}

// MARK: - ListItem

/// Linha de lista em cartão: avatar/ícone, título 16 pt 700, meta 13 pt e acessório à direita. `divided` tira o
/// cartão (para listas dentro de um Card ou de um `List` dividido); `selected` pinta a borda com `border-focus`.
/// Em `NavigationLink` dentro de `List` o sistema já desenha o chevron: só passe `chevron` fora de `List`.
public struct MfpListItem<Leading: View, Trailing: View>: View {
    let title: String
    let meta: String?
    let overline: String?
    let compact: Bool
    let divided: Bool
    let selected: Bool
    let chevron: Bool
    let showsTrailing: Bool
    let danger: Bool
    let leading: Leading
    let trailing: Trailing
    private var seal: String?
    private var notice: String?
    private var quiet = false
    @Environment(\.dynamicTypeSize) private var typeSize

    /// A success seal over the title ("Melhor para o dia").
    public func seal(_ text: String?) -> Self { var c = self; c.seal = text; return c }
    /// What to know before choosing the item, under its meta, in the warning color.
    public func notice(_ text: String?) -> Self { var c = self; c.notice = text; return c }

    /// The title in the secondary color: an item that is there only to be seen, with nothing to choose.
    public func quiet(_ on: Bool = true) -> Self { var c = self; c.quiet = on; return c }

    /// `showsTrailing: false`: linha sem nada à direita, sem o vão de 12 pt (no CSS o elemento não existe).
    public init(_ title: String, meta: String? = nil, overline: String? = nil, compact: Bool = false, divided: Bool = false,
                selected: Bool = false, chevron: Bool = false, showsTrailing: Bool = true, danger: Bool = false,
                @ViewBuilder leading: () -> Leading = { EmptyView() }, @ViewBuilder trailing: () -> Trailing = { EmptyView() }) {
        self.title = title; self.meta = meta; self.overline = overline; self.compact = compact; self.divided = divided
        self.selected = selected; self.chevron = chevron; self.showsTrailing = showsTrailing; self.danger = danger
        self.leading = leading(); self.trailing = trailing()
    }

    public var body: some View {
        // In a larger font the name wraps, never cut, and `trailing` goes below what it would squeeze (README, "Com fonte
        // grande"); the chevron stays at the end. At the usual size nothing changes.
        let larger = typeSize > .large
        let row = HStack(spacing: MfpSpace.s3) {
            leading
            if larger, showsTrailing {
                MfpBesideOrBelow(gap: MfpSpace.s3, belowGap: 6) {
                    content(titleLines: nil)
                    HStack(spacing: MfpSpace.s2) { trailing }
                    words(title, MfpFont.sans(16, .body, .bold))
                    words(shownMeta ?? "", MfpFont.meta)
                }
                .frame(maxWidth: .infinity, alignment: .leading)
            } else {
                // mfp-list-item__content é flex: 1 (sem espaçador): só dois vãos de 12 pt na linha, como no CSS. Um Spacer
                // aqui somava um terceiro vão e quebrava metas que cabem no protótipo ("Conta Google · Administrador").
                content(titleLines: larger ? nil : 1).frame(maxWidth: .infinity, alignment: .leading)
            }
            if larger ? chevron : (showsTrailing || chevron) {
                HStack(spacing: MfpSpace.s2) {
                    if !larger { trailing }
                    if chevron { MfpChevron().foregroundStyle(MfpColor.textSecondary) }
                }
            }
        }
        // mfp-list-item: 10/14 pt padding, 64 pt minimum (48 compact), border-box: com a borda de 1 pt (fora da lista
        // dividida, que não tem borda) o conteúdo fica a 11/15 da beirada.
        .padding(.horizontal, divided ? 14 : 15)
        .padding(.vertical, (compact ? 6 : 10) + (divided ? 0 : 1))
        .frame(minHeight: compact ? 48 : 64)
        .contentShape(.rect)
        .accessibilityElement(children: .combine)
        .accessibilityAddTraits(selected ? .isSelected : [])

        if divided {
            row
        } else {
            row
                .background(MfpColor.bgSurface, in: .rect(cornerRadius: MfpRadius.lg))
                .overlay {
                    RoundedRectangle(cornerRadius: MfpRadius.lg)
                        .strokeBorder(selected ? MfpColor.borderFocus : MfpColor.borderDefault, lineWidth: selected ? 2 : 1)
                }
        }
    }

    /// mfp-list-item__meta: o separador " · " quebra depois do ponto, como no navegador.
    private var shownMeta: String? { meta?.replacingOccurrences(of: " · ", with: "\u{00A0}· ") }

    private func content(titleLines: Int?) -> some View {
        VStack(alignment: .leading, spacing: 2) {
            if let seal { MfpBadge(seal, tone: .success).padding(.bottom, 4) }
            if let overline { Text(overline).font(MfpFont.badge).foregroundStyle(MfpColor.textSecondary) }
            // `danger`: a destructive action in the list ("Remover a meta"), its title in `danger-fg`.
            Text(title).font(MfpFont.sans(16, .body, .bold)).foregroundStyle(danger ? MfpColor.dangerFg : quiet ? MfpColor.textSecondary : MfpColor.textPrimary)
                .lineLimit(titleLines)
                .mfpLineHeight(seal == nil && notice == nil ? MfpFont.sansNaturalLineHeight : 1.3, size: 16)
            // mfp-list-item__meta 13/1.4.
            if let shownMeta {
                Text(shownMeta).font(MfpFont.meta)
                    .foregroundStyle(MfpColor.textSecondary).mfpLineHeight(1.4, size: 13)
            }
            if let notice {
                HStack(alignment: .top, spacing: 6) {
                    MfpStrokeIcon("M12 9v4M12 16.5v.5M10.3 4.2 2.6 18a2 2 0 0 0 1.7 3h15.4a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0z", size: 16, lineWidth: 1.33)
                    Text(notice).font(MfpFont.sans(13, .footnote, .medium)).mfpLineHeight(1.35, size: 13).fixedSize(horizontal: false, vertical: true)
                }
                .foregroundStyle(MfpColor.warningFg).padding(.top, 4)
            }
        }
    }

    /// Only measured: as wide as the widest piece of the text that no line can break ("Google ·" is one).
    private func words(_ text: String, _ font: Font) -> some View {
        VStack(spacing: 0) {
            ForEach(Array(text.split(separator: " ").enumerated()), id: \.offset) { Text($0.element).font(font).lineLimit(1) }
        }
        .hidden().accessibilityHidden(true)
    }
}

/// The text and what ends its row: side by side while the text keeps half of the width and its widest words (the subviews
/// after the second, never seen); otherwise the second goes below the text.
struct MfpBesideOrBelow: Layout {
    let gap: CGFloat
    let belowGap: CGFloat

    private struct Plan { var below = false; var text = CGSize.zero; var end = CGSize.zero; var height: CGFloat = 0 }

    private func plan(_ width: CGFloat, _ subviews: Subviews) -> Plan {
        let ideal = subviews[1].sizeThatFits(.unspecified)
        guard ideal.width > 0 else {
            let text = subviews[0].sizeThatFits(ProposedViewSize(width: width, height: nil))
            return Plan(text: text, height: text.height)
        }
        let left = width - gap - ideal.width
        let below = left < width / 2 || subviews.dropFirst(2).contains { $0.sizeThatFits(.unspecified).width > left }
        let text = subviews[0].sizeThatFits(ProposedViewSize(width: below ? width : left, height: nil))
        let end = below ? subviews[1].sizeThatFits(ProposedViewSize(width: width, height: nil)) : ideal
        return Plan(below: below, text: text, end: end, height: below ? text.height + belowGap + end.height : max(text.height, end.height))
    }

    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        let end = subviews[1].sizeThatFits(.unspecified).width
        let width = proposal.width ?? subviews[0].sizeThatFits(.unspecified).width + (end > 0 ? gap + end : 0)
        return CGSize(width: width, height: plan(width, subviews).height)
    }

    func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        let p = plan(bounds.width, subviews)
        subviews[0].place(at: CGPoint(x: bounds.minX, y: p.below ? bounds.minY : bounds.midY - p.text.height / 2), proposal: ProposedViewSize(width: p.text.width, height: nil))
        let x = p.below ? bounds.minX : bounds.maxX - p.end.width
        subviews[1].place(at: CGPoint(x: x, y: p.below ? bounds.maxY - p.end.height : bounds.midY - p.end.height / 2), proposal: ProposedViewSize(p.end))
        for word in subviews.dropFirst(2) { word.place(at: bounds.origin, proposal: .zero) }
    }
}

/// Divisor da lista dividida (`border-top: 1px` entre os itens): 1 pt, e não o fio de 1 pixel do `Divider`.
public struct MfpListDivider: View {
    public init() {}
    public var body: some View { Rectangle().fill(MfpColor.borderDefault).frame(height: 1).accessibilityHidden(true) }
}

extension View {
    /// Caixa da lista dividida (`mfp-list--divided`): fundo de superfície, raio lg e borda de 1 pt por fora dos itens
    /// (o conteúdo fica 1 pt para dentro, como no CSS).
    public func mfpDividedList() -> some View {
        padding(1)
            .background(MfpColor.bgSurface, in: .rect(cornerRadius: MfpRadius.lg))
            .clipShape(.rect(cornerRadius: MfpRadius.lg))
            .overlay { RoundedRectangle(cornerRadius: MfpRadius.lg).strokeBorder(MfpColor.borderDefault) }
    }
}

/// Chevron of the ListItem (`M9 6l6 6-6 6`, 2 pt stroke, 20 pt), as the prototypes draw it.
public struct MfpChevron: View {
    var back = false
    public init(back: Bool = false) { self.back = back }
    public var body: some View {
        StrokeGlyph(back ? "M15 6l-6 6 6 6" : "M9 6l6 6-6 6").frame(width: back ? 22 : 20, height: back ? 22 : 20).accessibilityHidden(true)
    }
}

/// Leading icon tile of a ListItem: 44 pt, radius-md, `bg-subtle` (or the module pair), 22 pt glyph.
public struct MfpListItemIcon: View {
    let path: String
    let module: MfpModule?
    public init(path: String, module: MfpModule? = nil) { self.path = path; self.module = module }
    public var body: some View {
        StrokeGlyph(path)
            .frame(width: 22, height: 22)
            .foregroundStyle(module?.foreground ?? MfpColor.textPrimary)
            .frame(width: 44, height: 44)
            .background(module?.background ?? MfpColor.bgSubtle, in: .rect(cornerRadius: MfpRadius.md))
            .accessibilityHidden(true)
    }
}

// MARK: - ProgressBar

/// Barra de progresso: determinada (8 pt; 12 pt no grande) ou indeterminada, com rótulo sempre visível. Acima de
/// 100 % a barra fica cheia e o texto diz o excedente. Com Reduzir Movimento, a indeterminada fica estática.
public struct MfpProgressBar: View {
    let label: String
    let value: Double?
    let large: Bool
    let module: MfpModule?
    let showLabel: Bool
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var phase: CGFloat = -0.4
    private var thin = false

    /// 6 pt, beside other bars ("Cobertura do dia").
    public func thinner() -> Self { var c = self; c.thin = true; return c }

    public init(_ label: String, value: Double? = nil, large: Bool = false, module: MfpModule? = nil, showLabel: Bool = true) {
        self.label = label; self.value = value; self.large = large; self.module = module; self.showLabel = showLabel
    }

    public var body: some View {
        let height: CGFloat = large ? 12 : thin ? 6 : 8
        let fill = module?.foreground ?? MfpColor.progressFill
        VStack(alignment: .leading, spacing: MfpSpace.s1) {
            GeometryReader { geo in
                ZStack(alignment: .leading) {
                    Capsule().fill(MfpColor.progressTrack)
                    if let value {
                        Capsule().fill(fill).frame(width: geo.size.width * min(max(value, 0), 1))
                    } else if reduceMotion {
                        Capsule().fill(fill).frame(width: geo.size.width * 0.4)
                    } else {
                        Capsule().fill(fill).frame(width: geo.size.width * 0.4).offset(x: geo.size.width * phase)
                            .onAppear { withAnimation(.linear(duration: 1.4).repeatForever(autoreverses: false)) { phase = 1 } }
                    }
                }
                .clipShape(.capsule)
            }
            .frame(height: height)
            if showLabel { Text(label).font(MfpFont.meta).foregroundStyle(MfpColor.textSecondary) }
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(label)
        .accessibilityValue(value.map { "\(Int(($0 * 100).rounded())) %" } ?? "")
        .accessibilityAddTraits(value == nil ? .updatesFrequently : [])
    }
}

/// Barra de macros: segmentos proporcionais com 2 pt entre eles, cores fixas dos macros e legenda abaixo.
public struct MfpMacroBar: View {
    public enum Kind: Sendable { case protein, carbs, fat
        var color: Color { switch self { case .protein: MfpColor.macroProteina; case .carbs: MfpColor.macroCarboidrato; case .fat: MfpColor.macroGordura } }
    }
    public struct Macro: Sendable, Hashable { public let kind: Kind; public let label: String; public let grams: Double
        public init(_ kind: Kind, label: String, grams: Double) { self.kind = kind; self.label = label; self.grams = grams } }
    let macros: [Macro]
    let label: String

    public init(_ macros: [Macro], label: String) { self.macros = macros; self.label = label }

    public var body: some View {
        let total = max(macros.reduce(0) { $0 + $1.grams }, 1)
        VStack(alignment: .leading, spacing: MfpSpace.s2) {
            GeometryReader { geo in
                HStack(spacing: 2) {
                    ForEach(macros, id: \.self) { m in
                        Rectangle().fill(m.kind.color).frame(width: max((geo.size.width - CGFloat(macros.count - 1) * 2) * m.grams / total, 0))
                    }
                }
            }
            .frame(height: 10)
            .clipShape(.capsule)
            HStack(spacing: MfpSpace.s3) {
                ForEach(macros, id: \.self) { m in
                    HStack(spacing: 4) { Circle().fill(m.kind.color).frame(width: 8, height: 8); Text("\(m.label) \(Int(m.grams.rounded())) g") }
                        .font(MfpFont.meta).foregroundStyle(MfpColor.textSecondary)
                }
            }
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(label)
        .accessibilityValue(macros.map { "\($0.label) \(Int($0.grams.rounded())) g" }.joined(separator: ", "))
    }
}

// MARK: - Screen

/// Corpo de uma tela, como nos protótipos (`mfp-screen__body`): rolagem com 8/16/24 pt (margens de 24 pt em largura
/// regular), coluna de leitura (`maxWidth`: 560 de formulário e lista, 720 de detalhe) e `spacing` entre os blocos
/// (12 nas telas principais, 16 no detalhe, 20 nos formulários). `dock` fica ancorado embaixo, fora da rolagem; com o
/// teclado aberto e pouca altura, vai para o fim da rolagem (`MfpActionPlace`).
public struct MfpScreen<Content: View, Dock: View>: View {
    let maxWidth: CGFloat
    let spacing: CGFloat
    let content: Content
    let dock: Dock
    @Environment(\.horizontalSizeClass) private var sizeClass

    public init(maxWidth: CGFloat = 720, spacing: CGFloat = MfpSpace.s4, @ViewBuilder content: () -> Content,
                @ViewBuilder dock: () -> Dock = { EmptyView() }) {
        self.maxWidth = maxWidth; self.spacing = spacing; self.content = content(); self.dock = dock()
    }

    public var body: some View {
        let margin = sizeClass == .regular ? MfpSpace.s6 : MfpSpace.s4
        ScrollView {
            // The content keeps its place in the tree when the action moves, so the field does not lose the focus.
            VStack(spacing: 0) {
                VStack(alignment: .leading, spacing: spacing) { content }
                    .frame(maxWidth: maxWidth, alignment: .leading)
                    .padding(.horizontal, margin)
                    .padding(.top, MfpSpace.s2)
                    .padding(.bottom, MfpSpace.s6)
                    .frame(maxWidth: .infinity)
                MfpAction(.scrolls) { dock }
            }
        }
        .mfpScrollsWithKeyboard()
        .mfpScrollsToTopOnReselect()
        .safeAreaInset(edge: .bottom, spacing: 0) { MfpAction(.fixed) { dock } }
        .background(MfpColor.bgApp)
    }
}

/// Detail and form screens take the whole height on the phone: the TabBar shows only at the main destinations.
private struct HidesTabBarOnPhone: ViewModifier {
    @Environment(\.horizontalSizeClass) private var sizeClass
    func body(content: Content) -> some View {
        #if os(iOS)
        content.toolbar(sizeClass == .compact ? .hidden : .automatic, for: .tabBar)
        #else
        content
        #endif
    }
}

extension View {
    /// Hides the TabBar on the phone (detail screens), as the approved prototypes do.
    public func mfpHidesTabBarOnPhone() -> some View { modifier(HidesTabBarOnPhone()) }

    /// Detail and form screens: standard (inline) title, as the TopBar mapping for iOS says.
    @ViewBuilder public func mfpInlineTitle() -> some View {
        #if os(iOS)
        navigationBarTitleDisplayMode(.inline)
        #else
        self
        #endif
    }
}

/// Height of the action dock on screen, for the messages of the app, which sit above it (`.mfp-snackbar`).
@MainActor @Observable
public final class MfpDocks {
    private var heights: [UUID: CGFloat] = [:]
    public init() {}
    public var height: CGFloat { heights.values.max() ?? 0 }
    func set(_ id: UUID, _ height: CGFloat?) { if heights[id] != height { heights[id] = height } }

    /// The docks on screen that show what stays above the navigation (`MfpAboveDock`): while one screen gives place to
    /// another there are two, and only the one that came last draws it.
    private var carriers: [UUID] = []
    /// A dock on screen shows it, so the app does not.
    public var carriesAboveNavigation: Bool { !carriers.isEmpty }
    func carries(_ id: UUID) -> Bool { carriers.last == id }
    func setCarrier(_ id: UUID, _ on: Bool) {
        if on, !carriers.contains(id) { carriers.append(id) } else if !on, carriers.contains(id) { carriers.removeAll { $0 == id } }
    }
}

extension EnvironmentValues {
    @Entry public var mfpDocks: MfpDocks?
}

/// Faixa inferior com a ação primária (`mfp-action-dock`): não rola com o conteúdo, degradê de `bg-app` (opaco até
/// 72 % da altura), 12/16 pt de respiro. Em largura compacta o botão ocupa a largura toda; em regular, alinhado ao fim
/// com no mínimo 220 pt.
public struct MfpActionDock<Content: View>: View {
    let content: Content
    @Environment(\.horizontalSizeClass) private var sizeClass
    @Environment(\.mfpDocks) private var docks
    @State private var id = UUID()
    @State private var height: CGFloat = 0
    public init(@ViewBuilder content: () -> Content) { self.content = content() }

    public var body: some View {
        MfpAboveDock { dock(regular: sizeClass == .regular) }
            .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { height = $0; docks?.set(id, $0) }
            // A destination that leaves the screen stays mounted: only the dock on screen counts.
            .onAppear { if height > 0 { docks?.set(id, height) } }
            .onDisappear { docks?.set(id, nil) }
    }

    private func dock(regular: Bool) -> some View {
        HStack(spacing: MfpSpace.s3) {
            if regular { Spacer(minLength: 0) }
            // Regular: o botão (que é de bloco por padrão) fica do tamanho do rótulo, com no mínimo 220 pt (flex: none).
            // `fixedSize` + `frame(minWidth:)` só centralizaria o botão estreito num quadro de 220; o layout propõe a
            // largura final ao próprio botão.
            if regular {
                DockMinWidth(min: 220) { content }.shadow(color: .black.opacity(0.08), radius: 6, y: 2)
            } else {
                content.frame(maxWidth: .infinity).shadow(color: .black.opacity(0.08), radius: 6, y: 2)
            }
        }
        .padding(.horizontal, regular ? MfpSpace.s6 : MfpSpace.s4)
        .padding(.vertical, MfpSpace.s3)
        .background(
            LinearGradient(stops: [.init(color: MfpColor.bgApp.opacity(0), location: 0), .init(color: MfpColor.bgApp, location: 0.28)],
                           startPoint: .top, endPoint: .bottom)
        )
    }
}

/// Largura ideal do conteúdo, com mínimo: mede sem proposta e propõe ao conteúdo `max(min, ideal)`.
private struct DockMinWidth: Layout {
    let min: CGFloat
    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        let ideal = subviews.reduce(CGSize.zero) { acc, v in
            let s = v.sizeThatFits(.unspecified); return CGSize(width: acc.width + s.width, height: Swift.max(acc.height, s.height))
        }
        let w = Swift.max(min, ideal.width)
        let h = subviews.map { $0.sizeThatFits(ProposedViewSize(width: w, height: nil)).height }.max() ?? ideal.height
        return CGSize(width: w, height: h)
    }
    func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        for v in subviews { v.place(at: bounds.origin, proposal: ProposedViewSize(width: bounds.width, height: bounds.height)) }
    }
}

#Preview("Display") {
    ScrollView {
        VStack(alignment: .leading, spacing: 12) {
            HStack { MfpAvatar("Ana", tone: 1); MfpAvatar("Bia", tone: 2, size: .large); MfpAvatar("", size: .large, placeholder: true)
                MfpAvatarStack([.init(id: "1", name: "Ana"), .init(id: "2", name: "Bia"), .init(id: "3", name: "Caio"), .init(id: "4", name: "Duda"), .init(id: "5", name: "Eva")], label: "5 pessoas") }
            HStack { MfpBadge("Ativo", tone: .success); MfpBadge("Pendente", tone: .warning); MfpBadge("Alimentação", module: .alimentacao) }
            MfpListItem("Ana", meta: "Administradora", divided: false, chevron: true) { MfpAvatar("Ana") }
            MfpListItem("Selecionada", divided: false, selected: true)
            MfpProgressBar("62 % da meta de proteína", value: 0.62)
            MfpProgressBar("Carregando cardápio")
            MfpMacroBar([.init(.protein, label: "Proteína", grams: 120), .init(.carbs, label: "Carboidrato", grams: 200), .init(.fat, label: "Gordura", grams: 60)], label: "Macros do dia")
        }
        .padding()
    }
    .background(MfpColor.bgApp)
}

// MARK: - Cluster

/// `mfp-cluster`: itens lado a lado que quebram linha quando falta espaço (`spacing` na horizontal e na vertical),
/// como as ações do perfil no painel de detalhe da lista-detalhe. Cada item fica no tamanho ideal, até a largura do
/// contêiner: o item mais largo que ele quebra o texto por dentro (DIV-2040), como um selo de alérgeno de nome comprido.
public struct MfpCluster: Layout {
    let spacing: CGFloat
    let lineSpacing: CGFloat
    /// `lineSpacing`: between the lines, when it is not the one between the items (`gap: 6px 14px`).
    public init(spacing: CGFloat = MfpSpace.s2, lineSpacing: CGFloat? = nil) { self.spacing = spacing; self.lineSpacing = lineSpacing ?? spacing }

    private func rows(_ width: CGFloat, _ subviews: Subviews) -> [[(Int, CGSize)]] {
        var rows: [[(Int, CGSize)]] = [[]]
        var x: CGFloat = 0
        for (i, view) in subviews.enumerated() {
            let ideal = view.sizeThatFits(.unspecified)
            let size = ideal.width > width ? view.sizeThatFits(ProposedViewSize(width: width, height: nil)) : ideal
            if x > 0 && x + size.width > width { rows.append([]); x = 0 }
            rows[rows.count - 1].append((i, size))
            x += size.width + spacing
        }
        return rows
    }

    public func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        let width = proposal.width ?? .infinity
        let rs = rows(width, subviews)
        let height = rs.map { $0.map(\.1.height).max() ?? 0 }.reduce(0, +) + lineSpacing * CGFloat(max(rs.count - 1, 0))
        let used = rs.map { r in r.map(\.1.width).reduce(0, +) + spacing * CGFloat(max(r.count - 1, 0)) }.max() ?? 0
        return CGSize(width: proposal.width ?? used, height: height)
    }

    public func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        var y = bounds.minY
        for row in rows(bounds.width, subviews) {
            var x = bounds.minX
            let h = row.map(\.1.height).max() ?? 0
            for (i, size) in row {
                subviews[i].place(at: CGPoint(x: x, y: y + (h - size.height) / 2), proposal: ProposedViewSize(size))
                x += size.width + spacing
            }
            y += h + lineSpacing
        }
    }
}

private struct MfpInlineButtonsKey: EnvironmentKey { static let defaultValue = false }

extension EnvironmentValues {
    /// Botões no tamanho do rótulo em vez de `mfp-button--block` (ações num `MfpCluster`).
    public var mfpInlineButtons: Bool {
        get { self[MfpInlineButtonsKey.self] }
        set { self[MfpInlineButtonsKey.self] = newValue }
    }
}
