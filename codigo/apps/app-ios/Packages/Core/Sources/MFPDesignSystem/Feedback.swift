import SwiftUI

// Banner, EmptyState, Field, Sheet e Snackbar (05-design/design-system/componentes/3-aprovado).

// MARK: - Banner

/// Linha flex do CSS (`display: flex`, `flex-shrink: 1`): cada item fica na largura ideal; sem espaço, todos encolhem
/// na proporção da largura ideal e quebram linha (as ações do banner).
struct MfpFlexRow: Layout {
    var spacing: CGFloat
    private func widths(_ proposal: ProposedViewSize, _ subviews: Subviews) -> [CGFloat] {
        let ideal = subviews.map { $0.sizeThatFits(.unspecified).width }
        let sum = ideal.reduce(0, +)
        guard let width = proposal.width, sum > 0 else { return ideal }
        let available = width - spacing * CGFloat(max(subviews.count - 1, 0))
        guard sum > available else { return ideal }
        // Como no CSS, nenhum item encolhe abaixo da palavra mais longa (min-content).
        return zip(subviews, ideal).map { s, w in max(s.sizeThatFits(.init(width: 0, height: nil)).width, w - (sum - available) * w / sum) }
    }
    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        let w = widths(proposal, subviews)
        let h = zip(subviews, w).map { $0.sizeThatFits(.init(width: $1, height: nil)).height }.max() ?? 0
        return CGSize(width: w.reduce(0, +) + spacing * CGFloat(max(subviews.count - 1, 0)), height: h)
    }
    func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        var x = bounds.minX
        for (s, w) in zip(subviews, widths(ProposedViewSize(width: bounds.width, height: nil), subviews)) {
            let h = s.sizeThatFits(.init(width: w, height: nil)).height
            s.place(at: CGPoint(x: x, y: bounds.midY - h / 2), proposal: .init(width: w, height: h))
            x += w + spacing
        }
    }
}

/// Aviso dentro do conteúdo: ícone obrigatório, título opcional na cor do tom, corpo em `text-primary` quando há
/// título, borda de 1 pt com 28 % da cor do tom, cantos de 16 pt, até duas ações e fechar opcional. Anunciado ao
/// aparecer (o erro com prioridade alta).
public struct MfpBanner<Actions: View>: View {
    let title: String?
    let message: String
    let tone: MfpTone
    let onDismiss: (() -> Void)?
    let dismissLabel: String
    let glyph: String?
    let link: (text: String, url: URL)?
    let actions: Actions
    private var tight = false

    /// The body right under the title, without the 2 pt between them (`mfp-banner__body` with
    /// `margin: 0`, as the warnings of the menu).
    public func tightBody() -> Self { var c = self; c.tight = true; return c }

    /// - Parameter glyph: icon of the prototype for this message (`MfpGlyph`: link, clock, lock…); defaults to the
    ///   tone's icon (alert circle for warning and danger, info circle otherwise); `MfpGlyph.none` for the banners the
    ///   prototypes draw without an icon.
    /// - Parameter link: trecho da mensagem que vira link (`mfp-link`, sublinhado), como "Política de privacidade".
    public init(_ message: String, title: String? = nil, tone: MfpTone = .info, glyph: String? = nil, link: (text: String, url: URL)? = nil,
                onDismiss: (() -> Void)? = nil,
                dismissLabel: String = "Fechar aviso", @ViewBuilder actions: () -> Actions = { EmptyView() }) {
        self.message = message; self.title = title; self.tone = tone; self.glyph = glyph; self.link = link; self.onDismiss = onDismiss
        self.dismissLabel = dismissLabel; self.actions = actions()
    }

    private var styledMessage: AttributedString {
        var text = AttributedString(message)
        if let link, let range = text.range(of: link.text) {
            text[range].link = link.url
            text[range].foregroundColor = MfpColor.textLink
            text[range].underlineStyle = .single
        }
        return text
    }

    public var body: some View {
        // mfp-banner: 14/16 pt padding, 12 pt gap, 20 pt icon, title 15/1.4 in the tone colour, body 14/1.5 text-primary.
        HStack(alignment: .top, spacing: MfpSpace.s3) {
            if glyph != MfpGlyph.none {
                StrokeGlyph(glyph ?? (tone == .warning || tone == .danger ? MfpGlyph.alert : MfpGlyph.info))
                    .frame(width: 20, height: 20)
                    .foregroundStyle(tone.foreground).padding(.top, 1).accessibilityHidden(true)
            }
            VStack(alignment: .leading, spacing: tight ? 0 : 2) {
                if let title { Text(title).font(MfpFont.button).foregroundStyle(tone.foreground).mfpLineHeight(1.4, size: 15) }
                Text(styledMessage).font(MfpFont.bodySm).foregroundStyle(MfpColor.textPrimary).mfpLineHeight(1.5, size: 14)
                if Actions.self != EmptyView.self { MfpFlexRow(spacing: MfpSpace.s2) { actions }.padding(.top, tight ? 12 : 10) }
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            .accessibilityElement(children: .combine)
            if let onDismiss {
                // The 44 pt are part of the button: around it, they take the space but only the cross takes the touch.
                Button(action: onDismiss) {
                    Image(systemName: "xmark").font(.system(size: 14, weight: .semibold)).frame(width: 44, height: 44).contentShape(.rect)
                }
                .buttonStyle(.plain).foregroundStyle(tone.foreground)
                .accessibilityLabel(dismissLabel)
                .padding(.top, -12).padding(.trailing, -10)
            }
        }
        .padding(.top, 14).padding(.bottom, tight ? 15 : 14)
        .padding(.horizontal, MfpSpace.s4)
        .background(tone.background, in: .rect(cornerRadius: MfpRadius.lg))
        .overlay { RoundedRectangle(cornerRadius: MfpRadius.lg).strokeBorder(tone.foreground.opacity(0.28)) }
        .onAppear {
            var announcement = AttributedString([title, message].compactMap { $0 }.joined(separator: ". "))
            if tone == .danger { announcement.accessibilitySpeechAnnouncementPriority = .high }
            AccessibilityNotification.Announcement(announcement).post()
        }
    }
}

// MARK: - EmptyState

/// Estado vazio, de erro de tela ou de busca sem resultado: ilustração de 96 pt (ícone de 40 pt no par do módulo ou
/// do tom), título em Fraunces, até duas frases e ações empilhadas (largura máxima 320 pt).
public struct MfpEmptyState<Actions: View>: View {
    let title: String
    let message: String?
    let systemImage: String?
    var glyph: String?
    var inColumn = false
    var columnVertical: CGFloat = MfpSpace.s6
    var details: AnyView?
    let colors: (Color, Color)
    let actions: Actions

