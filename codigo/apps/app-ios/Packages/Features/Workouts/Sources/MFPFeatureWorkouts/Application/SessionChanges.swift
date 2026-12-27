import Foundation
import Synchronization

/// Tells whoever shows a session kept on the device that one started, changed or ended, so that they read it again.
public final class SessionChanges: Sendable {
    private let listeners = Mutex<[UUID: AsyncStream<Void>.Continuation]>([:])

    func send() {
        for listener in listeners.withLock({ Array($0.values) }) { listener.yield() }
    }

    /// One element per change from now on; the changes that come while one is being read count as one.
    func stream() -> AsyncStream<Void> {
        let id = UUID()
        let (stream, continuation) = AsyncStream.makeStream(of: Void.self, bufferingPolicy: .bufferingNewest(1))
        continuation.onTermination = { [weak self] _ in self?.listeners.withLock { $0[id] = nil } }
        listeners.withLock { $0[id] = continuation }
        return stream
    }
}
