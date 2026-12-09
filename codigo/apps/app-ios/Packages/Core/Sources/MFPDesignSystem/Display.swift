import SwiftUI

// Componentes do design system usados por identidade e família (Button, Avatar, Badge, Banner, EmptyState, ListItem).
// Espelham `design-system/componentes/3-aprovado` e o `@mfp/ui` do web-app.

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
}

/// Variantes do botão de conteúdo. Liquid Glass fica só no chrome do sistema (ADR-0027).
public enum MfpButtonVariant: Sendable { case primary, secondary, outline, text, danger }

public struct MfpButtonStyle: ButtonStyle {
    let variant: MfpButtonVariant
    let large: Bool
    @Environment(\.isEnabled) private var enabled

    public init(_ variant: MfpButtonVariant = .primary, large: Bool = false) {
        self.variant = variant; self.large = large
    }

    public func makeBody(configuration: Configuration) -> some View {
        let (bg, fg, border): (Color, Color, Color?) = switch variant {
        case .primary: (MfpColor.actionPrimaryBg, MfpColor.actionPrimaryFg, nil)
        case .secondary: (MfpColor.actionSecondaryBg, MfpColor.actionSecondaryFg, nil)
        case .outline: (.clear, MfpColor.textPrimary, MfpColor.borderDefault)
        case .text: (.clear, MfpColor.textLink, nil)
        case .danger: (MfpColor.dangerBg, MfpColor.dangerFg, nil)
        }
        return configuration.label
            .font(MfpFont.title)
            .foregroundStyle(fg)
            .padding(.horizontal, MfpSpace.s4)
            .frame(maxWidth: .infinity, minHeight: large ? 52 : 44)
            .background(bg.opacity(configuration.isPressed ? 0.85 : 1), in: .rect(cornerRadius: MfpRadius.md))
            .overlay { if let border { RoundedRectangle(cornerRadius: MfpRadius.md).stroke(border) } }
            .opacity(enabled ? 1 : 0.5)
            .contentShape(.rect)
    }
}

extension ButtonStyle where Self == MfpButtonStyle {
    public static func mfp(_ variant: MfpButtonVariant = .primary, large: Bool = false) -> MfpButtonStyle {
        MfpButtonStyle(variant, large: large)
    }
}

/// Botão com estado ocupado (spinner no lugar do texto).
public struct MfpButton: View {
    let title: String
    let variant: MfpButtonVariant
    let busy: Bool
    let large: Bool
    let systemImage: String?
    let action: () -> Void

    public init(_ title: String, variant: MfpButtonVariant = .primary, busy: Bool = false, large: Bool = false,
                systemImage: String? = nil, action: @escaping () -> Void) {
        self.title = title; self.variant = variant; self.busy = busy; self.large = large
        self.systemImage = systemImage; self.action = action
    }

    public var body: some View {
        Button(action: action) {
            HStack(spacing: MfpSpace.s2) {
                if busy { ProgressView().controlSize(.small) }
                else if let systemImage { Image(systemName: systemImage) }
                Text(title)
            }
        }
        .buttonStyle(.mfp(variant, large: large))
        .disabled(busy)
        .accessibilityAddTraits(busy ? .updatesFrequently : [])
    }
}

/// Avatar com a inicial do nome; o tom vem do id (estável entre telas).
public struct MfpAvatar: View {
    public enum Size: CGFloat, Sendable { case medium = 40, large = 56, xLarge = 72 }
    let name: String
    let tone: Int
    let size: Size
    let placeholder: Bool

    public init(_ name: String, tone: Int = 0, size: Size = .medium, placeholder: Bool = false) {
        self.name = name; self.tone = tone; self.size = size; self.placeholder = placeholder
    }

    public static func tone(for id: String) -> Int { id.unicodeScalars.reduce(0) { ($0 + Int($1.value)) % 5 } }

    private static let palette: [(Color, Color)] = [
        (MfpColor.actionSecondaryBg, MfpColor.actionSecondaryFg), (MfpColor.accentBg, MfpColor.accentFg),
        (MfpColor.infoBg, MfpColor.infoFg), (MfpColor.warningBg, MfpColor.warningFg), (MfpColor.successBg, MfpColor.successFg),
    ]

