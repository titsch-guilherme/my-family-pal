import SwiftUI
import CoreText
#if canImport(UIKit)
import UIKit
#endif

// Valores transcritos de 05-design/design-system/tokens/tokens.json (semantic.light/dark).
// TODO(ADR-0025): substituir por geração automática com Style Dictionary.
// Sem cor dinâmica do sistema (ADR-0027): a paleta é sempre a da marca; claro/escuro seguem a aparência.

extension Color {
    fileprivate init(hexLight: UInt32, hexDark: UInt32, alphaLight: UInt32 = 0xFF, alphaDark: UInt32 = 0xFF) {
        #if canImport(UIKit)
        self.init(uiColor: UIColor { trait in
            trait.userInterfaceStyle == .dark ? UIColor(hex: hexDark, alpha: alphaDark) : UIColor(hex: hexLight, alpha: alphaLight)
        })
        #else
        self.init(nsColor: NSColor(name: nil) { appearance in
            let isDark = appearance.bestMatch(from: [.darkAqua, .aqua]) == .darkAqua
            return isDark ? NSColor(hex: hexDark, alpha: alphaDark) : NSColor(hex: hexLight, alpha: alphaLight)
        })
        #endif
    }
}

#if canImport(UIKit)
extension UIColor {
    fileprivate convenience init(hex: UInt32, alpha: UInt32 = 0xFF) {
        self.init(red: CGFloat((hex >> 16) & 0xFF) / 255, green: CGFloat((hex >> 8) & 0xFF) / 255,
                  blue: CGFloat(hex & 0xFF) / 255, alpha: CGFloat(alpha) / 255)
    }
}
#else
extension NSColor {
    fileprivate convenience init(hex: UInt32, alpha: UInt32 = 0xFF) {
        self.init(srgbRed: CGFloat((hex >> 16) & 0xFF) / 255, green: CGFloat((hex >> 8) & 0xFF) / 255,
                  blue: CGFloat(hex & 0xFF) / 255, alpha: CGFloat(alpha) / 255)
    }
}
#endif

