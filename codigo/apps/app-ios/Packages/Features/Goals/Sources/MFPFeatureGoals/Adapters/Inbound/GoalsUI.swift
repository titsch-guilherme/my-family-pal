import Foundation
import MFPDesignSystem
import SwiftUI

// Peças comuns das telas de Objetivos, Progresso e Avaliação corporal, com as medidas dos protótipos aprovados
// (05-design/telas/3-aprovado/saude-e-exercicios: `sx-*` e `proto-center`).

/// Formatação do que as telas mostram (idioma do catálogo de textos).
enum GFmt {
    static var locale: Locale { Locale(identifier: T.portuguese ? "pt_BR" : "en_US") }
    static var catalog: MeasureCatalog { .bundled }

    /// "81,4", "2.000"; `min` casas mínimas.
    static func number(_ v: Double, min: Int = 0) -> String {
        v.formatted(.number.precision(.fractionLength(min...2)).locale(locale))
    }

    /// Número com casas fixas (rótulos do eixo do gráfico).
    static func fixed(_ v: Double, _ digits: Int) -> String {
        v.formatted(.number.precision(.fractionLength(digits)).locale(locale))
    }

    /// Valor de um registro já na unidade mostrada: medidas do catálogo com uma casa ("38,0"), desempenho como veio.
    static func entryNumber(_ v: Double, _ m: MeasureKey) -> String { number(v, min: m.measureId == nil ? 0 : 1) }

    /// The symbol a value kept in `unit` is shown with: "kg", "lb", "cm", "in", "%", "mm" (RN-SAU-PROGRESSO-012).
    static func unit(_ unit: String, _ m: MeasureKey?) -> String {
        switch GoalsFormat.shownUnit(unit, m) {
        case .lb: T.healthUnitLb
        case .in: T.healthUnitIn
        default: unit
        }
    }

    /// "81,4 kg", "14,9%".
    static func withUnit(_ n: String, _ unit: String) -> String { unit == "%" ? n + unit : "\(n) \(unit)" }
    /// A value kept in `unit`, in the unit of whoever uses the app: "81,4 kg", "179,5 lb".
    static func entry(_ v: Double, _ m: MeasureKey, _ unit: String) -> String {
        withUnit(entryNumber(GoalsFormat.shown(v, unit, m), m), Self.unit(unit, m))
    }
    /// The shortest form ("78 kg", "172 lb"); `m` nil keeps the value as it is (a performance goal, or a typed value).
    static func plain(_ v: Double, _ unit: String, _ m: MeasureKey? = nil) -> String {
        withUnit(number(GoalsFormat.shown(v, unit, m)), Self.unit(unit, m))
    }

    /// "31 mar", "10 dez" (en: "Mar 31").
    static func day(_ d: Day) -> String {
        let f = DateFormatter()
        f.locale = locale
        f.timeZone = TimeZone(identifier: "UTC")
        f.dateFormat = T.portuguese ? "d MMM" : "MMM d"
        return f.string(from: d.date).replacingOccurrences(of: ".", with: "")
    }

    /// "7:42" (hora do registro, no fuso das capturas).
    nonisolated(unsafe) static var timeZone: TimeZone = .current
    static func time(_ date: Date) -> String {
        var s = Date.FormatStyle(date: .omitted, time: .shortened).locale(locale)
        s.timeZone = timeZone
        return date.formatted(s)
    }

    static func measureName(_ m: MeasureKey) -> String {
        switch m {
        case .catalog(let id): catalog.measure(id)?.name(portuguese: T.portuguese) ?? id
        case .performance(let n): n
        }
    }

