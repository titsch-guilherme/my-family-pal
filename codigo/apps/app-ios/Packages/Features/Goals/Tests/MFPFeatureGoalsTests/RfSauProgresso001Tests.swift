import Foundation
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

@Suite struct RfSauProgresso001Tests {
    @Test("[RF-SAU-PROGRESSO-001] C01 Registro válido") func progresso001Valid() async throws {
        let w = World()
        let result = try await w.useCases.record(try await w.load(), weight(80.9))
        #expect(result.goalIds == [g.weightGoal] && !result.suggestCreateGoal)
        let goal = try await w.goal(g.weightGoal)
        #expect(goal.currentValue == 80.9 && goal.percentComplete == 64 && goal.remaining == 2.9)
        let entry = try #require(try await w.load().history(of: goal).first)
        #expect(entry.entryId == result.entryId && entry.createdBy == g.guilherme)
    }

    @Test("[RF-SAU-PROGRESSO-001] C02 Data futura") func futureDate() async throws {
        let w = World()
        let error = await thrown { _ = try await w.useCases.record(try await w.load(), weight(80.9, Day(2026, 12, 11))) }
        #expect(error == .futureDate)
        #expect(try await w.goal(g.weightGoal).currentValue == 81.4)
    }

    @Test("[RF-SAU-PROGRESSO-001] C03 Valor inválido") func invalidValue() async throws {
        let w = World()
        let data = try await w.load()
        for v in [nil, 0, -1, 80.123, 100_001] as [Double?] {
            #expect(await thrown { _ = try await w.useCases.record(data, weight(v)) } == .invalidValue)
        }
        #expect(await thrown { _ = try await w.useCases.record(data, weight(80, note: String(repeating: "a", count: 201))) }?.kind == .validation)
    }

    @Test("[RF-SAU-PROGRESSO-001] C04 Registro em data anterior") func pastDate() async throws {
        let w = World()
        let data = try await w.load()
        _ = try await w.useCases.record(data, weight(79.0, Day(2026, 11, 30)))
        let after = try await w.load()
        let goal = try #require(after.goal(g.weightGoal))
        // Entra no histórico pela data e não muda o atual (o de 8 dez continua o mais recente).
        #expect(goal.currentValue == 81.4)
        let dates = after.history(of: goal).map(\.date)
        #expect(dates == dates.sorted(by: >))
        #expect(after.history(of: goal).contains { $0.value == 79.0 && $0.date == Day(2026, 11, 30) })
    }

    @Test("[RF-SAU-PROGRESSO-001] C05 Alvo atingido") func progresso001Reached() async throws {
        let w = World()
        _ = try await w.useCases.record(try await w.load(), weight(77.8))
        let goal = try await w.goal(g.weightGoal)
        // O app oferece concluir; o objetivo continua ativo.
        #expect(goal.targetReached && goal.status == .active && goal.percentComplete == 100 && goal.remaining == 0)
    }
}
