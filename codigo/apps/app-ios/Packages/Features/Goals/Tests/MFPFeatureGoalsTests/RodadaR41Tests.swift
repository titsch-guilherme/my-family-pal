import Foundation
import MFPDesignSystem
import SwiftUI
import Testing
import ViewInspector
@testable import MFPFeatureGoals
@testable import MFPFeatureGoalsFakes

private let g = FakeGoalsGateway.self

/// Round r41 of module 03: another goal of the same measure, and the choice of person with one person only.
@Suite struct RodadaR41Tests {
    private func second(_ w: World, startingAt value: Double) async throws -> (first: Goal, second: Goal, data: MemberHealth) {
        let id = try await w.useCases.createGoal(try await w.load(), GoalDraft(memberId: g.guilherme, type: .bodyWeight, measure: .bodyWeight, unit: "kg",
                                                                              initialValue: value, targetValue: 75, title: "Chegar a 75 kg"))
        let data = try await w.load()
        return (try #require(data.goal(g.weightGoal)), try #require(data.goal(id)), data)
    }

    @Test("[RF-SAU-OBJETIVO-002] C06 Outro objetivo da mesma medida: valor diferente conta para os dois")
    func differentValue() async throws {
        let w = World()
        let before = try await w.load(), had = before.history(of: try #require(before.goal(g.weightGoal))).count
        let (first, other, data) = try await second(w, startingAt: 81)
        #expect(first.currentValue == 81 && other.currentValue == 81)
        let history = data.history(of: first)
        #expect(history.count == had + 1 && history.first?.value == 81)
        // Each goal keeps its own start; in the first one, the new value is an entry like the others, on the list too.
        let start = try #require(ProgressRules.start(of: first, in: history))
        #expect(start.entryId == g.initialWeightEntry)
        #expect(ProgressRules.start(of: other, in: data.history(of: other))?.value == 81)
        let listed = ProgressRules.listed(history, start: start)
        #expect(listed.first?.value == 81 && listed.last?.entryId == start.entryId)
        // The start of the other goal is not deleted alone (RN-SAU-PROGRESSO-007).
        #expect(!ProgressRules.canDelete(try #require(history.first)))
    }

    @Test("[RF-SAU-OBJETIVO-002] C06 Outro objetivo da mesma medida: valor igual ao último não repete o registro no primeiro")
    func sameValue() async throws {
        let w = World()
        let before = try await w.load(), had = before.history(of: try #require(before.goal(g.weightGoal))).count
        let last = try #require(before.goal(g.weightGoal)).currentValue
        let (first, other, data) = try await second(w, startingAt: last)
        #expect(data.history(of: first).count == had && first.currentValue == last)
        #expect(data.history(of: other).first?.isGoalInitial == true && data.history(of: other).count == had + 1)
    }

    @Test("[RF-SAU-OBJETIVO-002] C06 O serviço não diz de qual objetivo é a partida: vale a criada junto com ele")
    func startByInstant() {
        let at = Date(timeIntervalSince1970: 1_800_000_000)
        func entry(_ id: String, _ value: Double, _ time: Date) -> ProgressEntry {
            ProgressEntry(entryId: id, memberId: "m", measure: .bodyWeight, value: value, unit: "kg", date: Day(2026, 12, 8), initialOfGoalId: "", createdBy: "m", createdAt: time)
        }
        func goal(_ id: String, _ time: Date) -> Goal {
            Goal(goalId: id, memberId: "m", type: .bodyWeight, measure: .bodyWeight, unit: "kg", title: id, initialValue: 82, targetValue: 75,
                 currentValue: 82, deadline: nil, status: .active, entryCount: 1, createdOn: Day(2026, 12, 8), createdAt: time)
        }
        let entries = [entry("a", 82, at), entry("b", 81, at.addingTimeInterval(60))]
        #expect(ProgressRules.start(of: goal("A", at), in: entries)?.entryId == "a")
        #expect(ProgressRules.start(of: goal("B", at.addingTimeInterval(60)), in: entries)?.entryId == "b")
    }

    @Test("[RF-SAU-PROGRESSO-004] C02 O registro inicial de outro objetivo não se exclui")
    func otherGoalStart() throws {
        let json = #"{"entryId":"e","measureId":"body-weight","value":81,"unit":"kg","date":"2026-12-08","isGoalInitial":false,"isOtherGoalInitial":true,"createdBy":"m"}"#
        let other = try JSONDecoder().decode(ProgressEntryDTO.self, from: Data(json.utf8))
        #expect(!ProgressRules.canDelete(HTTPGoalsGateway.entry(other, memberId: "m", order: 0)))
        // An older service does not send the field.
        let plain = try JSONDecoder().decode(ProgressEntryDTO.self, from: Data(json.replacingOccurrences(of: #""isOtherGoalInitial":true,"#, with: "").utf8))
        #expect(ProgressRules.canDelete(HTTPGoalsGateway.entry(plain, memberId: "m", order: 0)))
    }

    @MainActor private func chips(_ data: MemberHealth) throws -> Int {
        let page = HealthPage(title: "Objetivos", overline: "", sectionNav: AnyView(EmptyView()), data: data, select: { _ in }, content: { EmptyView() }, dock: { EmptyView() })
        return try page.inspect().findAll(MemberChips.self).count
    }

    @Test("[RF-SAU-OBJETIVO-007] C03 Dependente com conta: a escolha de pessoa não aparece com uma pessoa só")
    @MainActor func onePerson() async throws {
        let own = try await World(viewer: g.theo).load()
        #expect(own.members.count == 1)
        #expect(try chips(own) == 0)
        #expect(try chips(try await World().load()) == 1)
    }

    @Test("[RF-SAU-PROGRESSO-006] C02 Dependente com conta registra o próprio: sem a escolha de pessoa")
    @MainActor func onePersonInProgress() async throws {
        #expect(try chips(try await World(viewer: g.theo).load()) == 0)
    }
}
