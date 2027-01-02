import MFPDesignSystem
import SwiftUI

// Peças de tela compartilhadas pelas telas de Treinos que não são componentes do design system: os traços do
// protótipo usados só em Saúde, o cabeçalho das telas raiz e o estado vazio com a ilustração do módulo.

enum HealthGlyph {
    static let back = "M15 6l-6 6 6 6"
    static let filters = "M4 6h16M7 12h10M10 18h4"
    static let done = "M8 12.5l3 3 5-6M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0"
    static let search = "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14M21 21l-4.3-4.3"
    static let info = "M12 11v5M12 8v.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0"
    static let clock = "M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0"
    static let dumbbell = "M6.5 8v8M17.5 8v8M3.5 10v4M20.5 10v4M6.5 12h11"
    static let barbell = "M5 7v10M8 8v8M16 8v8M19 7v10M2.5 12h19"
    static let more = "M5 12h.01M12 12h.01M19 12h.01"
    static let handle = "M9 6h.01M9 12h.01M9 18h.01M15 6h.01M15 12h.01M15 18h.01"
    static let sound = "M5 9v6h4l5 4V5L9 9zM17 9a4 4 0 0 1 0 6"
    static let plus = "M12 5v14M5 12h14"
    static let minus = "M5 12h14"
    static let minusCircle = "M8 12h8M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0"
    static let body = "M12 3a2.2 2.2 0 1 1 0 4.4A2.2 2.2 0 0 1 12 3M8 9h8l-1 6h-6zM9 15l-1 6M15 15l1 6M8 9l-3 5M16 9l3 5"
    static let machine = "M5 21V4M19 21V4M5 8h14M9 8v7h6V8M9 15v6"
    static let person = "M12 3.5a2 2 0 1 1 0 4 2 2 0 0 1 0-4M12 8.5v6.5M7.5 11h9M9 21l3-6 3 6"
    static let link = "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"
    static let edit = "M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4"
    static let swap = "M4 8h13l-3-3M20 16H7l3 3"
    static let up = "M12 19V5M6 11l6-6 6 6"
    static let down = "M12 5v14M6 13l6 6 6-6"
    static let keep = "M5 12h14"
    static let superset = "M8 7h8a4 4 0 0 1 0 8M16 17H8a4 4 0 0 1 0-8"
    static let play = "M8 5l11 7-11 7z"
    static let pause = "M9 5v14M15 5v14"
    static let trash = "M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"
    static let close = "M6 6l12 12M18 6L6 18"
    static let chart = "M4 20V10M10 20V4M16 20v-7M22 20H2"
    static let note = "M5 4h14v16H5zM9 9h6M9 13h6M9 17h3"
    static let star = "M12 3.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.8l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"
    static let check = "M5 12.5l4.5 4.5L19 7"
    static let pulse = "M3 12h4l2-6 4 12 2-6h6"
    static let copy = "M8 8h11v11H8zM5 16V5h11"
    static let archive = "M3 4h18v4H3zM5 8v12h14V8M10 12h4"
    static let list = "M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"
    static let skip = "M6 6l8 6-8 6zM18 6v12"
    static let skipChip = "M5 5l9 7-9 7zM19 5v14"
    static let bell = "M6 17V11a6 6 0 0 1 12 0v6l1.5 2h-15zM10 21h4"
    static let wifiOff = "M2 9a15 15 0 0 1 20 0M5.5 12.5a10 10 0 0 1 13 0M9 16a5 5 0 0 1 6 0M12 19.5h.01M3 3l18 18"
    static let external = "M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"
    static let cable = "M6 3v18M6 5h10M16 5v6M14 11h4v3h-4z"
}

/// Cabeçalho das telas raiz de Saúde: TopBar grande (sobretítulo "Saúde", título da seção) e o seletor de seção.
struct HealthHeader<Actions: View>: View {
    let overline: String
    let title: String
    let actions: Actions
    init(overline: String, title: String, @ViewBuilder actions: () -> Actions) {
        self.overline = overline; self.title = title; self.actions = actions()
    }
    var body: some View {
        MfpTopBar(title, overline: overline, large: true, actions: { actions })
    }
}