    /// Medida em minúsculas para o nome sugerido do objetivo; em pt-BR com o artigo definido ("a cintura", "o braço
    /// contraído direito"). O catálogo de medidas não traz o gênero: o artigo sai da primeira palavra (terminada em "a",
    /// feminino; em "s", plural).
    static func measurePhrase(_ m: MeasureKey) -> String {
        let name = longName(m).lowercased()
        guard T.portuguese, m.measureId != nil, let first = name.split(separator: " ").first else { return name }
        let fem = first.hasSuffix("a") || first.hasSuffix("as"), plural = first.hasSuffix("s")
        return "\(fem ? "a" : "o")\(plural ? "s" : "") \(name)"
    }

    /// Nome longo da dobra ("Dobra peitoral"); as demais medidas como no catálogo.
    static func longName(_ m: MeasureKey) -> String {
        switch m.measureId {
        case "skinfold-chest": return T.progressSkinfoldChest
        case "skinfold-midaxillary": return T.progressSkinfoldMidaxillary
        case "skinfold-triceps": return T.progressSkinfoldTriceps
        case "skinfold-subscapular": return T.progressSkinfoldSubscapular
        case "skinfold-abdominal": return T.progressSkinfoldAbdominal
        case "skinfold-suprailiac": return T.progressSkinfoldSuprailiac
        case "skinfold-thigh": return T.progressSkinfoldThigh
        default: break
        }
        if let id = m.measureId, let c = catalog.measure(id), c.group == .skinfold {
            return T.progressSkinfoldName(c.name(portuguese: T.portuguese).lowercased())
        }
        return measureName(m)
    }

    /// Tipo do objetivo na linha de detalhe: "Peso", "Cintura", "Desempenho".
    static func typeLabel(_ g: Goal) -> String {
        switch g.type {
        case .bodyWeight: measureName(.bodyWeight)
        case .bodyMeasure: measureName(g.measure)
        case .performance: T.goalsTypePerformance
        }
    }

    static func dateField(_ d: Day?) -> String { d?.iso ?? "" }

    /// Data do campo do DatePicker: a data com mês abreviado do idioma, pelo padrão do sistema (`dMMMy`), sem as
    /// preposições e o ponto da abreviação do pt-BR ("8 dez 2026"; en: "Dec 8, 2026").
    static func fieldDate(_ d: Day) -> String {
        let f = DateFormatter()
        f.locale = locale
        f.timeZone = TimeZone(identifier: "UTC")
        f.dateFormat = DateFormatter.dateFormat(fromTemplate: "dMMMy", options: 0, locale: locale)
        return f.string(from: d.date)
            .replacingOccurrences(of: " de ", with: " ")
            .replacingOccurrences(of: ".", with: "")
    }

    /// "Hoje"/"Ontem" quando o dia é hoje ou ontem (DatePicker: data relativa em 700 antes da data curta).
    static func relativeDay(_ d: Day, today: Day?) -> String? {
        guard let today else { return nil }
        if d == today { return T.goalsDateToday }
        if d == Day(today.date.addingTimeInterval(-86_400), timeZone: TimeZone(identifier: "UTC")!) { return T.goalsDateYesterday }
        return nil
    }
}

// MARK: - Moldura das telas de Saúde

/// Membros da seção Saúde com o tom do avatar na ordem da lista (Você 1, Marina 2, Theo 3...).
struct MemberChips: View {
    let data: MemberHealth
    let select: (String) -> Void
    var body: some View {
        ScrollView(.horizontal, showsIndicators: false) {
            HStack(spacing: MfpSpace.s2) {
                ForEach(Array(data.members.enumerated()), id: \.element.memberId) { i, m in
                    MfpChip(m.memberId == data.viewer.memberId ? T.healthMemberYou : m.displayName,
                            selected: m.memberId == data.member.memberId) { select(m.memberId) } leading: {
                        MfpMiniAvatar(m.displayName, tone: i + 1)
                    }
                }
            }
            .padding(.top, 2).padding(.bottom, 4)
        }
        .scrollClipDisabled()
        .accessibilityElement(children: .contain)
        .accessibilityLabel(T.healthWhoseData)
    }
}