    /// Inside a screen column that already has its side margins (AceitarConvite): 24 pt above and below, none on the
    /// sides (`style="padding: var(--mfp-space-6) 0"` in the prototype), so the text uses the column's full width.
    public func inColumn(_ on: Bool = true, vertical: CGFloat = MfpSpace.s6) -> Self { var c = self; c.inColumn = on; c.columnVertical = vertical; return c }

    /// Own content after the message (a second paragraph, a contact), inside the state's column.
    public func details<Details: View>(@ViewBuilder _ content: () -> Details) -> Self { var c = self; c.details = AnyView(content()); return c }

    public init(_ title: String, message: String? = nil, systemImage: String? = nil, tone: MfpTone = .neutral,
                @ViewBuilder actions: () -> Actions = { EmptyView() }) {
        self.title = title; self.message = message; self.systemImage = systemImage
        self.colors = (tone.background, tone.foreground); self.actions = actions()
    }

    /// Same, with a stroke glyph of the prototype (`MfpGlyph`, 40 pt) in the illustration.
    public init(_ title: String, message: String? = nil, glyph: String, tone: MfpTone = .neutral,
                @ViewBuilder actions: () -> Actions = { EmptyView() }) {
        self.init(title, message: message, systemImage: nil, tone: tone, actions: actions)
        self.glyph = glyph
    }

    /// Same, with a stroke glyph of the prototype in the module's colours (`mfp-empty-state--<module>`).
    public init(_ title: String, message: String? = nil, glyph: String, module: MfpModule,
                @ViewBuilder actions: () -> Actions = { EmptyView() }) {
        self.init(title, message: message, systemImage: nil, module: module, actions: actions)
        self.glyph = glyph
    }

    public init(_ title: String, message: String? = nil, systemImage: String? = nil, module: MfpModule,
                @ViewBuilder actions: () -> Actions = { EmptyView() }) {
        self.title = title; self.message = message; self.systemImage = systemImage
        self.colors = (module.background, module.foreground); self.actions = actions()
    }

    public var body: some View {
        VStack(spacing: MfpSpace.s3) {
            if let glyph {
                StrokeGlyph(glyph).frame(width: 40, height: 40).foregroundStyle(colors.1)
                    .frame(width: 96, height: 96).background(colors.0, in: .circle)
                    .accessibilityHidden(true)
            } else if let systemImage {
                Image(systemName: systemImage).font(.system(size: 40)).foregroundStyle(colors.1)
                    .frame(width: 96, height: 96).background(colors.0, in: .circle)
                    .accessibilityHidden(true)
            }
            // mfp-empty-state: title h3 (Fraunces 20), body 15/1.5, actions up to 320 pt; column of 400 pt.
            // MfpParagraph: quebra as linhas como o navegador (o Text evita palavra sozinha na última linha).
            MfpParagraph(title, .serif, size: 20, style: .title3, lineHeight: 1.25, alignment: .center)
                .padding(.top, MfpSpace.s2)
                .accessibilityAddTraits(.isHeader)
            if let message {
                MfpParagraph(message, size: 15, lineHeight: 1.5, color: MfpColor.textSecondary, alignment: .center)
            }
            if let details { details }
            // mfp-empty-state__actions só existe quando há ações (sem ela não sobra o espaço de 12 + 8 pt embaixo).
            if Actions.self != EmptyView.self {
                VStack(spacing: MfpSpace.s2) { actions }.frame(maxWidth: 320).padding(.top, MfpSpace.s2)
            }
        }
        // .mfp-empty-state é border-box (max-width 400 com 24 de padding dos lados): o conteúdo vai até 352 pt.
        .frame(maxWidth: inColumn ? 400 : 400 - 2 * MfpSpace.s6)
        .padding(.vertical, inColumn ? columnVertical : MfpSpace.s8)
        .padding(.horizontal, inColumn ? 0 : MfpSpace.s6)
        .frame(maxWidth: .infinity)
    }
}

// MARK: - Field

/// Tipos de entrada do Field: números usam teclado numérico e a unidade aparece dentro do campo.
/// `password`: hidden characters, no autofill (sign-in of E2E test accounts in the Dev build, ADR-0066).
public enum MfpFieldKind: Sendable { case text, name, integer, decimal, time, email, longText, password }

/// Mensagem abaixo do campo: ajuda em `text-secondary`, ou erro em `danger-fg` com ícone.
public struct MfpFieldMessage: View {
    let text: String
    let error: Bool
    public init(_ text: String, error: Bool = false) { self.text = text; self.error = error }

