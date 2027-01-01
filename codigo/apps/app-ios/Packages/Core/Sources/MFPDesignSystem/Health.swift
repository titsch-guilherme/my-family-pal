import SwiftUI

// Componentes do design system usados pelas telas de Saúde (módulo 03): Chip, StepProgress, SetRow, RestTimer,
// MuscleMap e MuscleLegend, StatGroup, ProgressChart, a Sheet `contained` e o campo de busca. Medidas do CSS aprovado
// (05-design/design-system/componentes/mfp-components.css) e das specs 11-especificacoes/00-design-system/<C>/app-ios.md.
// O SegmentedControl é o `MfpSectionNav` (Navigation.swift). Os textos chegam prontos de quem usa (sem texto fixo aqui).

/// Ícone de traço do protótipo (viewBox 24, `stroke-linecap/linejoin: round`), no tamanho pedido.
public struct MfpStrokeIcon: View {
    let path: String
    let size: CGFloat
    let lineWidth: CGFloat
    public init(_ path: String, size: CGFloat = 24, lineWidth: CGFloat = 2) { self.path = path; self.size = size; self.lineWidth = lineWidth }
    public var body: some View {
        SVGPathShape(path)
            .stroke(style: StrokeStyle(lineWidth: lineWidth * 24 / size, lineCap: .round, lineJoin: .round))
            .frame(width: 24, height: 24)
            .scaleEffect(size / 24)
            .frame(width: size, height: size)
            .accessibilityHidden(true)
    }
}

// MARK: - Chip

/// `mfp-chip`: pílula de 40 pt (alvo de 48), borda 1.5 `border-strong`, 14 pt 500; marcada em `action-secondary` com
/// borda `action-primary` e o check de 16 pt (ou o conteúdo à esquerda, como o avatar do membro). `check: false` marca só
/// pelo preenchimento, como os filtros de Alimentação (`.mfp-nutri-chips .mfp-chip__check { display: none }`).
/// Desabilitada (`.disabled`): texto `text-disabled` em `bg-subtle` com a borda tracejada.
public struct MfpChip<Leading: View>: View {
    @Environment(\.isEnabled) private var isEnabled
    let label: String
    let selected: Bool
    let check: Bool
    let leading: Leading
    let action: () -> Void
    public init(_ label: String, selected: Bool = false, check: Bool = true, action: @escaping () -> Void, @ViewBuilder leading: () -> Leading) {
        self.label = label; self.selected = selected; self.check = check; self.action = action; self.leading = leading()
    }
    public var body: some View {
        Button(action: action) {
            HStack(spacing: 6) {
                if selected && check && Leading.self == EmptyView.self { MfpStrokeIcon(MfpGlyph.check, size: 16, lineWidth: 2.5) }
                leading
                Text(label).font(MfpFont.sans(14, .subheadline, selected ? .bold : .medium)).lineLimit(1)
            }
            .foregroundStyle(!isEnabled ? MfpColor.textDisabled : selected ? MfpColor.actionSecondaryFg : MfpColor.textPrimary)
            // Na CSS a borda de 1.5 soma à largura (padding 16 + borda); aqui a borda é interna, então entra no padding.
            .padding(.horizontal, MfpSpace.s4 + 1.5)
            .frame(minHeight: 40)
            .background {
                // Pílula desenhada como retângulo de cantos circulares (o `Capsule` com borda sai com traços retos nas
                // pontas na renderização das capturas).
                RoundedRectangle(cornerRadius: 999, style: .circular).fill(!isEnabled ? MfpColor.bgSubtle : selected ? MfpColor.actionSecondaryBg : MfpColor.bgSurface)
                    .overlay { RoundedRectangle(cornerRadius: 999, style: .circular).strokeBorder(selected && isEnabled ? MfpColor.actionPrimaryBg : MfpColor.borderStrong, style: StrokeStyle(lineWidth: 1.5, dash: isEnabled ? [] : [4.5, 3])) }
            }
            .fixedSize()
            .contentShape(.capsule)
        }
        .buttonStyle(MfpChipButtonStyle())
        .accessibilityAddTraits(selected ? [.isSelected, .isButton] : .isButton)
    }
}

/// Como o `.plain`, sem o esmaecimento que ele soma às cores de desabilitado do componente.
private struct MfpChipButtonStyle: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label.opacity(configuration.isPressed ? 0.75 : 1)
    }
}

public extension MfpChip where Leading == EmptyView {
    init(_ label: String, selected: Bool = false, check: Bool = true, action: @escaping () -> Void) {
        self.init(label, selected: selected, check: check, action: action) { EmptyView() }
    }
}

/// `mfp-chip--removable`: a filter already chosen, shown outside the filters panel. The whole chip is one button that takes
/// the filter off, read as `removeLabel` ("Tirar o filtro Costas"); the × is decorative.
public struct MfpRemovableChip: View {
    let label: String
    let removeLabel: String
    let action: () -> Void
    public init(_ label: String, removeLabel: String, action: @escaping () -> Void) {
        self.label = label; self.removeLabel = removeLabel; self.action = action
    }
    public var body: some View {
        Button(action: action) {
            HStack(spacing: 6) {
                Text(label).font(MfpFont.sans(14, .subheadline, .bold)).lineLimit(1)
                MfpStrokeIcon("M7 7l10 10M17 7 7 17", size: 16, lineWidth: 2.5).frame(width: 24, height: 24)
            }
            .foregroundStyle(MfpColor.actionSecondaryFg)
            // 16 before the label and 8 after the ×, inside the 1.5 border.
            .padding(.leading, 17.5).padding(.trailing, 9.5)
            .frame(minHeight: 40)
            .background {
                RoundedRectangle(cornerRadius: 999, style: .circular).fill(MfpColor.actionSecondaryBg)
                    .overlay { RoundedRectangle(cornerRadius: 999, style: .circular).strokeBorder(MfpColor.actionPrimaryBg, lineWidth: 1.5) }
            }
            .fixedSize()
            .contentShape(.capsule)
        }
        .buttonStyle(.plain)
        .accessibilityLabel(removeLabel)
    }
}

/// Avatar de 22 pt dentro do chip de membro (tom do `MfpAvatar`).
public struct MfpMiniAvatar: View {
    let name: String
    let tone: Int
    public init(_ name: String, tone: Int) { self.name = name; self.tone = tone }
    public var body: some View {
        let i = (max(tone, 1) - 1) % 4
        Text(MfpAvatar.initial(name))
            .font(MfpFont.sans(11, .caption2, .bold))
            .foregroundStyle([MfpColor.avatar1Fg, MfpColor.avatar2Fg, MfpColor.avatar3Fg, MfpColor.avatar4Fg][i])
            .frame(width: 22, height: 22)
            .background([MfpColor.avatar1Bg, MfpColor.avatar2Bg, MfpColor.avatar3Bg, MfpColor.avatar4Bg][i], in: .circle)
            .accessibilityHidden(true)
    }
}

// MARK: - Sheet contained e busca

