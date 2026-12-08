import SwiftUI

// Valores transcritos de 05-design/design-system/tokens/tokens.json (semantic.light/dark).
// TODO(ADR-0025): substituir por geração automática com Style Dictionary.
// Sem cor dinâmica do sistema (ADR-0027): a paleta é sempre a da marca; claro/escuro seguem a aparência.

extension Color {
    fileprivate init(hexLight: UInt32, hexDark: UInt32) {
        #if canImport(UIKit)
        self.init(uiColor: UIColor { trait in
            UIColor(hex: trait.userInterfaceStyle == .dark ? hexDark : hexLight)
        })
        #else
        self.init(nsColor: NSColor(name: nil) { appearance in
            let isDark = appearance.bestMatch(from: [.darkAqua, .aqua]) == .darkAqua
            return NSColor(hex: isDark ? hexDark : hexLight)
        })
        #endif
    }
}

#if canImport(UIKit)
extension UIColor {
    fileprivate convenience init(hex: UInt32) {
        self.init(red: CGFloat((hex >> 16) & 0xFF) / 255, green: CGFloat((hex >> 8) & 0xFF) / 255,
                  blue: CGFloat(hex & 0xFF) / 255, alpha: 1)
    }
}
#else
extension NSColor {
    fileprivate convenience init(hex: UInt32) {
        self.init(srgbRed: CGFloat((hex >> 16) & 0xFF) / 255, green: CGFloat((hex >> 8) & 0xFF) / 255,
                  blue: CGFloat(hex & 0xFF) / 255, alpha: 1)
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
}

/// Escala de espaçamento (`space.*`, em pt).
public enum MfpSpace {
    public static let s1: CGFloat = 4
    public static let s2: CGFloat = 8
    public static let s3: CGFloat = 12
    public static let s4: CGFloat = 16
    public static let s6: CGFloat = 24
    public static let s8: CGFloat = 32
}

/// Raios (`radius.*`).
public enum MfpRadius {
    public static let sm: CGFloat = 8
    public static let md: CGFloat = 12
    public static let lg: CGFloat = 16
}

/// Tipografia: DM Sans (texto) e Fraunces (títulos), escalando com Dynamic Type.
/// Se as fontes empacotadas (ADR-0029) ainda não estiverem no bundle, o sistema usa a fonte padrão.
public enum MfpFont {
    public static let display = Font.custom("Fraunces", size: 38, relativeTo: .largeTitle).weight(.semibold)
    public static let h1 = Font.custom("Fraunces", size: 28, relativeTo: .title).weight(.semibold)
    public static let h2 = Font.custom("Fraunces", size: 22, relativeTo: .title2).weight(.semibold)
    public static let title = Font.custom("DM Sans", size: 17, relativeTo: .headline).weight(.bold)
    public static let body = Font.custom("DM Sans", size: 16, relativeTo: .body)
    public static let bodySm = Font.custom("DM Sans", size: 14, relativeTo: .subheadline)
    public static let label = Font.custom("DM Sans", size: 13, relativeTo: .footnote).weight(.bold)
    public static let caption = Font.custom("DM Sans", size: 12, relativeTo: .caption).weight(.medium)
}
