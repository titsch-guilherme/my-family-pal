import Foundation
import MFPDesignSystem
import Testing
@testable import MFPFeatureWorkouts

/// Treino em andamento à vista nas telas principais (RF-SAU-EXECUCAO-015), mockado: o cartão sobre a sessão guardada no
/// aparelho. Onde ele aparece (C02) e a posição na tela (C05) estão no AppRouter e nas capturas do app.
@MainActor @Suite(.serialized) struct RfSauExecucao015Tests {
    init() { T.portuguese = true }

    /// Puxar 1 há 12:04, no exercício 3 de 7.
    private func puxar(_ w: World) async throws -> WorkoutSession {
        var s = try await w.start("w-pull1")
        s.currentIndex = 2
        await w.uc.persist(s, language: .ptBR)
        w.clock.advance(724)
        return s
    }

    private func text(_ s: WorkoutSession, _ w: World) -> SessionBarText { SessionBarText(SessionBarGlance(s, at: w.clock.now)) }

    /// Espera o cartão acompanhar o aparelho.
    private func until(_ done: () -> Bool) async throws {
        for _ in 0..<200 where !done() { try await Task.sleep(for: .milliseconds(10)) }
        #expect(done())
    }

    @Test("[RF-SAU-EXECUCAO-015] C01 Cartão Continuar")
    func card() async throws {
        let w = await World()
        let s = try await puxar(w)
        let m = SessionBarModel(useCases: w.uc)
        let following = Task { await m.follow() }
        try await until { m.session?.id == s.id }
        let t = text(try #require(m.session), w)
        #expect(t.title == "Puxar 1" && t.time == "12:04" && t.meta == "Exercício 3 de 7" && t.style == .running)
        w.clock.advance(2)
        #expect(text(s, w).time == "12:06")

        // "Continuar" abre a execução no exercício em que a pessoa parou.
        m.goOn()
        let flow = WorkoutsFlow(memberId: World.g)
        flow.goOn(with: try #require(m.requested))
        #expect(flow.screen == .session && flow.session?.id == s.id && flow.session?.currentIndex == 2)
        following.cancel()
    }

    @Test("[RF-SAU-EXECUCAO-015] C01 a execução já aberta não perde o que mudou")
    func openSessionStays() async throws {
        let w = await World()
        let s = try await puxar(w)
        let flow = WorkoutsFlow(memberId: World.g)
        var newer = s
        newer.currentIndex = 4
        flow.session = newer
        flow.stack = [.session, .library(.browse)]
        flow.goOn(with: s)
        #expect(flow.stack == [.session] && flow.session?.currentIndex == 4)
    }

    @Test("[RF-SAU-EXECUCAO-015] C02 sem treino em andamento não há cartão, e ele sai quando o treino acaba")
    func comesAndGoes() async throws {
        let w = await World()
        let m = SessionBarModel(useCases: w.uc)
        let following = Task { await m.follow() }
        try await Task.sleep(for: .milliseconds(50))
        #expect(m.session == nil)
        let s = try await puxar(w)
        try await until { m.session != nil }
        await w.uc.discard(s)
        try await until { m.session == nil }
        // Sair da conta também o tira.
        _ = try await puxar(w)
        try await until { m.session != nil }
        await w.uc.signedOut()
        try await until { m.session == nil }
        following.cancel()
    }

    @Test("[RF-SAU-EXECUCAO-015] C03 Descanso correndo")
    func resting() async throws {
        let w = await World()
        var s = try await w.start("w-pull1")
        _ = SessionRules.logCurrentSet(&s, at: w.clock.now)
        let total = try #require(s.rest).totalSeconds
        w.clock.advance(TimeInterval(total - 45))
        #expect(text(s, w).time == "Descanso 0:45" && text(s, w).style == .rest)
        w.clock.advance(1)
        #expect(text(s, w).time == "Descanso 0:44")
        // Acabou sem abrir a execução: volta ao tempo do treino.
        w.clock.advance(44)
        #expect(text(s, w).style == .running && text(s, w).time == Fmt.clock(total))
    }

    @Test("[RF-SAU-EXECUCAO-015] C03 com só o descanso pausado, o tempo do treino segue")
    func restPaused() async throws {
        let w = await World()
        var s = try await w.start("w-pull1")
        _ = SessionRules.logCurrentSet(&s, at: w.clock.now)
        SessionPause.toggleRest(&s, at: w.clock.now)
        w.clock.advance(20)
        #expect(text(s, w).style == .running && text(s, w).time == "0:20")
    }

    @Test("[RF-SAU-EXECUCAO-015] C04 Pausado")
    func paused() async throws {
        let w = await World()
        var s = try await puxar(w)
        SessionPause.pause(&s, at: w.clock.now)
        w.clock.advance(60)
        let t = text(s, w)
        #expect(t.style == .paused && t.time == "Pausado" && t.meta == "12:04 · Exercício 3 de 7")
        #expect(t.label == "Treino pausado: Puxar 1, 12 minutos, exercício 3 de 7. Continuar")
    }

    @Test("[RF-SAU-EXECUCAO-015] C06 Sessão de outro membro")
    func someoneElse() async throws {
        let w = await World()
        let s = try await w.start("w-theo-a", member: World.t)
        w.clock.advance(60)
        let t = text(s, w)
        #expect(t.title == "Theo · Corpo todo A")
        #expect(t.label.hasPrefix("Treino em andamento: Theo, Corpo todo A, 1 minuto, exercício 1 de"))
        #expect(await w.uc.ongoingOnDevice()?.memberId == World.t)
        // O próprio treino vem antes.
        let own = try await puxar(w)
        #expect(await w.uc.ongoingOnDevice()?.id == own.id)
    }

    @Test("[RF-SAU-EXECUCAO-015] C07 Leitor de tela")
    func spoken() async throws {
        let w = await World()
        let s = try await puxar(w)
        #expect(text(s, w).label == "Treino em andamento: Puxar 1, 12 minutos, exercício 3 de 7. Continuar")
        var rest = try await w.start("w-pull1", replacing: true)
        _ = SessionRules.logCurrentSet(&rest, at: w.clock.now)
        w.clock.advance(TimeInterval(try #require(rest.rest).totalSeconds - 44))
        // Lido em passos de 15 s, para o nome do cartão não mudar a cada segundo.
        #expect(text(rest, w).label.contains("descanso de 45 segundos"))
    }
}
