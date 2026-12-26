import Foundation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

/// DIV-2148: who left the family with a screen of theirs open. The screens without the member chips close, and what was typed
/// for that member is never saved to the person who is using the app.
@MainActor @Suite struct Div2148MemberLeavesTests {
    private func liaLeaves(_ w: FoodsWorld) async {
        await w.gateway.update { s in
            let c = s.context!
            s.context = FoodsContext(familyId: c.familyId, memberId: c.memberId, canEdit: c.canEdit, memberNames: c.memberNames,
                                     members: c.members.filter { $0.memberId != "lia" })
        }
    }

    private func edit(_ w: FoodsWorld) -> TargetsModel { TargetsModel(useCases: w.useCases, changes: w.changes, choosesMember: false) }

    @Test("[RF-ALI-MACRO-002] C01 DIV-2148: \"Alterar meta\" aberta depois que a Lia saiu fecha, e nada vai para quem está usando")
    func targetsForm() async throws {
        let w = FoodsWorld()
        let targets = await w.targets(member: "lia")
        w.changes.draftTargets = targets.current?.data.targets
        let before = await stored(w, "guilherme")
        await liaLeaves(w)
        let form = edit(w)
        await form.load()
        _ = await saveForm(form) { $0.percentMode = false; $0.protein = "33" }
        #expect(form.current == nil && !form.saved)
        #expect(await stored(w, "guilherme") == before)
        #expect(w.changes.departures == 1 && w.changes.memberId == "guilherme" && w.changes.draftTargets == nil)
        // Reading again does not open the user's form in its place.
        await form.retry()
        #expect(form.current == nil)
        // The page under it goes on with the user, and says so in its chips.
        await targets.load()
        #expect(targets.current?.isSelf == true)
    }

    @Test("[RF-ALI-MACRO-002] C01 DIV-2148: o formulário já aberto continua sendo da Lia quando a família é lida de novo")
    func openForm() async throws {
        let w = FoodsWorld()
        w.changes.memberId = "lia"
        let form = edit(w)
        await form.load()
        await liaLeaves(w)
        let targets = await w.targets(member: "lia")
        #expect(targets.current?.isSelf == true && w.changes.departures == 1)
        w.changes.changed()
        await form.load()
        #expect(form.current?.memberId == "lia")
    }

    @Test("[RF-ALI-DIARIO-011] C01 DIV-2148: \"Adicionar\" no diário de quem saiu fecha, e nada é registrado para quem está usando")
    func add() async throws {
        let w = FoodsWorld()
        let diary = await w.diary(member: "lia")
        await liaLeaves(w)
        let add = await w.add()
        #expect(add.current == nil && w.changes.departures == 1)
        await add.retry()
        #expect(add.current == nil)
        await diary.load()
        #expect(diary.day?.isSelf == true)
    }

    @Test("[RF-ALI-RESTRICAO-003] C01 DIV-2148: dieta, alergias e a meta calculada de quem saiu fecham")
    func otherForms() async throws {
        let w = FoodsWorld()
        await liaLeaves(w)
        w.changes.memberId = "lia"
        let diet = RestrictionsModel(useCases: w.useCases, changes: w.changes, choosesMember: false)
        await diet.load()
        #expect(diet.current == nil && w.changes.departures == 1)
        let suggest = await w.suggest(member: "lia")
        #expect(suggest.state == .loading && w.changes.departures == 2)
    }

    @Test("[RF-ALI-MACRO-013] C01 DIV-2148: escolher um alimento do dia a dia para quem saiu fecha a busca")
    func dailyFood() async throws {
        let w = FoodsWorld()
        let m = await w.targets(member: "lia")
        m.pickDailyFood()
        #expect(m.picker != nil)
        await liaLeaves(w)
        await m.retry()
        #expect(m.picker == nil && m.current?.isSelf == true && w.changes.departures == 1)
    }

    nonisolated static let stacks: [([FoodsScreen], [FoodsScreen])] = [
        ([.targets, .targetsEdit], [.targets]), ([.targets, .targetsDaily], [.targets]), ([.targets], [.targets]),
        ([.restrictions, .restrictionsDiet], [.restrictions]), ([.add(meal: nil)], []), ([.meal(.lunch), .add(meal: .lunch)], []), ([.nutrients], []),
    ]

    @Test("[RF-ALI-DIARIO-011] C04 DIV-2148: fecha até a tela que diz de quem são os dados", arguments: stacks)
    func closesTo(_ stack: [FoodsScreen], _ left: [FoodsScreen]) {
        let flow = FoodsFlow(stack: stack)
        flow.popToMemberChoice()
        #expect(flow.stack == left)
    }

    @Test("[RF-ALI-DIARIO-011] C03 DIV-2148: para a dependente, pedir outra pessoa continua abrindo a própria tela")
    func dependent() async throws {
        let w = FoodsWorld(persona: .dependent)
        w.changes.memberId = "guilherme"
        let form = edit(w)
        await form.load()
        #expect(form.current?.memberId == "lia" && w.changes.departures == 0)
    }
}