    public var body: some View {
        let (bg, fg) = Self.palette[abs(tone) % Self.palette.count]
        Text(placeholder ? "?" : String(name.trimmingCharacters(in: .whitespaces).prefix(1)).uppercased())
            .font(size == .medium ? MfpFont.title : MfpFont.h2)
            .foregroundStyle(fg)
            .frame(width: size.rawValue, height: size.rawValue)
            .background(bg, in: .circle)
            .overlay { if placeholder { Circle().strokeBorder(MfpColor.borderDefault, style: StrokeStyle(lineWidth: 2, dash: [4])) } }
            .accessibilityHidden(true)
    }
}

public struct MfpBadge: View {
    let text: String
    let tone: MfpTone
    public init(_ text: String, tone: MfpTone = .neutral) { self.text = text; self.tone = tone }

    public var body: some View {
        Text(text)
            .font(MfpFont.caption)
            .foregroundStyle(tone.foreground)
            .padding(.horizontal, MfpSpace.s2)
            .padding(.vertical, 2)
            .background(tone.background, in: .capsule)
    }
}

public struct MfpBanner: View {
    let title: String?
    let message: String
    let tone: MfpTone

    public init(_ message: String, title: String? = nil, tone: MfpTone = .info) {
        self.message = message; self.title = title; self.tone = tone
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: MfpSpace.s1) {
            if let title { Text(title).font(MfpFont.title) }
            Text(message).font(MfpFont.bodySm)
        }
        .foregroundStyle(tone.foreground)
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(MfpSpace.s3)
        .background(tone.background, in: .rect(cornerRadius: MfpRadius.md))
        .accessibilityElement(children: .combine)
    }
}

public struct MfpEmptyState<Actions: View>: View {
    let title: String
    let message: String?
    let systemImage: String?
    let tone: MfpTone
    let actions: Actions

    public init(_ title: String, message: String? = nil, systemImage: String? = nil, tone: MfpTone = .neutral,
                @ViewBuilder actions: () -> Actions = { EmptyView() }) {
        self.title = title; self.message = message; self.systemImage = systemImage; self.tone = tone; self.actions = actions()
    }

    public var body: some View {
        VStack(spacing: MfpSpace.s3) {
            if let systemImage {
                Image(systemName: systemImage).font(.title).foregroundStyle(tone.foreground)
                    .frame(width: 56, height: 56).background(tone.background, in: .circle)
            }
            Text(title).font(MfpFont.h2).foregroundStyle(MfpColor.textPrimary).multilineTextAlignment(.center)
            if let message {
                Text(message).font(MfpFont.body).foregroundStyle(MfpColor.textSecondary).multilineTextAlignment(.center)
            }
            actions
        }
        .padding(MfpSpace.s6)
        .frame(maxWidth: .infinity)
    }
}

/// Linha de lista: avatar, título, meta e acessório à direita.
public struct MfpListItem<Leading: View, Trailing: View>: View {
    let title: String
    let meta: String?
    let leading: Leading
    let trailing: Trailing

    public init(_ title: String, meta: String? = nil, @ViewBuilder leading: () -> Leading = { EmptyView() },
                @ViewBuilder trailing: () -> Trailing = { EmptyView() }) {
        self.title = title; self.meta = meta; self.leading = leading(); self.trailing = trailing()
    }

    public var body: some View {
        HStack(spacing: MfpSpace.s3) {
            leading
            VStack(alignment: .leading, spacing: 2) {
                Text(title).font(MfpFont.title).foregroundStyle(MfpColor.textPrimary)
                if let meta { Text(meta).font(MfpFont.bodySm).foregroundStyle(MfpColor.textSecondary) }
            }
            Spacer(minLength: MfpSpace.s2)
            trailing
        }
        .padding(.vertical, MfpSpace.s1)
        .accessibilityElement(children: .combine)
    }
}

/// Coluna de leitura (largura de formulário) com rolagem, para telas de entrada e perfis.
public struct MfpScreen<Content: View>: View {
    let maxWidth: CGFloat
    let content: Content
    public init(maxWidth: CGFloat = 640, @ViewBuilder content: () -> Content) { self.maxWidth = maxWidth; self.content = content() }

    public var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: MfpSpace.s4) { content }
                .frame(maxWidth: maxWidth)
                .padding(MfpSpace.s4)
                .frame(maxWidth: .infinity)
        }
        .background(MfpColor.bgApp)
    }
}
