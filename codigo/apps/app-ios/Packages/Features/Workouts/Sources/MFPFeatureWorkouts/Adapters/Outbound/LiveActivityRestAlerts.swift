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
        guard let glance = SessionGlance(local, language: language) else { await sessionEnded(); return }
        await presenter.show(glance, sessionId: s.id)
        if let ends = glance.restEndsAt, ends.timeIntervalSinceNow > Self.lead {
            await notifier.schedule(LocalAlert(id: Self.restAlertId, title: glance.workoutName,
                                               body: Self.restDoneText(glance, language: language),
                                               fireAt: ends.addingTimeInterval(-Self.lead), sound: await soundOn() ? Self.sound : Self.silent))
        } else {
            await notifier.cancel(id: Self.restAlertId)
        }
    }

    public func sessionEnded() async {
        await notifier.cancel(id: Self.restAlertId)
        await presenter.end()
    }

    /// "Descanso acabou: série 3 de Pullover com halter" (a série que vem depois do descanso).
    static func restDoneText(_ g: SessionGlance, language: AppLanguage) -> String {
        let pt = T.portuguese
        T.portuguese = language == .ptBR
        defer { T.portuguese = pt }
        return T.sessionRestDoneNotification(g.setNumber, g.exerciseName)
    }
}