/// Tela de Saúde: TopBar grande centrada (`proto-center`), seções e membros no topo do corpo, conteúdo na coluna de 720
/// pt (560 nos formulários, `proto-form-col`) e a ação principal no dock.
struct HealthPage<Content: View, Dock: View>: View {
    let title: String
    let overline: String
    var onBack: (() -> Void)?
    var onMore: (() -> Void)?
    let sectionNav: AnyView
    let data: MemberHealth?
    let select: (String) -> Void
    var form = false
    /// Entre os blocos do corpo: 16 pt; 10 nos formulários de objetivo (`sx-opt`).
    var spacing: CGFloat = MfpSpace.s4
    /// TopBar grande (h1); a do progresso de um dependente é a normal (h2, uma linha).
    var largeTitle = true
    /// Snackbar logo acima do dock, centrada na área do conteúdo (como no protótipo).
    var snackbar: MfpSnackbarCenter?
    @ViewBuilder let content: () -> Content
    @ViewBuilder let dock: () -> Dock
    @Environment(\.horizontalSizeClass) private var sizeClass
    @State private var width: CGFloat = 0

    var body: some View {
        let regular = sizeClass == .regular
        let margin = regular ? MfpSpace.s6 : MfpSpace.s4
        VStack(spacing: 0) {
            Group {
                if let onMore {
                    MfpTopBar(title, overline: overline, large: largeTitle, backLabel: T.commonBack, onBack: onBack) {
                        Button(action: onMore) { MfpStrokeIcon("M5 12h.01M12 12h.01M19 12h.01", size: 24) }
                            .buttonStyle(.mfpIcon())
                            .accessibilityLabel(T.commonMoreActions)
                    }
                } else {
                    MfpTopBar(title, overline: overline, large: largeTitle, backLabel: T.commonBack, onBack: onBack)
                }
            }
            .frame(maxWidth: 720 + 2 * margin)
            .frame(maxWidth: .infinity)
            ScrollView {
                VStack(alignment: .leading, spacing: MfpSpace.s4) {
                    sectionNav
                    if let data { MemberChips(data: data, select: select) }
                    VStack(alignment: .leading, spacing: spacing) { content() }
                        .frame(maxWidth: form && regular ? 560 : .infinity, alignment: .leading)
                        .frame(maxWidth: .infinity)
                }
                .frame(maxWidth: 720, alignment: .leading)
                .padding(.horizontal, margin)
                .padding(.top, MfpSpace.s2)
                .padding(.bottom, MfpSpace.s6)
                .frame(maxWidth: .infinity)
            }
            .mfpScrollsWithKeyboard()
            .mfpScrollsToTopOnReselect()
            .safeAreaInset(edge: .bottom, spacing: 0) {
                dock()
                    .frame(maxWidth: .infinity)
                    .overlay(alignment: .top) {
                        // `mfp-snackbar` é fixa na janela: centrada nela, não na tela ao lado da navegação (meio rail de
                        // 80 pt ou meia gaveta de 256 pt para a esquerda).
                        if let snackbar {
                            Color.clear.frame(height: 0).frame(maxWidth: .infinity).mfpSnackbar(snackbar)
                                .offset(x: regular ? -(width >= 1100 ? 128 : 40) : 0)
                        }
                    }
            }
        }
        .background(MfpColor.bgApp)
        .onGeometryChange(for: CGFloat.self) { $0.size.width } action: { width = $0 }
    }
}

extension View {
    /// Shows the quick notice of the last action, on arriving or while the screen is open, once (DIV-2186).
    func goalsNotice(_ session: GoalsSession, on snackbar: MfpSnackbarCenter) -> some View {
        func show(_ e: GoalsFlashEvent?) {
            guard let e else { return }
            snackbar.show(MfpSnackbarMessage(flashText(e), error: e == .failed))
            session.flash = nil
        }
        return onChange(of: session.flash) { _, e in show(e) }.onAppear {
            // The notice that came with the screen is already in place (`goalsArrivalNotice`): it is told now, once.
            if let e = session.flash, let placed = snackbar.current, placed.text == flashText(e) {
                snackbar.show(placed)
                session.flash = nil
            } else {
                show(session.flash)
            }
        }
    }
}

