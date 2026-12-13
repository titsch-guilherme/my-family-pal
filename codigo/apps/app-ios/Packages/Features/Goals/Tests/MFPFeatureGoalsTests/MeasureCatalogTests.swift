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

@Suite struct MeasureCatalogTests {
    @Test func bundledCatalogMatchesArtifact() throws {
        var url = URL(fileURLWithPath: #filePath)
        for _ in 0..<8 { url.deleteLastPathComponent() }  // …/codigo
        let artifact = url.deletingLastPathComponent()
            .appending(path: "01-requisitos-funcionais/_artefatos/catalogo-de-medidas/catalogo-de-medidas.json")
        let bundled = try #require(Bundle.module.url(forResource: "catalogo-de-medidas", withExtension: "json"))
        #expect(try Data(contentsOf: bundled) == Data(contentsOf: artifact))
        #expect(MeasureCatalog.bundled.measures.count == 25)
        #expect(MeasureCatalog.bundled.measure("skinfold-chest")?.unit == "mm")
    }
}
