import SwiftUI

// Button, Card, IconButton, Checkbox e ActionDock (05-design/design-system/componentes/3-aprovado).
// Liquid Glass fica só no chrome do sistema (ADR-0027): o conteúdo usa as cores da marca.

// MARK: - Button

/// Variantes do botão de conteúdo.
/// `onBrandSecondary` and `onBrandText`: on a brand card (`mfp-card--brand`), as the Início notice draws them.
public enum MfpButtonVariant: Sendable { case primary, secondary, outline, text, danger, dangerText, google, onBrandSecondary, onBrandText }

/// Tamanhos: pequeno 40 pt (alvo de 44 pt), médio 48 pt e grande 54 pt.
public enum MfpButtonSize: Sendable {
    case small, medium, large
    var height: CGFloat { switch self { case .small: 40; case .medium: 48; case .large: 54 } }
    /// Side padding of mfp-button: 16 (sm), 22 (md), 26 (lg).
    var paddingX: CGFloat { switch self { case .small: 16; case .medium: 22; case .large: 26 } }
}

extension EnvironmentValues {
    /// The button looks disabled and still answers the tap, to say why it is not available (RF-APP-DADOS-004 C01).
    @Entry var mfpUnavailable = false
}

extension View {
    /// Draws the buttons inside as disabled while keeping the tap, which explains why (RF-APP-DADOS-004 C01).
    public func mfpUnavailable(_ unavailable: Bool) -> some View { environment(\.mfpUnavailable, unavailable) }
}