/// The notices of a screen that opens, with the pending one already in its place: shown on appearing, it would come from the
/// side while the screen is still being laid out. The notice stays pending until the screen appears, because the parent may
/// build the screen more than once and only the first of its states is kept (DIV-2186).
@MainActor func goalsArrivalNotice(_ session: GoalsSession) -> MfpSnackbarCenter {
    MfpSnackbarCenter(arriving: session.flash.map { MfpSnackbarMessage(flashText($0), error: $0 == .failed) })
}

/// The place of the content while nothing was read: the loading, or the error with "Tentar de novo" (RN-APP-DADOS-007, DIV-2163).
struct GoalsNotRead: View {
    let model: GoalsActionModel

    var body: some View {
        switch model.state {
        case .loading:
            // First load: the skeleton of the list after 300 ms.
            MfpFirstLoad { MfpSkeletonList(label: T.commonLoading) }
        case .failed:
            MfpEmptyState(T.goalsError, tone: .danger) {
                if model.canRetry { MfpButton(T.commonRetry, fullWidth: false) { Task { await model.retry() } } }
            }
            .frame(maxWidth: .infinity)
        default:
            EmptyView()
        }
    }
}

/// `sx-dock`: no celular, o botão ocupa a largura; a partir de 600 pt, alinhado ao fim com no mínimo 280 pt.
struct GoalsDock<Leading: View>: View {
    let title: String
    var disabled = false
    var busy = false
    let action: () -> Void
    @ViewBuilder var leading: () -> Leading
    @Environment(\.horizontalSizeClass) private var sizeClass

    var body: some View {
        MfpAboveDock { dock(regular: sizeClass == .regular) }
    }

    private func dock(regular: Bool) -> some View {
        HStack(spacing: 10) {
            if regular { Spacer(minLength: 0) }
            leading()
            MfpButton(title, busy: busy, large: true, action: action)
                .frame(width: regular ? 280 : nil)
                .disabled(disabled)
        }
        .padding(.horizontal, regular ? MfpSpace.s6 : MfpSpace.s4)
        .padding(.vertical, MfpSpace.s3)
        .background(
            LinearGradient(stops: [.init(color: MfpColor.bgApp.opacity(0), location: 0), .init(color: MfpColor.bgApp, location: 0.28)],
                           startPoint: .top, endPoint: .bottom)
        )
    }
}

extension GoalsDock where Leading == EmptyView {
    init(_ title: String, disabled: Bool = false, busy: Bool = false, action: @escaping () -> Void) {
        self.init(title: title, disabled: disabled, busy: busy, action: action) { EmptyView() }
    }
}

/// `sx-group`: rótulo de grupo 12/700 em maiúsculas, espaçado.
struct GroupLabel: View {
    let text: String
    init(_ text: String) { self.text = text }
    var body: some View {
        Text(text.uppercased(with: GFmt.locale))
            .font(MfpFont.sans(12, .caption, .bold)).tracking(0.72)
            .foregroundStyle(MfpColor.textSecondary)
            .padding(.top, 6)
            .accessibilityAddTraits(.isHeader)
    }
}

/// `mfp-text-overline`: passo do formulário ("PASSO 1 DE 3 · TIPO").
struct StepLabel: View {
    let text: String
    init(_ text: String) { self.text = text }
    var body: some View {
        Text(text.uppercased(with: GFmt.locale))
            .font(MfpFont.sans(12, .caption, .bold)).tracking(0.72)
            .foregroundStyle(MfpColor.textSecondary)
            // As maiúsculas do DM Sans a 12 saem 2 pt abaixo das do navegador na mesma caixa de 15,6 (medido em todos
            // os passos de Objetivos e Avaliação corporal); só o desenho sobe, a caixa fica onde está.
            .offset(y: -2)
    }
}