/// Papéis semânticos de cor (claro/escuro).
public enum MfpColor {
    public static let bgApp = Color(hexLight: 0xF8F5EE, hexDark: 0x14140F)
    public static let bgSurface = Color(hexLight: 0xFFFFFF, hexDark: 0x201F18)
    public static let bgSubtle = Color(hexLight: 0xEFEBE0, hexDark: 0x2F2E25)
    public static let bgBrand = Color(hexLight: 0x4A5539, hexDark: 0x384129)
    public static let textPrimary = Color(hexLight: 0x201F18, hexDark: 0xF8F5EE)
    public static let textSecondary = Color(hexLight: 0x5A5849, hexDark: 0xA29E8F)
    public static let textOnBrand = Color(hexLight: 0xFFFFFF, hexDark: 0xFFFFFF)
    public static let textLink = Color(hexLight: 0x324C6B, hexDark: 0xB4C8DE)
    public static let borderDefault = Color(hexLight: 0xE2DDCF, hexDark: 0x444336)
    public static let actionPrimaryBg = Color(hexLight: 0x345C47, hexDark: 0x7FA78F)
    public static let actionPrimaryFg = Color(hexLight: 0xFFFFFF, hexDark: 0x112419)
    public static let actionSecondaryBg = Color(hexLight: 0xD0E0D5, hexDark: 0x112419)
    public static let actionSecondaryFg = Color(hexLight: 0x1B3626, hexDark: 0xA9C5B3)
    public static let accentBg = Color(hexLight: 0xF5DEDA, hexDark: 0x421C23)
    public static let accentFg = Color(hexLight: 0x5F2A33, hexDark: 0xE9C3BC)
    public static let successBg = Color(hexLight: 0xF1F3EA, hexDark: 0x272E1D)
    public static let successFg = Color(hexLight: 0x4A5539, hexDark: 0xC8D0B0)
    public static let warningBg = Color(hexLight: 0xFAF5E6, hexDark: 0x2F2613)
    public static let warningFg = Color(hexLight: 0x665426, hexDark: 0xE6D49E)
    public static let dangerBg = Color(hexLight: 0xFDEEEE, hexDark: 0x471015)
    public static let dangerFg = Color(hexLight: 0x841E27, hexDark: 0xF9D6D6)
    public static let infoBg = Color(hexLight: 0xEEF3F8, hexDark: 0x1A283A)
    public static let infoFg = Color(hexLight: 0x324C6B, hexDark: 0xB4C8DE)
    public static let textDisabled = Color(hexLight: 0xA29E8F, hexDark: 0x5A5849)
    public static let borderStrong = Color(hexLight: 0xCBC6B6, hexDark: 0x5A5849)
    public static let borderFocus = Color(hexLight: 0x4A5539, hexDark: 0xA9B38A)
    public static let actionPrimaryBgHover = Color(hexLight: 0x274936, hexDark: 0xA9C5B3)
    public static let actionPrimaryBgPressed = Color(hexLight: 0x1B3626, hexDark: 0xD0E0D5)
    public static let moduleAlimentacaoBg = Color(hexLight: 0xE1E6D3, hexDark: 0x272E1D)
    public static let moduleAlimentacaoFg = Color(hexLight: 0x384129, hexDark: 0xC8D0B0)
    public static let moduleSaudeBg = Color(hexLight: 0xEEF3F8, hexDark: 0x1A283A)
    public static let moduleSaudeFg = Color(hexLight: 0x324C6B, hexDark: 0xB4C8DE)
    public static let moduleAssistenteBg = Color(hexLight: 0xD0E0D5, hexDark: 0x112419)
    public static let moduleAssistenteFg = Color(hexLight: 0x274936, hexDark: 0xA9C5B3)
    public static let macroProteina = Color(hexLight: 0x5F6B48, hexDark: 0xA9B38A)
    public static let macroCarboidrato = Color(hexLight: 0x8D6D52, hexDark: 0xC0A084)
    public static let macroGordura = Color(hexLight: 0x52769D, hexDark: 0x8EABCB)
    public static let bgSurfaceRaised = Color(hexLight: 0xFFFFFF, hexDark: 0x2F2E25)
    public static let bgInverse = Color(hexLight: 0x201F18, hexDark: 0xEFEBE0)
    public static let textInverse = Color(hexLight: 0xF8F5EE, hexDark: 0x201F18)
    public static let actionInverse = Color(hexLight: 0x7FA78F, hexDark: 0x345C47)
    public static let borderControl = Color(hexLight: 0x7A7869, hexDark: 0xA29E8F)
    public static let scrim = Color(hexLight: 0x14140F, hexDark: 0x000000, alphaLight: 0x7A, alphaDark: 0xA3)
    public static let stateHover = Color(hexLight: 0x201F18, hexDark: 0xF8F5EE, alphaLight: 0x14, alphaDark: 0x14)
    public static let statePressed = Color(hexLight: 0x201F18, hexDark: 0xF8F5EE, alphaLight: 0x1F, alphaDark: 0x1F)
    public static let progressFill = Color(hexLight: 0x5F6B48, hexDark: 0xA9B38A)
    public static let progressTrack = Color(hexLight: 0xEFEBE0, hexDark: 0x2F2E25)
    public static let avatar1Bg = Color(hexLight: 0xE1E6D3, hexDark: 0x384129)
    public static let avatar1Fg = Color(hexLight: 0x384129, hexDark: 0xE1E6D3)
    public static let avatar2Bg = Color(hexLight: 0xD8E3EF, hexDark: 0x263A53)
    public static let avatar2Fg = Color(hexLight: 0x263A53, hexDark: 0xD8E3EF)
    public static let avatar3Bg = Color(hexLight: 0xEADCCD, hexDark: 0x3E2F25)
    public static let avatar3Fg = Color(hexLight: 0x3E2F25, hexDark: 0xEADCCD)
    public static let avatar4Bg = Color(hexLight: 0xD0E0D5, hexDark: 0x1B3626)
    public static let avatar4Fg = Color(hexLight: 0x1B3626, hexDark: 0xD0E0D5)
}

/// Escala de espaçamento (`space.*`, em pt).
public enum MfpSpace {
    public static let s1: CGFloat = 4
    public static let s2: CGFloat = 8
    public static let s3: CGFloat = 12
    public static let s4: CGFloat = 16
    public static let s5: CGFloat = 20
    public static let s6: CGFloat = 24
    public static let s8: CGFloat = 32
}

/// Raios (`radius.*`).
public enum MfpRadius {
    public static let sm: CGFloat = 8
    public static let md: CGFloat = 12
    public static let lg: CGFloat = 16
    public static let xl: CGFloat = 28
}

