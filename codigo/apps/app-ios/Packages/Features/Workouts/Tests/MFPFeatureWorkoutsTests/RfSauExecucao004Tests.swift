import Foundation
import Testing
@testable import MFPFeatureWorkouts

@Suite struct RfSauExecucao004Tests {
    func pullover() async throws -> (World, WorkoutSession) {
        let w = await World()
        var s = try await w.start("w-pull1")
        SessionRules.go(&s, to: s.index(of: "dumbbell-pullover"))
        return (w, s)
    }

    @Test("[RF-SAU-EXECUCAO-004] C01 Descanso automático")
    func automatic() async throws {
        var (w, s) = try await pullover()
        SessionRules.logCurrentSet(&s, at: w.clock.now)
        let rest = try #require(s.rest)
        #expect(rest.totalSeconds == 60)
        #expect(rest.remaining(at: w.clock.now) == 60)
        w.clock.advance(2)
        #expect(rest.remaining(at: w.clock.now) == 58)
    }

    @Test("[RF-SAU-EXECUCAO-004] C02 Ajustar e pular")
    func adjustAndSkip() async throws {
        var (w, s) = try await pullover()
        SessionRules.logCurrentSet(&s, at: w.clock.now)
        SessionRules.adjustRest(&s, by: 15, at: w.clock.now)
        #expect(s.rest?.remaining(at: w.clock.now) == 75)
        SessionRules.adjustRest(&s, by: -15 * 10, at: w.clock.now)
        #expect(s.rest?.remaining(at: w.clock.now) == 0)
        SessionRules.adjustRest(&s, by: 15 * 50, at: w.clock.now)
        #expect(s.rest?.remaining(at: w.clock.now) == 600)
        SessionRules.skipRest(&s)
        #expect(s.rest == nil)
        #expect(s.current?.currentSetIndex == 1)
    }

    @Test("[RF-SAU-EXECUCAO-004] C03 Fim do descanso com o app em segundo plano")
    func background() async throws {
        var (w, s) = try await pullover()
        SessionRules.logCurrentSet(&s, at: w.clock.now)
        SessionRules.logCurrentSet(&s, at: w.clock.now)
        await w.uc.persist(s, language: .ptBR)
        // O fim do descanso é um instante absoluto: o aviso local é marcado para ele, mesmo com o app suspenso.
        let glance = try #require(await w.alerts.updates.last.flatMap { SessionGlance($0, language: .ptBR) })
        #expect(glance.exerciseName == "Pullover com halter")
        #expect(glance.setNumber == 3 && glance.setCount == 3)
        #expect(glance.restEndsAt == w.clock.now.addingTimeInterval(60))
        w.clock.advance(5 * 60)
        #expect(s.rest?.remaining(at: w.clock.now) == 0)
    }

    @Test("[RF-SAU-EXECUCAO-004] C04 Treino visível fora do app (apps mobile)")
    func liveActivity() async throws {
        var (w, s) = try await pullover()
        SessionRules.logCurrentSet(&s, at: w.clock.now)
        await w.uc.persist(s, language: .ptBR)
        let glance = try #require(SessionGlance(s, language: .ptBR))
        #expect(glance.workoutName == "Puxar 1")
        #expect(glance.loadKg == 14 && glance.reps == 12)
        #expect(glance.restTotalSeconds == 60)
        #expect(await w.alerts.updates.count == 1)
        // "Pular descanso" e "+15 s" fora do app mexem na mesma sessão.
        SessionRules.adjustRest(&s, by: 15, at: w.clock.now)
        #expect(SessionGlance(s, language: .ptBR)?.restEndsAt == w.clock.now.addingTimeInterval(75))
        _ = try await w.uc.save(s)
        #expect(await w.alerts.ended == 1)
    }