/// Barra de progresso do módulo com o rótulo de duas pontas (`mfp-progress-label`).
struct GoalProgress: View {
    let label: String
    let percent: Int
    let left: String
    let right: String
    var large = false
    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            MfpProgressBar(label, value: Double(percent) / 100, large: large, module: .saude, showLabel: false)
            HStack(spacing: MfpSpace.s2) {
                Text(left)
                Spacer(minLength: 0)
                Text(right)
            }
            .font(MfpFont.sans(13, .footnote)).foregroundStyle(MfpColor.textSecondary)
        }
    }
}

/// `sx-goal`: cartão de objetivo da lista.
struct GoalCard: View {
    let goal: Goal
    let action: () -> Void

    private var meta: String {
        let type = GFmt.typeLabel(goal)
        switch goal.status {
        case .completed: return T.healthJoinDot(type, T.goalsCompletedOn(goal.statusChangedOn.map(GFmt.day) ?? ""))
        case .archived: return T.healthJoinDot(type, T.goalsArchivedOn(goal.statusChangedOn.map(GFmt.day) ?? ""))
        case .active: return T.healthJoinDot(type, goal.deadline.map { T.goalsDue(GFmt.day($0)) } ?? T.goalsNoDeadline)
        }
    }

    private var right: String {
        switch goal.status {
        case .completed: T.goalsCompletedLower
        case .archived: T.goalsArchivedLower
        case .active: goal.targetReached ? T.goalsTargetReachedLower : T.goalsRemaining(GFmt.plain(goal.remaining, goal.unit, goal.measure))
        }
    }

    private var percent: Int { goal.status == .completed ? 100 : goal.percentComplete }

    var body: some View {
        Button(action: action) {
            VStack(alignment: .leading, spacing: 10) {
                HStack(alignment: .top, spacing: MfpSpace.s2) {
                    VStack(alignment: .leading, spacing: 2) {
                        // Quebra de linha do navegador ("Desempenho · sem / prazo"), sem a do `Text` que evita a última
                        // palavra sozinha.
                        MfpParagraph(goal.title, .sans(.bold), size: 16, style: .body, lineHeight: 1.3)
                        MfpParagraph(meta, size: 13, style: .footnote, lineHeight: 1.35, color: MfpColor.textSecondary)
                    }
                    .fixedSize(horizontal: false, vertical: true)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    // O selo nunca encolhe; título e meta ficam com o resto e quebram linha.
                    Group {
                        switch goal.status {
                        case .completed: MfpBadge(T.goalsCompleted, tone: .success)
                        case .archived: MfpBadge(T.goalsArchived)
                        case .active: if goal.targetReached { MfpBadge(T.goalsTargetReached, tone: .success) }
                        }
                    }
                    .fixedSize()
                }
                HStack(alignment: .firstTextBaseline, spacing: 4) {
                    Text(GFmt.entryNumber(GoalsFormat.shown(goal.currentValue, goal.unit, goal.measure), goal.measure)).font(MfpFont.serif(22, .title2)).monospacedDigit()
                        .foregroundStyle(MfpColor.textPrimary)
                    Text(GFmt.unit(goal.unit, goal.measure)).font(MfpFont.sans(13, .footnote, .medium)).foregroundStyle(MfpColor.textSecondary)
                }
                GoalProgress(label: T.goalsProgressLabel(goal.title, "\(percent)%"), percent: percent,
                             left: T.goalsPercentDone("\(percent)%"), right: right)
            }
            // Na grade, o cartão estica até a altura da linha (`align-items: stretch`) com o conteúdo no topo.
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
            .padding(MfpSpace.s4)
            .background(MfpColor.bgSurface, in: .rect(cornerRadius: MfpRadius.lg))
            .overlay { RoundedRectangle(cornerRadius: MfpRadius.lg).strokeBorder(MfpColor.borderDefault) }
            .contentShape(.rect)
        }
        .buttonStyle(.plain)
    }
}

