import SwiftUI

extension EnvironmentValues {
    /// Is there a connection now? The app says; `true` where nobody does.
    @Entry public var mfpOnline = true
}

/// A screen with nothing to show because its read failed and nothing is stored: `failed`, or `offline` with "Tentar de novo"
/// when there is no connection, and then it reads again on its own when the connection returns (RF-APP-DADOS-003 C02,
/// SAU-P-63). "Tentar de novo" stays without a connection too: the system may be wrong about it. Without `onRetry`, the same
/// answer would come again, and only `failed` shows.
public struct MfpLoadError<Failed: View>: View {
    let offline: String
    let retry: String
    let onRetry: (@MainActor () async -> Void)?
    let failed: Failed
    @Environment(\.mfpOnline) private var online

    public init(offline: String, retry: String, onRetry: (@MainActor () async -> Void)?, @ViewBuilder failed: () -> Failed) {
        self.offline = offline; self.retry = retry; self.onRetry = onRetry; self.failed = failed()
    }

    public var body: some View {
        VStack(spacing: 0) {
            if !online, let onRetry {
                MfpEmptyState(offline) { MfpButton(retry) { Task { await onRetry() } } }.frame(maxWidth: .infinity)
            } else {
                failed
            }
        }
        // The reading takes this view off the screen: it goes on by itself.
        .onChange(of: online) { _, back in if back, let onRetry { Task { await onRetry() } } }
    }
}
