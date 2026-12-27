import MFPNavigation
import Testing
@testable import MFPFeatureWorkouts
@testable import MFPFeatureWorkoutsFakes

/// DIV-2116 (the DIV-2095 of Android and the DIV-2144 of the web): the plan of someone who left the family never goes on
/// with the plan of who uses the app under it.
@Suite("DIV-2116 Quem sai da família com a tela aberta, em Treinos") @MainActor struct MembroQueSaiuTests {
    @Test("[RF-SAU-TREINO-008] Treinos volta para \"Você\", fecha a folha e a tela de adicionar exercício")
    func training() async {
        let w = await World()
        let destination = DestinationMember()
        destination.memberId = World.t
        let flow = WorkoutsFlow(destination: destination)
        let m = TrainingModel(useCases: w.uc, flow: flow)
        await m.refresh()
        #expect(m.data?.member.id == World.t)
        m.sheet = .workoutActions
        flow.push(.library(.newWorkout(NewWorkoutDraft(name: "Treino A"))))
        await w.gateway.removeMember(World.t)
        await m.refresh()
        #expect(m.data?.member.id == World.g)
        #expect(m.sheet == nil && flow.stack.isEmpty && m.tab == .overview)
        #expect(destination.memberId == nil && flow.memberId == World.g)
    }

    @Test("[RF-SAU-TREINO-008] O treino em andamento continua aberto")
    func session() async {
        let w = await World()
        let flow = WorkoutsFlow(memberId: World.t)
        let m = TrainingModel(useCases: w.uc, flow: flow)
        await m.refresh()
        flow.push(.session)
        await w.gateway.removeMember(World.t)
        await m.refresh()
        #expect(flow.stack == [.session])
    }

    @Test("[RF-SAU-TREINO-008] Sem rede, a tela fica com quem estava nela")
    func offline() async {
        let w = await World()
        let flow = WorkoutsFlow(memberId: World.t)
        let m = TrainingModel(useCases: w.uc, flow: flow)
        await m.refresh()
        m.sheet = .workoutActions
        await w.gateway.setOffline(true)
        await m.refresh()
        #expect(m.data?.member.id == World.t && m.sheet == .workoutActions && flow.memberId == World.t)
    }
}
