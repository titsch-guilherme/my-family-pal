import SwiftUI

// Banner, EmptyState, Field, Sheet e Snackbar (05-design/design-system/componentes/3-aprovado).

// MARK: - Banner

/// Aviso dentro do conteúdo: ícone obrigatório, título opcional na cor do tom, corpo em `text-primary` quando há
/// título, borda de 1 pt com 28 % da cor do tom, cantos de 16 pt, até duas ações e fechar opcional. Anunciado ao
/// aparecer (o erro com prioridade alta).
public struct MfpBanner<Actions: View>: View {
    let title: String?
    let message: String
    let tone: MfpTone
    let onDismiss: (() -> Void)?
    let dismissLabel: String
    let actions: Actions

    public init(_ message: String, title: String? = nil, tone: MfpTone = .info, onDismiss: (() -> Void)? = nil,
                dismissLabel: String = "Fechar aviso", @ViewBuilder actions: () -> Actions = { EmptyView() }) {
        self.message = message; self.title = title; self.tone = tone; self.onDismiss = onDismiss
        self.dismissLabel = dismissLabel; self.actions = actions()
    }

    public var body: some View {
        // mfp-banner: 14/16 pt padding, 12 pt gap, 20 pt icon, title 15/1.4 in the tone colour, body 14/1.5 text-primary.
        HStack(alignment: .top, spacing: MfpSpace.s3) {
            Group {
                if tone == .warning || tone == .danger { StrokeGlyph(MfpGlyph.alert).frame(width: 20, height: 20) }
                else { Image(systemName: tone.systemImage).font(.system(size: 18)) }
            }
            .foregroundStyle(tone.foreground).padding(.top, 1).accessibilityHidden(true)
            VStack(alignment: .leading, spacing: 2) {
                if let title { Text(title).font(MfpFont.button).foregroundStyle(tone.foreground) }
                Text(message).font(MfpFont.bodySm).lineSpacing(3).foregroundStyle(MfpColor.textPrimary)
                HStack(spacing: MfpSpace.s2) { actions }.padding(.top, 10)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            .accessibilityElement(children: .combine)
            if let onDismiss {
                Button(action: onDismiss) { Image(systemName: "xmark").font(.system(size: 14, weight: .semibold)) }
                    .buttonStyle(.plain).foregroundStyle(tone.foreground)
                    .frame(width: 44, height: 44).padding(.top, -12).padding(.trailing, -10)
                    .accessibilityLabel(dismissLabel)
            }
        }
        .padding(.vertical, 14)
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
    let colors: (Color, Color)
    let actions: Actions

    public init(_ title: String, message: String? = nil, systemImage: String? = nil, tone: MfpTone = .neutral,
                @ViewBuilder actions: () -> Actions = { EmptyView() }) {
        self.title = title; self.message = message; self.systemImage = systemImage
        self.colors = (tone.background, tone.foreground); self.actions = actions()
    }

    public init(_ title: String, message: String? = nil, systemImage: String? = nil, module: MfpModule,
                @ViewBuilder actions: () -> Actions = { EmptyView() }) {
        self.title = title; self.message = message; self.systemImage = systemImage
        self.colors = (module.background, module.foreground); self.actions = actions()
    }

    public var body: some View {
        VStack(spacing: MfpSpace.s3) {
            if let systemImage {
                Image(systemName: systemImage).font(.system(size: 40)).foregroundStyle(colors.1)
                    .frame(width: 96, height: 96).background(colors.0, in: .circle)
                    .accessibilityHidden(true)
            }
            // mfp-empty-state: title h3 (Fraunces 20), body 15/1.5, actions up to 320 pt; column of 400 pt.
            Text(title).font(MfpFont.h3).foregroundStyle(MfpColor.textPrimary).multilineTextAlignment(.center)
                .padding(.top, MfpSpace.s2)
                .accessibilityAddTraits(.isHeader)
            if let message {
                Text(message).font(MfpFont.sans(15, .body)).lineSpacing(4).foregroundStyle(MfpColor.textSecondary).multilineTextAlignment(.center)
            }
            VStack(spacing: MfpSpace.s2) { actions }.frame(maxWidth: 320).padding(.top, MfpSpace.s2)
        }
        .frame(maxWidth: 400)
        .padding(.vertical, MfpSpace.s8)
        .padding(.horizontal, MfpSpace.s6)
        .frame(maxWidth: .infinity)
    }
}

// MARK: - Field

/// Tipos de entrada do Field: números usam teclado numérico e a unidade aparece dentro do campo.
public enum MfpFieldKind: Sendable { case text, name, integer, decimal, email, longText }

/// Mensagem abaixo do campo: ajuda em `text-secondary`, ou erro em `danger-fg` com ícone.
public struct MfpFieldMessage: View {
    let text: String
    let error: Bool
    public init(_ text: String, error: Bool = false) { self.text = text; self.error = error }

    public var body: some View {
        HStack(alignment: .firstTextBaseline, spacing: 4) {
            if error { Image(systemName: "exclamationmark.triangle.fill").font(.system(size: 12)).accessibilityHidden(true) }
            Text(text)
        }
        .font(MfpFont.meta)
        .foregroundStyle(error ? MfpColor.dangerFg : MfpColor.textSecondary)
    }
}

/// Campo de texto: rótulo sempre visível acima (13 pt 700; o exemplo nunca o substitui), "(opcional)" quando for o
/// caso, 48 pt, cantos de 12 pt, borda `border-control` e foco `border-focus`. O erro substitui a ajuda no mesmo lugar e
/// diz como corrigir. `unit` aparece dentro do campo e entra no nome acessível. Com `onSubmit`, a tecla de retorno
/// dispara a ação principal da tela; `.decimalPad` não tem essa tecla, então a tela põe a ação na barra do teclado.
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
    let submitLabel: SubmitLabel
    let onSubmit: (() -> Void)?
    @FocusState private var focused: Bool
    @Environment(\.isEnabled) private var enabled

    public init(_ label: String, text: Binding<String>, help: String? = nil, error: String? = nil, placeholder: String? = nil,
                optionalLabel: String? = nil, kind: MfpFieldKind = .text, unit: String? = nil, systemImage: String? = nil,
                maxLength: Int? = nil, readOnly: Bool = false, submitLabel: SubmitLabel = .done, onSubmit: (() -> Void)? = nil) {
        self.label = label; self._text = text; self.help = help; self.error = error; self.placeholder = placeholder
        self.optionalLabel = optionalLabel; self.kind = kind; self.unit = unit; self.systemImage = systemImage
        self.maxLength = maxLength; self.readOnly = readOnly; self.submitLabel = submitLabel; self.onSubmit = onSubmit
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
            HStack(spacing: MfpSpace.s2) {
                if let systemImage { Image(systemName: systemImage).foregroundStyle(MfpColor.textSecondary).accessibilityHidden(true) }
                TextField("", text: $text, prompt: placeholder.map { Text($0) }, axis: kind == .longText ? .vertical : .horizontal)
                    .lineLimit(kind == .longText ? 3...8 : 1...1)
                    .font(MfpFont.body)
                    .foregroundStyle(enabled ? MfpColor.textPrimary : MfpColor.textDisabled)
                    .focused($focused)
                    .disabled(readOnly)
                    #if canImport(UIKit)
                    .keyboardType(keyboard)
                    .textInputAutocapitalization(kind == .email ? .never : kind == .name ? .words : .sentences)
                    .textContentType(kind == .email ? .emailAddress : kind == .name ? .name : nil)
                    #endif
                    .onChange(of: text) { _, next in
                        if let maxLength, next.count > maxLength { text = String(next.prefix(maxLength)) }
                    }
                    // Envio pelo teclado: the return key runs the screen's main action (`.next` in long forms).
                    .submitLabel(submitLabel)
                    .onSubmit { onSubmit?() }
                    .accessibilityLabel(unit.map { "\(label), \($0)" } ?? label)
                    .accessibilityHint(error ?? help ?? "")
                if let unit { Text(unit).font(MfpFont.body).foregroundStyle(MfpColor.textSecondary).accessibilityHidden(true) }
            }
            .padding(.horizontal, 14)
            .padding(.vertical, kind == .longText ? 12 : 0)
            .frame(minHeight: 48)
            .background(readOnly || !enabled ? MfpColor.bgSubtle : MfpColor.bgSurface, in: .rect(cornerRadius: MfpRadius.md))
            .overlay { RoundedRectangle(cornerRadius: MfpRadius.md).strokeBorder(border, lineWidth: focused || error != nil ? 2 : 1) }
            if let error { MfpFieldMessage(error, error: true) }
            else if let help { MfpFieldMessage(help) }
        }
    }