    @Test("[RF-SAU-EXECUCAO-004] C05 Web sem segundo plano")
    func webOnly() async throws {
        // No iOS há segundo plano: o aviso fora do app vale (C03/C04); a permissão é pedida na primeira sessão guiada.
        let w = await World(decided: false)
        #expect(await w.alerts.notificationsDecided() == false)
        _ = try await w.start("w-pull1")
        #expect(await w.alerts.permissionRequests == 0)
        #expect(await w.alerts.requestNotifications())
        #expect(await w.alerts.notificationsDecided())
    }

    @Test("[RF-SAU-EXECUCAO-004] C06 Superset")
    func superset() async throws {
        let w = await World()
        var s = try await w.start("w-pull1")
        SessionRules.go(&s, to: s.index(of: "barbell-curl"))
        SessionRules.logCurrentSet(&s, at: w.clock.now)
        #expect(s.rest == nil)
        #expect(s.current?.exercise.id == "triceps-rope-pushdown")
        SessionRules.logCurrentSet(&s, at: w.clock.now)
        #expect(s.rest?.totalSeconds == 150)
    }

    @Test("[RF-SAU-EXECUCAO-004] C07 Som nos últimos 3 segundos")
    func sound() {
        #expect((0...10).filter(RestCues.pulse) == [1, 2, 3])
        // O arquivo do som já traz os três pulsos e o sinal final: começa uma vez, a 3 s do fim.
        #expect((0...10).filter { RestCues.plays(remaining: $0, soundOn: true) } == [3])
    }

    @Test("[RF-SAU-EXECUCAO-004] C08 Movimento reduzido")
    func reducedMotion() async throws {
        // O contador é um número derivado do instante final: sem animação, ele só troca de valor a cada segundo.
        var (w, s) = try await pullover()
        SessionRules.logCurrentSet(&s, at: w.clock.now)
        let rest = try #require(s.rest)
        let values = (0...61).map { rest.remaining(at: w.clock.now.addingTimeInterval(Double($0))) }
        #expect(values.first == 60 && values.last == 0)
        #expect(zip(values, values.dropFirst()).allSatisfy { $0 - $1 <= 1 })
    }

    @Test("[RF-SAU-EXECUCAO-004] C09 Pausar o descanso")
    func pauseRest() async throws {
        var (w, s) = try await pullover()
        SessionRules.logCurrentSet(&s, at: w.clock.now)
        w.clock.advance(20)
        SessionPause.toggleRest(&s, at: w.clock.now)
        w.clock.advance(300)
        // Parado, o descanso guarda o que faltava; o treino continua contando.
        #expect(s.rest?.isPaused == true && s.rest?.remaining(at: w.clock.now) == 40 && s.pausedAt == nil)
        SessionPause.toggleRest(&s, at: w.clock.now)
        w.clock.advance(10)
        #expect(s.rest?.isPaused == false && s.rest?.remaining(at: w.clock.now) == 30)
    }

    @Test("[RF-SAU-EXECUCAO-004] C10 Guardar o novo descanso")
    func keepRest() async throws {
        var (w, s) = try await pullover()
        SessionRules.logCurrentSet(&s, at: w.clock.now)
        SessionRules.adjustRest(&s, by: 15, at: w.clock.now)
        let e = s.currentIndex
        #expect(SessionRules.restToKeep(s) == 75)
        SessionRules.keepRest(&s, at: w.clock.now)
        #expect(s.exercises[e].restSeconds == 75 && s.exercises[e].restChanged == true)
        #expect(SessionRules.restToKeep(s) == nil)
        SessionRules.skipRest(&s)
        SessionRules.logCurrentSet(&s, at: w.clock.now)
        #expect(s.rest?.totalSeconds == 75)
    }
}

/// O descanso na tela da execução (mockado: SessionModel sobre os repositórios em memória).
@Suite struct RfSauExecucao004ScreenTests {
    @MainActor func screen() async throws -> (World, SessionModel) {
        let w = await World()
        let f = WorkoutsFlow(memberId: World.g)
        var s = try await w.start("w-pull1")
        SessionRules.go(&s, to: s.index(of: "dumbbell-pullover"))
        f.session = s
        let m = SessionModel(useCases: w.uc, flow: f)
        m.syncFields()
        return (w, m)
    }

