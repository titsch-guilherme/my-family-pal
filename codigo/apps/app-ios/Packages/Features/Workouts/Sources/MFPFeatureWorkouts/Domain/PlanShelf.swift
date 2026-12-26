import Foundation

/// Where a new workout goes in the active plan (RN-SAU-TREINO-017): the end of the cycle or a day of the week.
public enum PlanPlacement: Sendable, Equatable, Hashable {
    case cycleEnd
    case weekday(Weekday)
}

/// Name and place suggested for a new workout (RF-SAU-TREINO-003 C05 to C07).
public enum NewWorkouts {
    public static let nameMax = 60

    /// The letter of a workout named by one: "Treino C", "C", "C — Costas e ombros".
    private static func letter(of name: String, word: String) -> Character? {
        let prefix = word + " "
        let rest = name.lowercased().hasPrefix(prefix.lowercased()) ? String(name.dropFirst(prefix.count)) : name
        let trimmed = rest.trimmingCharacters(in: .whitespaces)
        guard let first = trimmed.first, first.isASCII, first.isLetter else { return nil }
        let after = trimmed.dropFirst().drop { $0.isWhitespace }.first
        // Nothing after the letter, or a dash, a dot or a colon: "A" of "Abdômen" is not one.
        guard after.map({ "—–·:-".contains($0) }) ?? true else { return nil }
        return Character(first.uppercased())
    }

    /// The next free letter: "D" when the member already has A, B and C; `nil` when there is none left.
    public static func nextLetter(_ names: [String], word: String) -> String? {
        let used = Set(names.compactMap { letter(of: $0, word: word) })
        return "ABCDEFGHIJKLMNOPQRSTUVWXYZ".first { !used.contains($0) }.map(String.init)
    }

    /// The first rest day of the week from today; with no rest day, today (its workout is the one replaced).
    public static func firstRestDay(_ week: [Weekday: WeeklySlot], today: Weekday) -> Weekday {
        let all = Weekday.allCases
        let start = all.firstIndex(of: today) ?? 0
        return (0..<all.count).map { all[(start + $0) % all.count] }.first { week[$0]?.workoutId == nil } ?? today
    }

    public static func validName(_ name: String) -> Bool {
        (1...nameMax).contains(name.trimmingCharacters(in: .whitespacesAndNewlines).count)
    }
}

/// A day of a plan as the plans screen lists it; without `workoutName` it is a rest.
public struct PlanSlot: Sendable, Equatable {
    public let weekday: Weekday?
    public let workoutName: String?
    public let exerciseCount: Int
    public init(weekday: Weekday?, workoutName: String?, exerciseCount: Int = 0) {
        self.weekday = weekday; self.workoutName = workoutName; self.exerciseCount = exerciseCount
    }
}

/// A plan as the plans screen shows it (RF-SAU-TREINO-018).
public struct PlanSummary: Sendable, Equatable, Identifiable {
    public let id: String
    public let memberId: String
    public let name: String
    public let weekly: Bool
    public let days: Int
    public let workouts: Int
    public let rests: Int
    /// When it last changed: for a saved plan, when it was saved.
    public let updatedAt: Date
    public let slots: [PlanSlot]
    public init(id: String, memberId: String, name: String, weekly: Bool, days: Int, workouts: Int, rests: Int, updatedAt: Date, slots: [PlanSlot]) {
        self.id = id; self.memberId = memberId; self.name = name; self.weekly = weekly; self.days = days
        self.workouts = workouts; self.rests = rests; self.updatedAt = updatedAt; self.slots = slots
    }
}

/// A workout outside the member's active plan (RF-SAU-TREINO-017, -018).
public struct FreeWorkout: Sendable, Equatable, Identifiable {
    public let id: String
    public let name: String
    public let exerciseCount: Int
    public let minutes: Int
    public let lastSessionAt: Date?
    public init(id: String, name: String, exerciseCount: Int, minutes: Int, lastSessionAt: Date?) {
        self.id = id; self.name = name; self.exerciseCount = exerciseCount; self.minutes = minutes; self.lastSessionAt = lastSessionAt
    }
    public init(_ w: Workout) {
        self.init(id: w.id, name: w.name, exerciseCount: w.exerciseCount, minutes: w.estimatedMinutes, lastSessionAt: w.lastSessionAt)
    }