    #if canImport(UIKit)
    private var keyboard: UIKeyboardType {
        switch kind {
        case .integer: .numberPad
        case .decimal: .decimalPad
        case .email: .emailAddress
        default: .default
        }
    }
    #endif
}

// MARK: - Sheet

extension View {
    /// Folha inferior do design system: `bg-surface-raised`, alça visível, alturas média e grande; no iPad vira folha
    /// de formulário. Diálogos de confirmação usam `.alert`/`.confirmationDialog` do sistema com `role: .destructive`.
    public func mfpSheet<Content: View>(isPresented: Binding<Bool>, title: String? = nil, closeLabel: String = "Fechar",
                                        @ViewBuilder content: @escaping () -> Content) -> some View {
        sheet(isPresented: isPresented) {
            NavigationStack {
                ScrollView { VStack(alignment: .leading, spacing: MfpSpace.s3) { content() }.padding(MfpSpace.s6) }
                    .navigationTitle(title ?? "")
                    #if canImport(UIKit)
                    .navigationBarTitleDisplayMode(.inline)
                    #endif
                    .toolbar {
                        ToolbarItem(placement: .cancellationAction) {
                            Button(closeLabel, systemImage: "xmark") { isPresented.wrappedValue = false }.labelStyle(.iconOnly)
                        }
                    }
            }
            .presentationDetents([.medium, .large])
            .presentationDragIndicator(.visible)
            .presentationSizing(.form)
            .presentationBackground(MfpColor.bgSurfaceRaised)
        }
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

    public init() {}

    public func show(_ message: MfpSnackbarMessage, action: (() -> Void)? = nil) {
        timer?.cancel()
        current = message
        self.action = action
        AccessibilityNotification.Announcement(message.text).post()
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

    func performAction() { let run = action; dismiss(); run?() }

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
        HStack(spacing: MfpSpace.s2) {
            if message.error { Image(systemName: "exclamationmark.triangle.fill").accessibilityHidden(true) }
            Text(message.text).font(MfpFont.bodySm).frame(maxWidth: .infinity, alignment: .leading)
            if let label = message.actionLabel {
                Button(label) { center.performAction() }.font(MfpFont.button).foregroundStyle(MfpColor.actionInverse)
                    .frame(minHeight: 44)
            }
            if message.error || message.actionLabel != nil {
                Button { center.dismiss() } label: { Image(systemName: "xmark") }
                    .frame(width: 44, height: 44).accessibilityLabel("Fechar")
            }
        }
        .foregroundStyle(MfpColor.textInverse)
        .padding(.leading, MfpSpace.s4).padding(.trailing, MfpSpace.s1).padding(.vertical, 4)
        .frame(minHeight: 48)
        .frame(maxWidth: 560)
        .background(MfpColor.bgInverse, in: .rect(cornerRadius: MfpRadius.md))
        .padding(.horizontal, MfpSpace.s4)
        .padding(.bottom, MfpSpace.s3)
    }
}

extension View {
    /// Mostra a Snackbar de `center` acima da área segura inferior, com transição de baixo para cima.
    public func mfpSnackbar(_ center: MfpSnackbarCenter) -> some View {
        overlay(alignment: .bottom) {
            if let message = center.current {
                MfpSnackbarView(message: message, center: center)
                    .transition(.move(edge: .bottom).combined(with: .opacity))
                    .id(message.id)
            }
        }
        .animation(.easeOut(duration: 0.2), value: center.current?.id)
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
