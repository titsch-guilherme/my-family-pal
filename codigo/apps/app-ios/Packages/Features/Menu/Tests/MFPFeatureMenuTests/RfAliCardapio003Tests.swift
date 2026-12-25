import Foundation
import Testing
@testable import MFPFeatureMenu
@testable import MFPFeatureMenuFakes

/// RF-ALI-CARDAPIO-003: coverage of the targets by member and day (prototype Cardapio, `semana`).
@MainActor @Suite struct RfAliCardapio003Tests {
    @Test("[RF-ALI-CARDAPIO-003] C01 Cobertura do dia - percentual por macro e atendido entre 90 e 110 por cento")
    func rfAliCardapio003C01() async throws {
        let m = await MenuWorld().week()
        #expect(T.menuCoverageToday == "Cobertura das metas hoje")
        let marina = try #require(m.coverage.first { $0.id == "marina" })
        #expect(marina.met)
        #expect(marina.value == "101% da meta")
        #expect(marina.macros == "Prot. 95% · Carb. 82% · Gord. 127%")
    }

    @Test("[RF-ALI-CARDAPIO-003] C01 Meta sem calorias - mostra só os macros definidos, sem 0 por cento da meta (DIV-1309)")
    func rfAliCardapio003C01NoKcal() async throws {
        let w = MenuWorld()
        await w.edit { state in
            for (week, var menu) in state.menus {
                menu.coverage = menu.coverage.map { $0.memberId == "marina" ? Coverage("marina", $0.date, kcal: 0, protein: 62, carbs: 117) : $0 }
                state.menus[week] = menu
            }
        }
        let marina = try #require(await w.week().coverage.first { $0.id == "marina" })
        #expect(marina.value == "")
        #expect(marina.barLabel == nil)
        #expect(marina.progress == nil)
        #expect(marina.macros == "Prot. 62% · Carb. 117%")
    }

    @Test("[RF-ALI-CARDAPIO-003] C02 Valores da meta não aparecem - o adulto vê a cobertura percentual da outra adulta")
    func rfAliCardapio003C02() async {
        let m = await MenuWorld().week()
        let labels = m.coverage.compactMap(\.barLabel)
        #expect(labels.contains("Marina: 101% da meta"))
        #expect(labels.contains("Você: 97% da meta"))
        let texts = m.coverage.map { [$0.value, $0.macros ?? ""].joined(separator: " ") }.joined(separator: " ")
        #expect(texts.range(of: #"\d+ g\b"#, options: .regularExpression) == nil)
    }

    @Test("[RF-ALI-CARDAPIO-003] C03 Membro sem meta - aparece como sem meta e sem cobertura")
    func rfAliCardapio003C03() async throws {
        let m = await MenuWorld().week()
        let lia = try #require(m.coverage.first { $0.id == "lia" })
        #expect(lia.value == "sem meta")
        #expect(lia.note == "Lia: sem meta, sem cobertura. Cada adulto vê a cobertura de todos os membros.")
        #expect(lia.barLabel == nil)
    }
}
