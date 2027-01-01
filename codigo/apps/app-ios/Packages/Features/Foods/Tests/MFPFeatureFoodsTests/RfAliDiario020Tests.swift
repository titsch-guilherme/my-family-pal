import Foundation
import MFPNetworking
import MFPTesting
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

/// "Alterar registro" of quick calories: each value changes on its own (RN-ALI-DIARIO-023).
@MainActor @Suite struct RfAliDiario020Tests {
    /// "Café na padaria" of the scenarios: 250 kcal, 8 g of protein and 30 g of carbs, without fat.
    private func cafe(_ values: Macros = Macros(250, 8, 30, 0)) async throws -> (w: FoodsWorld, m: DiaryModel, entry: DiaryEntry) {
        let w = FoodsWorld()
        let add = await w.add(meal: .afternoonSnack)
        await add.logQuick(values, name: "Café na padaria", defaultName: T.addFoodQuickCalories)
        return (w, await w.diary(), try #require(await logged(w).last))
    }

    private func save(_ c: (w: FoodsWorld, m: DiaryModel, entry: DiaryEntry), _ change: (inout QuickCalories) -> Void) async throws -> DiaryEntry {
        var f = QuickCalories(c.entry)
        change(&f)
        #expect(await c.m.saveEdit(c.entry, meal: c.entry.meal, measureId: nil, quantity: nil, quick: try #require(f.changes(from: c.entry))))
        return try #require(await logged(c.w).first { $0.entryId == c.entry.entryId })
    }

    @Test("[RF-ALI-DIARIO-020] C01 Mudar só as calorias") func rfAliDiario020C01() async throws {
        let c = try await cafe()
        let f = QuickCalories(c.entry)
        #expect([f.kcal, f.name, f.carbs, f.protein, f.fat] == ["250", "Café na padaria", "30", "8", ""])
        let before = try #require(c.m.day?.diary.value?.totals.kcal)
        #expect(try await save(c) { $0.kcal = "300" }.values == Macros(300, 8, 30, 0))
        #expect(c.m.day?.diary.value?.totals.kcal == before + 50)
    }

    @Test("[RF-ALI-DIARIO-020] C02 Mudar só um macro") func rfAliDiario020C02() async throws {
        let c = try await cafe()
        var f = QuickCalories(c.entry)
        f.protein = "12,5"
        #expect(f.changes(from: c.entry) == QuickChanges(proteinG: 12.5))
        #expect(try await save(c) { $0.protein = "12" }.values == Macros(250, 12, 30, 0))
    }

    @Test("[RF-ALI-DIARIO-020] C02 o que mudou em outro aparelho, com a tela aberta, não volta atrás") func rfAliDiario020C02Elsewhere() async throws {
        let c = try await cafe()
        try await c.w.gateway.updateEntry(familyId: "f", entryId: c.entry.entryId, meal: nil, measureId: nil, quantity: nil, ingredientAmounts: [], quick: QuickChanges(kcal: 300))
        #expect(try await save(c) { $0.protein = "12" }.values == Macros(300, 12, 30, 0))
    }

    @Test("[RF-ALI-DIARIO-020] C03 Preencher ou apagar um macro") func rfAliDiario020C03() async throws {
        let c = try await cafe(Macros(200, 0, 0, 0))
        let filled = try await save(c) { $0.fat = "10" }
        #expect(filled.values == Macros(200, 0, 0, 10))
        #expect(try await save((c.w, c.m, filled)) { $0.fat = "" }.values == Macros(200, 0, 0, 0))
    }

    @Test("[RF-ALI-DIARIO-020] C04 Mudar a descrição") func rfAliDiario020C04() async throws {
        let c = try await cafe()
        let renamed = try await save(c) { $0.name = " Lanche na padaria " }
        #expect(renamed.name == "Lanche na padaria" && renamed.values == c.entry.values)
        #expect(try await save((c.w, c.m, renamed)) { $0.name = "" }.name == "Calorias rápidas")
    }

    @Test("[RF-ALI-DIARIO-020] C05 Macros acima das calorias") func rfAliDiario020C05() async throws {
        let c = try await cafe()
        var f = QuickCalories(c.entry)
        #expect(f.kcalOfMacrosAbove == nil)
        f.protein = "12"; f.fat = "20"
        #expect(T.addFoodMacrosAbove(DiaryFmt.kcal(try #require(f.kcalOfMacrosAbove))) == "Pelos macros, seriam cerca de 350 kcal. Vale o que você informou.")
        #expect(f.changes(from: c.entry) == QuickChanges(proteinG: 12, fatG: 20))
    }

    @Test("[RF-ALI-DIARIO-020] C05 o aviso só vem acima de 10% e de 10 kcal, e nunca quando os macros dão menos", arguments: [
        ("200", "55", nil), ("200", "55,1", 220), ("20", "7,5", nil), ("20", "7,6", 30), ("500", "10", nil), ("", "100", nil),
    ] as [(String, String, Double?)])
    func rfAliDiario020C05Limits(kcal: String, carbs: String, above: Double?) {
        T.portuguese = true
        var f = QuickCalories()
        f.kcal = kcal; f.carbs = carbs
        #expect(f.kcalOfMacrosAbove == above)
    }

    @Test("[RF-ALI-DIARIO-020] C06 Valor fora do limite ao alterar") func rfAliDiario020C06() async throws {
        let c = try await cafe()
        for kcal in ["", "0", "5001", "250,5"] {
            var f = QuickCalories(c.entry)
            f.kcal = kcal
            #expect(!f.kcalOk && f.changes(from: c.entry) == nil)
        }
        var f = QuickCalories(c.entry)
        f.fat = "501"
        #expect(f.changes(from: c.entry) == nil)
    }

    @Test("[RF-ALI-DIARIO-020] sem mudança, nada é enviado, também com um macro de duas casas") func nothingChanged() async throws {
        let c = try await cafe(Macros(250, 8.33, 30, 0))
        #expect(try #require(QuickCalories(c.entry).changes(from: c.entry)).isEmpty)
    }

    @Test("[RF-ALI-DIARIO-020] o comando leva só o que mudou, e a descrição apagada vai nula") func contract() async throws {
        let transport = StubTransport(body: Data(#"{"commandId":"c-1","status":"completed","aggregateId":"diary/f-1","result":{}}"#.utf8))
        let g = HTTPFoodsGateway(client: APIClient(baseURL: URL(string: "https://api.example.test")!, transport: transport))
        for quick in [QuickChanges(kcal: 300), QuickChanges(fatG: 0, name: ""), QuickChanges(name: "Lanche")] {
            try await g.updateEntry(familyId: "f-1", entryId: "e-1", meal: nil, measureId: nil, quantity: nil, ingredientAmounts: [], quick: quick)
        }
        let sent = try transport.requests.map { r -> NSDictionary in
            let body = try #require(r.httpBody)
            return try #require(try JSONSerialization.jsonObject(with: body) as? NSDictionary)
        }
        let bodies = sent.map { ($0["payload"] as? NSDictionary) ?? $0 }
        #expect(bodies[0]["quick"] as? NSDictionary == ["kcal": 300] && bodies[0]["quickName"] == nil)
        #expect(bodies[1]["quick"] as? NSDictionary == ["fatG": 0] && bodies[1]["quickName"] is NSNull)
        #expect(bodies[2]["quick"] == nil && bodies[2]["quickName"] as? String == "Lanche")
    }
}