/// `mfp-field--leading` com o rótulo só para leitores de tela (busca).
public struct MfpSearchField: View {
    let label: String
    @Binding var text: String
    let placeholder: String
    let showsIcon: Bool
    @FocusState private var focused: Bool
    /// `showsIcon: false`: a plain field under its own visible label.
    public init(_ label: String, text: Binding<String>, placeholder: String, showsIcon: Bool = true) {
        self.label = label; _text = text; self.placeholder = placeholder; self.showsIcon = showsIcon
    }
    public var body: some View {
        HStack(spacing: MfpSpace.s2) {
            if showsIcon { MfpStrokeIcon(MfpGlyph.search, size: 20).foregroundStyle(MfpColor.textSecondary) }
            // mfp-field__input::placeholder: text-secondary, as MfpField.
            TextField("", text: $text, prompt: Text(placeholder).foregroundStyle(MfpColor.textSecondary))
                .font(MfpFont.body).foregroundStyle(MfpColor.textPrimary)
                .focused($focused)
                .submitLabel(.search)
                .accessibilityLabel(label)
        }
        .padding(.horizontal, 14)
        .frame(minHeight: 48)
        .background(MfpColor.bgSurface, in: .rect(cornerRadius: MfpRadius.md))
        .overlay { RoundedRectangle(cornerRadius: MfpRadius.md).strokeBorder(focused ? MfpColor.borderFocus : MfpColor.borderControl, lineWidth: focused ? 2 : 1) }
    }
}

// MARK: - StepProgress

/// `mfp-step-progress`: um traço por etapa (feita em `success-fg`, atual de 6 pt em `action-primary`, pulada tracejada),
/// alvo de toque de 24 pt de altura, legenda 12/500 embaixo.
public struct MfpStepProgress: View {
    /// `--partial`: com registro e não concluído (metade `success-fg`, metade trilho).
    public enum Step: Sendable { case done, current, pending, skipped, partial }
    /// `.ex-nav`: "Exercício anterior" e "Próximo exercício" dos dois lados do rótulo, sem gesto (RF-SAU-EXECUCAO-005 C05).
    public struct Nav {
        let previous: String, next: String
        let onPrevious: (() -> Void)?, onNext: (() -> Void)?
        public init(previous: String, next: String, onPrevious: (() -> Void)?, onNext: (() -> Void)?) {
            self.previous = previous; self.next = next; self.onPrevious = onPrevious; self.onNext = onNext
        }
    }
    /// `--summary`: a última página, o resumo da sessão (24 pt, contornada); o toque chama `onSelect(steps.count)`.
    public struct Summary {
        let label: String, current: Bool, enabled: Bool
        public init(label: String, current: Bool, enabled: Bool) { self.label = label; self.current = current; self.enabled = enabled }
    }
    let steps: [(Step, String)]
    /// Nil: only the bars, with the label and the arrows in `MfpStepNav`, in another place.
    let label: String?
    let nav: Nav?
    let summary: Summary?
    let onSelect: (Int) -> Void
    public init(steps: [(Step, String)], label: String?, nav: Nav? = nil, summary: Summary? = nil, onSelect: @escaping (Int) -> Void = { _ in }) {
        self.steps = steps; self.label = label; self.nav = nav; self.summary = summary; self.onSelect = onSelect
    }
    public var body: some View {
        VStack(alignment: .leading, spacing: 2) {
            if !steps.isEmpty || summary != nil {
                HStack(spacing: 4) {
                    ForEach(Array(steps.enumerated()), id: \.offset) { i, s in
                        Button { onSelect(i) } label: { bar(s.0).frame(maxWidth: .infinity, minHeight: 24).contentShape(.rect) }
                            .buttonStyle(.plain)
                            .accessibilityLabel(s.1)
                    }
                    if let summary {
                        Button { onSelect(steps.count) } label: {
                            Group {
                                if summary.current { Capsule().fill(MfpColor.actionPrimaryBg).frame(height: 6) }
                                else { Capsule().strokeBorder(MfpColor.borderStrong, lineWidth: 1).frame(height: 6) }
                            }
                            .frame(width: 24).frame(minHeight: 24).contentShape(.rect)
                        }
                        .buttonStyle(.plain)
                        .disabled(!summary.enabled)
                        .accessibilityLabel(summary.label)
                    }
                }
            }
            if let nav {
                MfpStepNav(label ?? "", nav: nav)
            } else if let label {
                Text(label).font(MfpFont.sans(12, .caption, .medium)).foregroundStyle(MfpColor.textSecondary)
            }
        }
    }
    @ViewBuilder private func bar(_ s: Step) -> some View {
        switch s {
        case .done: Capsule().fill(MfpColor.successFg).frame(height: 4)
        case .current: Capsule().fill(MfpColor.actionPrimaryBg).frame(height: 6)
        case .pending: Capsule().fill(MfpColor.progressTrack).frame(height: 4)
        case .partial:
            Capsule().fill(MfpColor.progressTrack).frame(height: 4).overlay(alignment: .leading) {
                GeometryReader { g in Rectangle().fill(MfpColor.successFg).frame(width: g.size.width / 2) }
            }.clipShape(.capsule)
        case .skipped:
            Capsule().fill(.clear).frame(height: 4).overlay {
                GeometryReader { g in
                    HStack(spacing: 3) { ForEach(0..<Int(g.size.width / 7) + 1, id: \.self) { _ in Rectangle().fill(MfpColor.borderStrong).frame(width: 4) } }
                }.clipShape(.capsule)
            }
        }
    }
}

/// The label between "Exercício anterior" and "Próximo exercício": under the bars, or in the top bar with the phone on its side.
public struct MfpStepNav: View {
    let label: String
    let nav: MfpStepProgress.Nav
    public init(_ label: String, nav: MfpStepProgress.Nav) { self.label = label; self.nav = nav }
    public var body: some View {
        HStack(spacing: 4) {
            arrow("M15 6l-6 6 6 6", nav.previous, nav.onPrevious)
            Text(label).font(MfpFont.sans(12, .caption, .medium)).foregroundStyle(MfpColor.textSecondary)
                .frame(maxWidth: .infinity)
            arrow("M9 6l6 6-6 6", nav.next, nav.onNext)
        }
    }
    private func arrow(_ glyph: String, _ label: String, _ action: (() -> Void)?) -> some View {
        // Sem destino (o primeiro exercício), a seta fica desabilitada mas sem o fundo do IconButton desabilitado,
        // como no StepProgress do protótipo (ExecucaoTreino `pesoCorporal`).
        Group {
            if let action {
                Button { action() } label: { MfpStrokeIcon(glyph) }.buttonStyle(.mfpIcon())
            } else {
                Button {} label: { MfpStrokeIcon(glyph) }
                    .buttonStyle(.plain)
                    .foregroundStyle(MfpColor.textPrimary)
                    .frame(width: 44, height: 44)
                    .disabled(true)
            }
        }
        .opacity(action == nil ? 0.4 : 1)
        .accessibilityLabel(label)
    }
}

// MARK: - SetRow

