import Foundation
import MFPNavigation
import MFPNotifications

// Avisos fora do app durante a sessão (ADR-0039, DEC-024/026): Live Activity com o exercício, a série e a contagem do
// descanso; aviso local 3 s antes do fim do descanso, com o som de contagem, reagendado ou cancelado quando o descanso
// muda; tudo encerrado ao concluir ou descartar.

/// Quem mostra a sessão fora do app (Live Activity no iOS).
public protocol SessionActivityPresenting: Sendable {
    func show(_ glance: SessionGlance, sessionId: String) async
    func end() async
}

/// Avisos do descanso: notificação local + Live Activity.
public actor LiveActivityRestAlerts: RestAlerts {
    /// Id do aviso do fim do descanso (um por vez).
    public static let restAlertId = "workouts.rest-end"
    /// The end of a countdown, or the target of a stopwatch (RF-SAU-EXECUCAO-016 C11).
    public static let setTimerAlertId = "workouts.set-timer"
    /// Som do fim do descanso da conta (05-design/design-system/sons, copiados para o app; RF-SAU-EXECUCAO-014).
    public static var sound: String { RestSoundInUse.shared.sound.fileName }
    /// Aviso com o som desligado: um arquivo mudo. Sem som, o iOS não vibra; com o som do sistema, tocaria.
    static let silent = "rest-silent.wav"
    /// Antecedência do aviso: os três pulsos dos últimos 3 s (RN-SAU-EXECUCAO-005).
    public static let lead: TimeInterval = 3

    let notifier: any LocalNotifier
    let presenter: any SessionActivityPresenting
    let now: @Sendable () -> Date
    /// Onde fica o "Agora não" (UserDefaults do app; os testes passam uma chave própria).
    let declinedKey: String
    /// Onde fica "Som do fim do descanso: desligado", só deste aparelho.
    let soundOffKey: String

    public init(notifier: any LocalNotifier, presenter: any SessionActivityPresenting, now: @escaping @Sendable () -> Date = { Date() },
                declinedKey: String = "workouts.notifications.declined", soundOffKey: String = "workouts.rest-sound.off") {
        self.notifier = notifier; self.presenter = presenter; self.now = now; self.declinedKey = declinedKey
        self.soundOffKey = soundOffKey
    }

    public func notificationsDecided() async -> Bool {
        if UserDefaults.standard.bool(forKey: declinedKey) { return true }
        return await notifier.authorizationDecided()
    }
    public func declineNotifications() async { UserDefaults.standard.set(true, forKey: declinedKey) }
    public func soundOn() async -> Bool { !UserDefaults.standard.bool(forKey: soundOffKey) }
    public func setSound(_ on: Bool) async { UserDefaults.standard.set(!on, forKey: soundOffKey) }
    public func requestNotifications() async -> Bool { await notifier.requestAuthorization() }

    public func sessionChanged(_ s: WorkoutSession, language: AppLanguage) async {
        // O relógio do módulo pode não ser o do aparelho (dados de exemplo com o "hoje" dos protótipos): o sistema conta
        // o descanso pelo relógio do aparelho, então o fim vai para "agora + o que falta".
        var local = s
        if let ends = s.rest?.endsAt { local.rest?.endsAt = Date().addingTimeInterval(ends.timeIntervalSince(now())) }
        if let started = s.timer?.startedAt { local.timer?.startedAt = Date().addingTimeInterval(started.timeIntervalSince(now())) }
        guard let glance = SessionGlance(local, language: language) else { await sessionEnded(); return }
        await presenter.show(glance, sessionId: s.id)
        let rest = SessionGlance(await scheduleSetTimer(local, language: language), language: language)
        if let rest, let ends = rest.restEndsAt, ends.timeIntervalSinceNow > Self.lead {
            await notifier.schedule(LocalAlert(id: Self.restAlertId, title: rest.workoutName,
                                               body: await Self.restDoneText(rest, language: language),
                                               fireAt: ends.addingTimeInterval(-Self.lead), sound: await soundOn() ? Self.sound : Self.silent))
        } else {
            await notifier.cancel(id: Self.restAlertId)
        }
    }

    /// Schedules the alert of the clock of the set and returns the session its rest alert comes from: a countdown that
    /// ends with the app closed logs the set and starts the rest, and nobody is there to schedule that one then.
    private func scheduleSetTimer(_ s: WorkoutSession, language: AppLanguage) async -> WorkoutSession {
        var after = s
        after.timer = nil
        guard let t = s.timer, s.exercises.indices.contains(t.exercise) else { await notifier.cancel(id: Self.setTimerAlertId); return after }
        let name = s.exercises[t.exercise].exercise.name(language)
        var alert: (at: Date, body: String)?
        if let end = SetTimerRules.endsAt(t) {
            alert = (end, await Self.text(language) { T.sessionSetTimeUpNotification(t.set + 1, name) })
            after = s
            SetTimerRules.log(&after, seconds: t.targetSeconds ?? 1, at: end)
            if after.exercises.allSatisfy({ $0.skipped || $0.isComplete }) { after.rest = nil }
        } else if t.stopwatch, !t.isPaused, let target = t.targetSeconds {
            alert = (t.startedAt.addingTimeInterval(Double(target)),
                     await Self.text(language) { T.healthJoinDot(name, T.sessionSetTargetReached(Fmt.setTime(target))) })
        }
        if let alert, alert.at.timeIntervalSinceNow > 0 {
            await notifier.schedule(LocalAlert(id: Self.setTimerAlertId, title: s.workoutName, body: alert.body, fireAt: alert.at,
                                               sound: await soundOn() ? Self.sound : Self.silent))
        } else {
            await notifier.cancel(id: Self.setTimerAlertId)
        }
        return after
    }

    public func sessionEnded() async {
        await notifier.cancel(id: Self.restAlertId)
        await notifier.cancel(id: Self.setTimerAlertId)
        await presenter.end()
    }

    /// "Descanso acabou: série 3 de Pullover com halter" (a série que vem depois do descanso).
    @MainActor static func restDoneText(_ g: SessionGlance, language: AppLanguage) -> String {
        text(language) { T.sessionRestDoneNotification(g.setNumber, g.exerciseName) }
    }

    /// On the main actor, where the screens read `T.portuguese`: it is one value for the whole app (DIV-2444).
    @MainActor private static func text(_ language: AppLanguage, _ make: @MainActor () -> String) -> String {
        let pt = T.portuguese
        T.portuguese = language == .ptBR
        defer { T.portuguese = pt }
        return make()
    }
}
