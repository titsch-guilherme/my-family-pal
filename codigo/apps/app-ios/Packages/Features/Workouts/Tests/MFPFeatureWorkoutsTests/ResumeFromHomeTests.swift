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

    @Test("sem sessão aberta neste aparelho, fica no plano")
    func nothingOpen() async {
        let w = await World()
        let flow = WorkoutsFlow()
        await TrainingModel(useCases: w.uc, flow: flow).resumeOwn()
        #expect(flow.stack.isEmpty)
    }
}
