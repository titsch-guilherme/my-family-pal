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

@Suite struct RfSauProgresso003Tests {
    @Test("[RF-SAU-PROGRESSO-003] C01 Correção") func correction() async throws {
        let w = World()
        let data = try await w.load()
        let entry = try #require(data.entries.first { $0.entryId == g.marinaEntry })
        try await w.useCases.editEntry(data, entry, value: 81.5, date: Day(2026, 12, 1), note: "corrigido")
        let after = try #require(try await w.load().entries.first { $0.entryId == g.marinaEntry })
        // Guarda o autor e a criação; registra quem corrigiu.
        #expect(after.value == 81.5 && after.note == "corrigido" && after.createdBy == g.marina && after.editedBy == g.guilherme)
        #expect(after.createdAt == entry.createdAt)
        #expect(await thrown { try await w.useCases.editEntry(data, entry, value: 81.5, date: Day(2026, 12, 12), note: "") } == .futureDate)
    }

    @Test("[RF-SAU-PROGRESSO-003] C02 Dependente com conta vinculada") func dependentCannotEdit() async throws {
        let w = World(viewer: g.theo)
        let data = try await w.load()
        #expect(!data.canEditEntries)
        let entry = try #require(data.entries.first)
        #expect(await thrown { try await w.useCases.editEntry(data, entry, value: 36, date: entry.date, note: "") } == .forbidden)
        #expect(await thrown { _ = try await w.gateway.updateEntry(g.familyId, entryId: entry.entryId, value: 36, date: entry.date, note: "") } == .forbidden)
    }
}
