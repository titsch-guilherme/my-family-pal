import SwiftUI

/// Botão primário de conteúdo (abeto). Liquid Glass fica só no chrome do sistema (ADR-0027).
public struct MfpPrimaryButtonStyle: ButtonStyle {
    public init() {}
    public func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(MfpFont.title)
            .foregroundStyle(MfpColor.actionPrimaryFg)
            .padding(.horizontal, MfpSpace.s6)
            .frame(minHeight: 48)
            .background(MfpColor.actionPrimaryBg.opacity(configuration.isPressed ? 0.85 : 1),
                        in: .rect(cornerRadius: MfpRadius.md))
    }
}

extension ButtonStyle where Self == MfpPrimaryButtonStyle {
    public static var mfpPrimary: MfpPrimaryButtonStyle { MfpPrimaryButtonStyle() }
}

/// Cartão de conteúdo sobre `bgSurface`.
public struct MfpCard<Content: View>: View {
    private let content: Content
    public init(@ViewBuilder content: () -> Content) { self.content = content() }

    public var body: some View {
        content
            .padding(MfpSpace.s4)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(MfpColor.bgSurface, in: .rect(cornerRadius: MfpRadius.lg))
            .overlay(RoundedRectangle(cornerRadius: MfpRadius.lg).stroke(MfpColor.borderDefault))
    }
}