/// `mfp-empty-state` com a ilustração do módulo Saúde (ícone de traço de 40 pt num círculo de 96 pt).
struct HealthEmptyState<Actions: View>: View {
    let title: String
    let message: String?
    let glyph: String
    let actions: Actions
    init(_ title: String, message: String? = nil, glyph: String, @ViewBuilder actions: () -> Actions = { EmptyView() }) {
        self.title = title; self.message = message; self.glyph = glyph; self.actions = actions()
    }
    var body: some View {
        VStack(spacing: MfpSpace.s3) {
            MfpStrokeIcon(glyph, size: 40, lineWidth: 40 / 12).foregroundStyle(MfpColor.moduleSaudeFg)
                .frame(width: 96, height: 96).background(MfpColor.moduleSaudeBg, in: .circle)
            MfpParagraph(title, .serif, size: 20, style: .title3, lineHeight: 1.25, alignment: .center)
                .padding(.top, MfpSpace.s2)
                .accessibilityAddTraits(.isHeader)
            if let message { MfpParagraph(message, size: 15, lineHeight: 1.5, color: MfpColor.textSecondary, alignment: .center) }
            if Actions.self != EmptyView.self {
                VStack(spacing: MfpSpace.s2) { actions }.frame(maxWidth: 320).padding(.top, MfpSpace.s2)
            }
        }
        // .mfp-empty-state é border-box: max-width 400 inclui os 24 de padding dos lados.
        .frame(maxWidth: 400 - 2 * MfpSpace.s6)
        .padding(.vertical, MfpSpace.s8)
        .padding(.horizontal, MfpSpace.s6)
        .frame(maxWidth: .infinity)
    }
}

/// Mapa muscular de Treinos sobre o `MfpMuscleMap`: converte os grupos do domínio (corpo inteiro e cardio não têm
/// região no desenho) e monta o rótulo de acessibilidade e a legenda com os nomes do catálogo.
enum WorkoutMuscles {
    static func mfp(_ g: MuscleGroup) -> MfpMuscle? {
        switch g {
        case .chest: .chest
        case .back: .back
        case .lowerBack: .lowerBack
        case .shoulders: .shoulders
        case .biceps: .biceps
        case .triceps: .triceps
        case .forearms: .forearms
        case .abs: .abs
        case .glutes: .glutes
        case .quadriceps: .quadriceps
        case .hamstrings: .hamstrings
        case .calves: .calves
        case .fullBody, .cardio: nil
        }
    }

    /// Nomes em minúsculas; a legenda usa a lista corrida com vírgulas como o protótipo, o rótulo usa "e" no fim.
    static func names(_ groups: [MuscleGroup], list: Bool = false) -> String {
        let n = groups.map { MuscleNames.name($0).lowercased(with: Fmt.locale) }
        return list ? Fmt.list(n) : n.joined(separator: ", ")
    }

    static func map<P: Collection<MuscleGroup>, S: Collection<MuscleGroup>>(primary: P, secondary: S) -> MfpMuscleMap {
        let p = primary.sorted { $0.rawValue < $1.rawValue }, s = secondary.sorted { $0.rawValue < $1.rawValue }
        var parts: [String] = []
        if !p.isEmpty { parts.append(T.exercisesPrimaryList(names(p, list: true))) }
        if !s.isEmpty { parts.append(T.exercisesSecondaryList(names(s, list: true))) }
        return MfpMuscleMap(primary: Set(p.compactMap(mfp)), secondary: Set(s.compactMap(mfp)),
                            frontCaption: T.healthMapFront, backCaption: T.healthMapBack, label: parts.joined(separator: ". "))
    }
}

/// Largura das telas de Treinos como nos protótipos: o conteúdo fica em até 720 pt, centralizado, com a margem do
/// tamanho (16 no compact, 24 a partir do medium); a TopBar acompanha a mesma coluna.
enum HealthPage {
    static let content: CGFloat = 720
    static func margin(_ sizeClass: UserInterfaceSizeClass?) -> CGFloat { sizeClass == .regular ? MfpSpace.s6 : MfpSpace.s4 }
}

extension View {
    func healthPageTop(_ sizeClass: UserInterfaceSizeClass?) -> some View {
        frame(maxWidth: HealthPage.content + 2 * HealthPage.margin(sizeClass)).frame(maxWidth: .infinity)
    }
}

/// Camada apresentada (folha sobre a tela inteira) que volta a ler o modelo a cada mudança: o conteúdo é montado no
/// `body` daqui, então a troca de folha (ações → séries) aparece sem reapresentar.
struct LiveLayer<Content: View>: View {
    let content: () -> Content
    var body: some View { content() }
}

extension View {
    /// Teclado numérico com vírgula nos campos de carga; no de tempo, o que tem ":" (só no iOS).
    @ViewBuilder func decimalKeyboard(time: Bool = false) -> some View {
        #if os(iOS)
        keyboardType(time ? .numbersAndPunctuation : .decimalPad)
        #else
        self
        #endif
    }
}