/// Uma linha de `mfp-set-table`: número, carga (opcional), repetições e o check de 44 pt; a atual em `action-secondary`
/// com a barra de 4 pt à esquerda e os valores em campos; a feita com o check em `success`.
public struct MfpSetRow: View {
    public enum State: Sendable { case done, current, pending }
    /// The fields of the current row, typed by the person (RF-SAU-EXECUCAO-002). The number pads have no return key, so
    /// "Próximo" stands on the keyboard over the load and goes to the repetitions, the last field, which has no bar
    /// (RN-SAU-EXECUCAO-004). `onSubmit`, the main action of the row, answers a return key.
    public struct Editor {
        let load: Binding<String>?
        let reps: Binding<String>
        let focus: FocusState<MfpSetField?>.Binding
        let decimalReps: Bool
        /// The value is a time ("1:30"): the keyboard has the colon and a return key.
        let time: Bool
        let reader: MfpReaderSpot.Focus?
        let onSubmit: () -> Void
        public init(load: Binding<String>?, reps: Binding<String>, focus: FocusState<MfpSetField?>.Binding, decimalReps: Bool = false, time: Bool = false,
                    reader: MfpReaderSpot.Focus? = nil, onSubmit: @escaping () -> Void) {
            self.reader = reader
            self.load = load; self.reps = reps; self.focus = focus; self.decimalReps = decimalReps; self.time = time
            self.onSubmit = onSubmit
        }
    }
    let index: Int
    let state: State
    let load: String?
    let reps: String
    let hint: String?
    let recordLabel: String?
    /// `nil`: nothing to log in this row, as in a workout not started yet (RF-SAU-EXECUCAO-001 C05).
    let checkLabel: String?
    let loadLabel: String
    let repsLabel: String
    /// Nil while the clock of the set runs: the row only shows its target (RF-SAU-EXECUCAO-016).
    let onCheck: (() -> Void)?
    let editor: Editor?
    /// The values of a set already done open its correction (RF-SAU-EXECUCAO-002 C07).
    let editLabel: String
    let onEdit: (() -> Void)?
    /// With the phone on its side, a set already done takes only the 44 pt of its check.
    let low: Bool
    public init(index: Int, state: State, load: String?, reps: String, hint: String? = nil, recordLabel: String? = nil,
                checkLabel: String?, loadLabel: String = "", repsLabel: String = "", editor: Editor? = nil, editLabel: String = "",
                low: Bool = false, onEdit: (() -> Void)? = nil, onCheck: (() -> Void)?) {
        self.low = low
        self.editLabel = editLabel; self.onEdit = onEdit
        self.index = index; self.state = state; self.load = load; self.reps = reps; self.hint = hint; self.recordLabel = recordLabel
        self.checkLabel = checkLabel; self.loadLabel = loadLabel; self.repsLabel = repsLabel; self.onCheck = onCheck; self.editor = editor
    }

    public var body: some View {
        HStack(spacing: 8) {
            Text("\(index)").font(MfpFont.sans(15, .subheadline, .bold)).foregroundStyle(MfpColor.textPrimary).mfpSetColumn()
            HStack(spacing: 8) {
                if let load { cell(load, hint: hint, label: loadLabel, record: nil, field: .load) }
                cell(reps, hint: nil, label: repsLabel, record: recordLabel, field: .reps)
            }
            .overlay {
                if state == .done, let onEdit {
                    // Not a Button: it would also fire at the end of a swipe that starts on the row (the next exercise).
                    Color.clear.contentShape(.rect).onTapGesture(perform: onEdit)
                        .accessibilityElement().accessibilityLabel(editLabel).accessibilityAddTraits(.isButton)
                        .accessibilityAction(.default, onEdit)
                }
            }
            if let checkLabel {
                Group {
                    if let onCheck { Button(action: onCheck) { check }.buttonStyle(.plain) } else { check }
                }
                .frame(width: 48)
                .accessibilityLabel(checkLabel)
            } else {
                Color.clear.frame(width: 48, height: 1).accessibilityHidden(true)
            }
        }
        .padding(.horizontal, MfpSpace.s4)
        .frame(minHeight: low && state == .done ? 44 : 56)
        .background(state == .current ? MfpColor.actionSecondaryBg : .clear)
        .overlay(alignment: .leading) {
            if state == .current { UnevenRoundedRectangle(bottomTrailingRadius: 4, topTrailingRadius: 4).fill(MfpColor.actionPrimaryBg).frame(width: 4).padding(.vertical, 8) }
        }
        .overlay(alignment: .top) { Rectangle().fill(MfpColor.borderDefault).frame(height: 1) }
    }

    private var check: some View {
        MfpStrokeIcon(MfpGlyph.check, size: 22)
            .foregroundStyle(state == .done ? MfpColor.successFg : state == .current ? MfpColor.actionPrimaryBg : MfpColor.textDisabled)
            .frame(width: 44, height: 44)
            .background(state == .done ? MfpColor.successBg : .clear, in: .circle)
            .overlay { if state != .done { Circle().strokeBorder(state == .current ? MfpColor.actionPrimaryBg : MfpColor.borderStrong, lineWidth: 1.5) } }
            // The inside of an open circle draws nothing: without this only the icon and the ring answer the touch (DIV-2391).
            .contentShape(.rect)
    }

