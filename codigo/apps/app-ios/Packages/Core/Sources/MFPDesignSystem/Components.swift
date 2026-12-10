import SwiftUI

// Button, Card, IconButton, Checkbox e ActionDock (05-design/design-system/componentes/3-aprovado).
// Liquid Glass fica só no chrome do sistema (ADR-0027): o conteúdo usa as cores da marca.

// MARK: - Button

/// Variantes do botão de conteúdo.
public enum MfpButtonVariant: Sendable { case primary, secondary, outline, text, danger, google }

/// Tamanhos: pequeno 40 pt (alvo de 44 pt), médio 48 pt e grande 54 pt.
public enum MfpButtonSize: Sendable {
    case small, medium, large
    var height: CGFloat { switch self { case .small: 40; case .medium: 48; case .large: 54 } }
}

/// Estilo de botão em cápsula. Desativado: `bg-subtle`, `text-disabled` e borda tracejada (a cor nunca é o único sinal).
public struct MfpButtonStyle: ButtonStyle {
    let variant: MfpButtonVariant
    let size: MfpButtonSize
    let fullWidth: Bool
    @Environment(\.isEnabled) private var enabled

    public init(_ variant: MfpButtonVariant = .primary, large: Bool = false, size: MfpButtonSize? = nil, fullWidth: Bool = true) {
        self.variant = variant; self.size = size ?? (large ? .large : .medium); self.fullWidth = fullWidth
    }

    private var colors: (bg: Color, fg: Color, border: Color?) {
        if !enabled { return (MfpColor.bgSubtle, MfpColor.textDisabled, nil) }
        return switch variant {
        case .primary: (MfpColor.actionPrimaryBg, MfpColor.actionPrimaryFg, nil)
        case .secondary: (MfpColor.actionSecondaryBg, MfpColor.actionSecondaryFg, nil)
        case .outline: (.clear, MfpColor.textPrimary, MfpColor.borderStrong)
        case .google: (MfpColor.bgSurface, MfpColor.textPrimary, MfpColor.textPrimary)
        case .text: (.clear, MfpColor.actionSecondaryFg, nil)
        case .danger: (MfpColor.dangerBg, MfpColor.dangerFg, MfpColor.dangerFg)
        }
    }

    public func makeBody(configuration: Configuration) -> some View {
        let c = colors
        return configuration.label
            .font(size == .large ? MfpFont.buttonLarge : MfpFont.button)
            .foregroundStyle(c.fg)
            .padding(.horizontal, variant == .text ? MfpSpace.s3 : MfpSpace.s6)
            .frame(maxWidth: fullWidth && variant != .text ? .infinity : nil, minHeight: size.height)
            .background(c.bg, in: .capsule)
            .overlay {
                if !enabled && variant != .text {
                    Capsule().strokeBorder(MfpColor.borderStrong, style: StrokeStyle(lineWidth: 1.5, dash: [4, 3]))
                } else if let border = c.border {
                    Capsule().strokeBorder(border, lineWidth: 1.5)
                }
            }
            .overlay { if configuration.isPressed { Capsule().fill(MfpColor.statePressed) } }
            .frame(minHeight: 44)
            .contentShape(.capsule)
    }
}

/// O antigo estilo primário (mantido para quem já o usa).
public typealias MfpPrimaryButtonStyle = MfpButtonStyle

extension ButtonStyle where Self == MfpButtonStyle {
    public static func mfp(_ variant: MfpButtonVariant = .primary, large: Bool = false, size: MfpButtonSize? = nil,
                           fullWidth: Bool = true) -> MfpButtonStyle {
        MfpButtonStyle(variant, large: large, size: size, fullWidth: fullWidth)
    }
    public static var mfpPrimary: MfpButtonStyle { MfpButtonStyle(.primary) }
    public static var mfpSecondary: MfpButtonStyle { MfpButtonStyle(.secondary) }
    public static var mfpOutline: MfpButtonStyle { MfpButtonStyle(.outline) }
    public static var mfpDanger: MfpButtonStyle { MfpButtonStyle(.danger) }
}

/// "G" do Google desenhado com as quatro cores da marca (diretrizes de marca do botão de login).
struct GoogleMark: View {
    var body: some View {
        Text("G").font(.system(size: 18, weight: .bold))
            .foregroundStyle(AngularGradient(colors: [Color(red: 0.92, green: 0.26, blue: 0.21), Color(red: 0.98, green: 0.74, blue: 0.02),
                                                      Color(red: 0.20, green: 0.66, blue: 0.33), Color(red: 0.26, green: 0.52, blue: 0.96),
                                                      Color(red: 0.92, green: 0.26, blue: 0.21)], center: .center))
            .accessibilityHidden(true)
    }
}

