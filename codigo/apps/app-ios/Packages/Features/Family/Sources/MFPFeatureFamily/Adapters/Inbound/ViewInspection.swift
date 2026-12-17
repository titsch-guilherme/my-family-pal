#if DEBUG
import Combine

/// Screen-test hook (ViewInspector's inspection pattern, DEC-291), as in the app target: lets a test read and tap a hosted
/// view with its live `@State`. Debug builds only; nothing calls it outside the tests.
@MainActor final class ViewInspection<V>: @unchecked Sendable {
    let notice = PassthroughSubject<UInt, Never>()
    var callbacks: [UInt: (V) -> Void] = [:]

    func visit(_ view: V, _ line: UInt) {
        if let callback = callbacks.removeValue(forKey: line) { callback(view) }
    }
}
#endif
