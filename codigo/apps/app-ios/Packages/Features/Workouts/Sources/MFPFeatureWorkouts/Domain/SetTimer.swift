import Foundation

// The clock of a set done by time (RF-SAU-EXECUCAO-016, RN-SAU-EXECUCAO-017): a countdown (get ready, the target down to
// zero and, one side at a time, the change of side and the other side) or a stopwatch. Everything comes from the time each
// step started, never from the screen, so an app closed or in the background finds the clock where it should be
// (RN-SAU-EXECUCAO-010). Pure, as the other rules of the session.

/// Clock of the set in progress, kept with the session on the device.
public struct SetTimer: Sendable, Equatable, Codable {
    /// `prepare` and `switchSides` give time to take position; `run` is the time of the set.
    public enum Phase: String, Sendable, Codable { case prepare, run, switchSides }

    /// Exercise and set of the session, 0-based.
    public var exercise: Int
    public let set: Int
    /// Counts up until the person stops it; the other one counts down from the target.
    public let stopwatch: Bool
    /// Target of the set, of each side when it is one side at a time. A stopwatch may have none.
    public let targetSeconds: Int?
    public let perSide: Bool
    public internal(set) var phase: Phase
    /// When the phase started, moved forward by the pauses.
    public var startedAt: Date
    /// Seconds held on the first side, once it is over.
    public internal(set) var firstSide: Int?
    /// Seconds of the phase already gone when it stopped: by itself or with the workout (RN-SAU-EXECUCAO-014).
    public internal(set) var pausedElapsed: Double?
    public internal(set) var pausedWithWorkout: Bool?

    public init(exercise: Int, set: Int, stopwatch: Bool, targetSeconds: Int?, perSide: Bool = false, phase: Phase, startedAt: Date) {
        self.exercise = exercise; self.set = set; self.stopwatch = stopwatch; self.targetSeconds = targetSeconds
        self.perSide = perSide; self.phase = phase; self.startedAt = startedAt
    }

    public var isPaused: Bool { pausedElapsed != nil }
    /// The first of two sides is counting: the main action changes sides instead of logging.
    public var onFirstSide: Bool { phase == .run && perSide && firstSide == nil }
}

/// What the clock says at one moment.
public struct SetTimerReading: Sendable, Equatable {
    public struct Finish: Sendable, Equatable {
        public let seconds: Int
        public let at: Date
    }

    /// The clock with the phases that ended by themselves behind it.
    public let timer: SetTimer
    /// Seconds on display: the ones left in a countdown (and while taking position), the ones done in a stopwatch.
    public let seconds: Int
    /// Whole seconds of the set done so far, on this side.
    public let doneSeconds: Int
    /// Part of the target: what is left of a countdown, what is done of a stopwatch (0 to 1).
    public let fraction: Double
    /// The stopwatch reached its target; it goes on.
    public let targetReached: Bool
    /// A countdown that got to zero (both sides, when it is one at a time): the time to log and when it ended.
    public let finished: Finish?

    /// Time "Parar e registrar" and "Concluir série" log: what was done, at least 1 s; of two sides, the shorter one.
    public var secondsToLog: Int { SetTimerRules.logged(timer, max(1, doneSeconds)) }
}

/// What the person should hear now, each one once (RN-SAU-EXECUCAO-013, -017).
public enum SetTimerCue: Sendable, Equatable { case lastSeconds(side: Int), switchSides, end, target }

public enum SetTimerRules {
    /// Seconds of "Prepare-se" and of "Troque de lado".
    public static let prepareSeconds = 5
    /// A set goes from 1 s to 6 h; the stopwatch stops there.
    public static let maxSeconds = 21_600
    /// Only what has just happened sounds: an app opened long after the time was up stays silent.
    static let fresh: TimeInterval = 2