/// `sx-grid`: uma coluna; duas a partir de 600 pt de área útil, também no `large` (cartões de 354 pt, r12).
struct GoalsGrid<Content: View>: View {
    @ViewBuilder let content: () -> Content
    @Environment(\.horizontalSizeClass) private var sizeClass
    var body: some View {
        if sizeClass == .regular {
            TwoColumnRows(spacing: MfpSpace.s3) { content() }
        } else {
            VStack(spacing: MfpSpace.s3) { content() }
        }
    }
}

/// Duas colunas iguais em que cada linha tem a altura do cartão mais alto e os dois a ocupam (a grade CSS estica os
/// itens da linha).
struct TwoColumnRows: Layout {
    var spacing: CGFloat

    private func rows(_ width: CGFloat, _ subviews: Subviews) -> (column: CGFloat, heights: [CGFloat]) {
        let column = max(0, (width - spacing) / 2)
        let heights = stride(from: 0, to: subviews.count, by: 2).map { i in
            subviews[i..<min(i + 2, subviews.count)].map { $0.sizeThatFits(.init(width: column, height: nil)).height }.max() ?? 0
        }
        return (column, heights)
    }

    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        let width = proposal.width ?? 600
        let r = rows(width, subviews)
        return CGSize(width: width, height: r.heights.reduce(0, +) + spacing * CGFloat(max(0, r.heights.count - 1)))
    }

    func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        let r = rows(bounds.width, subviews)
        var y = bounds.minY
        for (row, h) in r.heights.enumerated() {
            for c in 0..<2 where row * 2 + c < subviews.count {
                subviews[row * 2 + c].place(at: CGPoint(x: bounds.minX + CGFloat(c) * (r.column + spacing), y: y), anchor: .topLeading,
                                            proposal: .init(width: r.column, height: h))
            }
            y += h + spacing
        }
    }
}

/// `sx-split`: duas colunas (3fr 2fr, vão de 16) a partir de 840 pt; uma abaixo disso.
struct SplitColumns<Left: View, Right: View>: View {
    let wide: Bool
    @ViewBuilder let left: () -> Left
    @ViewBuilder let right: () -> Right
    var body: some View {
        if wide {
            RatioColumns(spacing: MfpSpace.s4) {
                VStack(alignment: .leading, spacing: MfpSpace.s4) { left() }
                VStack(alignment: .leading, spacing: MfpSpace.s4) { right() }
            }
        } else {
            VStack(alignment: .leading, spacing: MfpSpace.s4) {
                left()
                right()
            }
        }
    }
}

/// Duas colunas 3:2 alinhadas no topo.
struct RatioColumns: Layout {
    var spacing: CGFloat
    private func widths(_ total: CGFloat) -> (CGFloat, CGFloat) {
        let free = max(0, total - spacing)
        return (free * 3 / 5, free * 2 / 5)
    }
    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        let w = proposal.width ?? 720
        let (a, b) = widths(w)
        let h = max(subviews[0].sizeThatFits(.init(width: a, height: nil)).height,
                    subviews.count > 1 ? subviews[1].sizeThatFits(.init(width: b, height: nil)).height : 0)
        return CGSize(width: w, height: h)
    }
    func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        let (a, b) = widths(bounds.width)
        subviews[0].place(at: bounds.origin, proposal: .init(width: a, height: nil))
        if subviews.count > 1 { subviews[1].place(at: CGPoint(x: bounds.minX + a + spacing, y: bounds.minY), proposal: .init(width: b, height: nil)) }
    }
}

