import Foundation
import Testing
@testable import MFPFeatureWorkouts
@testable import MFPFeatureWorkoutsFakes

/// "Voltar ao treino" of the Home's widget (RF-INI-PAINEL-004 C02).
@MainActor @Suite struct ResumeFromHomeTests {
    @Test("[RF-INI-PAINEL-004] C02 abre a sessão de quem está usando, mesmo com outro membro escolhido em Treinos")
    func resumesOwn() async throws {
        let w = await World()
        let session = try await w.start("w-pull1")
        let flow = WorkoutsFlow(memberId: World.m)
        flow.stack = [.exercise("pull-up")]
        let training = TrainingModel(useCases: w.uc, flow: flow)
        await training.resumeOwn()
        #expect(flow.stack == [.session])
        #expect(flow.session?.id == session.id)
        // Asked again with the session open: nothing is stacked twice, and what was over it closes.
        flow.push(.exercise("pull-up"))
        await training.resumeOwn()
        #expect(flow.stack == [.session])
    }

    @Test("[RF-INI-PAINEL-004] C02 sem rede, com Treinos já aberto antes no plano de outro membro, abre a própria sessão")
    func resumesWithoutNetwork() async throws {
        let w = await World()
        let flow = WorkoutsFlow(memberId: World.m)
        let training = TrainingModel(useCases: w.uc, flow: flow)
        await training.refresh()
        #expect(training.data?.member.id == World.m)
        let own = try await w.start("w-pull1")
        await w.gateway.setOffline(true)
        await training.resumeOwn()
        #expect(flow.stack == [.session] && flow.session?.id == own.id)
        #expect(flow.memberId == nil)
    }

    @Test("[RF-INI-PAINEL-004] C02 com a sessão de outro membro na tela, abre a própria")
    func resumesOwnOverAnother() async throws {
        let w = await World()
        let own = try await w.start("w-pull1")
        let theo = try await w.start(nil, member: World.t)
        let flow = WorkoutsFlow(memberId: World.t)
        flow.session = theo
        flow.stack = [.session]
        await TrainingModel(useCases: w.uc, flow: flow).resumeOwn()
        #expect(flow.stack == [.session] && flow.session?.id == own.id)
    }

    @Test("só a sessão de outro membro aberta neste aparelho: fica no plano, sem abrir a dele")
    func onlyAnotherOpen() async throws {
        let w = await World()
        _ = try await w.start(nil, member: World.t)
        let flow = WorkoutsFlow(memberId: World.t)
        await TrainingModel(useCases: w.uc, flow: flow).resumeOwn()
        #expect(flow.stack.isEmpty && flow.session == nil)
    }

    @Test("sem sessão aberta neste aparelho, fica no plano")
    func nothingOpen() async {
        let w = await World()
        let flow = WorkoutsFlow()
        await TrainingModel(useCases: w.uc, flow: flow).resumeOwn()
        #expect(flow.stack.isEmpty)
    }
}