/// Botão com estado carregando: indicador no lugar do ícone, rótulo mantido e sem aceitar novo toque.
public struct MfpButton: View {
    let title: String
    let variant: MfpButtonVariant
    let busy: Bool
    let size: MfpButtonSize
    let systemImage: String?
    let fullWidth: Bool
    let action: () -> Void

    public init(_ title: String, variant: MfpButtonVariant = .primary, busy: Bool = false, large: Bool = false,
                size: MfpButtonSize? = nil, systemImage: String? = nil, fullWidth: Bool = true, action: @escaping () -> Void) {
        self.title = title; self.variant = variant; self.busy = busy; self.size = size ?? (large ? .large : .medium)
        self.systemImage = systemImage; self.fullWidth = fullWidth; self.action = action
    }

    public var body: some View {
        Button(role: variant == .danger ? .destructive : nil) { if !busy { action() } } label: {
            HStack(spacing: MfpSpace.s2) {
                if busy { ProgressView().controlSize(.small).tint(variant == .primary ? MfpColor.actionPrimaryFg : MfpColor.textPrimary) }
                else if variant == .google { GoogleMark() }
                else if let systemImage { Image(systemName: systemImage).font(.system(size: 18, weight: .semibold)) }
                Text(title)
            }
        }
        .buttonStyle(MfpButtonStyle(variant, size: size, fullWidth: fullWidth))
        .accessibilityAddTraits(busy ? .updatesFrequently : [])
    }
}

// MARK: - Card

/// Variantes do cartão: contorno (padrão), preenchido, elevado (sombra só no claro) e marca (cantos de 28 pt).
public enum MfpCardVariant: Sendable { case outlined, filled, elevated, brand }

struct MfpCardModifier: ViewModifier {
    let variant: MfpCardVariant
    @Environment(\.colorScheme) private var scheme

    func body(content: Content) -> some View {
        let radius = variant == .brand ? MfpRadius.xl : MfpRadius.lg
        let bg: Color = switch variant {
        case .outlined, .elevated: MfpColor.bgSurface
        case .filled: MfpColor.bgSubtle
        case .brand: MfpColor.bgBrand
        }
        content
            .padding(variant == .brand ? MfpSpace.s6 : MfpSpace.s4)
            .frame(maxWidth: .infinity, alignment: .leading)
            .foregroundStyle(variant == .brand ? MfpColor.textOnBrand : MfpColor.textPrimary)
            .background(bg, in: .rect(cornerRadius: radius))
            .overlay { if variant == .outlined { RoundedRectangle(cornerRadius: radius).stroke(MfpColor.borderDefault) } }
            .shadow(color: variant == .elevated && scheme == .light ? .black.opacity(0.08) : .clear, radius: 6, y: 2)
    }
}

extension View {
    /// Aplica a superfície do Card aprovado (`.mfpCard()`, `.mfpCard(.filled)`...).
    public func mfpCard(_ variant: MfpCardVariant = .outlined) -> some View { modifier(MfpCardModifier(variant: variant)) }
}

/// Cartão de conteúdo. Para o interativo, ponha-o no `label` de um `NavigationLink`/`Button` com `.buttonStyle(.plain)`.
public struct MfpCard<Content: View>: View {
    private let variant: MfpCardVariant
    private let content: Content
    public init(_ variant: MfpCardVariant = .outlined, @ViewBuilder content: () -> Content) {
        self.variant = variant; self.content = content()
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: MfpSpace.s2) { content }.mfpCard(variant)
    }
}

/// Partes do cartão: sobrelinha, título (Fraunces em `display`) e corpo.
public struct MfpCardHeader: View {
    let overline: String?
    let title: String
    let display: Bool
    public init(_ title: String, overline: String? = nil, display: Bool = false) {
        self.title = title; self.overline = overline; self.display = display
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: 2) {
            if let overline { Text(overline.uppercased()).font(MfpFont.badge).tracking(0.6).foregroundStyle(.secondary) }
            Text(title).font(display ? MfpFont.h3 : MfpFont.title).accessibilityAddTraits(.isHeader)
        }
    }
}

// MARK: - IconButton

/// Variantes do botão só com ícone (44 pt; 48 pt no grande). O rótulo acessível é obrigatório.
public enum MfpIconButtonVariant: Sendable { case standard, outline, tonal, filled }

public struct MfpIconButtonStyle: ButtonStyle {
    let variant: MfpIconButtonVariant
    let large: Bool
    @Environment(\.isEnabled) private var enabled

    public init(_ variant: MfpIconButtonVariant = .standard, large: Bool = false) { self.variant = variant; self.large = large }