/// Lista dividida de registros/medidas com o valor à direita.
struct ValueRow: View {
    let title: String
    var meta: String?
    var value: String?
    var titleNumeric = false
    let action: (() -> Void)?
    var body: some View {
        let row = MfpListItem(title, meta: meta, divided: true) {
            EmptyView()
        } trailing: {
            if let value {
                Text(value).font(MfpFont.sans(16, .body, .semibold)).monospacedDigit().foregroundStyle(MfpColor.textPrimary)
            }
        }
        if let action {
            Button(action: action) { row }.buttonStyle(.plain)
        } else {
            row
        }
    }
}

struct DividedList<Item: Identifiable, Row: View>: View {
    let items: [Item]
    @ViewBuilder let row: (Item) -> Row
    var body: some View {
        VStack(spacing: 0) {
            ForEach(Array(items.enumerated()), id: \.element.id) { i, item in
                if i > 0 { MfpListDivider() }
                row(item)
            }
        }
        .mfpDividedList()
    }
}

/// Campo do DatePicker (`mfp-date-field__button`): rótulo 13/700 e o botão com a aparência do Field (48 pt, borda,
/// 14 de respiro), a data curta do idioma em 16/1.4 com "Hoje"/"Ontem" em 700 na frente e o ícone de calendário de 20 pt
/// em `text-secondary`, a 10 pt do texto. Tocar abre o calendário do sistema.
struct DateFieldRow: View {
    let label: String
    var optional = false
    @Binding var day: Day?
    var today: Day?
    var error: String?
    /// The calendar glyph of `mfp-date-field__button` (the birth date of AvaliacaoCorporal `perfil` has none).
    var showsIcon = true
    /// Last selectable day (nil: any) and the day the calendar opens on when the field is empty.
    var latest: Day?
    var initial: Day?
    @State private var picking = false

    private var value: AttributedString {
        guard let d = day else { return AttributedString() }
        let date = GFmt.fieldDate(d)
        guard let relative = GFmt.relativeDay(d, today: today) else { return AttributedString(date) }
        var text = AttributedString(T.healthJoinDot(relative, date))
        if let r = text.range(of: relative) { text[r].font = MfpFont.sans(16, .body, .bold) }
        return text
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            HStack(spacing: 4) {
                Text(label).font(MfpFont.label).foregroundStyle(MfpColor.textPrimary)
                if optional { Text(T.commonOptional).font(MfpFont.sans(13, .footnote)).foregroundStyle(MfpColor.textSecondary) }
            }
            HStack(spacing: 10) {
                Text(value).font(MfpFont.body).foregroundStyle(MfpColor.textPrimary)
                    .frame(maxWidth: .infinity, alignment: .leading)
                if showsIcon {
                    MfpStrokeIcon("M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM16 3v4M8 3v4M3 10h18", size: 20, lineWidth: 2)
                        .foregroundStyle(MfpColor.textSecondary)
                }
            }
            .padding(.horizontal, 14)
            .frame(minHeight: 48)
            .background(MfpColor.bgSurface, in: .rect(cornerRadius: MfpRadius.md))
            .overlay {
                RoundedRectangle(cornerRadius: MfpRadius.md)
                    .strokeBorder(error == nil ? MfpColor.borderControl : MfpColor.dangerFg, lineWidth: 1)  // o erro só muda a cor
            }
            .contentShape(.rect)
            .onTapGesture { picking.toggle() }
            // Its own element, never combined from the children: an empty field without the glyph has nothing to combine and
            // would vanish from VoiceOver (DIV-253).
            .accessibilityElement(children: .ignore)
            .accessibilityLabel(label)
            .accessibilityValue(String(value.characters))
            .accessibilityAddTraits(.isButton)
            .accessibilityAction { picking.toggle() }
            if picking {
                DatePicker("", selection: Binding(get: { (day ?? initial ?? today ?? Day(Date())).date }, set: { day = Day($0, timeZone: TimeZone(identifier: "UTC")!) }),
                           in: Date.distantPast...(latest?.date ?? Date.distantFuture), displayedComponents: .date)
                    .datePickerStyle(.graphical)
                    .environment(\.timeZone, TimeZone(identifier: "UTC")!)
            }
            if let error { MfpFieldMessage(error, error: true) }
        }
    }
}