    private func cell(_ value: String, hint: String?, label: String, record: String?, field: MfpSetField) -> some View {
        let across = low && state == .done
        return (across ? AnyLayout(HStackLayout(spacing: 10)) : AnyLayout(VStackLayout(alignment: .leading, spacing: 2))) {
            if state == .current, let editor, let text = field == .load ? editor.load : editor.reps {
                SetInput(text: text, field: field, focus: editor.focus, decimal: field == .load || editor.decimalReps, time: field == .reps && editor.time, label: label,
                         onSubmit: editor.onSubmit)
                    .mfpReader(editor.reader, at: .field)
            } else if state == .current, onCheck != nil {
                Text(value).font(MfpFont.sans(20, .title3, .semibold)).monospacedDigit().foregroundStyle(MfpColor.textPrimary)
                    .padding(.horizontal, 8).frame(maxWidth: 96, minHeight: 40, alignment: .leading)
                    .background(MfpColor.bgSurface, in: .rect(cornerRadius: MfpRadius.sm))
                    .overlay(RoundedRectangle(cornerRadius: MfpRadius.sm).strokeBorder(MfpColor.borderControl, lineWidth: 1.5))
                    .accessibilityLabel(label).accessibilityValue(value)
            } else {
                Text(value).font(MfpFont.sans(20, .title3, .medium)).monospacedDigit()
                    .foregroundStyle(state == .pending ? MfpColor.textSecondary : MfpColor.textPrimary)
                    .accessibilityLabel(state == .current ? "\(label), \(value)" : value)
            }
            if let hint { Text(hint).font(MfpFont.sans(12, .caption)).foregroundStyle(MfpColor.textSecondary) }
            if let record {
                HStack(spacing: 4) { MfpStrokeIcon(MfpGlyph.star, size: 12); Text(record) }
                    .font(MfpFont.sans(11, .caption2, .bold)).foregroundStyle(MfpColor.accentFg)
                    .padding(.horizontal, 8).padding(.vertical, 2).background(MfpColor.accentBg, in: .capsule)
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }
}

/// The column of the number of the set, headed "Série": it grows with the text, or the word breaks at 200% (DIV-2416).
private struct SetColumn: ViewModifier {
    let width: CGFloat
    /// The 12 pt of the header; the word takes 2.55 times it.
    @ScaledMetric(relativeTo: .caption) private var header: CGFloat = 12
    func body(content: Content) -> some View { content.frame(width: max(width, header * 2.6), alignment: .leading) }
}

extension View {
    /// For the header and for the number of every row, so that they stay in line.
    public func mfpSetColumn(_ width: CGFloat = 44) -> some View { modifier(SetColumn(width: width)) }
}

/// The fields of the current set row.
public enum MfpSetField: Hashable, Sendable { case load, reps }

/// A value of the current set, typed with the number pad; the bar over the load goes to the repetitions.
private struct SetInput: View {
    @Binding var text: String
    let field: MfpSetField
    let focus: FocusState<MfpSetField?>.Binding
    let decimal: Bool
    let time: Bool
    let label: String
    let onSubmit: () -> Void

    var body: some View {
        TextField("", text: $text)
            .font(MfpFont.sans(20, .title3, .semibold)).monospacedDigit().foregroundStyle(MfpColor.textPrimary)
            #if os(iOS)
            .keyboardType(time ? .numbersAndPunctuation : decimal ? .decimalPad : .numberPad)
            #endif
            .submitLabel(.done)
            .onSubmit(onSubmit)
            .focused(focus, equals: field)
            .padding(.horizontal, 8).frame(maxWidth: 96, minHeight: 40, alignment: .leading)
            .background(MfpColor.bgSurface, in: .rect(cornerRadius: MfpRadius.sm))
            .overlay(RoundedRectangle(cornerRadius: MfpRadius.sm)
                .strokeBorder(focus.wrappedValue == field ? MfpColor.borderFocus : MfpColor.borderControl, lineWidth: focus.wrappedValue == field ? 2 : 1.5))
            .accessibilityLabel(label)
            .mfpKeptInView(focus.wrappedValue == field)
            .mfpNumberPadNext(on: focus.wrappedValue == .load && field == .load) { focus.wrappedValue = .reps }
    }
}

/// The parts of the workout that come and go by themselves, for the screen to know whether the focus of the screen reader is
/// on one of them and to say where it goes next (DIV-2414).
public enum MfpReaderSpot: Hashable, Sendable {
    /// The main action, a field of the current set, and anything of the rest.
    case action, field, rest
    /// Another control, that the screen makes again in another place as the room changes.
    case moved(String)
    public typealias Focus = AccessibilityFocusState<MfpReaderSpot?>.Binding
}

public extension View {
    @ViewBuilder func mfpReader(_ focus: MfpReaderSpot.Focus?, at spot: MfpReaderSpot) -> some View {
        if let focus { accessibilityFocused(focus, equals: spot) } else { self }
    }
}

// MARK: - RestTimer

/// `mfp-rest-timer`: painel de descanso acima da ActionDock (marca), com −/+ e a trilha; `done` em `success`.
public struct MfpRestTimer: View {
    public struct Adjust {
        public let text: String
        public let label: String
        public let action: () -> Void
        /// Ícone de traço 24 × 24 das ações de baixo (`__action`).
        public let icon: String?
        public init(text: String, label: String, icon: String? = nil, action: @escaping () -> Void) {
            self.text = text; self.label = label; self.icon = icon; self.action = action
        }
    }
    let title: String
    let time: String
    let next: String
    let progress: Double
    let done: Bool
    let minus: Adjust?
    let plus: Adjust?
    let accessibilityText: String
    /// One line with the time and this button, while the keyboard is open (RN-APP-TELA-003). The count goes on.
    let oneLine: Bool
    let skip: Adjust?
    /// `--paused`: o tempo parado e mais claro.
    let paused: Bool
    /// `__actions`: "Pausar" ou "Retomar" e "Usar {tempo} sempre", embaixo da barra.
    let actions: [Adjust]
    let reader: MfpReaderSpot.Focus?
    /// The low strip of the phone on its side (DEC-2413): the adjustments and "Pausar", always in the same place, and the time.
    let strip: Bool
    public init(title: String, time: String, next: String, progress: Double, done: Bool, minus: Adjust?, plus: Adjust?, accessibilityText: String,
                oneLine: Bool = false, skip: Adjust? = nil, paused: Bool = false, actions: [Adjust] = [], reader: MfpReaderSpot.Focus? = nil, strip: Bool = false) {
        self.reader = reader; self.strip = strip
        self.oneLine = oneLine; self.skip = skip; self.paused = paused; self.actions = actions
        self.title = title; self.time = time; self.next = next; self.progress = progress; self.done = done
        self.minus = minus; self.plus = plus; self.accessibilityText = accessibilityText
    }
    public var body: some View { if oneLine { line } else if strip { low } else { panel } }

    /// Touching a button moves neither the others nor the height. With a large text a label that does not fit whole goes away,
    /// and the time says it to the screen reader; the time is never cut (SAU-P-57).
    private var low: some View {
        HStack(spacing: 10) {
            if !done {
                if let minus { adjust(minus, height: 44) }
                if let plus { adjust(plus, height: 44) }
                if let first = actions.first { action(first, height: 44) }
            }
            // The time comes 96 pt after the buttons, not at the far edge; large text takes from this space first.
            Spacer(minLength: 0).frame(maxWidth: done ? .infinity : 86).layoutPriority(-1)
            if done {
                HStack(alignment: .firstTextBaseline, spacing: MfpSpace.s3) {
                    lowTitle
                    Text(next).font(MfpFont.sans(13, .footnote)).opacity(0.9).mfpReader(reader, at: .rest)
                    lowTime.layoutPriority(1)
                }
                .lineLimit(1)
            } else {
                ViewThatFits(in: .horizontal) {
                    HStack(alignment: .firstTextBaseline, spacing: MfpSpace.s3) { lowTitle.fixedSize(); lowTime }
                    lowTime.accessibilityLabel("\(title) \(time)")
                }
                .lineLimit(1)
            }
            if !done { Spacer(minLength: 0).layoutPriority(-1) }
        }
        .foregroundStyle(done ? MfpColor.successFg : MfpColor.textOnBrand)
        .padding(.horizontal, MfpSpace.s4).padding(.vertical, 6)
        .frame(minHeight: 56)
        .background(done ? MfpColor.successBg : MfpColor.bgBrand)
        .accessibilityElement(children: done ? .ignore : .contain)
        .accessibilityLabel(accessibilityText)
        .accessibilityValue(done ? next : "")
        .mfpReader(done ? reader : nil, at: .rest)
    }

    private var lowTitle: some View {
        Text(title.uppercased()).font(MfpFont.sans(12, .caption, .semibold)).tracking(0.96).opacity(0.85).mfpReader(reader, at: .rest)
    }

    private var lowTime: some View {
        Text(time).font(MfpFont.serif(28, .title)).monospacedDigit().opacity(paused ? 0.7 : 1).fixedSize().mfpReader(reader, at: .rest)
    }

    /// `kf-rest` of the TecladoEFolhas prototype: 8/16 pt of padding, label and 24 pt time on one baseline, the pill with 44.
    private var line: some View {
        HStack(spacing: MfpSpace.s3) {
            HStack(alignment: .firstTextBaseline, spacing: MfpSpace.s3) {
                Text(title.uppercased()).font(MfpFont.sans(12, .caption, .semibold)).tracking(0.96).opacity(0.85).mfpReader(reader, at: .rest)
                Text(time).font(MfpFont.serif(24, .title2)).monospacedDigit().mfpReader(reader, at: .rest)
            }
            .lineLimit(1)
            .frame(maxWidth: .infinity, alignment: .leading)
            if !done, let skip { adjust(skip, height: 44) }
        }
        .foregroundStyle(done ? MfpColor.successFg : MfpColor.textOnBrand)
        .padding(.horizontal, MfpSpace.s4).padding(.vertical, MfpSpace.s2)
        .frame(minHeight: 60)
        .background(done ? MfpColor.successBg : MfpColor.bgBrand)
        .accessibilityElement(children: .contain)
        .accessibilityLabel(accessibilityText)
    }

    private var panel: some View {
        VStack(spacing: MfpSpace.s3) {
            HStack(spacing: MfpSpace.s3) {
                if !done, let minus { adjust(minus) } else { Color.clear.frame(width: 64, height: 1) }
                // __label 600 12/1.3, __time 600 48/1.05, __next 13/1.3 com 2 em cima.
                VStack(spacing: 0) {
                    Text(title.uppercased()).font(MfpFont.sans(12, .caption, .semibold)).tracking(0.96).opacity(0.85)
                        .mfpLineHeight(1.3, size: 12).mfpReader(reader, at: .rest)
                    Text(time).font(MfpFont.serif(48, .largeTitle)).monospacedDigit().mfpLineHeight(1.05, size: 48, serif: true)
                        .opacity(paused ? 0.7 : 1).mfpReader(reader, at: .rest)
                    Text(next).font(MfpFont.sans(13, .footnote)).opacity(0.9).mfpLineHeight(1.3, size: 13).padding(.top, 2).mfpReader(reader, at: .rest)
                }
                .frame(maxWidth: .infinity)
                if !done, let plus { adjust(plus) } else { Color.clear.frame(width: 64, height: 1) }
            }
            if !done {
                GeometryReader { g in
                    Capsule().fill(Color.white.opacity(0.25))
                        .overlay(alignment: .leading) { Rectangle().fill(MfpColor.textOnBrand).frame(width: g.size.width * min(max(progress, 0), 1)) }
                        .clipShape(.capsule)
                }
                .frame(height: 4)
                if !actions.isEmpty {
                    HStack(spacing: MfpSpace.s2) { ForEach(actions.indices, id: \.self) { action(actions[$0]) } }
                        .frame(maxWidth: .infinity)
                }
            }
        }
        .foregroundStyle(done ? MfpColor.successFg : MfpColor.textOnBrand)
        .padding(MfpSpace.s4)
        .background(done ? MfpColor.successBg : MfpColor.bgBrand, in: UnevenRoundedRectangle(topLeadingRadius: 20, topTrailingRadius: 20))  // radius-xl
        .shadow(color: .black.opacity(done ? 0 : 0.12), radius: 8, y: -2)
        // With nothing left to tap, one stop that says it all: the screen reader goes to it at the end of the rest.
        .accessibilityElement(children: done ? .ignore : .contain)
        .accessibilityLabel(accessibilityText)
        .accessibilityValue(done ? next : "")
        .mfpReader(done ? reader : nil, at: .rest)
    }
    /// `__action`: pílula de 48 com fundo branco a 16 %, 700 14 e ícone de 18.
    private func action(_ a: Adjust, height: CGFloat = 48) -> some View {
        Button(action: a.action) {
            HStack(spacing: 6) {
                if let icon = a.icon { MfpStrokeIcon(icon, size: 18) }
                Text(a.text).font(MfpFont.sans(14, .subheadline, .bold))
            }
            .padding(.horizontal, 16).frame(minHeight: height)
            .background(Color.white.opacity(0.16), in: .capsule)
            .contentShape(.capsule)
        }
        .buttonStyle(.plain)
        .accessibilityLabel(a.label)
        .mfpReader(reader, at: .rest)
    }

    private func adjust(_ a: Adjust, height: CGFloat = 48) -> some View {
        Button(action: a.action) {
            Text(a.text).font(MfpFont.sans(15, .subheadline, .bold))
                .padding(.horizontal, 12).frame(minWidth: 64, minHeight: height)
                .overlay(RoundedRectangle(cornerRadius: 999, style: .circular).strokeBorder(lineWidth: 1.5))
                .contentShape(.capsule)
        }
        .buttonStyle(.plain)
        .accessibilityLabel(a.label)
        .mfpReader(reader, at: .rest)
    }
}

// MARK: - SetTimer

/// `mfp-set-timer`: the clock of a set done by time, in the place of the rest and never with it. Light on purpose: the
/// rest is dark, and who is on the floor tells them apart from afar.
public struct MfpSetTimer: View {
    let title: String
    let time: String
    let meta: String?
    let progress: Double
    /// `--prep`: taking position, only the seconds, in the secondary tone.
    let preparing: Bool
    let paused: Bool
    /// `--target`: the stopwatch reached its target and goes on.
    let targetReached: Bool
    let accessibilityText: String
    let pause: MfpRestTimer.Adjust?
    let cancel: MfpRestTimer.Adjust
    /// The low strip of the phone on its side, as in the rest.
    let strip: Bool
    @Environment(\.accessibilityReduceMotion) private var still

    public init(title: String, time: String, meta: String?, progress: Double, preparing: Bool, paused: Bool, targetReached: Bool,
                accessibilityText: String, pause: MfpRestTimer.Adjust?, cancel: MfpRestTimer.Adjust, strip: Bool = false) {
        self.strip = strip
        self.title = title; self.time = time; self.meta = meta; self.progress = progress; self.preparing = preparing
        self.paused = paused; self.targetReached = targetReached; self.accessibilityText = accessibilityText
        self.pause = pause; self.cancel = cancel
    }

    public var body: some View { if strip { low } else { panel } }

    private var low: some View {
        HStack(spacing: 10) {
            if let pause { action(pause, quiet: false, height: 44) }
            action(cancel, quiet: true, height: 44)
            Spacer(minLength: 0)
            HStack(alignment: .firstTextBaseline, spacing: MfpSpace.s3) {
                Text(title.uppercased()).font(MfpFont.sans(12, .caption, .semibold)).tracking(0.96).foregroundStyle(MfpColor.textSecondary)
                if let meta {
                    Text(meta).font(MfpFont.sans(13, .footnote, targetReached ? .bold : .medium))
                        .foregroundStyle(targetReached ? MfpColor.successFg : MfpColor.textSecondary)
                }
                Text(time).font(MfpFont.serif(28, .title)).monospacedDigit()
                    .foregroundStyle(preparing || paused ? MfpColor.textSecondary : MfpColor.actionPrimaryBg)
                    .fixedSize().layoutPriority(1)
            }
            .lineLimit(1)
            .accessibilityElement(children: .ignore)
            .accessibilityLabel(accessibilityText)
        }
        .padding(.horizontal, MfpSpace.s4).padding(.vertical, 6)
        .frame(minHeight: 56)
        .background(MfpColor.bgSurface)
        .overlay(alignment: .top) { Rectangle().fill(MfpColor.borderDefault).frame(height: 1) }
        .accessibilityElement(children: .contain)
    }

    private var panel: some View {
        VStack(spacing: MfpSpace.s2) {
            VStack(spacing: MfpSpace.s2) {
                Text(title.uppercased()).font(MfpFont.sans(12, .caption, .semibold)).tracking(0.96).foregroundStyle(MfpColor.textSecondary)
                    .mfpLineHeight(1.3, size: 12)
                Text(time).font(MfpFont.serif(72, .largeTitle)).monospacedDigit().mfpLineHeight(1, size: 72, serif: true)
                    .lineLimit(1).minimumScaleFactor(0.5)
                    .foregroundStyle(preparing || paused ? MfpColor.textSecondary : MfpColor.actionPrimaryBg)
                if let meta {
                    Text(meta).font(MfpFont.sans(14, .subheadline, targetReached ? .bold : .medium)).mfpLineHeight(1.35, size: 14)
                        .foregroundStyle(targetReached ? MfpColor.successFg : MfpColor.textSecondary)
                        .padding(.horizontal, targetReached ? 12 : 0).padding(.vertical, targetReached ? 4 : 0)
                        .background(targetReached ? MfpColor.successBg : .clear, in: .capsule)
                }
            }
            // The digits are not read each second: the screen announces the news.
            .accessibilityElement(children: .ignore)
            .accessibilityLabel(accessibilityText)
            GeometryReader { g in
                Capsule().fill(MfpColor.bgSubtle)
                    .overlay(alignment: .leading) { Capsule().fill(MfpColor.actionPrimaryBg).frame(width: g.size.width * min(max(progress, 0), 1)) }
                    .clipShape(.capsule)
                    .animation(still ? nil : .linear(duration: 0.25), value: progress)
            }
            .frame(height: 8).padding(.top, MfpSpace.s1)
            .accessibilityHidden(true)
            HStack(spacing: MfpSpace.s2) {
                if let pause { action(pause, quiet: false) }
                action(cancel, quiet: true)
            }
        }
        .frame(maxWidth: .infinity)
        .padding(MfpSpace.s4)
        // The shadow belongs to the panel alone: on the whole view it would also outline the digits and the buttons.
        .background { Self.shape.fill(MfpColor.bgSurface).shadow(color: .black.opacity(0.12), radius: 8, y: -2) }
        .overlay { Self.shape.stroke(MfpColor.borderDefault, lineWidth: 1) }
        .accessibilityElement(children: .contain)
    }

    private static let shape = UnevenRoundedRectangle(topLeadingRadius: 20, topTrailingRadius: 20)   // radius-xl

    private func action(_ a: MfpRestTimer.Adjust, quiet: Bool, height: CGFloat = 48) -> some View {
        Button(action: a.action) {
            HStack(spacing: 6) {
                if let icon = a.icon { MfpStrokeIcon(icon, size: 18) }
                Text(a.text).font(MfpFont.sans(14, .subheadline, .bold))
            }
            .foregroundStyle(quiet ? MfpColor.textSecondary : MfpColor.actionSecondaryFg)
            .padding(.horizontal, 16).frame(minHeight: height)
            .background(quiet ? .clear : MfpColor.actionSecondaryBg, in: .capsule)
            .contentShape(.capsule)
        }
        .buttonStyle(.plain)
        .accessibilityLabel(a.label)
    }
}

// MARK: - MuscleMap

/// Grupos musculares do MuscleMap.
public enum MfpMuscle: String, Sendable, CaseIterable {
    case chest, back, lowerBack, shoulders, biceps, triceps, forearms, abs, glutes, quadriceps, hamstrings, calves
}

/// `mfp-muscle-map`: frente e costas em 120 × 256, principal em `module-saude-fg`, auxiliar a 50 % sobre a superfície.
public struct MfpMuscleMap: View {
    let primary: Set<MfpMuscle>
    let secondary: Set<MfpMuscle>
    let front: String
    let back: String
    let label: String
    let width: CGFloat
    public init(primary: Set<MfpMuscle>, secondary: Set<MfpMuscle>, frontCaption: String, backCaption: String, label: String, width: CGFloat = 120) {
        self.primary = primary; self.secondary = secondary; self.front = frontCaption; self.back = backCaption; self.label = label; self.width = width
    }

    private enum Part { case rect(CGFloat, CGFloat, CGFloat, CGFloat, CGFloat), ellipse(CGFloat, CGFloat, CGFloat, CGFloat), path(String) }

    private static let silhouette: [Part] = [
        .ellipse(60, 20, 13, 13), .rect(53, 31, 14, 10, 3), .path("M30 42 Q60 34 90 42 L92 70 L86 128 L34 128 L28 70 Z"),
        .rect(13, 44, 17, 94, 8), .rect(90, 44, 17, 94, 8), .rect(35, 124, 24, 126, 10), .rect(61, 124, 24, 126, 10),
    ]
    private static let frontParts: [(MfpMuscle, Part)] = [
        (.shoulders, .ellipse(31, 50, 10, 9)), (.shoulders, .ellipse(89, 50, 10, 9)),
        (.chest, .rect(37, 47, 22, 22, 7)), (.chest, .rect(61, 47, 22, 22, 7)),
        (.biceps, .rect(15, 62, 13, 32, 6)), (.biceps, .rect(92, 62, 13, 32, 6)),
        (.forearms, .rect(15, 98, 13, 36, 6)), (.forearms, .rect(92, 98, 13, 36, 6)),
        (.abs, .rect(46, 73, 28, 48, 7)),
        (.quadriceps, .rect(37, 134, 20, 58, 9)), (.quadriceps, .rect(63, 134, 20, 58, 9)),
        (.calves, .rect(39, 198, 16, 44, 7)), (.calves, .rect(65, 198, 16, 44, 7)),
    ]
    private static let backParts: [(MfpMuscle, Part)] = [
        (.shoulders, .ellipse(31, 50, 10, 9)), (.shoulders, .ellipse(89, 50, 10, 9)),
        (.back, .path("M42 45 L78 45 L72 68 L48 68 Z")), (.back, .path("M38 56 L50 72 L52 104 L41 98 Z")),
        (.back, .path("M82 56 L70 72 L68 104 L79 98 Z")),
        (.triceps, .rect(15, 60, 13, 34, 6)), (.triceps, .rect(92, 60, 13, 34, 6)),
        (.forearms, .rect(15, 98, 13, 36, 6)), (.forearms, .rect(92, 98, 13, 36, 6)),
        (.lowerBack, .rect(51, 102, 18, 20, 5)),
        (.glutes, .rect(37, 126, 22, 24, 10)), (.glutes, .rect(61, 126, 22, 24, 10)),
        (.hamstrings, .rect(38, 154, 19, 42, 8)), (.hamstrings, .rect(63, 154, 19, 42, 8)),
        (.calves, .rect(39, 200, 16, 42, 8)), (.calves, .rect(65, 200, 16, 42, 8)),
    ]

    public var body: some View {
        HStack(alignment: .top, spacing: MfpSpace.s6) {
            figure(Self.frontParts, caption: front)
            figure(Self.backParts, caption: back)
        }
        .frame(maxWidth: .infinity)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(label)
    }

    private func figure(_ parts: [(MfpMuscle, Part)], caption: String) -> some View {
        VStack(spacing: 4) {
            Canvas { ctx, size in
                let k = size.width / 120
                ctx.scaleBy(x: k, y: k)
                for p in Self.silhouette {
                    let path = Self.shape(p)
                    ctx.fill(path, with: .color(MfpColor.bgSubtle))
                    ctx.stroke(path, with: .color(MfpColor.borderStrong), lineWidth: 1.2)
                }
                for (g, p) in parts {
                    let path = Self.shape(p)
                    let fill: Color = primary.contains(g) ? MfpColor.moduleSaudeFg
                        : secondary.contains(g) ? MfpColor.moduleSaudeFg.opacity(0.5) : MfpColor.borderDefault
                    if secondary.contains(g) && !primary.contains(g) { ctx.fill(path, with: .color(MfpColor.bgSurface)) }
                    ctx.fill(path, with: .color(fill))
                    ctx.stroke(path, with: .color(MfpColor.bgSurface), lineWidth: 1.5)
                }
            }
            .frame(width: width, height: width * 256 / 120)
            Text(caption).font(MfpFont.sans(12, .caption, .medium)).foregroundStyle(MfpColor.textSecondary)
        }
    }

    private static func shape(_ p: Part) -> Path {
        switch p {
        case .rect(let x, let y, let w, let h, let r): Path(roundedRect: CGRect(x: x, y: y, width: w, height: h), cornerRadius: r)
        case .ellipse(let cx, let cy, let rx, let ry): Path(ellipseIn: CGRect(x: cx - rx, y: cy - ry, width: rx * 2, height: ry * 2))
        case .path(let d): SVGPathShape(d).path(in: CGRect(x: 0, y: 0, width: 24, height: 24))
        }
    }
}

/// `mfp-muscle-legend`: quadrado de 12 pt (raio 3) e o texto 13 pt, principal e auxiliar.
public struct MfpMuscleLegend: View {
    let primary: String?
    let secondary: String?
    public init(primary: String?, secondary: String?) { self.primary = primary; self.secondary = secondary }
    public var body: some View {
        HStack(spacing: MfpSpace.s4) {
            if let primary { item(primary, MfpColor.moduleSaudeFg) }
            if let secondary { item(secondary, MfpColor.moduleSaudeFg.opacity(0.5)) }
        }
        .frame(maxWidth: .infinity)
        .font(MfpFont.sans(13, .footnote)).foregroundStyle(MfpColor.textSecondary)
    }
    private func item(_ text: String, _ color: Color) -> some View {
        HStack(spacing: 6) { RoundedRectangle(cornerRadius: 3).fill(color).frame(width: 12, height: 12); Text(text) }
    }
}

// MARK: - StatGroup

/// `mfp-stat-group`: grade de 2 colunas (gap 12) de `mfp-stat` (12 pt de respiro, raio 12, `bg-subtle`; rótulo 12/500,
/// valor Fraunces 22); `accent` em rosé.
public struct MfpStatGroup: View {
    public struct Stat: Identifiable, Sendable {
        public let id: String
        public let label: String
        public let value: String
        public let accent: Bool
        /// Linha de apoio 12/500 em `text-secondary`, 2 pt abaixo do valor (ex.: "faltam 113 dias").
        public let meta: String?
        public init(_ label: String, value: String, accent: Bool = false, meta: String? = nil) {
            self.id = label; self.label = label; self.value = value; self.accent = accent; self.meta = meta
        }
    }
    let stats: [Stat]
    let columns: Int
    public init(_ stats: [Stat], columns: Int = 2) { self.stats = stats; self.columns = columns }
    public var body: some View {
        // Grade de linhas da mesma altura (como o `dl` em grid): cada stat estica até a mais alta da linha, conteúdo no topo.
        let rows = stride(from: 0, to: stats.count, by: max(columns, 1)).map { Array(stats[$0..<min($0 + columns, stats.count)]) }
        Grid(horizontalSpacing: MfpSpace.s3, verticalSpacing: MfpSpace.s3) {
            ForEach(Array(rows.enumerated()), id: \.offset) { _, row in
                GridRow {
                    ForEach(row) { s in tile(s) }
                    ForEach(0..<(columns - row.count), id: \.self) { _ in Color.clear.gridCellUnsizedAxes(.vertical) }
                }
            }
        }
    }

    private func tile(_ s: Stat) -> some View {
                VStack(alignment: .leading, spacing: 2) {
                    Text(s.label).font(MfpFont.sans(12, .caption, .medium)).foregroundStyle(s.accent ? MfpColor.accentFg : MfpColor.textSecondary)
                    // dd: 600 22/1.2 (a linha natural do Fraunces é 1.233).
                    Text(s.value).font(MfpFont.serif(22, .title2)).monospacedDigit().foregroundStyle(s.accent ? MfpColor.accentFg : MfpColor.textPrimary)
                        .mfpLineHeight(1.2, size: 22, serif: true)
                    if let meta = s.meta {
                        // margin 2, 500 12/1.3.
                        Text(meta).font(MfpFont.sans(12, .caption, .medium)).foregroundStyle(MfpColor.textSecondary)
                    }
                }
                .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
                .padding(MfpSpace.s3)
                .background(s.accent ? MfpColor.accentBg : MfpColor.bgSubtle, in: .rect(cornerRadius: MfpRadius.md))
                .accessibilityElement(children: .combine)
    }
}

// MARK: - ProgressChart

/// `mfp-progress-chart`: uma série na cor do módulo Saúde, linha de 2 pt, pontos de 8 (o último de 12) com anel da
/// superfície, alvo tracejado (6 5) com rótulo direto, eixo y à esquerda (11 pt), x embaixo, área de 180 pt.
/// `highlight`: ponto em `accent-fg` (recorde). Os dados e a grade ocupam de 4% a 96% da altura e os pontos vão de 2%
/// a 96% da largura (um ponto só fica no centro). `focus`: ponto em foco com a guia vertical (`__crosshair`) e o
/// balão (`__tooltip`: valor 14/700 e legenda 12 sobre `bg-inverse`, 14 pt acima do ponto).
/// `style: .history` é o gráfico do histórico do exercício (`.bl-chart`): pontos vazados de 8 (anel de 2 pt na cor do
/// módulo, miolo da superfície), o recorde cheio de 10, linha de 2,5, grade tracejada (3 4) nos valores de `grid`,
/// respiro de 10/320 nas pontas e a base em `border-default`.
public struct MfpProgressChart: View {
    public enum Style: Sendable { case standard, history }
    let title: String?
    let trailing: String?
    let values: [Double]
    let xLabels: [String]
    let yLabels: [String]
    let yRange: ClosedRange<Double>
    let target: Double?
    let targetLabel: String?
    let highlight: Int?
    let height: CGFloat
    let label: String
    let style: Style
    let grid: [Double]
    let focus: Int?
    let focusValue: String?
    let focusCaption: String?
    /// Posição de cada ponto no eixo x, de 0 a 1 (eixo de tempo: proporcional à data); `nil` espaça por índice.
    let positions: [Double]?
    public init(title: String? = nil, trailing: String? = nil, values: [Double], positions: [Double]? = nil, xLabels: [String], yLabels: [String],
                yRange: ClosedRange<Double>, target: Double? = nil, targetLabel: String? = nil, highlight: Int? = nil,
                height: CGFloat = 180, label: String, style: Style = .standard, grid: [Double] = [],
                focus: Int? = nil, focusValue: String? = nil, focusCaption: String? = nil) {
        self.title = title; self.trailing = trailing; self.values = values; self.xLabels = xLabels; self.yLabels = yLabels
        self.yRange = yRange; self.target = target; self.targetLabel = targetLabel; self.highlight = highlight; self.height = height; self.label = label
        self.style = style; self.grid = grid
        self.focus = focus; self.focusValue = focusValue; self.focusCaption = focusCaption
        self.positions = positions.flatMap { $0.count == values.count ? $0 : nil }
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            if title != nil || trailing != nil {
                HStack(alignment: .firstTextBaseline, spacing: 8) {
                    if let title { Text(title).font(MfpFont.sans(15, .subheadline, .bold)).foregroundStyle(MfpColor.textPrimary) }
                    Spacer(minLength: 0)
                    if let trailing { Text(trailing).font(MfpFont.sans(13, .footnote)).foregroundStyle(MfpColor.textSecondary) }
                }
                .padding(.bottom, 8)
            }
            HStack(alignment: .top, spacing: 8) {
                if !yLabels.isEmpty {
                    VStack(alignment: .trailing, spacing: 0) {
                        ForEach(Array(yLabels.enumerated()), id: \.offset) { i, l in
                            Text(l).font(MfpFont.sans(11, .caption2)).monospacedDigit().foregroundStyle(MfpColor.textSecondary)
                            if i < yLabels.count - 1 { Spacer(minLength: 0) }
                        }
                    }
                    .frame(height: height)
                }
                VStack(spacing: 4) {
                    plot.frame(height: height)
                    if !xLabels.isEmpty {
                        HStack(spacing: 0) {
                            ForEach(Array(xLabels.enumerated()), id: \.offset) { i, l in
                                Text(l)
                                if i < xLabels.count - 1 { Spacer(minLength: 0) }
                            }
                        }
                        .font(MfpFont.sans(11, .caption2)).foregroundStyle(MfpColor.textSecondary)
                        // Um rótulo só (um registro) fica no início do eixo, como no protótipo, e não no centro.
                        .frame(maxWidth: style == .standard && xLabels.count == 1 ? .infinity : nil, alignment: .leading)
                    }
                }
            }
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(label)
    }

    private func y(_ v: Double, _ h: CGFloat) -> CGFloat {
        let span = max(yRange.upperBound - yRange.lowerBound, 0.0001)
        let f = CGFloat(1 - (v - yRange.lowerBound) / span)
        return style == .history ? h * f : h * (0.04 + 0.92 * f)
    }

    private var plot: some View {
        GeometryReader { g in
            let w = g.size.width, h = g.size.height
            let n = values.count
            let history = style == .history
            let inset: CGFloat = history ? w * 10 / 320 : 0
            let left: CGFloat = history ? inset : w * 0.02, right: CGFloat = history ? inset : w * 0.04
            let pts = values.enumerated().map { i, v in
                let f = positions.map { CGFloat($0[i]) } ?? CGFloat(i) / CGFloat(max(n - 1, 1))
                return n > 1 ? CGPoint(x: left + (w - left - right) * f, y: y(v, h)) : CGPoint(x: w / 2, y: h / 2)
            }
            ZStack(alignment: .topLeading) {
                ForEach(Array(grid.enumerated()), id: \.offset) { _, v in
                    let gy = y(v, h)
                    Path { p in p.move(to: CGPoint(x: 0, y: gy)); p.addLine(to: CGPoint(x: w, y: gy)) }
                        .stroke(MfpColor.borderDefault, style: StrokeStyle(lineWidth: 1, dash: [3, 4]))
                }
                if yLabels.count > 1 {
                    ForEach(0..<yLabels.count, id: \.self) { i in
                        Path { p in
                            let f = CGFloat(i) / CGFloat(yLabels.count - 1), yy = history ? h * f : h * (0.04 + 0.92 * f)
                            p.move(to: CGPoint(x: 0, y: yy)); p.addLine(to: CGPoint(x: w, y: yy)) }
                            .stroke(MfpColor.borderDefault, lineWidth: 1)
                    }
                }
                if let focus, pts.indices.contains(focus) {
                    let fx = pts[focus].x
                    Path { p in p.move(to: CGPoint(x: fx, y: 0)); p.addLine(to: CGPoint(x: fx, y: h)) }
                        .stroke(MfpColor.borderStrong, lineWidth: 1)
                }
                if let target {
                    let ty = y(target, h)
                    Path { p in p.move(to: CGPoint(x: 0, y: ty)); p.addLine(to: CGPoint(x: w, y: ty)) }
                        .stroke(MfpColor.textSecondary, style: StrokeStyle(lineWidth: 1.5, dash: [6, 5]))
                    if let targetLabel {
                        Text(targetLabel).font(MfpFont.sans(12, .caption, .semibold)).foregroundStyle(MfpColor.textSecondary)
                            .padding(.horizontal, 4).background(MfpColor.bgSurface, in: .rect(cornerRadius: MfpRadius.sm))
                            .fixedSize()
                            .frame(width: w, alignment: .trailing)
                            // Rótulo acima da linha; com o alvo no topo do gráfico, logo abaixo dela.
                            .offset(y: ty >= 20 ? ty - 20 : ty + 4)
                    }
                }
                Path { p in
                    guard let first = pts.first else { return }
                    p.move(to: first)
                    for q in pts.dropFirst() { p.addLine(to: q) }
                }
                .stroke(MfpColor.moduleSaudeFg, style: StrokeStyle(lineWidth: history ? 2.5 : 2, lineCap: .round, lineJoin: .round))
                if history {
                    ForEach(Array(pts.enumerated()), id: \.offset) { i, q in
                        let record = i == highlight
                        Circle().fill(record ? MfpColor.accentFg : MfpColor.bgSurface)
                            .overlay { Circle().stroke(record ? MfpColor.accentFg : MfpColor.moduleSaudeFg, lineWidth: 2) }
                            .frame(width: record ? 10 : 8, height: record ? 10 : 8)
                            .position(q)
                    }
                } else {
                ForEach(Array(pts.enumerated()), id: \.offset) { i, q in
                    let big = i == n - 1 || i == highlight
                    let d: CGFloat = big ? 12 : 8
                    Circle().fill(i == highlight ? MfpColor.accentFg : MfpColor.moduleSaudeFg)
                        .frame(width: d, height: d)
                        .background(Circle().fill(MfpColor.bgSurface).padding(-2))
                        .position(q)
                }
                }
                if let focus, pts.indices.contains(focus), focusValue != nil || focusCaption != nil {
                    VStack(alignment: .leading, spacing: 0) {
                        if let focusValue { Text(focusValue).font(MfpFont.sans(14, .subheadline, .bold)).monospacedDigit() }
                        if let focusCaption { Text(focusCaption).font(MfpFont.sans(12, .caption)) }
                    }
                    .foregroundStyle(MfpColor.textInverse)
                    .padding(.vertical, 6).padding(.horizontal, 10)
                    .background(MfpColor.bgInverse, in: .rect(cornerRadius: MfpRadius.md))
                    .shadow(color: .black.opacity(0.12), radius: 6, y: 2)
                    .fixedSize()
                    .alignmentGuide(.leading) { d in d.width / 2 - pts[focus].x }
                    .alignmentGuide(.top) { d in d.height + 14 - pts[focus].y }
                }
            }
            .overlay(alignment: .bottom) { Rectangle().fill(history ? MfpColor.borderDefault : MfpColor.borderStrong).frame(height: 1) }
        }
    }
}

extension MfpGlyph {
    public static let star = "M12 3.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.8l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"
    public static let search = "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14M21 21l-4.3-4.3"
    public static let close = "M6 6l12 12M18 6 6 18"
}
