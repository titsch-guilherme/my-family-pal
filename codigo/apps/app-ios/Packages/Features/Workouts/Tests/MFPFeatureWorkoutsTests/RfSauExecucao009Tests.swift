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