    public func makeBody(configuration: Configuration) -> some View {
        let (bg, fg): (Color, Color) = switch variant {
        case .standard, .outline: (.clear, MfpColor.textPrimary)
        case .tonal: (MfpColor.actionSecondaryBg, MfpColor.actionSecondaryFg)
        case .filled: (MfpColor.actionPrimaryBg, MfpColor.actionPrimaryFg)
        }
        return configuration.label
            .labelStyle(.iconOnly)
            .font(.system(size: 20, weight: .semibold))
            .foregroundStyle(enabled ? fg : MfpColor.textDisabled)
            .frame(width: large ? 48 : 44, height: large ? 48 : 44)
            .background(enabled ? bg : (variant == .standard || variant == .outline ? .clear : MfpColor.bgSubtle), in: .circle)
            .overlay { if variant == .outline { Circle().strokeBorder(MfpColor.borderStrong, lineWidth: 1.5) } }
            .overlay { if configuration.isPressed { Circle().fill(MfpColor.statePressed) } }
            .contentShape(.circle)
    }
}

extension ButtonStyle where Self == MfpIconButtonStyle {
    public static var mfpIconOutline: MfpIconButtonStyle { MfpIconButtonStyle(.outline) }
    public static var mfpIconTonal: MfpIconButtonStyle { MfpIconButtonStyle(.tonal) }
    public static var mfpIconFilled: MfpIconButtonStyle { MfpIconButtonStyle(.filled) }
    public static func mfpIcon(_ variant: MfpIconButtonVariant = .standard, large: Bool = false) -> MfpIconButtonStyle {
        MfpIconButtonStyle(variant, large: large)
    }
}

/// Botão só com ícone; `label` vira o nome acessível. `busy` mostra o indicador e ignora toques.
public struct MfpIconButton: View {
    let systemImage: String
    let label: String
    let variant: MfpIconButtonVariant
    let large: Bool
    let busy: Bool
    let action: () -> Void

    public init(_ label: String, systemImage: String, variant: MfpIconButtonVariant = .standard, large: Bool = false,
                busy: Bool = false, action: @escaping () -> Void) {
        self.label = label; self.systemImage = systemImage; self.variant = variant; self.large = large; self.busy = busy
        self.action = action
    }

    public var body: some View {
        Button { if !busy { action() } } label: {
            if busy { ProgressView().controlSize(.small) } else { Label(label, systemImage: systemImage) }
        }
        .buttonStyle(.mfpIcon(variant, large: large))
        .accessibilityLabel(label)
    }
}

// MARK: - Checkbox

/// Checkbox em linha (o iPhone não tem checkbox nativo): caixa de 20 pt com `border-control`; marcada em
/// `action-primary-bg`. A linha inteira alterna e tem alvo mínimo de 44 pt.
public struct MfpCheckboxStyle: ToggleStyle {
    let error: Bool
    @Environment(\.isEnabled) private var enabled
    public init(error: Bool = false) { self.error = error }

    public func makeBody(configuration: Configuration) -> some View {
        Button { configuration.isOn.toggle() } label: {
            HStack(alignment: .center, spacing: MfpSpace.s3) {
                MfpCheckboxBox(on: configuration.isOn, error: error, enabled: enabled)
                configuration.label.font(MfpFont.body).foregroundStyle(enabled ? MfpColor.textPrimary : MfpColor.textDisabled)
                    .frame(maxWidth: .infinity, alignment: .leading)
            }
            .frame(minHeight: 44)
            .contentShape(.rect)
        }
        .buttonStyle(.plain)
        .accessibilityRepresentation { Toggle(isOn: configuration.$isOn) { configuration.label } }
    }
}

/// Checkbox em cartão: uma decisão que muda o resto do formulário ("É dependente"); cartão de 64 pt, borda
/// `action-primary-bg` quando marcado.
public struct MfpCheckboxCardStyle: ToggleStyle {
    @Environment(\.isEnabled) private var enabled
    public init() {}

    public func makeBody(configuration: Configuration) -> some View {
        Button { configuration.isOn.toggle() } label: {
            HStack(spacing: MfpSpace.s3) {
                MfpCheckboxBox(on: configuration.isOn, error: false, enabled: enabled)
                configuration.label.frame(maxWidth: .infinity, alignment: .leading)
            }
            .padding(MfpSpace.s3)
            .frame(minHeight: 64)
            .background(MfpColor.bgSurface, in: .rect(cornerRadius: MfpRadius.lg))
            .overlay {
                RoundedRectangle(cornerRadius: MfpRadius.lg)
                    .strokeBorder(configuration.isOn ? MfpColor.actionPrimaryBg : MfpColor.borderDefault, lineWidth: configuration.isOn ? 1.5 : 1)
            }
            .contentShape(.rect)
        }
        .buttonStyle(.plain)
        .accessibilityRepresentation { Toggle(isOn: configuration.$isOn) { configuration.label } }
    }
}

struct MfpCheckboxBox: View {
    let on: Bool
    let error: Bool
    let enabled: Bool

