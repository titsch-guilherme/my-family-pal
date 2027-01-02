import SwiftUI

public extension View {
    /// A screen that shows "today" goes on to the new day by itself (RN-ALI-CARDAPIO-028): `check` runs when the screen or the app
    /// comes to the front and again at midnight, and the screen compares its day with the device's. While it is `held`, because
    /// the person is adjusting or logging something, nothing runs; it runs as soon as that ends.
    func mfpDayTurn(held: Bool = false, check: @escaping @MainActor () -> Void) -> some View { modifier(DayTurn(held: held, check: check)) }
}

private struct DayTurn: ViewModifier {
    let held: Bool
    let check: @MainActor () -> Void
    @Environment(\.scenePhase) private var phase

    func body(content: Content) -> some View {
        content.task(id: !held && phase == .active) {
            guard !held, phase == .active else { return }
            while !Task.isCancelled {
                check()
                try? await Task.sleep(for: .seconds(DayTurnClock.wait(from: Date(), in: .autoupdatingCurrent)))
            }
        }
    }
}

enum DayTurnClock {
    /// Seconds to the next midnight, and never more than a minute: the clock or the time zone of the device may change meanwhile.
    static func wait(from now: Date, in calendar: Calendar) -> TimeInterval {
        guard let day = calendar.dateInterval(of: .day, for: now) else { return 60 }
        return min(60, max(0.1, day.end.timeIntervalSince(now) + 0.01))
    }
}