    public var body: some View {
        // mfp-field__help / __error: 12 pt 500 (caption), 6 pt to the 16 pt alert icon on error.
        HStack(alignment: .top, spacing: 6) {
            if error { StrokeGlyph(MfpGlyph.alert).frame(width: 16, height: 16).padding(.top, 1).accessibilityHidden(true) }
            Text(text).lineSpacing(2)
        }
        .font(MfpFont.caption)
        .foregroundStyle(error ? MfpColor.dangerFg : MfpColor.textSecondary)
    }
}

/// Campo de texto: rótulo sempre visível acima (13 pt 700; o exemplo nunca o substitui), "(opcional)" quando for o
/// caso, 48 pt, cantos de 12 pt, borda `border-control` e foco `border-focus`. O erro substitui a ajuda no mesmo lugar e
/// diz como corrigir. `unit` aparece dentro do campo e entra no nome acessível. Com `onSubmit`, a tecla de retorno
/// dispara a ação principal da tela; sem ele, vai ao próximo campo. O teclado numérico não tem essa tecla: com outro campo
/// depois, uma barra sobre ele mostra "Próximo" (RN-APP-TELA-008).
public struct MfpField: View {
    let label: String
    @Binding var text: String
    let help: String?
    let error: String?
    let placeholder: String?
    let optionalLabel: String?
    let kind: MfpFieldKind
    let unit: String?
    let systemImage: String?
    let maxLength: Int?
    let readOnly: Bool
    /// What VoiceOver says instead of the label, when the short one depends on what is around it ("Marina").
    let spokenLabel: String?
    let startsSelected: Bool
    let onSubmit: (() -> Void)?
    @State private var selection: TextSelection?
    @FocusState private var focused: Bool
    @Environment(\.isEnabled) private var enabled
    @Environment(\.mfpSheetControl) private var sheet

    /// `startsSelected`: the field opens focused with its text selected, so typing replaces a suggestion.
    public init(_ label: String, text: Binding<String>, help: String? = nil, error: String? = nil, placeholder: String? = nil,
                optionalLabel: String? = nil, kind: MfpFieldKind = .text, unit: String? = nil, systemImage: String? = nil,
                maxLength: Int? = nil, readOnly: Bool = false, spokenLabel: String? = nil, startsSelected: Bool = false,
                onSubmit: (() -> Void)? = nil) {
        self.spokenLabel = spokenLabel
        self.label = label; self._text = text; self.help = help; self.error = error; self.placeholder = placeholder
        self.optionalLabel = optionalLabel; self.kind = kind; self.unit = unit; self.systemImage = systemImage
        self.maxLength = maxLength; self.readOnly = readOnly; self.startsSelected = startsSelected; self.onSubmit = onSubmit
    }