    /// The ones done last come first; the ones never done after them, in their order.
    static func recentFirst<T>(_ list: [T], date: (T) -> Date?) -> [T] {
        list.enumerated().sorted { a, b in
            let x = date(a.element) ?? .distantPast, y = date(b.element) ?? .distantPast
            return x == y ? a.offset < b.offset : x > y
        }.map(\.element)
    }
}

/// Everything of the plans screen: the member's active plan, the family's saved ones and the member's free workouts.
public struct PlanShelf: Sendable, Equatable {
    public let active: PlanSummary?
    public let saved: [PlanSummary]
    public let free: [FreeWorkout]
    public init(active: PlanSummary?, saved: [PlanSummary], free: [FreeWorkout]) {
        self.active = active; self.saved = saved; self.free = FreeWorkout.recentFirst(free) { $0.lastSessionAt }
    }
}

extension PlanRules {
    /// The days of a plan by weekday (RF-SAU-TREINO-010 C08): of a cycle, its first seven positions from Monday on; the
    /// member adjusts them.
    public static func week(of plan: WorkoutPlan) -> [Weekday: WeeklySlot] {
        switch plan.model {
        case .weekly(let days): return days
        case .cycle(let cycle):
            return Dictionary(uniqueKeysWithValues: Weekday.allCases.enumerated().map { i, d in
                (d, WeeklySlot(workoutId: cycle.indices.contains(i) ? cycle[i].workoutId : nil))
            })
        }
    }

    /// "Por estrutura": the week becomes a cycle of seven positions, Monday first.
    public static func byStructure(_ plan: WorkoutPlan) -> WorkoutPlan {
        guard case .weekly(let days) = plan.model else { return plan }
        var p = plan
        p.model = .cycle(Weekday.allCases.map { days[$0]?.workoutId.map(CycleSlot.workout) ?? .rest })
        p.lastDonePosition = nil
        return p
    }

    /// The plan without the workout of a day (RN-SAU-TREINO-018): in a cycle the position goes away and the last done one
    /// follows its workout (the one before, when it was the removed one); in a week the day becomes a rest. `nil` when it
    /// is the last workout: the plan keeps at least one.
    public static func removingDay(_ position: Int, from plan: WorkoutPlan) -> WorkoutPlan? {
        var p = plan
        switch plan.model {
        case .weekly(var days):
            guard Weekday.allCases.indices.contains(position) else { return nil }
            days[Weekday.allCases[position]] = WeeklySlot()
            guard days.values.contains(where: { $0.workoutId != nil }) else { return nil }
            p.model = .weekly(days)
        case .cycle(var cycle):
            guard cycle.indices.contains(position) else { return nil }
            cycle.remove(at: position)
            guard cycle.contains(where: { $0.workoutId != nil }) else { return nil }
            p.model = .cycle(cycle)
            p.lastDonePosition = plan.lastDonePosition.map { last in
                if last > position { return last - 1 }
                if last < position { return last }
                return position == 0 ? cycle.count - 1 : position - 1
            }
        }
        return p
    }

    /// "18:00" or "7:30" as the service takes it ("HH:MM"); `nil` when it is not a time of the day.
    public static func time(_ text: String) -> String? {
        let parts = text.trimmingCharacters(in: .whitespaces).split(separator: ":", omittingEmptySubsequences: false)
        guard parts.count == 2, (1...2).contains(parts[0].count), parts[1].count == 2, let h = Int(parts[0]), let m = Int(parts[1]),
              (0...23).contains(h), (0...59).contains(m) else { return nil }
        return (h < 10 ? "0" : "") + "\(h):" + (m < 10 ? "0" : "") + "\(m)"
    }
}