    @Test("[RF-SAU-EXECUCAO-004] C01 Descanso automático na tela")
    @MainActor func automaticScreen() async throws {
        let (w, m) = try await screen()
        #expect(m.logTyped())
        let rest = try #require(m.session?.rest)
        #expect(rest.totalSeconds == 60 && rest.remaining(at: w.clock.now) == 60)
    }

    @Test("[RF-SAU-EXECUCAO-004] C02 Ajustar e pular na tela")
    @MainActor func adjustAndSkipScreen() async throws {
        let (w, m) = try await screen()
        m.logTyped()
        m.adjustRest(by: 15)
        #expect(m.session?.rest?.remaining(at: w.clock.now) == 75)
        m.adjustRest(by: -15)
        #expect(m.session?.rest?.remaining(at: w.clock.now) == 60)
        m.skipRest()
        #expect(m.session?.rest == nil && m.session?.current?.currentSetIndex == 1)
    }

    @Test("[RF-SAU-EXECUCAO-004] C03 Fim do descanso com o app em segundo plano na tela")
    @MainActor func backgroundScreen() async throws {
        let (w, m) = try await screen()
        m.logTyped()
        let ends = w.clock.now.addingTimeInterval(60)
        // Os avisos vão por uma tarefa: espera a atualização chegar (com o Mac carregado, 50 ms não bastam).
        for _ in 0..<400 where await w.alerts.updates.last.flatMap({ SessionGlance($0, language: .ptBR)?.restEndsAt }) != ends {
            try await Task.sleep(for: .milliseconds(10))
        }
        let s = try #require(await w.alerts.updates.last)
        #expect(SessionGlance(s, language: .ptBR)?.restEndsAt == ends)
    }

    @Test("[RF-SAU-EXECUCAO-004] C04 Treino visível fora do app na tela")
    @MainActor func liveActivityScreen() async throws {
        let (w, m) = try await screen()
        m.logTyped()
        m.adjustRest(by: 15)
        let ends = w.clock.now.addingTimeInterval(75)
        for _ in 0..<400 where await w.alerts.updates.last.flatMap({ SessionGlance($0, language: .ptBR)?.restEndsAt }) != ends {
            try await Task.sleep(for: .milliseconds(10))
        }
        let g = try #require(await w.alerts.updates.last.flatMap { SessionGlance($0, language: .ptBR) })
        #expect(g.exerciseName == "Pullover com halter" && g.restEndsAt == w.clock.now.addingTimeInterval(75))
    }

    @Test("[RF-SAU-EXECUCAO-004] C06 Superset na tela")
    @MainActor func supersetScreen() async throws {
        let (_, m) = try await screen()
        let curl = try #require(m.session?.index(of: "barbell-curl"))
        m.go(to: curl)
        m.syncFields()
        m.logTyped()
        #expect(m.session?.rest == nil && m.session?.current?.exercise.id == "triceps-rope-pushdown")
        m.logTyped()
        #expect(m.session?.rest?.totalSeconds == 150)
    }

    @Test("[RF-SAU-EXECUCAO-004] C08 Movimento reduzido na tela")
    @MainActor func reducedMotionScreen() async throws {
        // O tempo mostrado vem do instante final: a cada segundo, um valor novo, sem animação no modelo.
        let (w, m) = try await screen()
        m.logTyped()
        let rest = try #require(m.session?.rest)
        w.clock.advance(1)
        #expect(rest.remaining(at: w.clock.now) == 59)
    }

    @Test("[RF-SAU-EXECUCAO-004] C09 Pausar o descanso na tela")
    @MainActor func pauseRestScreen() async throws {
        let (w, m) = try await screen()
        m.logTyped()
        w.clock.advance(20)
        m.toggleRest()
        w.clock.advance(60)
        #expect(m.session?.rest?.isPaused == true && m.session?.rest?.remaining(at: w.clock.now) == 40 && !m.isPaused)
        m.toggleRest()
        #expect(m.session?.rest?.isPaused == false)
    }

