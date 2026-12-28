import SwiftUI
#if os(iOS)
import UIKit
#endif

/// The side a sideways drag over a page of the workout asks for (RF-SAU-EXECUCAO-005 C05, RF-SAU-EXECUCAO-007 C05): more
/// than 80 pt across and more than twice as much across as down.
enum SidewaysSwipe: Equatable {
    case left, right

    init?(_ t: CGSize) {
        guard abs(t.width) > 80, abs(t.width) > 2 * abs(t.height) else { return nil }
        self = t.width < 0 ? .left : .right
    }
}

extension View {
    /// Swiping a page of the workout sideways. On the iPhone the gesture is UIKit's: it takes the touch from the button under
    /// the finger. SwiftUI's `DragGesture` ran together with it, and lifting the finger over "Salvar treino" also ended the
    /// workout (DIV-2445).
    @ViewBuilder func onSidewaysSwipe(_ action: @escaping (SidewaysSwipe) -> Void) -> some View {
        #if os(iOS)
        gesture(SidewaysPan { t in if let side = SidewaysSwipe(t) { action(side) } })
        #else
        simultaneousGesture(DragGesture(minimumDistance: 30).onEnded { v in
            if let side = SidewaysSwipe(v.translation) { action(side) }
        })
        #endif
    }
}

#if os(iOS)
/// Begins only when the finger goes sideways: every other direction stays with the page's scrolling.
private struct SidewaysPan: UIGestureRecognizerRepresentable {
    let onEnded: (CGSize) -> Void

    final class Coordinator: NSObject, UIGestureRecognizerDelegate {
        func gestureRecognizerShouldBegin(_ recognizer: UIGestureRecognizer) -> Bool {
            guard let pan = recognizer as? UIPanGestureRecognizer else { return true }
            let v = pan.velocity(in: pan.view)
            return abs(v.x) > abs(v.y) * 1.5
        }
    }

    func makeCoordinator(converter: CoordinateSpaceConverter) -> Coordinator { Coordinator() }

    func makeUIGestureRecognizer(context: Context) -> UIPanGestureRecognizer {
        let pan = UIPanGestureRecognizer()
        pan.delegate = context.coordinator
        return pan
    }

    func handleUIGestureRecognizerAction(_ recognizer: UIPanGestureRecognizer, context: Context) {
        guard recognizer.state == .ended else { return }
        let t = recognizer.translation(in: recognizer.view)
        onEnded(CGSize(width: t.x, height: t.y))
    }
}
#endif