    private var border: Color {
        if error != nil { return MfpColor.dangerFg }
        if focused { return MfpColor.borderFocus }
        if !enabled { return MfpColor.borderStrong }
        return readOnly ? MfpColor.borderDefault : MfpColor.borderControl
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            HStack(spacing: 4) {
                Text(label).font(MfpFont.label).foregroundStyle(MfpColor.textPrimary)
                if let optionalLabel { Text(optionalLabel).font(MfpFont.meta).foregroundStyle(MfpColor.textSecondary) }
            }
            .accessibilityHidden(true)
            // Com unidade (`mfp-field--unit`): número alinhado ao fim, algarismos tabulares, unidade à direita.
            HStack(spacing: MfpSpace.s2) {
                if let systemImage { Image(systemName: systemImage).foregroundStyle(MfpColor.textSecondary).accessibilityHidden(true) }
                Group {
                    if kind == .password {
                        SecureField("", text: $text, prompt: placeholder.map { Text($0).foregroundStyle(MfpColor.textSecondary) })
                    } else if startsSelected {
                        TextField("", text: $text, selection: $selection, prompt: placeholder.map { Text($0).foregroundStyle(MfpColor.textSecondary) })
                            .task {
                                focused = true
                                if !text.isEmpty { selection = TextSelection(range: text.startIndex..<text.endIndex) }
                            }
                    } else {
                        TextField("", text: $text, prompt: placeholder.map { Text($0).foregroundStyle(MfpColor.textSecondary) }, axis: kind == .longText ? .vertical : .horizontal)
                    }
                }
                    .lineLimit(kind == .longText ? 3...8 : 1...1)
                    .multilineTextAlignment(unit == nil ? .leading : .trailing)
                    .monospacedDigit()
                    .font(MfpFont.body)
                    .foregroundStyle(enabled ? MfpColor.textPrimary : MfpColor.textDisabled)
                    .focused($focused)
                    .disabled(readOnly)
                    #if canImport(UIKit)
                    .keyboardType(keyboard)
                    .textInputAutocapitalization(kind == .email || kind == .password ? .never : kind == .name ? .words : .sentences)
                    // `.oneTimeCode` on the password keeps the system from offering to save or suggest one.
                    .textContentType(kind == .email ? .emailAddress : kind == .name ? .name : kind == .password ? .oneTimeCode : nil)
                    .autocorrectionDisabled(kind == .email || kind == .password)
                    #endif
                    .onChange(of: text) { previous, next in
                        // Only what the person types counts as unsaved in a sheet, not a value the screen fills in.
                        if focused { sheet?.typed(label, from: previous, to: next) }
                        if let maxLength, next.count > maxLength { text = String(next.prefix(maxLength)) }
                    }
                    // Envio pelo teclado: the return key runs the screen's main action, or goes to the next field (`mfpAdvances`).
                    .onSubmit { onSubmit?() }
                    .accessibilityLabel(spokenLabel ?? unit.map { "\(label), \($0)" } ?? label)
                    .accessibilityHint(error ?? help ?? "")
                // mfp-field--unit: 500 16, 14 pt from the border of 1; the number ends 56 pt from it, or before a unit that large
                // text made wider. In a narrow field the unit shrinks: the HStack offers it half, and the number has the rest.
                if let unit {
                    Text(unit).font(MfpFont.sans(16, .body, .medium)).foregroundStyle(MfpColor.textSecondary)
                        .lineLimit(1).minimumScaleFactor(0.5)
                        .padding(.trailing, 1)
                        .frame(minWidth: 35, alignment: .trailing)
                        .accessibilityHidden(true)
                }
            }
            .padding(.horizontal, 14)
            .padding(.vertical, kind == .longText ? 12 : 0)
            .frame(minHeight: 48)
            .background(readOnly || !enabled ? MfpColor.bgSubtle : MfpColor.bgSurface, in: .rect(cornerRadius: MfpRadius.md))
            // O erro só muda a cor da borda (`.mfp-field--error .mfp-field__input { border-color }`); o foco engrossa.
            .overlay { RoundedRectangle(cornerRadius: MfpRadius.md).strokeBorder(border, lineWidth: focused ? 2 : 1) }
            if let error { MfpFieldMessage(error, error: true) }
            else if let help { MfpFieldMessage(help) }
        }
        .mfpKeptInView(focused, fromTop: kind != .longText)
        .mfpAdvances($focused, numeric: kind == .integer || kind == .decimal, reachable: enabled && !readOnly,
                     submits: onSubmit != nil || kind == .longText)
    }

    #if canImport(UIKit)
    private var keyboard: UIKeyboardType {
        switch kind {
        case .integer: .numberPad
        case .decimal: .decimalPad
        case .time: .numbersAndPunctuation
        case .email: .emailAddress
        default: .default
        }
    }
    #endif
}

// MARK: - Dialog

/// Variant of a Dialog action: text (dismiss), primary or danger (the confirming one, last).
public struct MfpDialogAction {
    let label: String
    let variant: MfpButtonVariant
    let busy: Bool
    let disabled: Bool
    let action: () -> Void
    public init(_ label: String, variant: MfpButtonVariant = .text, busy: Bool = false, disabled: Bool = false, action: @escaping () -> Void) {
        self.label = label; self.variant = variant; self.busy = busy; self.disabled = disabled; self.action = action
    }
}

/// Dialog of the design system (`mfp-dialog`), as the approved prototypes draw it on every platform: scrim
/// (`scrim`) over the whole window, card in `bg-surface-raised` with 28 pt corners, 24 pt padding, 16 pt between parts,
/// `shadow-overlay`, as wide as the window minus 24 pt per side up to 560 pt; optional 28 pt icon (`danger` draws the
/// alert triangle in `danger-fg`), title in Fraunces 20 (h3), then the content (body 15/1.5 `text-secondary`,
/// consequence list or a Field), and the actions aligned to the end, the confirming one last (they wrap when they do
/// not fit). What is taller than the screen scrolls, and the actions stay in sight (RNF-USAB-005, DIV-2476), except where
/// the keyboard leaves no room for the field over them: there they scroll too, as in `MfpScreen`. Tapping the scrim
/// dismisses only non-destructive dialogs.
public struct MfpDialog<Content: View>: View {
    let title: String
    let danger: Bool
    let actions: [MfpDialogAction]
    let onDismiss: (() -> Void)?
    let content: Content
    @Environment(\.colorScheme) private var scheme

    /// `content` has no default: with one, a block after the call would be `onDismiss`, and the dialog would show no content.
    public init(_ title: String, danger: Bool = false, actions: [MfpDialogAction], onDismiss: (() -> Void)? = nil,
                @ViewBuilder content: () -> Content) {
        self.title = title; self.danger = danger; self.actions = actions; self.onDismiss = onDismiss; self.content = content()
    }