    @Test("[RF-SAU-EXECUCAO-004] C07 Som nos últimos 3 segundos na tela")
    @MainActor func soundScreen() async throws {
        let (w, m) = try await screen()
        #expect(m.logTyped())
        var played: [Int] = [], vibrated: [Int] = []
        var last = try #require(m.session?.rest?.remaining(at: m.now))
        // Segundo a segundo, como o relógio da tela: o som de 4 s começa uma vez só, e a vibração vem no fim.
        while last > 0 {
            w.clock.advance(1)
            let v = m.session?.rest?.remaining(at: m.now) ?? 0
            if RestCues.plays(remaining: v, soundOn: m.restSound) { played.append(v) }
            if RestCues.finished(from: last, to: v) { vibrated.append(v) }
            last = v
        }
        #expect(played == [3] && vibrated == [0])
    }

    @Test("[RF-SAU-EXECUCAO-004] C07 Som nos últimos 3 segundos: pular, ajustar ou pausar cancela o som que começou")
    @MainActor func soundCancelled() async throws {
        // Cada ação com 2 s para o fim, quando os pulsos já estão tocando.
        let actions: [(String, @MainActor (SessionModel) async -> Void)] = [
            ("pular", { $0.skipRest() }), ("+15 s", { $0.adjustRest(by: 15) }), ("-15 s", { $0.adjustRest(by: -15) }),
            ("pausar o descanso", { $0.toggleRest() }), ("pausar o treino", { $0.togglePause() }),
            ("desligar o som", { await $0.toggleRestSound() }), ("descartar", { await $0.discard() }),
        ]
        for (name, act) in actions {
            let (w, m) = try await screen()
            #expect(m.logTyped())
            var cancelled = 0
            m.flow.cancelRestSound = { cancelled += 1 }
            let left = try #require(m.session?.rest?.remaining(at: m.now))
            w.clock.advance(Double(left - 2))
            #expect(m.session?.rest?.remaining(at: m.now) == 2)
            #expect(cancelled == 0)
            await act(m)
            #expect(cancelled == 1, "\(name)")
        }
    }

    @Test("[RF-SAU-EXECUCAO-004] C07 Som nos últimos 3 segundos: no fim normal, e no que não mexe na contagem, o som segue")
    @MainActor func soundNotCancelled() async throws {
        let (w, m) = try await screen()
        #expect(m.logTyped())
        m.adjustRest(by: 15)
        var cancelled = 0
        m.flow.cancelRestSound = { cancelled += 1 }
        m.keepRest()
        let left = try #require(m.session?.rest?.remaining(at: m.now))
        w.clock.advance(Double(left))
        await m.becameActive()
        #expect(m.session?.rest?.remaining(at: m.now) == 0)
        #expect(cancelled == 0)
    }

    @Test("[RF-SAU-EXECUCAO-004] C12 Som desligado: o menu desliga, o aparelho guarda e nada toca")
    @MainActor func soundOffScreen() async throws {
        let (_, m) = try await screen()
        #expect(m.restSound)
        await m.toggleRestSound()
        #expect(!m.restSound)
        #expect(await m.useCases.alerts.soundOn() == false)
        #expect(!(0...10).contains { RestCues.plays(remaining: $0, soundOn: m.restSound) })
        // A vibração do fim continua.
        #expect(RestCues.finished(from: 1, to: 0))
        // Outra abertura da tela lê o que ficou no aparelho.
        let again = SessionModel(useCases: m.useCases, flow: m.flow)
        await again.loadMembers()
        #expect(!again.restSound)
    }

    @Test("[RF-SAU-EXECUCAO-004] C10 Guardar o novo descanso na tela")
    @MainActor func keepRestScreen() async throws {
        let (_, m) = try await screen()
        m.logTyped()
        #expect(m.restToKeep == nil)
        m.adjustRest(by: 30)
        #expect(m.restToKeep == 90)
        m.keepRest()
        #expect(m.restToKeep == nil && m.session?.current?.restSeconds == 90)
    }
}