    /// Seconds of the phase at `now`, to the millisecond: a date keeps fractions a whole second would lose.
    private static func elapsed(_ t: SetTimer, _ now: Date) -> Double {
        ((t.pausedElapsed ?? max(0, now.timeIntervalSince(t.startedAt))) * 1000).rounded() / 1000
    }

    private static func enter(_ t: SetTimer, _ phase: SetTimer.Phase, at start: Date) -> SetTimer {
        var next = t
        next.phase = phase; next.startedAt = start; next.pausedElapsed = nil; next.pausedWithWorkout = nil
        return next
    }

    /// Each side counts; the set takes the shorter one.
    static func logged(_ t: SetTimer, _ seconds: Int) -> Int { min(t.firstSide ?? seconds, seconds) }

    /// Walks the phases that ended by themselves up to `now`; each starts when the one before it ended.
    private static func advance(_ timer: SetTimer, to now: Date) -> (SetTimer, SetTimerReading.Finish?) {
        var t = timer
        while true {
            let target = t.targetSeconds ?? 0
            let length = t.phase != .run ? Double(prepareSeconds) : t.stopwatch ? .infinity : Double(target)
            guard elapsed(t, now) >= length else { return (t, nil) }
            let end = t.startedAt.addingTimeInterval(length)
            if t.phase != .run {
                t = enter(t, .run, at: end)
            } else if t.onFirstSide {
                t.firstSide = target
                t = enter(t, .switchSides, at: end)
            } else {
                return (t, .init(seconds: logged(t, target), at: end))
            }
        }
    }

    public static func read(_ state: SetTimer, at now: Date) -> SetTimerReading {
        let (t, finished) = advance(state, to: now)
        let gone = min(elapsed(t, now), Double(maxSeconds))
        guard t.phase == .run else {
            return .init(timer: t, seconds: Int((Double(prepareSeconds) - gone).rounded(.up)), doneSeconds: 0, fraction: 0, targetReached: false, finished: finished)
        }
        let done = Int(gone), target = t.targetSeconds ?? 0
        guard t.stopwatch else {
            let left = max(0, Double(target) - gone), seconds = Int(left.rounded(.up))
            return .init(timer: t, seconds: seconds, doneSeconds: target - seconds, fraction: left / Double(max(target, 1)), targetReached: false, finished: finished)
        }
        return .init(timer: t, seconds: done, doneSeconds: done, fraction: target > 0 ? min(1, gone / Double(target)) : 0,
                     targetReached: target > 0 && done >= target, finished: nil)
    }

    /// When the countdown gets to zero by itself, with the other side; nil when paused and in a stopwatch.
    public static func endsAt(_ t: SetTimer) -> Date? {
        t.stopwatch || t.isPaused ? nil : advance(t, to: .distantFuture).1?.at
    }

    /// Starts the clock of the set to do of the exercise on screen. It ends the rest and resumes a paused workout. With
    /// another clock running, or without a target to count down from, nothing starts.
    @discardableResult
    public static func start(_ s: inout WorkoutSession, targetSeconds: Int?, perSide: Bool, at now: Date) -> Bool {
        guard s.timer == nil, let e = s.current, e.exercise.logType.hasDuration, let set = e.currentSetIndex else { return false }
        let up = e.exercise.usesStopwatch
        guard up || (targetSeconds ?? 0) > 0 else { return false }
        SessionPause.resume(&s, at: now)
        s.rest = nil
        s.timer = SetTimer(exercise: s.currentIndex, set: set, stopwatch: up, targetSeconds: targetSeconds, perSide: perSide && !up,
                           phase: up ? .run : .prepare, startedAt: now)
        s.lastActivityAt = now
        return true
    }

    /// "Começar agora": skips "Prepare-se" and "Troque de lado".
    public static func skipPrepare(_ s: inout WorkoutSession, at now: Date) {
        guard let t = s.timer.map({ advance($0, to: now).0 }), t.phase != .run else { return }
        SessionPause.resume(&s, at: now)
        s.timer = enter(t, .run, at: now)
    }

