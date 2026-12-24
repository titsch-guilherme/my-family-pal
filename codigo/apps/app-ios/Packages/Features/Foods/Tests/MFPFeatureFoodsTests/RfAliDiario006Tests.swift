import Foundation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

@MainActor @Suite struct RfAliDiario006Tests {
    private func planned(_ w: FoodsWorld, _ member: String) async -> [FakeEntry] {
        await w.state().entries.filter { $0.memberId == member && $0.entry.kind == .planned && $0.entry.name == "Omelete de legumes" }
    }

    @Test("[RF-ALI-DIARIO-006] C01 Comi o planejado") func rfAliDiario006C01() async throws {
        let w = FoodsWorld()
        let m = await w.diary()
        var notices: [String] = []
        m.onNotice = { n, _ in notices.append(noticeText(n)) }
        let plan = try #require(m.d.plannedMeals.first { $0.meal == .dinner })
        #expect(DiaryFmt.plannedPortion(plan.portion) == "1,25 porção")
        await m.atePlanned(plan)
        #expect(notices == ["Jantar registrado: Omelete de legumes, 1,25 porção."])
        #expect(await planned(w, "guilherme").count == 1)
        let entry = try #require(m.d.entries.first { $0.kind == .planned && $0.meal == .dinner })
        #expect(DiaryFmt.entryMeta(entry) == "1,25 porção · do cardápio")
    }

    @Test("[RF-ALI-DIARIO-006] C02 Comi diferente") func rfAliDiario006C02() async throws {
        let w = FoodsWorld()
        let m = await w.diary()
        await m.atePlanned(try #require(m.d.plannedMeals.first { $0.meal == .dinner }))
        let entry = try #require(m.d.entries.first { $0.kind == .planned && $0.meal == .dinner })
        #expect(await m.saveEdit(entry, meal: entry.meal, measureId: nil, quantity: 1))
        let saved = try #require(await planned(w, "guilherme").first?.entry)
        #expect(saved.quantity == 1 && saved.values.kcal == 410)
        #expect(DiaryFmt.entryMeta(m.d.entries.first { $0.entryId == entry.entryId }!) == "1 porção · do cardápio")
    }

    @Test("[RF-ALI-DIARIO-006] C03 Sem cardápio para a refeição") func rfAliDiario006C03() async throws {
        let m = await FoodsWorld().diary()
        // Only the dinner has a menu meal not logged yet (the lunch was logged from the menu).
        let offered = Meal.allCases.filter { meal in
            m.d.plannedMeals.contains { $0.meal == meal } && !m.d.entries(of: meal).contains { $0.kind == .planned }
        }
        #expect(offered == [.dinner])
    }

    @Test("[RF-ALI-DIARIO-006] C04 Membro sem meta") func rfAliDiario006C04() async throws {
        let w = FoodsWorld()
        let m = await w.diary(member: "lia")
        var notices: [String] = []
        m.onNotice = { n, _ in notices.append(noticeText(n)) }
        await m.atePlanned(try #require(m.d.plannedMeals.first { $0.meal == .dinner }))
        #expect(notices == ["Jantar registrado: Omelete de legumes, 1 porção."])
        #expect(await planned(w, "lia").first?.entry.quantity == 1)
    }

    @Test("[RF-ALI-DIARIO-006] C01 Comi o planejado: voltar ao diário mostra o cardápio aprovado depois da primeira leitura (DIV-1179)")
    func rfAliDiario006C01MenuApprovedLater() async throws {
        let w = FoodsWorld()
        await w.gateway.update { $0.planned = [:] }
        let m = await w.diary()
        #expect(m.d.plannedMeals.isEmpty)
        await w.gateway.update { $0.planned = ["guilherme": [FakeFoodsData.today: FakeFoodsData.plannedToday]] }
        await m.load()
        #expect(m.d.plannedMeals.contains { $0.meal == .dinner })
    }
}
