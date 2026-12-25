import Foundation

// The member's training defaults (RF-SAU-TREINO-019, RN-SAU-TREINO-019): the limits and what the person types. The values
// belong to the health service, beside the workouts; they are changed here, in Preferências and in the dependent's
// profile. Pure.

public struct TrainingDefaults: Equatable, Sendable {
    public let sets: Int
    public let reps: Int
    /// Per set, in the exercises by time.
    public let durationSeconds: Int
    public let restSeconds: Int

    public init(sets: Int, reps: Int, durationSeconds: Int, restSeconds: Int) {
        self.sets = sets; self.reps = reps; self.durationSeconds = durationSeconds; self.restSeconds = restSeconds
    }
}

/// One of the four values, with its limits (SetTrainingDefaults.v1.json).
public enum TrainingField: CaseIterable, Sendable {
    case sets, reps, duration, rest

    var limits: ClosedRange<Int> {
        switch self {
        case .sets: 1...20
        case .reps: 1...200
        case .duration: 5...7200
        case .rest: 0...600
        }
    }

    /// The value typed; nil when it is not a number or is out of its limits.
    public func value(of typed: String) -> Int? {
        let text = typed.trimmingCharacters(in: .whitespaces)
        let value = self == .rest ? Self.rest(text) : Self.isDigits(text) ? Int(text) : nil
        return value.flatMap { limits.contains($0) ? $0 : nil }
    }

    private static func isDigits(_ text: String) -> Bool { !text.isEmpty && text.utf8.allSatisfy { (48...57).contains($0) } }

    /// The rest is typed in minutes: "2:00", or "2" and "1,5" as the rest of an exercise in Treinos takes them.
    private static func rest(_ text: String) -> Int? {
        let clock = text.split(separator: ":", omittingEmptySubsequences: false).map(String.init)
        if clock.count == 2 {
            guard clock.allSatisfy(isDigits), clock[0].count <= 2, clock[1].count == 2,
                  let minutes = Int(clock[0]), let seconds = Int(clock[1]), seconds < 60 else { return nil }
            return minutes * 60 + seconds
        }
        let parts = text.replacingOccurrences(of: ",", with: ".").split(separator: ".", omittingEmptySubsequences: false).map(String.init)
        guard (1...2).contains(parts.count), parts.allSatisfy({ isDigits($0) && $0.count <= 4 }),
              let minutes = Double(parts.joined(separator: ".")) else { return nil }
        return Int((minutes * 60).rounded())
    }
}

/// The four fields as typed.
public struct TrainingDraft: Equatable, Sendable {
    public private(set) var texts: [TrainingField: String]

    public init(sets: String, reps: String, duration: String, rest: String) {
        texts = [.sets: sets, .reps: reps, .duration: duration, .rest: rest]
    }

    public init(_ d: TrainingDefaults) {
        self.init(sets: "\(d.sets)", reps: "\(d.reps)", duration: "\(d.durationSeconds)", rest: TrainingDraft.clock(d.restSeconds))
    }

    public subscript(field: TrainingField) -> String {
        get { texts[field] ?? "" }
        set { texts[field] = newValue }
    }

    public func isValid(_ field: TrainingField) -> Bool { field.value(of: self[field]) != nil }

    /// The four values, saved together; nil when one of them is not valid, and then nothing is saved (C06).
    public var defaults: TrainingDefaults? {
        guard let sets = TrainingField.sets.value(of: self[.sets]), let reps = TrainingField.reps.value(of: self[.reps]),
              let duration = TrainingField.duration.value(of: self[.duration]), let rest = TrainingField.rest.value(of: self[.rest])
        else { return nil }
        return TrainingDefaults(sets: sets, reps: reps, durationSeconds: duration, restSeconds: rest)
    }

    /// Rest as a clock: "1:30".
    public static func clock(_ seconds: Int) -> String {
        let rest = seconds % 60
        return "\(seconds / 60):\(rest < 10 ? "0" : "")\(rest)"
    }
}