    public var body: some View {
        ZStack {
            MfpColor.scrim.ignoresSafeArea()
                .onTapGesture { onDismiss?() }
                .accessibilityHidden(true)
            MfpDialogParts(gap: MfpSpace.s4) {
                ScrollView {
                    VStack(alignment: .leading, spacing: MfpSpace.s4) {
                        if danger {
                            StrokeGlyph(MfpGlyph.warning).frame(width: 28, height: 28).foregroundStyle(MfpColor.dangerFg)
                                .accessibilityHidden(true)
                        }
                        MfpParagraph(title, .serif, size: 20, style: .title3, lineHeight: 1.25)
                            .accessibilityAddTraits(.isHeader)
                        content
                        MfpAction(.scrolls) { row }
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                    // Inside the scroll, so it does not cut the focus ring of a field.
                    .padding(.horizontal, MfpSpace.s6)
                }
                .scrollBounceBehavior(.basedOnSize)
                MfpAction(.fixed) { row.padding(.horizontal, MfpSpace.s6) }
            }
            .padding(.vertical, MfpSpace.s6)
            .frame(maxWidth: 560, alignment: .leading)
            // A sombra vai só na superfície: no `VStack` inteiro ela desenharia sombra também nos cartões e botões de dentro.
            .background {
                RoundedRectangle(cornerRadius: MfpRadius.xl).fill(MfpColor.bgSurfaceRaised)
                    .shadow(color: .black.opacity(scheme == .dark ? 0.6 : 0.16), radius: 12, y: 8)
            }
            .padding(.horizontal, MfpSpace.s6)
            .padding(.vertical, MfpSpace.s4)
            .accessibilityElement(children: .contain)
            .accessibilityAddTraits(.isModal)
        }
    }

    private var row: some View {
        MfpWrapToEnd(gap: MfpSpace.s2) { buttons }.frame(maxWidth: .infinity, alignment: .trailing)
    }

    @ViewBuilder private var buttons: some View {
        ForEach(actions.indices, id: \.self) { i in
            let a = actions[i]
            MfpButton(a.label, variant: a.variant, busy: a.busy, fullWidth: false, action: a.action)
                .disabled(a.disabled)
                .fixedSize()
        }
    }
}

/// Actions of a dialog (`flex-wrap: wrap; justify-content: flex-end`): as many as fit in each line, every line at the end.
struct MfpWrapToEnd: Layout {
    let gap: CGFloat

    private func lines(_ width: CGFloat?, _ sizes: [CGSize]) -> [[Int]] {
        var lines: [[Int]] = [], used: CGFloat = 0
        for (i, size) in sizes.enumerated() {
            // Half a point for the rounding of the texts: what fits in the prototype does not wrap here.
            if !lines.isEmpty, used + gap + size.width <= (width ?? .infinity) + 0.5 {
                lines[lines.count - 1].append(i); used += gap + size.width
            } else {
                lines.append([i]); used = size.width
            }
        }
        return lines
    }

    private func height(_ line: [Int], _ sizes: [CGSize]) -> CGFloat { line.map { sizes[$0].height }.max() ?? 0 }
    private func width(_ line: [Int], _ sizes: [CGSize]) -> CGFloat { line.reduce(0) { $0 + sizes[$1].width } + gap * CGFloat(line.count - 1) }

    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        let sizes = subviews.map { $0.sizeThatFits(.unspecified) }, lines = lines(proposal.width, sizes)
        return CGSize(width: lines.map { width($0, sizes) }.max() ?? 0,
                      height: lines.reduce(0) { $0 + height($1, sizes) } + gap * CGFloat(max(lines.count - 1, 0)))
    }

    func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        let sizes = subviews.map { $0.sizeThatFits(.unspecified) }
        var y = bounds.minY
        for line in lines(bounds.width, sizes) {
            let tall = height(line, sizes)
            var x = bounds.maxX - width(line, sizes)
            for i in line {
                subviews[i].place(at: CGPoint(x: x, y: y + (tall - sizes[i].height) / 2), proposal: ProposedViewSize(sizes[i]))
                x += sizes[i].width + gap
            }
            y += tall + gap
        }
    }
}

/// The parts of a dialog, one over the other: what scrolls, as tall as its content while it fits, and the actions, whole (none
/// when they scroll too).
struct MfpDialogParts: Layout {
    let gap: CGFloat

    /// `actions` with the gap over them.
    private func heights(_ width: CGFloat?, _ limit: CGFloat?, _ subviews: Subviews) -> (text: CGFloat, actions: CGFloat) {
        let free = ProposedViewSize(width: width, height: nil)
        let actions = subviews.dropFirst().reduce(0) { $0 + gap + $1.sizeThatFits(free).height }
        return (min(subviews[0].sizeThatFits(free).height, max(0, (limit ?? .infinity) - actions)), actions)
    }

    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        let h = heights(proposal.width, proposal.height, subviews)
        let width = proposal.width ?? subviews.map { $0.sizeThatFits(.unspecified).width }.max() ?? 0
        return CGSize(width: width, height: h.text + h.actions)
    }

    func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        let h = heights(bounds.width, bounds.height, subviews)
        subviews[0].place(at: bounds.origin, proposal: ProposedViewSize(width: bounds.width, height: h.text))
        for actions in subviews.dropFirst() {
            actions.place(at: CGPoint(x: bounds.minX, y: bounds.minY + h.text + gap), proposal: ProposedViewSize(width: bounds.width, height: h.actions - gap))
        }
    }
}

/// Body text of a Dialog (`mfp-dialog__body`: 15/1.5, `text-secondary`).
public struct MfpDialogBody: View {
    let text: String
    public init(_ text: String) { self.text = text }
    public var body: some View {
        // mfp-dialog__body 15/1.5; MfpParagraph quebra as linhas como o navegador.
        MfpParagraph(text, size: 15, lineHeight: 1.5, color: MfpColor.textSecondary)
    }
}