/// Estilo de botão em cápsula. Desativado: `bg-subtle`, `text-disabled` e borda tracejada (a cor nunca é o único sinal).
public struct MfpButtonStyle: ButtonStyle {
    let variant: MfpButtonVariant
    let size: MfpButtonSize
    let fullWidth: Bool
    @Environment(\.isEnabled) private var isEnabled
    @Environment(\.mfpUnavailable) private var unavailable
    private var enabled: Bool { isEnabled && !unavailable }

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
        case .dangerText: (.clear, MfpColor.dangerFg, nil)
        case .onBrandSecondary: (MfpColor.bgSurface, MfpColor.textPrimary, nil)
        case .onBrandText: (.clear, MfpColor.textOnBrand, nil)
        }
    }

    /// Only the label: no fill and no border, even when disabled.
    private var textOnly: Bool { variant == .text || variant == .dangerText || variant == .onBrandText }

    public func makeBody(configuration: Configuration) -> some View {
        let c = colors
        return configuration.label
            .multilineTextAlignment(.center)
            .font(size == .large ? MfpFont.buttonLarge : size == .small ? MfpFont.sans(14, .body, .bold) : MfpFont.button)
            .foregroundStyle(c.fg)
            .padding(.horizontal, textOnly ? MfpSpace.s4 : size.paddingX)
            // mfp-button--block vale também para o botão de texto (Sair da conta, Não aceito: centralizados na coluna).
            .frame(maxWidth: fullWidth ? .infinity : nil, minHeight: size.height)
            .background(c.bg, in: .capsule)
            .overlay {
                if !enabled && !textOnly {
                    // `border-style: dashed` de 1,5 no Chrome: traço de 3 (2 × a largura) e vão de 2, período de 5.
                    RoundedRectangle(cornerRadius: 999, style: .circular).strokeBorder(MfpColor.borderStrong, style: StrokeStyle(lineWidth: 1.5, dash: [3, 2]))
                } else if let border = c.border {
                    // Pílula com borda como retângulo de cantos circulares: o `Capsule` com borda sai com traços retos
                    // nas pontas na renderização das capturas.
                    RoundedRectangle(cornerRadius: 999, style: .circular).strokeBorder(border, lineWidth: 1.5)
                }
            }
            .overlay { if configuration.isPressed { Capsule().fill(MfpColor.statePressed) } }
            .frame(minHeight: 44)
            .contentShape(.capsule)
            // mfp-button--sm: 40 pt na página; a área de toque de 44+ fica por fora (`::before { inset: -4px 0 }`).
            .padding(.vertical, size == .small ? -2 : 0)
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

/// Logotipo "G" do Google com as quatro cores oficiais (`mfp-button__google-logo`, 20 pt; diretrizes de marca do
/// botão de login), desenhado a partir do mesmo SVG do protótipo.
struct GoogleMark: View {
    private static let parts: [(String, Color)] = [
        ("M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z",
         Color(red: 1, green: 0.757, blue: 0.027)),
        ("M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z",
         Color(red: 1, green: 0.239, blue: 0)),
        ("M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z",
         Color(red: 0.298, green: 0.686, blue: 0.314)),
        ("M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z",
         Color(red: 0.098, green: 0.463, blue: 0.824)),
    ]
    var body: some View {
        ZStack {
            ForEach(Self.parts.indices, id: \.self) { i in SVGPathShape48(Self.parts[i].0).fill(Self.parts[i].1) }
        }
        .frame(width: 20, height: 20)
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
    /// Stroke glyph of the prototype (`MfpGlyph`), 20 pt; preferred over `systemImage`.
    let glyph: String?
    let fullWidth: Bool
    /// After the label: how many, in the module's colors, as in "Filtros 2". Decorative: the caller's label says it.
    let count: (text: String, module: MfpModule)?
    let action: () -> Void
    @Environment(\.mfpInlineButtons) private var inline
    private var glyphSize: CGFloat = 20
    private var glyphStroke: CGFloat = 2.2

    /// The glyph in another size, with the 2/24 stroke of the prototype's icons.
    public func glyphSize(_ size: CGFloat) -> Self { var c = self; c.glyphSize = size; c.glyphStroke = size / 12; return c }

    public init(_ title: String, variant: MfpButtonVariant = .primary, busy: Bool = false, large: Bool = false,
                size: MfpButtonSize? = nil, systemImage: String? = nil, glyph: String? = nil, fullWidth: Bool = true,
                count: (text: String, module: MfpModule)? = nil, action: @escaping () -> Void) {
        self.title = title; self.variant = variant; self.busy = busy; self.size = size ?? (large ? .large : .medium)
        self.systemImage = systemImage; self.glyph = glyph; self.fullWidth = fullWidth; self.count = count; self.action = action
    }

    public var body: some View {
        Button(role: variant == .danger || variant == .dangerText ? .destructive : nil) { if !busy { action() } } label: {
            HStack(spacing: variant == .google ? MfpSpace.s3 : MfpSpace.s2) {
                if busy { ProgressView().controlSize(.small).tint(variant == .primary ? MfpColor.actionPrimaryFg : MfpColor.textPrimary) }
                else if variant == .google { GoogleMark() }
                else if let glyph { StrokeGlyph(glyph, lineWidth: glyphStroke).frame(width: glyphSize, height: glyphSize).accessibilityHidden(true) }
                else if let systemImage { Image(systemName: systemImage).font(.system(size: 18, weight: .semibold)) }
                Text(title)
                if let count { MfpBadge(count.text, module: count.module).accessibilityHidden(true) }
            }
        }
        .buttonStyle(MfpButtonStyle(variant, size: size, fullWidth: fullWidth && !inline))
        .accessibilityAddTraits(busy ? .updatesFrequently : [])
    }
}

// MARK: - Card

/// Variantes do cartão: contorno (padrão), preenchido, elevado (`bg-surface-raised`, sombra só no claro) e marca
/// (cantos de 28 pt, 20 pt de respiro) e perigo (`mfp-card--danger`, a zona de perigo: borda `danger-fg` a 45%).
public enum MfpCardVariant: Sendable { case outlined, filled, elevated, brand, danger }

struct MfpCardModifier: ViewModifier {
    let variant: MfpCardVariant
    @Environment(\.colorScheme) private var scheme

    func body(content: Content) -> some View {
        let radius = variant == .brand ? MfpRadius.xl : MfpRadius.lg
        let bg: Color = switch variant {
        case .outlined, .danger: MfpColor.bgSurface
        case .elevated: MfpColor.bgSurfaceRaised
        case .filled: MfpColor.bgSubtle
        case .brand: MfpColor.bgBrand
        }
        // mfp-card é border-box com borda de 1 pt em todas as variantes (transparente fora do outlined): o conteúdo
        // fica a padding + 1 da beirada.
        content
            .padding((variant == .brand ? MfpSpace.s5 : MfpSpace.s4) + 1)
            .frame(maxWidth: .infinity, alignment: .leading)
            .foregroundStyle(variant == .brand ? MfpColor.textOnBrand : MfpColor.textPrimary)
            // A sombra do elevated vai só na superfície, não nos elementos de dentro.
            .background {
                RoundedRectangle(cornerRadius: radius).fill(bg)
                    .shadow(color: variant == .elevated && scheme == .light ? .black.opacity(0.08) : .clear, radius: 6, y: 2)
            }
            .overlay {
                if variant == .outlined { RoundedRectangle(cornerRadius: radius).strokeBorder(MfpColor.borderDefault) }
                if variant == .danger { RoundedRectangle(cornerRadius: radius).strokeBorder(MfpColor.dangerFg.opacity(0.45)) }
            }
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

/// One action of the danger zone: the button and the line saying what it deletes or takes away.
public struct MfpDangerAction: Identifiable {
    public let id: String
    let label: String
    let note: String
    let busy: Bool
    let action: () -> Void
    public init(_ id: String, label: String, note: String, busy: Bool = false, action: @escaping () -> Void) {
        self.id = id; self.label = label; self.note = note; self.busy = busy; self.action = action
    }
}

/// Danger zone (Card `mfp-card--danger`, RN-IDF-MEMBRO-014): the last section of a screen, only with the actions that
/// delete data or take access away, each with a line saying what it deletes. Nothing is drawn without actions.
public struct MfpDangerZone: View {
    let title: String
    let actions: [MfpDangerAction]
    public init(_ title: String, actions: [MfpDangerAction]) { self.title = title; self.actions = actions }

    public var body: some View {
        if !actions.isEmpty {
            // mfp-card__overline (700 12/1.3, 0.06 em, danger-fg); each item 16 below (8 between button and note), the next
            // one after a 1 pt border-default line and 16 more.
            VStack(alignment: .leading, spacing: 0) {
                Text(title.uppercased()).font(MfpFont.badge).tracking(0.72).foregroundStyle(MfpColor.dangerFg)
                    .mfpLineHeight(1.3, size: 12).accessibilityAddTraits(.isHeader)
                ForEach(Array(actions.enumerated()), id: \.element.id) { index, item in
                    VStack(alignment: .leading, spacing: MfpSpace.s2) {
                        MfpButton(item.label, variant: .danger, busy: item.busy, action: item.action)
                        Text(item.note).font(MfpFont.sans(12, .caption, .regular)).foregroundStyle(MfpColor.textSecondary)
                            .mfpLineHeight(1.45, size: 12).fixedSize(horizontal: false, vertical: true)
                    }
                    .padding(.top, index > 0 ? MfpSpace.s4 : 0)
                    .overlay(alignment: .top) { if index > 0 { MfpListDivider() } }
                    .padding(.top, MfpSpace.s4)
                }
            }
            .mfpCard(.danger)
            .environment(\.mfpInlineButtons, false)
            .accessibilityElement(children: .contain)
        }
    }
}

// MARK: - IconButton

/// Variantes do botão só com ícone (44 pt; 48 pt no grande). O rótulo acessível é obrigatório.
public enum MfpIconButtonVariant: Sendable { case standard, outline, tonal, filled }

public struct MfpIconButtonStyle: ButtonStyle {
    let variant: MfpIconButtonVariant
    let large: Bool
    @Environment(\.isEnabled) private var isEnabled
    @Environment(\.mfpUnavailable) private var unavailable
    private var enabled: Bool { isEnabled && !unavailable }

    public init(_ variant: MfpIconButtonVariant = .standard, large: Bool = false) { self.variant = variant; self.large = large }

    public func makeBody(configuration: Configuration) -> some View {
        let (bg, fg): (Color, Color) = switch variant {
        case .standard: (.clear, MfpColor.textPrimary)
        case .outline: (MfpColor.bgSurface, MfpColor.textPrimary)
        case .tonal: (MfpColor.actionSecondaryBg, MfpColor.actionSecondaryFg)
        case .filled: (MfpColor.actionPrimaryBg, MfpColor.actionPrimaryFg)
        }
        return configuration.label
            .labelStyle(.iconOnly)
            .font(.system(size: 20, weight: .semibold))
            .foregroundStyle(enabled ? fg : MfpColor.textDisabled)
            .frame(width: large ? 48 : 44, height: large ? 48 : 44)
            .background(enabled ? bg : MfpColor.bgSubtle, in: .circle)
            .overlay { if variant == .outline && enabled { Circle().strokeBorder(MfpColor.borderDefault, lineWidth: 1) } }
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
    private var glyph: String?

    public init(_ label: String, systemImage: String, variant: MfpIconButtonVariant = .standard, large: Bool = false,
                busy: Bool = false, action: @escaping () -> Void) {
        self.label = label; self.systemImage = systemImage; self.variant = variant; self.large = large; self.busy = busy
        self.action = action
    }

    /// Same, with a stroke glyph of the prototype (`MfpGlyph`) at 22 pt.
    public init(_ label: String, glyph: String, variant: MfpIconButtonVariant = .standard, large: Bool = false,
                busy: Bool = false, action: @escaping () -> Void) {
        self.init(label, systemImage: "", variant: variant, large: large, busy: busy, action: action)
        self.glyph = glyph
    }

    public var body: some View {
        Button { if !busy { action() } } label: {
            if busy { ProgressView().controlSize(.small) }
            else if let glyph { StrokeGlyph(glyph).frame(width: 22, height: 22) }
            else { Label(label, systemImage: systemImage) }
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
    /// One choice of several (`type="radio"` in the web): a round mark, and choosing it again keeps it chosen.
    var radio = false
    @Environment(\.isEnabled) private var enabled
    public init(radio: Bool = false) { self.radio = radio }

    public func makeBody(configuration: Configuration) -> some View {
        Button { if radio { configuration.isOn = true } else { configuration.isOn.toggle() } } label: {
            HStack(spacing: MfpSpace.s3) {
                if radio { MfpRadioMark(on: configuration.isOn, enabled: enabled) }
                else { MfpCheckboxBox(on: configuration.isOn, error: false, enabled: enabled) }
                configuration.label.frame(maxWidth: .infinity, alignment: .leading)
            }
            // mfp-checkbox--card: 10/16 de respiro dentro da borda de 1.5 (box-sizing: border-box).
            .padding(.vertical, 11.5).padding(.horizontal, 17.5)
            .frame(minHeight: 64)
            .background(MfpColor.bgSurface, in: .rect(cornerRadius: MfpRadius.lg))
            .overlay {
                RoundedRectangle(cornerRadius: MfpRadius.lg)
                    .strokeBorder(configuration.isOn ? MfpColor.actionPrimaryBg : MfpColor.borderDefault, lineWidth: 1.5)
            }
            .contentShape(.rect)
        }
        .buttonStyle(.plain)
        .accessibilityRepresentation { Toggle(isOn: configuration.$isOn) { configuration.label } }
    }
}

/// The mark of a radio card: a 24 pt ring in `border-control`, filled in `action-primary-bg` when chosen.
struct MfpRadioMark: View {
    let on: Bool
    let enabled: Bool
    var body: some View {
        ZStack {
            if on { Circle().fill(enabled ? MfpColor.actionPrimaryBg : MfpColor.textDisabled) }
            else { Circle().strokeBorder(enabled ? MfpColor.borderControl : MfpColor.borderStrong, lineWidth: 2) }
        }
        .frame(width: 24, height: 24)
        .accessibilityHidden(true)
    }
}

struct MfpCheckboxBox: View {
    let on: Bool
    let error: Bool
    let enabled: Bool

    var body: some View {
        let accent = error ? MfpColor.dangerFg : MfpColor.actionPrimaryBg
        // mfp-checkbox__box: 24 pt, raio 7, borda 2; check de 16 pt.
        ZStack {
            RoundedRectangle(cornerRadius: 7).fill(on ? (enabled ? accent : MfpColor.textDisabled) : MfpColor.bgSurface)
            RoundedRectangle(cornerRadius: 7).strokeBorder(on ? .clear : (error ? MfpColor.dangerFg : enabled ? MfpColor.borderControl : MfpColor.borderStrong), lineWidth: 2)
            if on { MfpStrokeIcon(MfpGlyph.check, size: 16, lineWidth: 2.5).foregroundStyle(MfpColor.actionPrimaryFg) }
        }
        .frame(width: 24, height: 24)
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
    let radio: Bool
    @Binding var isOn: Bool
    @Environment(\.isEnabled) private var enabled

    /// `radio`: one card of a group of choices (a round mark; it is chosen, never unchosen, by a tap).
    public init(_ title: String, isOn: Binding<Bool>, description: String? = nil, error: String? = nil, card: Bool = false, radio: Bool = false) {
        self.title = title; self._isOn = isOn; self.description = description; self.error = error; self.card = card || radio; self.radio = radio
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: MfpSpace.s1) {
            // mfp-checkbox__text: coluna sem gap; label 16/1.35, descrição 13/1.4.
            let label = VStack(alignment: .leading, spacing: 0) {
                // Quebra e posição das linhas como no navegador (MfpParagraph); mfp-checkbox--card: 700 16.
                MfpParagraph(title, .sans(card ? .bold : .regular), size: 16, style: .body, lineHeight: 1.35,
                             color: enabled ? MfpColor.textPrimary : MfpColor.textDisabled)
                if let description {
                    MfpParagraph(description, size: 13, style: .footnote, lineHeight: 1.4,
                                 color: enabled ? MfpColor.textSecondary : MfpColor.textDisabled)
                }
            }
            if card { Toggle(isOn: $isOn) { label }.toggleStyle(MfpCheckboxCardStyle(radio: radio)).accessibilityAddTraits(radio && isOn ? .isSelected : []) }
            else { Toggle(isOn: $isOn) { label }.toggleStyle(MfpCheckboxStyle(error: error != nil)) }
            if let error { MfpFieldMessage(error, error: true).padding(.leading, 36) }
        }
        .accessibilityHint(error ?? "")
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
