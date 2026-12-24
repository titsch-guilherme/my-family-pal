import Foundation

/// A workout done without the guided session (RF-SAU-TREINO-007 C04, C05; RN-SAU-TREINO-006): no sets, only when and how
/// long. `sessionId` is made when the sheet opens, so that sending it again does not log the workout twice.
public struct QuickLog: Sendable, Equatable {
    public let sessionId: String
    public let memberId: String
    public let workoutId: String
    public let performedAt: Date
    public let durationMinutes: Int?
    public init(sessionId: String, memberId: String, workoutId: String, performedAt: Date, durationMinutes: Int?) {
        self.sessionId = sessionId; self.memberId = memberId; self.workoutId = workoutId
        self.performedAt = performedAt; self.durationMinutes = durationMinutes
    }
}

/// Rules of the quick log. Pure.
public enum QuickLogRules {
    /// Days back a quick log may go, today excluded; the service refuses older ones (`date-too-old`).
    public static let maxDays = 30
    /// Longest duration the command takes, in minutes.
    public static let maxMinutes = 600

    public static func oldest(_ now: Date, calendar: Calendar) -> Date {
        let today = calendar.startOfDay(for: now)
        return calendar.date(byAdding: .day, value: -maxDays, to: today) ?? today
    }

    /// A day from `oldest` to today, whatever its time.
    public static func validDay(_ day: Date, now: Date, calendar: Calendar) -> Bool {
        let start = calendar.startOfDay(for: day)
        return start >= oldest(now, calendar: calendar) && start <= calendar.startOfDay(for: now)
    }

    /// Empty is allowed: the session is saved without a duration.
    public static func validMinutes(_ text: String) -> Bool {
        let t = text.trimmingCharacters(in: .whitespaces)
        return t.isEmpty || Int(t).map { (1...maxMinutes).contains($0) } == true
    }

    /// "18:00" on that day; nil when it is not a time.
    public static func moment(_ day: Date, time: String, calendar: Calendar) -> Date? {
        let parts = time.trimmingCharacters(in: .whitespaces).split(separator: ":", omittingEmptySubsequences: false)
        guard parts.count == 2, let h = Int(parts[0]), let m = Int(parts[1]), (0..<24).contains(h), (0..<60).contains(m) else { return nil }
        return calendar.date(bySettingHour: h, minute: m, second: 0, of: day)
    }
}