    var body: some View {
        let accent = error ? MfpColor.dangerFg : MfpColor.actionPrimaryBg
        ZStack {
            RoundedRectangle(cornerRadius: 4).fill(on ? (enabled ? accent : MfpColor.textDisabled) : MfpColor.bgSurface)
            RoundedRectangle(cornerRadius: 4).strokeBorder(on ? .clear : (error ? MfpColor.dangerFg : enabled ? MfpColor.borderControl : MfpColor.borderStrong), lineWidth: 2)
            if on { Image(systemName: "checkmark").font(.system(size: 12, weight: .heavy)).foregroundStyle(MfpColor.actionPrimaryFg) }
        }
        .frame(width: 20, height: 20)
        .accessibilityHidden(true)
    }
}

extension ToggleStyle where Self == MfpCheckboxStyle {
    public static var mfpCheckbox: MfpCheckboxStyle { MfpCheckboxStyle() }
}

extension ToggleStyle where Self == MfpCheckboxCardStyle {
    public static var mfpCheckboxCard: MfpCheckboxCardStyle { MfpCheckboxCardStyle() }
}

/// Checkbox com descrição opcional e erro (mensagem abaixo, com ícone, dita como dica de acessibilidade).
public struct MfpCheckbox: View {
    let title: String
    let description: String?
    let error: String?
    let card: Bool
    @Binding var isOn: Bool

    public init(_ title: String, isOn: Binding<Bool>, description: String? = nil, error: String? = nil, card: Bool = false) {
        self.title = title; self._isOn = isOn; self.description = description; self.error = error; self.card = card
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: MfpSpace.s1) {
            let label = VStack(alignment: .leading, spacing: 2) {
                Text(title).font(card ? MfpFont.title : MfpFont.body)
                if let description { Text(description).font(MfpFont.meta).foregroundStyle(MfpColor.textSecondary) }
            }
            if card { Toggle(isOn: $isOn) { label }.toggleStyle(.mfpCheckboxCard) }
            else { Toggle(isOn: $isOn) { label }.toggleStyle(MfpCheckboxStyle(error: error != nil)) }
            if let error { MfpFieldMessage(error, error: true).padding(.leading, 32) }
        }
        .accessibilityHint(error ?? "")
    }
}

// MARK: - ActionDock

/// Faixa de ação no rodapé (formulários, aceite de convite, criar família): degradê de `bg-app` para transparente,
/// 16/12 pt; botão de largura total no compacto e largura do conteúdo (mín. 220 pt) alinhada ao fim no regular.
/// Use com `.safeAreaInset(edge: .bottom) { MfpActionDock { ... } }`.
public struct MfpActionDock<Content: View>: View {
    private let content: Content
    @Environment(\.horizontalSizeClass) private var sizeClass
    public init(@ViewBuilder content: () -> Content) { self.content = content() }

    public var body: some View {
        HStack {
            if sizeClass == .regular { Spacer(minLength: 0) }
            VStack(spacing: MfpSpace.s2) { content }
                .frame(minWidth: sizeClass == .regular ? 220 : nil, maxWidth: sizeClass == .regular ? 360 : .infinity)
        }
        .padding(.horizontal, MfpSpace.s4)
        .padding(.top, MfpSpace.s4)
        .padding(.bottom, MfpSpace.s3)
        .background(LinearGradient(colors: [MfpColor.bgApp.opacity(0), MfpColor.bgApp], startPoint: .top, endPoint: .center))
    }
}

#Preview("Buttons and cards") {
    ScrollView {
        VStack(spacing: 12) {
            MfpButton("Salvar") {}
            MfpButton("Secundário", variant: .secondary) {}
            MfpButton("Contorno", variant: .outline, systemImage: "doc.on.doc") {}
            MfpButton("Continuar com Google", variant: .google, large: true) {}
            MfpButton("Remover", variant: .danger) {}
            MfpButton("Salvando", busy: true) {}
            MfpButton("Indisponível") {}.disabled(true)
            HStack { MfpIconButton("Mais opções", systemImage: "ellipsis") {}; MfpIconButton("Editar", systemImage: "pencil", variant: .outline) {}
                MfpIconButton("Adicionar", systemImage: "plus", variant: .filled) {} }
            MfpCard { MfpCardHeader("Cardápio da semana", overline: "Alimentação", display: true); Text("3 refeições planejadas") }
            MfpCard(.brand) { Text("Bem-vindo").font(MfpFont.h2) }
            MfpCheckbox("Aceito os termos", isOn: .constant(false), error: "Marque para continuar.")
            MfpCheckbox("É dependente", isOn: .constant(true), description: "Você gerencia o perfil.", card: true)
        }
        .padding()
    }
    .background(MfpColor.bgApp)
}
