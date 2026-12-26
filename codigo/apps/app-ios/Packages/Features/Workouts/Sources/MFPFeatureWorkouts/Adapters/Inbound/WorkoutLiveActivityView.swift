#if canImport(ActivityKit) && canImport(WidgetKit) && os(iOS)
import ActivityKit
import MFPDesignSystem
import SwiftUI
import WidgetKit

/// Apresentação da Live Activity da sessão (tela bloqueada e Dynamic Island), usada pela extensão de widgets do app.
public struct WorkoutLiveActivityWidget: Widget {
    public init() {}

    public var body: some WidgetConfiguration {
        ActivityConfiguration(for: WorkoutActivityAttributes.self) { context in
            LockScreenView(attributes: context.attributes, state: context.state)
                .activityBackgroundTint(Color.black.opacity(0.35))
                .activitySystemActionForegroundColor(.white)
        } dynamicIsland: { context in
            DynamicIsland {
                DynamicIslandExpandedRegion(.leading) { AppMark() }
                DynamicIslandExpandedRegion(.center) {
                    VStack(alignment: .leading, spacing: 2) {
                        Text(context.state.exerciseName).font(.headline).lineLimit(1)
                        Text(subtitle(context.state)).font(.caption).foregroundStyle(.secondary)
                    }
                }
                DynamicIslandExpandedRegion(.trailing) { RestClock(state: context.state).font(.title3.monospacedDigit()) }
                DynamicIslandExpandedRegion(.bottom) { Actions(state: context.state) }
            } compactLeading: {
                AppMark(size: 20)
            } compactTrailing: {
                RestClock(state: context.state).font(.caption.monospacedDigit()).frame(maxWidth: 44)
            } minimal: {
                AppMark(size: 20)
            }
        }
    }
}

private func subtitle(_ s: WorkoutActivityAttributes.ContentState) -> String {
    let set = T.sessionSetOfTotal(s.setNumber, s.setCount)
    return s.setTarget.isEmpty ? set : T.healthJoinDot(set, s.setTarget)
}

private struct AppMark: View {
    var size: CGFloat = 28
    var body: some View {
        MfpStrokeIcon(HealthGlyph.pulse, size: size * 0.58)
            .foregroundStyle(.white)
            .frame(width: size, height: size)
            .background(MfpColor.actionPrimaryBg, in: .rect(cornerRadius: size * 0.28))
    }
}

private struct RestClock: View {
    let state: WorkoutActivityAttributes.ContentState
    /// A fixed instant draws the countdown as it stands then (capture tests); `nil` follows the system clock.
    var at: Date? = nil
    var body: some View {
        if let clock = state.clock {
            if let seconds = clock.pausedSeconds {
                Text(Fmt.clockDigits(seconds))
            } else if let at {
                Text(Fmt.clockDigits(clock.endsAt.map { Int($0.timeIntervalSince(at).rounded(.up)) } ?? Int(at.timeIntervalSince(clock.startsAt))))
            } else {
                // The system stops at the end of the interval: zero, or the 6 h of the longest set.
                Text(timerInterval: clock.startsAt...(clock.endsAt ?? clock.startsAt.addingTimeInterval(Double(SetTimerRules.maxSeconds))),
                     countsDown: !clock.stopwatch)
            }
        } else if let left = state.restPausedLeft {
            Text(String(format: "%d:%02d", left / 60, left % 60))
        } else if state.paused == true {
            Text(T.sessionPaused).font(.caption)
        } else if let at, let ends = state.restEndsAt, ends > at {
            let left = Int(ends.timeIntervalSince(at).rounded(.up))
            Text(String(format: "%d:%02d", left / 60, left % 60))
        } else if at == nil, let ends = state.restEndsAt, ends > .now {
            Text(timerInterval: Date.now...ends, countsDown: true)
        } else {
            Text(T.sessionRestDone).font(.caption)
        }
    }
}