/// Tipografia: DM Sans (texto) e Fraunces (títulos), escalando com Dynamic Type. As fontes da marca vêm no pacote
/// (ADR-0029: DM Sans 400/500/700 e Fraunces 600, as mesmas instâncias dos protótipos; licença OFL ao lado) e são
/// registradas no primeiro uso. Se o registro falhar, cai para a fonte do sistema no mesmo tamanho e peso.
public enum MfpFont {
    public static var display: Font { serif(38, .largeTitle) }
    public static var h1: Font { serif(28, .title) }
    public static var h2: Font { serif(22, .title2) }
    public static var h3: Font { serif(20, .title3) }
    public static var title: Font { sans(17, .headline, .bold) }
    public static var body: Font { sans(16, .body) }
    public static var bodySm: Font { sans(14, .subheadline) }
    public static var label: Font { sans(13, .footnote, .bold) }
    public static var caption: Font { sans(12, .caption, .medium) }
    /// Rótulo de botão (15 pt 700; 16 pt no grande) e textos de apoio dos componentes.
    public static var button: Font { sans(15, .body, .bold) }
    public static var buttonLarge: Font { sans(16, .body, .bold) }
    public static var meta: Font { sans(13, .footnote) }
    public static var badge: Font { sans(12, .caption, .bold) }

    /// Altura de linha natural da DM Sans (ascendente 992 + descendente 310, sem lineGap, em 1000 unidades).
    public static let sansNaturalLineHeight: CGFloat = 1.302
    /// Altura de linha natural da Fraunces (ascendente 1956 + descendente 510, sem lineGap, em 2000 unidades).
    public static let serifNaturalLineHeight: CGFloat = 1.233

    /// DM Sans no tamanho do token, escalado pelo estilo de texto (pesos empacotados: 400, 500 e 700).
    public static func sans(_ size: CGFloat, _ style: Font.TextStyle, _ weight: Font.Weight = .regular) -> Font {
        if registered {
            let name = switch weight {
            case .regular, .light, .thin, .ultraLight: "DMSans-Regular"
            case .medium: "DMSans-Medium"
            default: "DMSans-Bold"
            }
            return Font.custom(name, size: size, relativeTo: style)
        }
        return Font.system(size: scaled(size, style), weight: weight)
    }

    /// Fraunces 600 no tamanho do token, escalado pelo estilo de texto.
    public static func serif(_ size: CGFloat, _ style: Font.TextStyle) -> Font {
        if registered { return Font.custom("Fraunces-SemiBold", size: size, relativeTo: style) }
        return Font.system(size: scaled(size, style), weight: .semibold, design: .serif)
    }

    /// Registers the bundled fonts once, for this process.
    private static let registered: Bool = {
        guard let urls = Bundle.module.urls(forResourcesWithExtension: "ttf", subdirectory: "Fonts"), !urls.isEmpty else { return false }
        var ok = true
        for url in urls {
            var error: Unmanaged<CFError>?
            if !CTFontManagerRegisterFontsForURL(url as CFURL, .process, &error) {
                // Already registered (another bundle or a second process start) still counts as available.
                let code = (error?.takeRetainedValue()).map { CFErrorGetCode($0) } ?? 0
                if code != CTFontManagerError.alreadyRegistered.rawValue { ok = false }
            }
        }
        return ok
    }()

    private static func scaled(_ size: CGFloat, _ style: Font.TextStyle) -> CGFloat {
        #if canImport(UIKit)
        let ui: UIFont.TextStyle = switch style {
        case .largeTitle: .largeTitle
        case .title: .title1
        case .title2: .title2
        case .title3: .title3
        case .headline: .headline
        case .subheadline: .subheadline
        case .footnote: .footnote
        case .caption: .caption1
        case .caption2: .caption2
        case .callout: .callout
        default: .body
        }
        return UIFontMetrics(forTextStyle: ui).scaledValue(for: size)
        #else
        return size
        #endif
    }
}

public extension View {
    /// `line-height` do CSS para um texto em DM Sans de `size` pt: o espaço a mais vai entre as linhas e, pela metade,
    /// em cima e embaixo da primeira e da última (a meia entrelinha do navegador), que o `lineSpacing` sozinho não põe.
    /// Com `serif`, mede pela Fraunces; quando o CSS pede menos que a altura natural (títulos 1.15–1.2), a caixa encolhe
    /// como no navegador (meia entrelinha negativa).
    func mfpLineHeight(_ ratio: CGFloat, size: CGFloat, serif: Bool = false) -> some View {
        let extra = size * (ratio - (serif ? MfpFont.serifNaturalLineHeight : MfpFont.sansNaturalLineHeight))
        return lineSpacing(max(0, extra)).padding(.vertical, extra / 2)
    }
}
