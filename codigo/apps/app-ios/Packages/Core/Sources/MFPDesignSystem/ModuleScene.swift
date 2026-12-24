import SwiftUI

// ModuleScene (05-design/design-system/componentes/3-aprovado/ModuleScene; RF-ONB-MODULOS-004): the same eight shapes
// move from one drawing to the next, from wherever they are when the scene changes half way.

extension SceneFill {
    /// Illustration colours, from the palettes of the four blocks (ADR-0080).
    var color: Color {
        switch self {
        case .salvia: Color(hexLight: 0x4A5539, hexDark: 0x8B966C)
        case .rose: Color(hexLight: 0xC58680, hexDark: 0xD9A39B)
        case .abeto: Color(hexLight: 0x437158, hexDark: 0x7FA78F)
        case .nogueira: Color(hexLight: 0x8D6D52, hexDark: 0xC0A084)
        case .paper, .detail: Color(hexLight: 0xFFFFFF, hexDark: 0x201F18)
        case .line: Color(hexLight: 0xCBC6B6, hexDark: 0x5A5849)
        case .salviaSoft: Color(hexLight: 0x8B966C, hexDark: 0xC8D0B0)
        case .abetoSoft: Color(hexLight: 0x7FA78F, hexDark: 0xD0E0D5)
        case .nogueiraSoft: Color(hexLight: 0xC0A084, hexDark: 0xEADCCD)
        case .roseSoft: Color(hexLight: 0xD9A39B, hexDark: 0xF5DEDA)
        }
    }
}

/// A rounded rectangle in the coordinates of the drawing, fitted and centred in the view. The easing overshoots, so a
/// shape on its way out passes zero: nothing is drawn then.
struct SceneRectangle: Shape {
    var rect: CGRect
    var radius: CGFloat

    var animatableData: AnimatablePair<CGRect.AnimatableData, CGFloat> {
        get { AnimatablePair(rect.animatableData, radius) }
        set { rect.animatableData = newValue.first; radius = newValue.second }
    }

    func path(in bounds: CGRect) -> Path {
        // `CGRect.width` is never negative: the sign is in the size.
        guard rect.size.width > 0, rect.size.height > 0 else { return Path() }
        let size = SceneMetrics.size
        let scale = min(bounds.width / size.width, bounds.height / size.height)
        let fit = CGAffineTransform(translationX: bounds.midX - size.width * scale / 2, y: bounds.midY - size.height * scale / 2)
            .scaledBy(x: scale, y: scale)
        let corner = min(max(radius, 0), rect.size.width / 2, rect.size.height / 2)
        return Path(roundedRect: rect, cornerRadius: corner, style: .circular).applying(fit)
    }
}

/// Animated scene of a module. With "Reduzir movimento", or `still`, the scene is drawn finished. Decorative: hidden from
/// VoiceOver.
public struct MfpModuleScene: View {
    let scene: MfpScene
    let still: Bool?
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    public init(_ scene: MfpScene, still: Bool? = nil) { self.scene = scene; self.still = still }

    /// Where a shape waits while the scene does not use it: a point in the middle of the drawing.
    private static let nowhere = CGRect(x: SceneMetrics.size.width / 2, y: SceneMetrics.size.height / 2, width: 0, height: 0)

    private func animation(_ shape: SceneShape) -> Animation? {
        if still ?? reduceMotion { return nil }
        let e = SceneMetrics.easing
        return .timingCurve(e.0, e.1, e.2, e.3, duration: SceneMetrics.duration).delay(shape.delay)
    }

    public var body: some View {
        let boxes = scene.boxes
        ZStack {
            ForEach(SceneShape.allCases, id: \.self) { shape in
                let box = boxes[shape]
                SceneRectangle(rect: box?.rect ?? Self.nowhere, radius: box?.radius ?? 0)
                    .fill((box?.fill ?? shape.fill).color)
                    .opacity(box == nil ? 0 : 1)
                    .animation(animation(shape), value: scene)
            }
        }
        .accessibilityHidden(true)
    }
}
