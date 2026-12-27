import MFPNavigation
import Testing
@testable import MFPFeatureGoals
@testable import MFPFeatureGoalsFakes

/// DIV-2116 (the DIV-2095 of Android and the DIV-2144 of the web): the screen of someone who left the family never goes on
/// with the data of who uses the app, and nothing typed for one person is saved on another.
@Suite("DIV-2116 Quem sai da família com a tela aberta, em Objetivos e Medidas") @MainActor struct MembroQueSaiuTests {
    typealias G = FakeGoalsGateway
    let w = World()
    let destination = DestinationMember()
    var session: GoalsSession { GoalsSession(destination: destination) }

    @Test("[RF-SAU-OBJETIVO-001] Objetivos volta para \"Você\" e fecha o que estava aberto")
    func list() async {
        destination.memberId = G.theo
        let list = GoalsListModel(useCases: w.useCases, session: session)
        await list.refresh()
        list.healthNotice = true
        list.actionsFor = list.goals.first
        #expect(list.data?.member.memberId == G.theo && list.actionsFor != nil)
        await w.gateway.removeMember(G.theo)
        await list.refresh()
        #expect(list.data?.member.memberId == G.guilherme)
        #expect(!list.healthNotice && list.actionsFor == nil)
        #expect(destination.memberId == nil && list.session.departures == 1)
    }

    @Test("[RF-SAU-PROGRESSO-001] \"Registrar medida\" de quem saiu fecha e não grava em quem usa o app")
    func entry() async throws {
        destination.memberId = G.marina
        let progress = ProgressModel(useCases: w.useCases, session: session, subject: .measure(.bodyWeight))
        await progress.refresh()
        progress.openNew()
        progress.form?.valueText = "61"
        #expect(progress.canSave)
        let before = await w.gateway.entries.count
        await w.gateway.removeMember(G.marina)
        await progress.refresh()
        #expect(progress.form == nil && progress.state == .failed(.forbidden))
        #expect(await progress.saveForm() == false)
        #expect(await w.gateway.entries.count == before)
        // The section takes the inner screens away, and opens on "Você".
        #expect(progress.session.departures == 1 && destination.memberId == nil)
    }

    @Test("[RF-SAU-OBJETIVO-007] \"Novo objetivo\" para quem saiu não cria em quem usa o app")
    func goal() async {
        destination.memberId = G.theo
        let form = GoalFormModel(useCases: w.useCases, session: session)
        await form.refresh()
        form.type = .bodyWeight
        form.step = .values
        form.initialText = "30"
        form.targetText = "32"
        form.title = "Chegar a 32 kg"
        #expect(form.canContinue)
        let before = await w.gateway.goals.count
        await w.gateway.removeMember(G.theo)
        await form.refresh()
        #expect(form.state == .failed(.forbidden) && form.session.departures == 1)
        #expect(await form.save() == false)
        #expect(await w.gateway.goals.count == before)
    }

    @Test("[RF-SAU-OBJETIVO-001] Quem nunca escolheu ninguém, e quem segue na família, não perde a tela")
    func stays() async {
        destination.memberId = G.theo
        let list = GoalsListModel(useCases: w.useCases, session: session)
        await list.refresh()
        list.healthNotice = true
        await w.gateway.removeMember(G.marina)
        await list.refresh()
        #expect(list.data?.member.memberId == G.theo && list.healthNotice)
        #expect(destination.memberId == G.theo && list.session.departures == 0)
    }

    @Test("[RF-SAU-PROGRESSO-001] A pessoa sai logo depois do registro: a tela não lê de novo com os dados de quem usa o app")
    func leavesAfterTheCommand() async throws {
        destination.memberId = G.marina
        let progress = ProgressModel(useCases: w.useCases, session: session, subject: .measure(.bodyWeight))
        await progress.refresh()
        let gateway = w.gateway
        let done: Bool? = await progress.act({ _ in await gateway.removeMember(G.marina); return true }, settled: { _, _ in false })
        #expect(done == true && progress.state == .failed(.forbidden))
        #expect(progress.session.departures == 1)
    }
}
