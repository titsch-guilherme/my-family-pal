import Foundation
import MFPNavigation
import Testing
@testable import MFPFeatureWorkouts
@testable import MFPFeatureWorkoutsFakes

/// Treinos sem plano ativo (DEC-192): a visão geral lista os treinos e abre o detalhe de cada um.
@Suite struct RfSauTreinoSemPlanoTests {
    @Test("[RF-SAU-TREINO-001] Treinos sem plano aparecem na visão geral (DEC-192)")
    @MainActor func workoutsWithoutPlan() async throws {
        let w = await World(seed: .empty)
        let items = [WorkoutItem(id: "a", exercise: ex("barbell-bench-press"), sets: Array(repeating: SetTarget(reps: 10, loadKg: 60), count: 3))]
        let created = try await w.uc.createWorkout(name: "Treino A", items: items, for: w.member(World.g), viewer: w.viewer())
        let m = TrainingModel(useCases: w.uc, flow: WorkoutsFlow(memberId: World.g))
        await m.refresh()
        let d = try #require(m.data)
        #expect(d.plan == nil)
        #expect(!d.isEmpty, "treinos sem plano não são o estado vazio")
        #expect(d.looseDays.map { $0.workout?.id } == [created.id])
        #expect(d.looseDays.allSatisfy { $0.loose })
        #expect(m.selectedDay == nil, "nada aberto ainda")
        m.tab = .day(d.looseDays[0].position)
        #expect(m.selectedDay?.workout?.id == created.id)
    }
}

/// Seções de Saúde (RN-APP-NAV-008): o membro escolhido numa seção é o que as outras mostram.
@Suite struct RfAppNav007Tests {
    @Test("[RF-APP-NAV-007] C02 O membro escolhido acompanha a troca de seção")
    @MainActor func chosenMemberFollowsTheSection() async throws {
        let w = await World()
        let destination = DestinationMember()
        let m = TrainingModel(useCases: w.uc, flow: WorkoutsFlow(destination: destination))
        await m.refresh()
        #expect(m.data?.member.id == World.g && destination.memberId == nil, "sem escolha, quem está logado")
        // Escolhido em Treinos: as outras seções leem a escolha.
        await m.select(member: World.t)
        #expect(m.data?.member.id == World.t && destination.memberId == World.t)
        // Escolhido em outra seção: Treinos mostra esse membro ao ser aberta de novo.
        destination.memberId = World.m
        await m.refresh()
        #expect(m.data?.member.id == World.m)
    }
}
