import Foundation
import Testing
import MFPNavigation
import MFPNotifications
@testable import MFPFeatureWorkouts
import MFPFeatureWorkoutsFakes
import MFPTesting

// Avisos fora do app (ADR-0039, RN-SAU-EXECUCAO-005): Live Activity com a série e o descanso, aviso local 3 s antes do
// fim do descanso com o som de contagem, cancelado quando o descanso acaba ou a sessão termina.
// Serializado: o som da conta (RestSoundInUse) é do app inteiro e o teste do RF-SAU-EXECUCAO-014 o troca.
@Suite(.serialized) struct LiveActivityRestAlertsTests {
    func resting() async throws -> (World, WorkoutSession) {
        let w = await World()
        var s = try await w.start("w-pull1")
        SessionRules.go(&s, to: s.index(of: "dumbbell-pullover"))
        SessionRules.logCurrentSet(&s, at: w.clock.now)
        return (w, s)
    }

    @Test("[RF-SAU-EXECUCAO-004] C03 Aviso do fim do descanso e Live Activity")
    func schedulesRestEnd() async throws {
        let (w, s) = try await resting()
        let notifier = RecordingNotifier(), presenter = RecordingActivityPresenter()
        let clock = w.clock
        let alerts = LiveActivityRestAlerts(notifier: notifier, presenter: presenter, now: { clock.now })
        let before = Date()
        await alerts.sessionChanged(s, language: .ptBR)

        let glance = try #require(await presenter.shown.last)
        #expect(glance.setNumber == 2)
        #expect(glance.restTotalSeconds == 60)
        // O fim vai para o relógio do aparelho: agora + o que falta (60 s).
        let ends = try #require(glance.restEndsAt)
        #expect(abs(ends.timeIntervalSince(before) - 60) < 2)

        let alert = try #require(await notifier.scheduled.first { $0.id == LiveActivityRestAlerts.restAlertId })
        #expect(alert.sound == LiveActivityRestAlerts.sound)
        #expect(alert.title == s.workoutName)
        #expect(alert.body == "Descanso acabou: série 2 de \(glance.exerciseName)")
        #expect(abs(alert.fireAt.timeIntervalSince(ends) + LiveActivityRestAlerts.lead) < 0.01)
    }

    @Test("[RF-SAU-EXECUCAO-014] C01 Som padrão: o aviso toca o Clássico; com o Grave escolhido, o Grave")
    func accountSound() async throws {
        let (w, s) = try await resting()
        let clock = w.clock
        defer { RestSoundInUse.shared.set(.classic) }
        for (sound, file) in [(MFPNavigation.RestSound.classic, "rest-countdown.wav"), (.low, "rest-countdown-grave.wav")] {
            RestSoundInUse.shared.set(sound)
            let notifier = RecordingNotifier()
            await LiveActivityRestAlerts(notifier: notifier, presenter: RecordingActivityPresenter(), now: { clock.now }).sessionChanged(s, language: .ptBR)
            let alert = try #require(await notifier.scheduled.first { $0.id == LiveActivityRestAlerts.restAlertId })
            #expect(alert.sound == file)
        }
    }

    @Test("[RF-SAU-EXECUCAO-014] C04 Som desligado na execução: com o Grave escolhido, o aviso fica mudo e vibra")
    func soundOff() async throws {
        let (w, s) = try await resting()
        let clock = w.clock, key = "test.rest-sound.\(UUID().uuidString)"
        defer { RestSoundInUse.shared.set(.classic); UserDefaults.standard.removeObject(forKey: key) }
        RestSoundInUse.shared.set(.low)
        let notifier = RecordingNotifier()
        let alerts = LiveActivityRestAlerts(notifier: notifier, presenter: RecordingActivityPresenter(), now: { clock.now }, soundOffKey: key)
        #expect(await alerts.soundOn())
        await alerts.setSound(false)
        await alerts.sessionChanged(s, language: .ptBR)
        // Um arquivo mudo, e não "sem som": sem som o iOS não vibra.
        #expect(await notifier.scheduled.last?.sound == LiveActivityRestAlerts.silent)
        #expect(!RestCues.plays(remaining: 3, soundOn: await alerts.soundOn()))
        await alerts.setSound(true)
        await alerts.sessionChanged(s, language: .ptBR)
        #expect(await notifier.scheduled.last?.sound == "rest-countdown-grave.wav")
    }

    @Test("[RF-SAU-EXECUCAO-004] C02 Pular o descanso cancela o aviso")
    func skipCancels() async throws {
        var (w, s) = try await resting()
        let notifier = RecordingNotifier(), presenter = RecordingActivityPresenter()
        let clock = w.clock
        let alerts = LiveActivityRestAlerts(notifier: notifier, presenter: presenter, now: { clock.now })
        await alerts.sessionChanged(s, language: .ptBR)
        SessionRules.skipRest(&s)
        await alerts.sessionChanged(s, language: .ptBR)
        #expect(await notifier.scheduled.isEmpty)
        #expect(await notifier.cancelled.contains(LiveActivityRestAlerts.restAlertId))
        #expect(await presenter.shown.last?.restEndsAt == nil)
        _ = w
    }

    @Test("[RF-SAU-EXECUCAO-004] Descanso no fim (menos de 3 s) não agenda aviso")
    func shortRestNotScheduled() async throws {
        let (w, s) = try await resting()
        w.clock.advance(58)
        let notifier = RecordingNotifier(), presenter = RecordingActivityPresenter()
        let clock = w.clock
        let alerts = LiveActivityRestAlerts(notifier: notifier, presenter: presenter, now: { clock.now })
        await alerts.sessionChanged(s, language: .ptBR)
        #expect(await notifier.scheduled.isEmpty)
        #expect(await presenter.shown.count == 1)
    }

    @Test("[RF-SAU-EXECUCAO-008] Concluir ou descartar encerra a Live Activity e o aviso")
    func endClears() async throws {
        let (w, s) = try await resting()
        let notifier = RecordingNotifier(), presenter = RecordingActivityPresenter()
        let clock = w.clock
        let alerts = LiveActivityRestAlerts(notifier: notifier, presenter: presenter, now: { clock.now })
        await alerts.sessionChanged(s, language: .ptBR)
        var done = s
        done.state = .completed
        await alerts.sessionChanged(done, language: .ptBR)
        #expect(await presenter.ended == 1)
        #expect(await notifier.scheduled.isEmpty)
    }

    @Test("[RF-SAU-EXECUCAO-004] Permissão de notificação delegada ao sistema")
    func permission() async {
        let notifier = RecordingNotifier(decided: false)
        let alerts = LiveActivityRestAlerts(notifier: notifier, presenter: RecordingActivityPresenter())
        #expect(await alerts.notificationsDecided() == false)
        #expect(await alerts.requestNotifications())
        #expect(await alerts.notificationsDecided())
    }

    @Test("[RF-SAU-EXECUCAO-004] \"Agora não\" não pergunta de novo")
    func declined() async {
        let key = "test.declined.\(UUID().uuidString)"
        defer { UserDefaults.standard.removeObject(forKey: key) }
        let alerts = LiveActivityRestAlerts(notifier: RecordingNotifier(decided: false), presenter: RecordingActivityPresenter(), declinedKey: key)
        #expect(await alerts.notificationsDecided() == false)
        await alerts.declineNotifications()
        #expect(await alerts.notificationsDecided())
    }
}
