import Foundation
import MFPNetworking
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

/// RN-ALI-DIARIO-019 (RF-ALI-DIARIO-003 and -008): offline the diary is read only, with the day already on this device;
/// logging, changing, removing, "Comi o planejado" and copying say "Sem conexão. Tente quando estiver online" and send
/// nothing. Prototype Diario, state `semConexao`.
@MainActor @Suite struct RnAliDiario019SemConexaoTests {
    private func offline() async -> (FoodsWorld, DiaryModel, FixedConnectivity, () -> [String]) {
        let w = FoodsWorld()
        let net = FixedConnectivity(online: true)
        let m = await w.diary()
        m.connectivity = net
        var notices: [String] = []
        m.onNotice = { n, _ in notices.append(noticeText(n)) }
        net.set(false)
        return (w, m, net, { notices })
    }

    @Test("[RF-ALI-DIARIO-003] sem conexão o diário fica só leitura: Comi o planejado e copiar avisam e não registram")
    func rfAliDiario003SemConexao() async throws {
        let (w, m, _, notices) = await offline()
        #expect(!m.isOnline)
        let before = m.d.entries.count
        let plan = try #require(m.d.plannedMeals.first)
        await m.atePlanned(plan)
        #expect(await m.copy(from: m.day!.date.adding(days: -1), fromMeal: .breakfast, toMeal: .lateSnack) == false)
        #expect(!m.canChange())
        #expect(notices() == Array(repeating: "Sem conexão. Tente quando estiver online", count: 3))
        await m.refresh()
        #expect(m.d.entries.count == before)
        _ = w
    }

    @Test("[RF-ALI-DIARIO-008] sem conexão alterar, favoritar e remover avisam e não enviam; com a conexão de volta, remove")
    func rfAliDiario008SemConexao() async throws {
        let (_, m, net, notices) = await offline()
        let requeijao = try #require(m.d.entries.first { $0.name == "Requeijão" })
        await m.remove(requeijao)
        #expect(await m.saveEdit(requeijao, meal: .lunch, measureId: nil, quantity: 2) == false)
        await m.setFavorite(requeijao, true)
        #expect(notices().count == 3 && notices().allSatisfy { $0 == "Sem conexão. Tente quando estiver online" })
        await m.refresh()
        #expect(m.d.entries.contains { $0.entryId == requeijao.entryId && $0.meal == requeijao.meal })
        net.set(true)
        await m.remove(requeijao)
        #expect(notices().last == "Item removido.")
        #expect(!m.d.entries.contains { $0.entryId == requeijao.entryId })
    }
}
