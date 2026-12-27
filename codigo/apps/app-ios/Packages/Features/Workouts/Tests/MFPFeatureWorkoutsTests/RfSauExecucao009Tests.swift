import Foundation
import Testing
@testable import MFPFeatureWorkouts

@Suite struct RfSauExecucao009Tests {
    @Test("[RF-SAU-EXECUCAO-009] C01 App fechado")
    func appClosed() async throws {
        let dir = FileManager.default.temporaryDirectory.appendingPathComponent("mfp-sessions-\(UUID().uuidString)")
        defer { try? FileManager.default.removeItem(at: dir) }
        let w = await World()
        var s = try await w.start("w-pull1")
        for _ in 0..<9 { SessionRules.logCurrentSet(&s, at: w.clock.now) }
        await FileSessionStore(directory: dir).save(s)
        // App fechado e aberto de novo: um depósito novo lê o mesmo arquivo.
        let reopened = try #require(await FileSessionStore(directory: dir).load(memberId: World.g))
        #expect(reopened == s)
        #expect(reopened.doneSets == 9)
        #expect(reopened.currentIndex == s.currentIndex)
        #expect(reopened.rest?.endsAt == s.rest?.endsAt)
    }

    @Test("[RF-SAU-EXECUCAO-009] C02 Sem rede")
    func offline() async throws {
        let w = await World()
        var s = try await w.start("w-pull1")
        SessionRules.logCurrentSet(&s, at: w.clock.now)
        await w.gateway.setOffline(true)
        #expect(try await w.uc.save(s) == .savedOffline)
        let pending = await w.store.pendingUploads()
        #expect(pending.map(\.id) == [s.id] && pending.first?.synced == false)
        await w.gateway.setOffline(false)
        await w.uc.syncPending()
        await w.uc.syncPending()
        #expect(await w.gateway.finished.map(\.id) == [s.id])
        #expect(await w.store.pendingUploads().isEmpty)
    }

    @Test("[RF-SAU-EXECUCAO-009] C03 Sessão esquecida")
    func forgotten() async throws {
        let w = await World()
        var s = try await w.start("w-pull1")
        SessionRules.logCurrentSet(&s, at: w.clock.now)
        w.clock.advance(5 * 3600)
        #expect(!SessionRules.isForgotten(s, now: w.clock.now))
        w.clock.advance(3600)
        #expect(SessionRules.isForgotten(s, now: w.clock.now))
        // "Concluir com o que foi registrado".
        #expect(try await w.uc.save(s) == .saved)
        #expect(await w.gateway.finished.first?.doneSets == 1)
    }
}

/// A execução e o resumo sobre os repositórios em memória.
@MainActor @Suite struct RfSauExecucao009ScreenTests {
    /// Puxar 1 em andamento, com as séries registradas pela tela.
    private func running(_ w: World, sets: Int) async throws -> (WorkoutsFlow, SessionModel) {
        let f = WorkoutsFlow(memberId: World.g)
        f.session = try await w.start("w-pull1")
        f.push(.session)
        let m = SessionModel(useCases: w.uc, flow: f)
        for _ in 0..<sets { m.logCurrentSet() }
        try await f.close {}
        return (f, m)
    }

    @Test("[RF-SAU-EXECUCAO-009] C01 App fechado na tela: reabre no mesmo exercício, com as séries e o descanso")
    func reopened() async throws {
        let w = await World()
        let (_, before) = try await running(w, sets: 9)
        let shown = try #require(before.session)
        #expect(shown.doneSets == 9 && shown.rest != nil)
        w.clock.advance(20)

        // App aberto de novo: nada do que estava na memória, só o que o aparelho guardou.
        let f = WorkoutsFlow(memberId: World.g)
        let t = TrainingModel(useCases: w.uc, flow: f)
        await t.refresh()
        await t.resume()
        let m = SessionModel(useCases: w.uc, flow: f)
        #expect(f.screen == .session && !m.isForgotten)
        #expect(m.session?.id == shown.id && m.session?.currentIndex == shown.currentIndex && m.session?.doneSets == 9)
        #expect(m.session?.rest?.remaining(at: m.now) == shown.rest.map { $0.remaining(at: m.now) })
    }

    @Test("[RF-SAU-EXECUCAO-009] C02 Sem rede na tela: fica salva no aparelho e vai quando a rede volta")
    func savedOffline() async throws {
        let w = await World()
        let (f, m) = try await running(w, sets: 2)
        await w.gateway.setOffline(true)
        m.finish()
        let summary = SummaryModel(useCases: w.uc, flow: f)
        #expect(!(await summary.save()))
        #expect(summary.savedOffline)
        #expect(await w.store.pendingUploads().map(\.synced) == [false])
        await w.gateway.setOffline(false)
        await w.uc.syncPending()
        #expect(await w.gateway.finished.first?.doneSets == 2)
        #expect(await w.store.pendingUploads().isEmpty)
    }

    @Test("[RF-SAU-EXECUCAO-009] C03 Sessão esquecida na tela: concluir com o que foi registrado ou descartar")
    func forgotten() async throws {
        let w = await World()
        let (f, m) = try await running(w, sets: 1)
        #expect(!m.isForgotten)
        w.clock.advance(6 * 3600 + 1)
        #expect(m.isForgotten)
        m.finish()
        #expect(f.screen == .summary && f.session?.doneSets == 1)

        let other = await World()
        let (g, d) = try await running(other, sets: 1)
        other.clock.advance(6 * 3600 + 1)
        await d.discard()
        #expect(g.session == nil)
        #expect(await other.uc.ongoing(memberId: World.g) == nil)
        #expect(await other.gateway.finished.isEmpty)
    }
}
