import Foundation
import Testing
@testable import MFPFeatureWorkouts

/// Pausar e retomar o treino (RF-SAU-EXECUCAO-011, RN-SAU-EXECUCAO-014).
@Suite struct RfSauExecucao011Tests {
    /// Um treino com uma série feita e o descanso correndo.
    static func resting() async throws -> (World, WorkoutSession) {
        let w = await World()
        var s = try await w.start("w-pull1")
        _ = SessionRules.logCurrentSet(&s, at: w.clock.now)
        return (w, s)
    }

    @Test("[RF-SAU-EXECUCAO-011] C01 Pausar o treino")
    func pause() async throws {
        let (w, start) = try await Self.resting()
        var s = start
        w.clock.advance(20)
        let elapsed = SessionPause.elapsed(s, at: w.clock.now)
        let left = try #require(s.rest).remaining(at: w.clock.now)
        SessionPause.pause(&s, at: w.clock.now)
        w.clock.advance(600)
        // Os dois relógios param.
        #expect(SessionPause.elapsed(s, at: w.clock.now) == elapsed)
        #expect(s.rest?.isPaused == true && s.rest?.remaining(at: w.clock.now) == left)
    }

    @Test("[RF-SAU-EXECUCAO-011] C02 Retomar")
    func resume() async throws {
        let (w, start) = try await Self.resting()
        var s = start
        let elapsed = SessionPause.elapsed(s, at: w.clock.now)
        SessionPause.pause(&s, at: w.clock.now)
        w.clock.advance(600)
        SessionPause.resume(&s, at: w.clock.now)
        // O relógio volta de onde parou, e os 10 minutos não entram na duração.
        #expect(SessionPause.elapsed(s, at: w.clock.now) == elapsed)
        #expect(s.pausedTotal == 600 && s.rest?.isPaused == false)
        // Registrar uma série também retoma.
        SessionPause.pause(&s, at: w.clock.now)
        w.clock.advance(60)
        _ = SessionRules.logCurrentSet(&s, at: w.clock.now)
        #expect(s.pausedAt == nil && s.pausedTotal == 660)
        #expect(SessionSummary(s, endedAt: w.clock.now).durationMinutes == Int((elapsed / 60).rounded()))
    }
}

/// A pausa na tela da execução (mockado: SessionModel sobre os repositórios em memória).
@Suite struct RfSauExecucao011ScreenTests {
    @MainActor func screen() async throws -> (World, SessionModel) {
        let (w, s) = try await RfSauExecucao011Tests.resting()
        let f = WorkoutsFlow(memberId: World.g)
        f.session = s
        let m = SessionModel(useCases: w.uc, flow: f)
        m.syncFields()
        return (w, m)
    }

    @Test("[RF-SAU-EXECUCAO-011] C01 Pausar pelo relógio do treino")
    @MainActor func pauseFromClock() async throws {
        let (w, m) = try await screen()
        w.clock.advance(30)
        let elapsed = m.elapsedSeconds
        m.togglePause()
        w.clock.advance(120)
        #expect(m.isPaused && m.elapsedSeconds == elapsed && m.session?.rest?.isPaused == true)
        // "Retomar" no contador de descanso retoma o treino junto.
        m.toggleRest()
        #expect(!m.isPaused && m.session?.rest?.isPaused == false)
    }

    @Test("[RF-SAU-EXECUCAO-011] C02 Retomar pelo relógio ou registrando uma série")
    @MainActor func resumeFromClockOrSet() async throws {
        let (w, m) = try await screen()
        let elapsed = m.elapsedSeconds
        m.togglePause()
        w.clock.advance(600)
        m.togglePause()
        #expect(!m.isPaused && m.elapsedSeconds == elapsed)
        m.togglePause()
        w.clock.advance(60)
        #expect(m.logTyped())
        #expect(!m.isPaused && m.elapsedSeconds == elapsed)
    }

    @Test("[RF-SAU-EXECUCAO-011] C03 Pausa fora do app")
    @MainActor func pausedGlance() async throws {
        let (w, m) = try await screen()
        m.togglePause()
        let s = try #require(m.session)
        let g = try #require(SessionGlance(s, language: .ptBR))
        // A Live Activity mostra "Em pausa" e o descanso parado, sem fim de descanso para avisar.
        #expect(g.paused && g.restEndsAt == nil && g.restPausedLeft == s.rest?.remaining(at: w.clock.now))
    }
}
