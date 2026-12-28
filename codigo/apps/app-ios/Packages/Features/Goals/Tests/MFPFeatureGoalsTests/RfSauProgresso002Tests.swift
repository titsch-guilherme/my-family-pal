import Foundation
import SwiftUI
import Testing
@testable import MFPFeatureGoals
@testable import MFPFeatureGoalsFakes

// Cenários Gherkin da capacidade `progresso` (RF-SAU-PROGRESSO-001 a -008) no iOS, com a família dos protótipos no
// serviço em memória ("hoje" = 8 dez 2026).

private let g = FakeGoalsGateway.self
private let waist = MeasureKey.catalog("circumference-waist")

private func weight(_ value: Double?, _ date: Day = World.today, note: String = "", member: String = FakeGoalsGateway.guilherme) -> EntryDraft {
    EntryDraft(memberId: member, measure: .bodyWeight, unit: "kg", value: value, date: date, note: note)
}

@Suite struct RfSauProgresso002Tests {
    @Test("[RF-SAU-PROGRESSO-002] C01 Gráfico") func chart() async throws {
        let data = try await World().load()
        let goal = try #require(data.goal(g.weightGoal))
        let points = ProgressRules.chartPoints(data.history(of: goal), period: .twoMonths, today: data.today)
        #expect(points.map(\.value) == [85.4, 85.1, 84.3, 84.0, 83.2, 82.9, 82.1, 81.6, 81.4])
        #expect(ProgressRules.chartPoints(data.history(of: goal), period: .all, today: data.today).count == 10)
        #expect(ChartPeriod.allCases.count == 4)
    }

    @Test("[RF-SAU-PROGRESSO-002] C02 Lista") func progresso002List() async throws {
        let data = try await World().load()
        let goal = try #require(data.goal(g.weightGoal))
        let history = data.history(of: goal)
        #expect(history.count == 10)
        let listed = ProgressRules.listed(history, start: ProgressRules.start(of: goal, in: history))
        #expect(listed.map(\.value) == [81.4, 81.6, 82.1, 82.9, 86.0])
        #expect(listed[1].createdBy == g.marina)
        #expect(listed[3].note == "depois do feriado")
        #expect(listed.last?.isGoalInitial == true)
    }

    @Test("[RF-SAU-PROGRESSO-002] C02 quem registrou: a equipe pelo nome, e nada de quem saiu da família") @MainActor
    func whoRecorded() async throws {
        T.portuguese = true
        let w = World()
        let data = try await w.load()
        let goal = try #require(data.goal(g.weightGoal))
        let base = try #require(data.history(of: goal).first { !$0.isGoalInitial })
        let view = ProgressDetailView(model: ProgressModel(useCases: w.useCases, session: GoalsSession(), subject: .goal(g.weightGoal)),
                                      sectionNav: AnyView(EmptyView()))
        func meta(_ author: String) -> String {
            view.entryMeta(ProgressEntry(entryId: "e", memberId: base.memberId, measure: base.measure, value: base.value, unit: base.unit,
                                         date: base.date, note: nil, source: base.source, assessmentId: nil, initialOfGoalId: nil,
                                         createdBy: author, createdAt: base.createdAt), data)
        }
        #expect(meta(g.marina).hasSuffix("registrado por Marina"))
        #expect(meta(MemberHealth.teamAuthor).hasSuffix("registrado por Equipe My Family Pal"))
        // Before, this line ended in "registrado por " with no name.
        #expect(!meta("m-saiu").contains("registrado por") && !meta("m-saiu").contains("m-saiu"))
        #expect(!meta(g.guilherme).contains("registrado por"))
    }

    @Test("[RF-SAU-PROGRESSO-002] C03 Poucos dados") func fewData() async throws {
        let data = try await World(seed: .singleEntry).load()
        let goal = try #require(data.goal(g.weightGoal))
        let points = ProgressRules.chartPoints(data.history(of: goal), period: .twoMonths, today: data.today)
        #expect(points.count == 1 && points[0].value == 85.4)
    }
}
