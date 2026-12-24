import Foundation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

@MainActor @Suite struct RfAliDiario009Tests {
    @Test("[RF-ALI-DIARIO-009] C01 Marcar favorito") func rfAliDiario009C01() async throws {
        let w = FoodsWorld()
        let m = await w.add()
        let banana = try await open(m, "banana", "Banana")
        await m.setFavorite(banana, true)
        #expect(await w.state().favorites["guilherme", default: []].contains { $0.itemId == "alimento-banana" })
        m.setTab(.favorites)
        #expect(m.current!.quick.favorites.contains { $0.name == "Banana" })
        #expect(m.current!.isFavorite(banana.id))
    }

    @Test("[RF-ALI-DIARIO-009] C02 Recentes") func rfAliDiario009C02() async throws {
        let m = await FoodsWorld().add()
        let banana = try #require(m.current?.quick.recent.first { $0.name == "Banana" })
        let q = banana.lastQuantity ?? 1
        #expect("\(Fmt.num(q, 2)) \(DiaryFmt.measureLabel(banana.measureName, q))".hasPrefix("1 média"))
    }

    @Test("[RF-ALI-DIARIO-009] C03 Favoritos são da família") func rfAliDiario009C03() async throws {
        let m = await FoodsWorld().add(member: "marina")
        // Guilherme marcou o pão italiano; ele aparece também no diário da Marina.
        #expect(m.current!.quick.favorites.contains { $0.name == "Pão italiano" })
    }
}