/// Ação de uma folha de Treinos como o protótipo a desenha: `mfp-list-item` em cartão (ícone em quadro de 44, título
/// 16/700, meta 13), um embaixo do outro com 8 pt entre eles. `danger` pinta o quadro do ícone em `danger`.
struct HealthActionRow: View {
    let glyph: String
    let title: String
    var meta: String?
    var danger = false
    let action: () -> Void
    @MfpLargeTextOnPhone private var largeText
    var body: some View {
        // `mfp-list-item` em cartão, com o ícone na caixa `mfp-list-item__icon` (44 × 44, `bg-subtle`, desenho de 22,
        // DIV-067). A ação de risco pinta o rótulo em `danger-fg` e a caixa em `danger-bg` com o ícone em `danger-fg`.
        let tint = danger ? MfpColor.dangerFg : MfpColor.textPrimary
        Button(action: action) {
            HStack(spacing: MfpSpace.s3) {
                MfpStrokeIcon(glyph, size: 22, lineWidth: 22 / 12)
                    .foregroundStyle(tint)
                    .frame(width: 44, height: 44)
                    .background(danger ? MfpColor.dangerBg : MfpColor.bgSubtle, in: .rect(cornerRadius: MfpRadius.md))
                    .accessibilityHidden(true)
                VStack(alignment: .leading, spacing: 2) {
                    Text(title).font(MfpFont.sans(16, .body, .bold)).foregroundStyle(tint).lineLimit(largeText ? nil : 1)
                    if let meta {
                        Text(meta.replacingOccurrences(of: " · ", with: "\u{00A0}· ")).font(MfpFont.meta)
                            .foregroundStyle(MfpColor.textSecondary).mfpLineHeight(1.4, size: 13)
                    }
                }
                .frame(maxWidth: .infinity, alignment: .leading)
            }
            .padding(.horizontal, 15).padding(.vertical, 11)
            .frame(minHeight: 64)
            .background(MfpColor.bgSurface, in: .rect(cornerRadius: MfpRadius.lg))
            .overlay { RoundedRectangle(cornerRadius: MfpRadius.lg).strokeBorder(MfpColor.borderDefault, lineWidth: 1) }
            .contentShape(.rect)
            .accessibilityElement(children: .combine)
        }
        .buttonStyle(.plain)
    }
}

/// Duas colunas em proporção (`grid-template-columns: <ratio>fr 1fr`), alinhadas no topo.
struct RatioColumns: Layout {
    var ratio: CGFloat
    var spacing: CGFloat
    /// Lines the columns up by their bottoms (fields whose labels take a different number of lines).
    var bottom = false
    private func widths(_ total: CGFloat) -> (CGFloat, CGFloat) {
        let free = max(0, total - spacing)
        return (free * ratio / (ratio + 1), free / (ratio + 1))
    }
    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        guard subviews.count == 2, let total = proposal.width else { return .zero }
        let (a, b) = widths(total)
        let h = max(subviews[0].sizeThatFits(.init(width: a, height: nil)).height, subviews[1].sizeThatFits(.init(width: b, height: nil)).height)
        return CGSize(width: total, height: h)
    }
    func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        guard subviews.count == 2 else { return }
        let (a, b) = widths(bounds.width)
        let y = bottom ? bounds.maxY : bounds.minY
        let anchor: UnitPoint = bottom ? .bottomLeading : .topLeading
        subviews[0].place(at: CGPoint(x: bounds.minX, y: y), anchor: anchor, proposal: .init(width: a, height: nil))
        subviews[1].place(at: CGPoint(x: bounds.minX + a + spacing, y: y), anchor: anchor, proposal: .init(width: b, height: nil))
    }
}

/// What a screen of Treinos shows when it could not be read (`MfpLoadError`), with "Tentar de novo" when asking again may help.
struct WorkoutsNotRead: View {
    var onRetry: (@MainActor () async -> Void)?

    var body: some View {
        MfpLoadError(offline: T.dataOfflineAction, retry: T.commonRetry, onRetry: onRetry) {
            if let onRetry {
                HealthEmptyState(T.workoutsError, glyph: HealthGlyph.wifiOff) { MfpButton(T.commonRetry, fullWidth: false) { Task { await onRetry() } } }
            } else {
                HealthEmptyState(T.workoutsError, glyph: HealthGlyph.wifiOff)
            }
        }
    }
}