// MARK: - Folha de ações do objetivo

enum GoalAction { case edit, complete, archive, reactivate, delete }

/// Folha "Mais ações" do objetivo (RF-SAU-OBJETIVO-004/-006): título com Fechar; Editar nome, alvo ou prazo; Concluir e
/// Arquivar (ativo) ou Reativar; Excluir. Itens `mfp-list-item` em cartão (64 pt, 700 16, meta 13).
struct GoalActionsSheet: View {
    let goal: Goal
    let onClose: () -> Void
    let onAction: (GoalAction) -> Void
    var body: some View {
        MfpContainedSheet(goal.title, closeLabel: T.commonClose, onDismiss: onClose) {
            VStack(spacing: MfpSpace.s2) {
                item(T.goalsActionEdit, icon: Self.editIcon) { onAction(.edit) }
                if goal.status == .active {
                    item(T.goalsComplete, icon: Self.completeIcon) { onAction(.complete) }
                    item(T.goalsArchive, meta: T.goalsArchiveHelp, icon: Self.archiveIcon) { onAction(.archive) }
                } else {
                    item(T.goalsReactivate, icon: Self.reactivateIcon) { onAction(.reactivate) }
                }
                item(T.commonDelete, icon: Self.deleteIcon, danger: true) { onAction(.delete) }
            }
            .padding(.horizontal, MfpSpace.s5)
            .padding(.top, MfpSpace.s2)
        }
    }

    static let editIcon = "M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4"
    static let completeIcon = "M5 12.5l4.5 4.5L19 7"
    static let archiveIcon = "M5 4h14v16H5zM9 9h6M9 13h6M9 17h3"
    static let reactivateIcon = "M3 12a9 9 0 1 0 3-6.7M3 4v5h5"  // o mesmo desenho do app Android
    static let deleteIcon = "M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"

    /// `mfp-list-item` em cartão: ícone na caixa `__icon` de 44 pt (desenho de 22, `bg-subtle`; excluir em `danger-bg`
    /// com `danger-fg`), vão de 12, título 700 16/1.3 e meta 13/1.4.
    private func item(_ title: String, meta: String? = nil, icon: String, danger: Bool = false, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            HStack(spacing: MfpSpace.s3) {
                MfpStrokeIcon(icon, size: 22, lineWidth: 2)
                    .foregroundStyle(danger ? MfpColor.dangerFg : MfpColor.textPrimary)
                    .frame(width: 44, height: 44)
                    .background(danger ? MfpColor.dangerBg : MfpColor.bgSubtle, in: .rect(cornerRadius: MfpRadius.md))
                VStack(alignment: .leading, spacing: 2) {
                    Text(title).font(MfpFont.sans(16, .body, .bold)).foregroundStyle(danger ? MfpColor.dangerFg : MfpColor.textPrimary)
                        .mfpLineHeight(1.3, size: 16)
                    if let meta { Text(meta).font(MfpFont.meta).foregroundStyle(MfpColor.textSecondary).mfpLineHeight(1.4, size: 13) }
                }
                .frame(maxWidth: .infinity, alignment: .leading)
            }
            // mfp-list-item: 10/14 de respiro dentro da borda de 1.
            .padding(.horizontal, 15).padding(.vertical, 11)
            .frame(minHeight: 64)
            .background(MfpColor.bgSurface, in: .rect(cornerRadius: MfpRadius.lg))
            .overlay { RoundedRectangle(cornerRadius: MfpRadius.lg).strokeBorder(MfpColor.borderDefault) }
            .contentShape(.rect)
        }
        .buttonStyle(.plain)
    }
}