/// Consequence list of a reinforced confirmation (`proto-consequences`): bullets, 14/1.5 `text-primary`, 4 pt apart.
public struct MfpConsequences: View {
    let items: [String]
    public init(_ items: [String]) { self.items = items }
    public var body: some View {
        VStack(alignment: .leading, spacing: MfpSpace.s1) {
            ForEach(items, id: \.self) { item in
                HStack(alignment: .firstTextBaseline, spacing: 8) {
                    Text("•")
                    Text(item).mfpLineHeight(1.5, size: 14).fixedSize(horizontal: false, vertical: true)
                }
                .padding(.leading, 6)
            }
        }
        .font(MfpFont.bodySm)
        .foregroundStyle(MfpColor.textPrimary)
        .frame(maxWidth: .infinity, alignment: .leading)
    }
}

extension View {
    /// Presents an `MfpDialog` over the whole window (TopBar and TabBar included) while `item` is not nil, without the
    /// slide of a full-screen cover: the scrim and the card fade in.
    public func mfpDialog<Item: Identifiable, Dialog: View>(item: Binding<Item?>, @ViewBuilder dialog: @escaping (Item) -> Dialog) -> some View {
        modifier(MfpDialogPresenter(item: item, dialog: dialog))
    }

    /// Same, driven by a Boolean.
    public func mfpDialog<Dialog: View>(isPresented: Binding<Bool>, @ViewBuilder dialog: @escaping () -> Dialog) -> some View {
        mfpDialog(item: Binding<MfpDialogToken?>(get: { isPresented.wrappedValue ? MfpDialogToken() : nil },
                                                 set: { isPresented.wrappedValue = $0 != nil })) { _ in dialog() }
    }
}

public struct MfpDialogToken: Identifiable { public let id = 0 }

/// Onde desenhar os diálogos em vez do `fullScreenCover` (que o snapshot não captura): só nos testes de captura, que
/// põem `content` sobre a tela inteira (barras e rail incluídos, como a cobertura no aparelho). O app não o usa.
@MainActor @Observable public final class MfpDialogHost {
    public private(set) var content: AnyView?
    /// Quem pôs o diálogo atual: um presenter fechado só limpa o que é seu (há vários na mesma tela).
    private var owner: UUID?
    public init() {}
    func show(_ view: AnyView, by id: UUID) { content = view; owner = id }
    func hide(by id: UUID) { if owner == id { content = nil; owner = nil } }
}

public extension EnvironmentValues {
    @Entry var mfpDialogHost: MfpDialogHost? = nil
}

private struct MfpDialogPresenter<Item: Identifiable, Dialog: View>: ViewModifier {
    @Binding var item: Item?
    let dialog: (Item) -> Dialog
    @State private var shown = false
    @Environment(\.mfpDialogHost) private var host
    @State private var hostId = UUID()

    func body(content: Content) -> some View {
        #if os(iOS)
        if let host {
            content.onChange(of: item != nil, initial: true) { _, present in
                if present, let item { host.show(AnyView(dialog(item)), by: hostId) } else { host.hide(by: hostId) }
            }
        } else {
            covered(content)
        }
        #else
        content.overlay { if let item { dialog(item) } }
        #endif
    }

    #if os(iOS)
    private func covered(_ content: Content) -> some View {
        content
            .fullScreenCover(isPresented: Binding(get: { shown }, set: { if !$0 { item = nil } })) {
                if let item { FadeIn { dialog(item) }.presentationBackground(.clear) }
            }
            // Present and dismiss without the cover's slide (the card fades in).
            .onChange(of: item != nil, initial: true) { _, present in
                var t = Transaction()
                t.disablesAnimations = true
                withTransaction(t) { shown = present }
            }
    }
    #endif
}

private struct FadeIn<Inner: View>: View {
    @ViewBuilder let inner: () -> Inner
    @State private var shown = false
    var body: some View {
        inner().opacity(shown ? 1 : 0)
            .onAppear { withAnimation(.easeOut(duration: 0.15)) { shown = true } }
    }
}

// MARK: - Snackbar

/// Mensagem curta depois de uma ação. Uma por vez (a nova substitui a anterior).
public struct MfpSnackbarMessage: Identifiable, Sendable {
    public let id = UUID()
    public let text: String
    public let actionLabel: String?
    public let error: Bool
    public init(_ text: String, actionLabel: String? = nil, error: Bool = false) {
        self.text = text; self.actionLabel = actionLabel; self.error = error
    }
}

/// Fila da Snackbar de uma tela ou do app. Duração: 4 s sem ação, 10 s com ação; erro com ação não some sozinho, e com
/// VoiceOver ligado a mensagem com ação também não.
@MainActor @Observable
public final class MfpSnackbarCenter {
    public private(set) var current: MfpSnackbarMessage?
    private var action: (() -> Void)?
    private var timer: Task<Void, Never>?
    private var shownAt: ContinuousClock.Instant?
    /// What tells VoiceOver about a message; the tests listen here.
    static var announce: (String) -> Void = { AccessibilityNotification.Announcement($0).post() }

    public init() {}

    /// A screen that opens with `message` already in place. Showing the same message when the screen appears tells VoiceOver
    /// about it and starts its time; nothing is told for a screen that is built and never appears.
    public init(arriving message: MfpSnackbarMessage?) { current = message }

