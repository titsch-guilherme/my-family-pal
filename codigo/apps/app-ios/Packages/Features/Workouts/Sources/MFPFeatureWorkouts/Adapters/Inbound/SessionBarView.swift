import MFPDesignSystem
import Observation
import SwiftUI

/// The workout in progress for the main screens of the app (RF-SAU-EXECUCAO-015): the session on the device (ADR-0038),
/// so it needs no network and signing out erases it.
@Observable @MainActor
public final class SessionBarModel {
    let useCases: WorkoutsUseCases
    public private(set) var session: WorkoutSession?
    /// "Continuar" tapped: Treinos opens the execution of this session and clears it.
    var requested: WorkoutSession?

    public init(useCases: WorkoutsUseCases) { self.useCases = useCases }

    /// Follows the device while the main area is open; out of it nothing is kept, so an old session is never drawn.
    public func follow() async {
        let changes = useCases.sessionChanges.stream()
        defer { session = nil }
        session = await useCases.ongoingOnDevice()
        for await _ in changes { session = await useCases.ongoingOnDevice() }
    }

    /// Asks Treinos to go on with the session, where the person stopped.
    public func goOn() { requested = session }
}

/// What the card says, out of the view to be tested.
struct SessionBarText: Equatable {
    /// The spoken rest goes down in steps, so the name of the card does not change every second.
    static let spokenRestStep = 15

    let title: String
    let time: String
    let meta: String
    let label: String
    let style: MfpSessionBarStyle

    init(_ g: SessionBarGlance) {
        let step = g.step.map { T.sessionStep($0, g.steps) } ?? T.sessionNoExercisesYet
        let clock = Fmt.clock(g.elapsedSeconds)
        let minutes = g.elapsedSeconds / 60
        title = g.memberName.map { T.healthJoinDot($0, g.workoutName) } ?? g.workoutName
        let who = g.memberName.map { "\($0), \(g.workoutName)" } ?? g.workoutName
        var spoken = minutes == 1 ? T.workoutsSessionBarMinute : T.workoutsSessionBarMinutes(minutes)
        if g.paused {
            style = .paused; time = T.workoutsSessionBarPaused; meta = T.healthJoinDot(clock, step)
        } else if let rest = g.restSeconds {
            style = .rest; time = T.sessionRestChip(Fmt.clock(rest)); meta = step
            spoken = T.workoutsSessionBarRestSpoken((rest + Self.spokenRestStep - 1) / Self.spokenRestStep * Self.spokenRestStep)
        } else {
            style = .running; time = clock; meta = step
        }
        label = g.paused ? T.workoutsSessionBarPausedLabel(who, spoken, step.lowercased(with: Fmt.locale))
            : T.workoutsSessionBarLabel(who, spoken, step.lowercased(with: Fmt.locale))
    }
}

/// The card "Continuar", drawn again every second while there is a workout.
public struct SessionBarView: View {
    let model: SessionBarModel
    let onContinue: () -> Void

    public init(model: SessionBarModel, onContinue: @escaping () -> Void) { self.model = model; self.onContinue = onContinue }

    public var body: some View {
        if let s = model.session {
            TimelineView(.periodic(from: s.startedAt, by: 1)) { _ in
                let text = SessionBarText(SessionBarGlance(s, at: model.useCases.now))
                MfpSessionBar(title: text.title, time: text.time, meta: text.meta, actionTitle: T.commonContinue, label: text.label,
                              style: text.style) {
                    model.goOn()
                    onContinue()
                }
            }
        }
    }
}
