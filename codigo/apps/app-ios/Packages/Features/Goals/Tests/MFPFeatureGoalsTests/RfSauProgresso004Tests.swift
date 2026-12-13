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

@Suite struct RfSauProgresso004Tests {
    @Test("[RF-SAU-PROGRESSO-004] C01 Exclusão confirmada") func progresso004Delete() async throws {
        let w = World()
        let data = try await w.load()
        let entry = try #require(data.entries.first { $0.entryId == g.marinaEntry })
        try await w.useCases.deleteEntry(data, entry)
        let after = try await w.load()
        #expect(!after.entries.contains { $0.entryId == g.marinaEntry })
        #expect(after.goal(g.weightGoal)?.entryCount == 9)
        #expect(after.goal(g.weightGoal)?.currentValue == 81.4)
    }

    @Test("[RF-SAU-PROGRESSO-004] C02 Registro inicial") func initial() async throws {
        let w = World()
        let data = try await w.load()
        let entry = try #require(data.entries.first { $0.entryId == g.initialWeightEntry })
        #expect(!ProgressRules.canDelete(entry))
        #expect(await thrown { try await w.useCases.deleteEntry(data, entry) } == .initialEntry)
        #expect(await thrown { try await w.gateway.deleteEntry(g.familyId, entryId: entry.entryId) } == .initialEntry)
        // Pode corrigir o valor.
        try await w.useCases.editEntry(data, entry, value: 85.9, date: entry.date, note: "")
        #expect(try await w.load().entries.first { $0.entryId == g.initialWeightEntry }?.value == 85.9)
    }
}