private struct Actions: View {
    let state: WorkoutActivityAttributes.ContentState
    var at: Date? = nil
    var body: some View {
        if let clock = state.clock {
            HStack(spacing: 8) {
                Button(intent: NextOfSetClockIntent()) {
                    Text(clock.firstSide && !clock.stopwatch ? T.sessionSwitchSidesNow : clock.stopwatch ? T.sessionFinishSet : T.sessionStopAndLog).frame(maxWidth: .infinity)
                }
                Button(intent: ToggleSetClockIntent()) { Text(clock.pausedSeconds == nil ? T.sessionPause : T.sessionResume).frame(maxWidth: .infinity) }
            }
            .font(.subheadline.bold())
            .buttonStyle(.bordered)
            .buttonBorderShape(.capsule)
            .tint(.white)
        } else if state.restEndsAt.map({ $0 > (at ?? .now) }) == true {
            HStack(spacing: 8) {
                Button(intent: SkipRestIntent()) { Text(T.sessionSkipRest).frame(maxWidth: .infinity) }
                Button(intent: AddRestIntent()) { Text(T.sessionPlusSeconds(15)).frame(maxWidth: .infinity) }
            }
            .font(.subheadline.bold())
            .buttonStyle(.bordered)
            .buttonBorderShape(.capsule)
            .tint(.white)
        }
    }
}

/// The lock-screen presentation. Internal so the capture test can draw it: the system only shows it outside the app.
struct LockScreenView: View {
    let attributes: WorkoutActivityAttributes
    let state: WorkoutActivityAttributes.ContentState
    /// A fixed instant instead of the system clock, so a capture does not depend on when it runs.
    var at: Date? = nil
    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack(spacing: 10) {
                AppMark()
                VStack(alignment: .leading, spacing: 2) {
                    Text(state.exerciseName).font(.system(size: 15, weight: .bold)).lineLimit(1)
                    Text(subtitle(state)).font(.system(size: 13)).opacity(0.8)
                }
                Spacer(minLength: 0)
                VStack(alignment: .trailing, spacing: 0) {
                    Text(state.clock.map { $0.pausedSeconds != nil ? T.sessionSetPaused : $0.stopwatch ? T.sessionTimeColumn : T.sessionTimeLeft }
                         ?? (state.paused == true ? T.sessionPaused : state.restPausedLeft != nil ? T.sessionRestPaused : T.sessionRest))
                        .font(.system(size: 13)).opacity(0.8)
                    RestClock(state: state, at: at).font(.system(size: 30, weight: .semibold).monospacedDigit()).multilineTextAlignment(.trailing)
                }
            }
            if let clock = state.clock {
                clockBar(clock)
            } else if let at, let ends = state.restEndsAt, let total = state.restTotalSeconds, total > 0, ends > at {
                ProgressView(value: min(1, max(0, ends.timeIntervalSince(at) / TimeInterval(total)))).tint(MfpColor.progressFill)
            } else if at == nil, let ends = state.restEndsAt, let total = state.restTotalSeconds, ends > .now {
                ProgressView(timerInterval: ends.addingTimeInterval(-TimeInterval(total))...ends, countsDown: true) { EmptyView() } currentValueLabel: { EmptyView() }
                    .tint(MfpColor.progressFill)
            }
            Actions(state: state, at: at)
        }
        .foregroundStyle(.white)
        .padding(14)
        .accessibilityElement(children: .contain)
        .accessibilityLabel(attributes.workoutName)
    }

    /// What is left of the countdown, or how much of the target the stopwatch has.
    @ViewBuilder private func clockBar(_ c: SessionGlance.Clock) -> some View {
        if let target = c.targetSeconds, target > 0 {
            let ends = c.startsAt.addingTimeInterval(Double(target))
            if let seconds = c.pausedSeconds ?? at.map({ Int((c.stopwatch ? $0.timeIntervalSince(c.startsAt) : ends.timeIntervalSince($0)).rounded(.up)) }) {
                ProgressView(value: min(1, max(0, Double(seconds) / Double(target)))).tint(MfpColor.progressFill)
            } else {
                ProgressView(timerInterval: c.startsAt...ends, countsDown: !c.stopwatch) { EmptyView() } currentValueLabel: { EmptyView() }
                    .tint(MfpColor.progressFill)
            }
        }
    }
}
#endif