    public func show(_ message: MfpSnackbarMessage, action: (() -> Void)? = nil) {
        timer?.cancel()
        current = message
        shownAt = .now
        self.action = action
        Self.announce(message.text)
        let sticky = message.actionLabel != nil && (message.error || Self.voiceOverRunning)
        guard !sticky else { return }
        let seconds: Double = message.actionLabel == nil ? 4 : 10
        let id = message.id
        timer = Task { [weak self] in
            try? await Task.sleep(for: .seconds(seconds))
            guard !Task.isCancelled, self?.current?.id == id else { return }
            self?.dismiss()
        }
    }

    public func dismiss() { timer?.cancel(); current = nil; action = nil }

    /// One message at a time (Snackbar, 3-aprovado): of the message of a screen and the app's own, both at the bottom, the new
    /// one takes the place of the other.
    public func keepNewest(with other: MfpSnackbarCenter?) {
        guard let other, other !== self, current != nil, other.current != nil, let mine = shownAt, let its = other.shownAt else { return }
        if mine < its { dismiss() } else { other.dismiss() }
    }

    /// What the button of the message does.
    public func performAction() { let run = action; dismiss(); run?() }

    private static var voiceOverRunning: Bool {
        #if canImport(UIKit)
        UIAccessibility.isVoiceOverRunning
        #else
        false
        #endif
    }
}

struct MfpSnackbarView: View {
    let message: MfpSnackbarMessage
    let center: MfpSnackbarCenter

    var body: some View {
        // `.mfp-snackbar`: abraça o texto (até 560 pt); a que some sozinha não tem Fechar, só a de erro com ação, que fica
        // até a pessoa agir. Como o `fit-content` do CSS: o texto que cabe numa linha abraça; o que quebra ocupa a largura
        // toda (`.mfp-snackbar__text { flex: 1 }`), e a ação fica na borda, não colada no fim da linha mais longa.
        ViewThatFits(in: .horizontal) {
            card(fill: false).fixedSize(horizontal: true, vertical: false)
            card(fill: true)
        }
        .frame(maxWidth: 560)
        .padding(.horizontal, MfpSpace.s4)
        .padding(.bottom, MfpSpace.s3)
    }

    private func card(fill: Bool) -> some View {
        HStack(spacing: MfpSpace.s3) {
            if message.error { Image(systemName: "exclamationmark.triangle.fill").frame(width: 20, height: 20).accessibilityHidden(true) }
            Text(message.text).font(MfpFont.bodySm).padding(.vertical, 6).fixedSize(horizontal: false, vertical: true)
                .frame(maxWidth: fill ? .infinity : nil, alignment: .leading)
            if let label = message.actionLabel {
                Button(label) { center.performAction() }.font(MfpFont.button).foregroundStyle(MfpColor.actionInverse)
                    .padding(.horizontal, MfpSpace.s3).frame(minHeight: 44)
            }
            if message.error && message.actionLabel != nil {
                Button { center.dismiss() } label: { Image(systemName: "xmark").frame(width: 44, height: 44).contentShape(.rect) }
                    .accessibilityLabel("Fechar")
            }
        }
        .foregroundStyle(MfpColor.textInverse)
        .padding(.leading, MfpSpace.s4).padding(.trailing, 6).padding(.vertical, 6)
        .frame(minHeight: 48)
        .fixedSize(horizontal: false, vertical: true)  // 56 with an action, also over a screen that offers it no height
        .background(MfpColor.bgInverse, in: .rect(cornerRadius: MfpRadius.md))
        .shadow(color: .black.opacity(0.12), radius: 6, y: 4)
    }
}

/// How far above the window's bottom edge the snackbar sits (`proto-snackbar { bottom: 84px }` in the food screens).
/// nil keeps it where the screen anchors it. The snackbar never goes below that anchor, so a dock stays uncovered.
private struct MfpSnackbarBottomKey: EnvironmentKey { static let defaultValue: CGFloat? = nil }

extension EnvironmentValues {
    public var mfpSnackbarBottom: CGFloat? {
        get { self[MfpSnackbarBottomKey.self] }
        set { self[MfpSnackbarBottomKey.self] = newValue }
    }
}

/// Centers the snackbar in the window, as the prototypes' `proto-snackbar` (`left: 16px; right: 16px`), and lifts it to
/// `mfpSnackbarBottom` above the window's bottom edge (DEC-751). It measures the window and the screen the snackbar is
/// drawn over only while a message shows, and never the snackbar itself, so the offset it applies cannot feed back into
/// what it measures. Nothing is measured at the app's root: that moved the fields away from the keyboard with large text
/// and the phone turned (RF-APP-TELA-001 C05).

/// The placement math of the snackbar (DEC-751), apart from the views so it can be tested.
enum MfpSnackbarPlacement {
    /// How far to move the snackbar so it sits in the window's center and, with `bottom`, that far above the window's
    /// bottom edge (DEC-751). `window` and `host` are global frames; `host` is the screen the snackbar is drawn over,
    /// whose bottom, less `safeBottom`, the `docks` and the 12 pt below the card, is where the card starts.
    /// The result never moves the card down, so the docks stay uncovered.
    static func offset(window: CGRect, host: CGRect, safeBottom: CGFloat, docks: CGFloat, bottom: CGFloat?) -> CGSize {
        // Both frames are global, so their difference holds wherever the window sits on the screen.
        let dx = window.midX - host.midX
        guard let bottom else { return CGSize(width: dx, height: 0) }
        let cardBottom = host.maxY - safeBottom - docks - MfpSpace.s3
        return CGSize(width: dx, height: min(0, (window.maxY - bottom) - cardBottom))
    }
}

