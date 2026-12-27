import Foundation

/// What the panel of the clock of a set, the main button and the screen reader say at each moment (RF-SAU-EXECUCAO-016).
struct SetClockText {
    let title: String
    let time: String
    let meta: String?
    let spoken: String

    init(_ r: SetTimerReading, exercise: String, sets: Int) {
        let phase = r.timer.phase, target = r.timer.targetSeconds.map(Fmt.setTime)
        title = r.timer.isPaused ? T.sessionSetPaused : phase == .prepare ? T.sessionGetReady : phase == .switchSides ? T.sessionSwitchSides
            : T.sessionSetOfTotal(r.timer.set + 1, sets)
        time = phase == .run ? Fmt.clockDigits(r.seconds) : String(r.seconds)
        meta = target.map {
            switch phase {
            case .prepare: T.healthJoinDot(exercise, $0)
            case .switchSides: T.sessionSecondSide(exercise, $0)
            case .run: r.targetReached ? T.sessionSetTargetReached($0) : T.sessionSetTarget($0)
            }
        }
        spoken = [exercise, title, time].joined(separator: ", ")
    }

    static func action(_ r: SetTimerReading) -> String {
        r.timer.phase != .run ? T.sessionStartNow : r.timer.onFirstSide ? T.sessionSwitchSidesNow : r.timer.stopwatch ? T.sessionFinishSet : T.sessionStopAndLog
    }

    /// The start, half, the last 10 s and the changes, never each second: the text only changes when there is news (C13).
    static func announcement(_ r: SetTimerReading) -> String {
        let target = r.timer.targetSeconds ?? 0
        if r.timer.isPaused { return T.sessionSetPaused }
        switch r.timer.phase {
        case .prepare: return T.sessionGetReady
        case .switchSides: return T.sessionSwitchSides
        case .run where r.timer.stopwatch: return r.targetReached ? T.sessionSetTargetReached(Fmt.setTime(target)) : T.sessionStopwatchStartedA11y
        case .run:
            let half = target / 2
            if r.seconds <= 10, half > 10 { return T.sessionTenSecondsLeftA11y }
            return r.seconds <= half ? T.sessionHalfwayA11y(Fmt.setTime(half)) : T.sessionCountdownStartedA11y(Fmt.setTime(target))
        }
    }
}