    /// "Trocar de lado" before the first side gets to zero: the time held so far is the one of that side.
    public static func endFirstSide(_ s: inout WorkoutSession, at now: Date) {
        guard let r = s.timer.map({ read($0, at: now) }), r.timer.onFirstSide else { return }
        SessionPause.resume(&s, at: now)
        var t = r.timer
        t.firstSide = max(1, r.doneSeconds)
        s.timer = enter(t, .switchSides, at: now)
    }

    /// Logs the set of the clock and leaves the person on the exercise they are looking at.
    public static func log(_ s: inout WorkoutSession, seconds: Int, at when: Date) {
        guard let t = s.timer, s.exercises.indices.contains(t.exercise) else { s.timer = nil; return }
        let here = s.currentIndex
        SessionRules.logSet(&s, exercise: t.exercise, set: t.set, value: LoggedSet(durationSeconds: seconds), at: when)
        if here != t.exercise { s.currentIndex = here }
        s.timer = nil
    }

    /// The set ends with the summary already open: no rest starts, and the workout lasts until the end of that set.
    static func logInSummary(_ s: inout WorkoutSession, seconds: Int, at when: Date) {
        log(&s, seconds: seconds, at: when)
        s.rest = nil
        s.endedAt = s.endedAt.map { max($0, when) }
        s.lastActivityAt = max(s.lastActivityAt, when)
    }

    /// "Pausar" and "Retomar" of the clock of the set. With the workout paused, resuming it resumes the workout.
    public static func toggle(_ s: inout WorkoutSession, at now: Date) {
        guard var t = s.timer else { return }
        if t.isPaused {
            SessionPause.resume(&s, at: now)
            t = s.timer ?? t
            release(&t, at: now)
        } else {
            hold(&t, withWorkout: false, at: now)
        }
        s.timer = t
        s.lastActivityAt = now
    }

    static func hold(_ t: inout SetTimer, withWorkout: Bool, at now: Date) {
        guard !t.isPaused else { return }
        let (at, finished) = advance(t, to: now)
        guard finished == nil else { return }
        t = at
        t.pausedElapsed = elapsed(at, now); t.pausedWithWorkout = withWorkout
    }

    static func release(_ t: inout SetTimer, at now: Date) {
        if let gone = t.pausedElapsed { t = enter(t, t.phase, at: now.addingTimeInterval(-gone)) }
    }

    /// The set of the clock left the session, or was logged by hand: the clock goes with it.
    static func drop(_ s: inout WorkoutSession, exercise: Int, set: Int? = nil) {
        if let t = s.timer, t.exercise == exercise, set == nil || t.set == set { s.timer = nil }
    }

    /// The person cut a count that was running (paused, cancelled, logged before the end, changed sides): the sound that
    /// began for its last seconds has nothing left to announce, as in the rest (RN-SAU-EXECUCAO-013).
    static func interrupts(from old: SetTimer?, to new: SetTimer?) -> Bool {
        guard let old, old.phase == .run, !old.isPaused else { return false }
        return new.map { $0.isPaused || $0.phase != .run } ?? true
    }

    public static func cue(_ state: SetTimer, at now: Date) -> SetTimerCue? {
        guard !state.isPaused else { return nil }
        let r = read(state, at: now), t = r.timer
        func isFresh(_ at: Date) -> Bool { now.timeIntervalSince(at) < fresh }
        if let f = r.finished { return isFresh(f.at) ? .end : nil }
        switch t.phase {
        case .prepare: return nil
        // Changed by hand before zero, nothing to signal.
        case .switchSides: return t.firstSide == t.targetSeconds && isFresh(t.startedAt) ? .switchSides : nil
        case .run where !t.stopwatch: return r.seconds == 3 ? .lastSeconds(side: t.firstSide == nil ? 1 : 2) : nil
        case .run: return r.targetReached && isFresh(t.startedAt.addingTimeInterval(Double(t.targetSeconds ?? 0))) ? .target : nil
        }
    }
}