/// The snackbar over the whole screen it is drawn on: it measures that screen and reads the window, both only while it shows.
private struct MfpSnackbarSlot: View {
    @Environment(\.mfpSnackbarBottom) private var bottom
    let message: MfpSnackbarMessage
    let center: MfpSnackbarCenter
    let docks: CGFloat
    @State private var safeBottom: CGFloat = 0
    @State private var place: MfpSnackbarPlace?
    var body: some View {
        Color.clear
            .background { MfpWindowProbe { if place != $0 { place = $0 } } }
            .onGeometryChange(for: CGFloat.self) { $0.safeAreaInsets.bottom } action: { safeBottom = $0 }
            // It covers the screen only to measure it: the touches go to the screen, except on the card.
            .allowsHitTesting(false)
            .overlay(alignment: .bottom) {
                // As wide as the window, so it wraps as `proto-snackbar` (`left: 16px; right: 16px` of the window) and
                // not at the pane beside the rail.
                MfpSnackbarView(message: message, center: center)
                    .frame(width: place?.window.width)
                    .padding(.bottom, docks)
                    .offset(offset)
            }
    }
    private var offset: CGSize {
        guard let place else { return .zero }
        return MfpSnackbarPlacement.offset(window: place.window, host: place.host, safeBottom: safeBottom, docks: docks, bottom: bottom)
    }
}

/// The window the snackbar is in and the screen under it, in the window's space (DEC-751).
struct MfpSnackbarPlace: Equatable { var window: CGRect; var host: CGRect }

/// Reads `MfpSnackbarPlace` from UIKit, only while a snackbar shows.
#if canImport(UIKit)
private struct MfpWindowProbe: UIViewRepresentable {
    let report: (MfpSnackbarPlace) -> Void
    func makeUIView(context: Context) -> Probe { let v = Probe(); v.isUserInteractionEnabled = false; v.report = report; return v }
    func updateUIView(_ view: Probe, context: Context) { view.report = report }
    final class Probe: UIView {
        var report: ((MfpSnackbarPlace) -> Void)?
        override func didMoveToWindow() { super.didMoveToWindow(); send() }
        override func layoutSubviews() { super.layoutSubviews(); send() }
        private func send() {
            // The window and this view, both in the window's own space, so they agree in any window, wherever it sits.
            guard let window else { return }
            let place = MfpSnackbarPlace(window: window.bounds, host: convert(bounds, to: window))
            // Straight away, outside SwiftUI's update: the snackbar takes its place in the same pass (`place` only changes
            // when the window or the screen does, so this cannot loop).
            report?(place)
        }
    }
}
#else
private struct MfpWindowProbe: View {
    let report: (MfpSnackbarPlace) -> Void
    var body: some View { Color.clear }
}
#endif

extension View {
    /// Mostra a Snackbar de `center` acima da área segura inferior, com transição de baixo para cima.
    /// `above`: the action docks on screen, when they are drawn by the screens below this one (the app's own messages).
    /// `inset`: extra distance from the bottom, on the screens whose prototype keeps more than the usual 12 pt.
    public func mfpSnackbar(_ center: MfpSnackbarCenter, above docks: MfpDocks? = nil, inset: CGFloat = 0) -> some View {
        overlay(alignment: .bottom) {
            if let message = center.current {
                MfpSnackbarSlot(message: message, center: center, docks: (docks?.height ?? 0) + inset)
                    .transition(.move(edge: .bottom).combined(with: .opacity))
                    .id(message.id)
            }
        }
        .animation(.easeOut(duration: 0.2), value: center.current?.id)
        .modifier(MfpOneSnackbar(center: center))
    }
}

public extension EnvironmentValues {
    /// The messages of the app itself, drawn over the screens.
    @Entry var mfpAppSnackbars: MfpSnackbarCenter?
}

private struct MfpOneSnackbar: ViewModifier {
    @Environment(\.mfpAppSnackbars) private var app
    let center: MfpSnackbarCenter

    func body(content: Content) -> some View {
        content
            .onChange(of: center.current?.id) { center.keepNewest(with: app) }
            .onChange(of: app?.current?.id) { center.keepNewest(with: app) }
    }
}

#Preview("Feedback") {
    @Previewable @State var name = ""
    @Previewable @State var weight = "54,2"
    ScrollView {
        VStack(spacing: 12) {
            MfpBanner("Pedro ainda não tem metas de macros.", title: "Metas incompletas", tone: .warning, onDismiss: {}) {
                MfpButton("Definir", variant: .text, size: .small, fullWidth: false) {}
            }
            MfpBanner("Este convite expirou.", tone: .danger)
            MfpField("Nome", text: $name, error: "Informe um nome.", kind: .name)
            MfpField("Peso", text: $weight, help: "Use o último registro.", kind: .decimal, unit: "kg")
            MfpEmptyState("Nenhuma receita ainda", message: "Crie a primeira.", systemImage: "fork.knife", module: .alimentacao) {
                MfpButton("Nova receita") {}
            }
            MfpSnackbarView(message: MfpSnackbarMessage("Não foi possível salvar.", actionLabel: "Tentar de novo", error: true), center: MfpSnackbarCenter())
        }
        .padding()
    }
    .background(MfpColor.bgApp)
}


