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
        #expect(marina.value == "101% da meta")
        #expect(marina.macros.map(\.text) == ["Prot. 95%", "Carb. 82%", "Gord. 127%"])
        #expect(marina.macros.map(\.met) == [true, false, false])
        #expect(!marina.met)  // the calories are met, but not every macro (DEC-1954)
        #expect(spokenMacros(marina.macros) == "Atendido Prot. 95% · Carb. 82% · Gord. 127%")
    }

    @Test("[RF-ALI-CARDAPIO-003] C01 Cobertura do dia - Meta atendida só com as calorias e todos os macros da meta na faixa")
    func rfAliCardapio003C01Met() async throws {
        T.portuguese = true
        let ctx = MenuContext(familyId: "familia-exemplo", memberId: "guilherme", canEdit: true, members: fakeMenuMembers)
        func met(_ kcal: Double, _ protein: Double?, _ carbs: Double?, _ fat: Double?) -> Bool? {
            coverageRows(ctx, [Coverage("marina", week, kcal: kcal, protein: protein, carbs: carbs, fat: fat)], date: week).first { $0.id == "marina" }?.met
        }
        #expect(met(101, 95, 98, 104) == true)
        #expect(met(90, 110, 90, 110) == true)
        #expect(met(101, 95, 98, 127) == false)
        #expect(met(89, 95, 98, 104) == false)
        #expect(met(101, 95, nil, nil) == true)  // only the macros the target sets count
        #expect(met(0, 95, 98, nil) == true)  // and no calories to meet when the target has none, as on Android and the web
        #expect(met(0, 62, 98, nil) == false)
        #expect(T.menuTargetMet == "Meta atendida")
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
        #expect(marina.macros.map(\.text) == ["Prot. 62%", "Carb. 117%"] && !marina.met)
    }

    @Test("[RF-ALI-CARDAPIO-003] C02 Valores da meta não aparecem - o adulto vê a cobertura percentual da outra adulta")
    func rfAliCardapio003C02() async {
        let m = await MenuWorld().week()
        let labels = m.coverage.compactMap(\.barLabel)
        #expect(labels.contains("Marina: 101% da meta"))
        #expect(labels.contains("Você: 97% da meta"))
        let texts = m.coverage.map { ([$0.value] + $0.macros.map(\.text)).joined(separator: " ") }.joined(separator: " ")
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
