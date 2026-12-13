import Foundation
import Testing
@testable import MFPFeatureMenu
@testable import MFPFeatureMenuFakes

/// RF-ALI-CARDAPIO-009: warnings when the targets cannot be met (prototype Cardapio, `avisos`).
@MainActor @Suite struct RfAliCardapio009Tests {
    @Test("[RF-ALI-CARDAPIO-009] C01 Cobertura baixa - Meta de proteína de Marina não atendida e sugere receitas ou a meta")
    func rfAliCardapio009C01() async throws {
        let m = await MenuWorld().withDraft().week(nextWeek)
        let v = try #require(m.warnings.first { $0.title == "Meta de proteína de Marina não atendida" })
        #expect(v.body == "A meta de proteína de Marina ficou em 82% em Terça, 15. Mais 2 dias com meta fora da faixa. Cadastre mais receitas ou ajuste a meta.")
        #expect(v.targetOf == "marina")
        #expect(v.recipes)
        #expect(T.menuViewTargetOf("Marina") == "Ver meta da Marina")
    }

    @Test("[RF-ALI-CARDAPIO-009] C02 Ninguém tem meta - avisa que não há cobertura e leva a Metas diárias de macros")
    func rfAliCardapio009C02() async throws {
        let w = await MenuWorld().withDraft()
        await w.edit { s in
            s.menus[nextWeek]?.coverage = []
            s.menus[nextWeek]?.warnings = ["no-targets"]
        }
        let m = await w.week(nextWeek)
        let v = try #require(m.warnings.first)
        #expect(v.title == "Ninguém da família tem meta")
        #expect(v.body == "O cardápio usa 1 porção para cada um e não há cobertura a calcular.")
        #expect(v.setTargets)
        #expect(T.menuSetTargets == "Metas diárias de macros")
    }

    @Test("[RF-ALI-CARDAPIO-009] C03 Poucas receitas - repete receitas acima do limite de variedade e avisa")
    func rfAliCardapio009C03() async throws {
        let w = await MenuWorld().withDraft()
        let m = await w.week(nextWeek)
        #expect(m.warnings.contains { $0.body == "Há poucas receitas para variar: algumas se repetem mais de duas vezes na semana." })
        #expect((await w.menu(nextWeek)?.meals.filter { $0.recipeId == "receita-salada-de-grao-de-bico" }.count ?? 0) > 2)
    }
}
