import Foundation
import MFPContracts
import MFPNetworking
import MFPStorage
import MFPTesting
import Testing
@testable import MFPFeatureMenu
@testable import MFPFeatureMenuFakes

/// The shopping list over HTTP: command bodies against their JSON Schema, the read, and the copy on the device
/// (RF-ALI-COMPRAS-001 to -007).
@Suite struct HTTPShoppingTests {
    private func gateway(_ transport: StubTransport) -> HTTPMenuGateway {
        HTTPMenuGateway(client: APIClient(baseURL: URL(string: "https://api.example.test")!, transport: transport))
    }

    @Test("[RF-ALI-COMPRAS-004] os comandos da lista seguem os contratos")
    func commands() async throws {
        let transport = StubTransport(body: Data(#"{"commandId":"c-1","status":"completed","aggregateId":"shopping/f-1","result":{"itemIds":["i-1","i-2"]}}"#.utf8))
        let g = gateway(transport)
        try await g.prepareShoppingList(familyId: "f-1")
        #expect(try await g.addShoppingItems(familyId: "f-1", texts: ["Leite", "Pão"]) == ["i-1", "i-2"])
        try await g.updateShoppingItem(familyId: "f-1", itemId: "i-1", change: .text("Leite 2 L"))
        try await g.updateShoppingItem(familyId: "f-1", itemId: "i-1", change: .place(before: "i-2"))
        try await g.updateShoppingItem(familyId: "f-1", itemId: "i-1", change: .place(before: nil))
        try await g.setShoppingItemsChecked(familyId: "f-1", itemIds: ["i-1"], checked: true)
        try await g.removeShoppingItem(familyId: "f-1", itemId: "i-1")
        #expect(try await g.clearCheckedShoppingItems(familyId: "f-1") == ["i-1", "i-2"])
        try await g.restoreShoppingItems(familyId: "f-1", itemIds: ["i-1"])
        let sent = try transport.requests.map { (name: $0.url!.lastPathComponent, body: try #require($0.httpBody)) }
        #expect(sent.count == 9)
        for (name, body) in sent {
            #expect(ContractSchema.violations(of: body, against: try ContractSchema.load("nutrition", "commands", name)).isEmpty, "\(name)")
        }
        // The end of the list is an explicit null; a change of text says nothing of the place.
        let updates = try sent.filter { $0.name == "UpdateShoppingItem" }.map { try #require(JSONSerialization.jsonObject(with: $0.body) as? [String: Any]) }
        #expect(updates[0]["beforeItemId"] == nil)
        #expect(updates[1]["beforeItemId"] as? String == "i-2")
        #expect(updates[2]["beforeItemId"] is NSNull)
        #expect(updates[2]["text"] == nil)
    }

    @Test("[RF-ALI-COMPRAS-001] a lista é lida com o que este aparelho acabou de gravar (ADR-0078)")
    func reads() async throws {
        let new = """
        {"ready":true,"toBuy":[
        {"itemId":"i-1","kind":"written","text":"Leite"},
        {"itemId":"i-2","kind":"menu","food":{"foodId":"cebola","name":"Cebola"},"amount":{"value":262.5,"unit":"g","measure":{"quantity":1.75,"measureId":"m-1","measureName":"large"}}},
        {"itemId":"i-3","kind":"menu","food":{"foodId":"leite-de-coco","name":"Leite de coco"},"amount":{"value":350,"unit":"mL"}}],
        "checked":[{"itemId":"i-4","kind":"written","text":"Ovos","checkedAt":"2026-12-12T15:00:00Z"}]}
        """
        let service = NutritionBehindTransport(document: "shopping/f-1", reply: #""result":{}"#, old: #"{"ready":true}"#, new: new)
        let g = HTTPMenuGateway(client: service.client())
        try await g.setShoppingItemsChecked(familyId: "f-1", itemIds: ["i-4"], checked: true)
        let list = try await g.shoppingList(familyId: "f-1")
        #expect(list.toBuy == [
            .written("i-1", "Leite"),
            ShoppingItem("i-2", .menu(foodId: "cebola", name: "Cebola", amount: ShoppingAmount(262.5, measure: ShoppingMeasure(1.75, "m-1", "large")))),
            ShoppingItem("i-3", .menu(foodId: "leite-de-coco", name: "Leite de coco", amount: ShoppingAmount(350, liquid: true))),
        ])
        #expect(list.checked == [.written("i-4", "Ovos", checkedAt: "2026-12-12T15:00:00Z")])
        #expect(await service.asked == ["shopping/f-1:3", "shopping/f-1:3"])
    }

    @Test("[RF-ALI-COMPRAS-004] um comando recusado guarda o código do serviço")
    func refused() async throws {
        let transport = StubTransport(status: 422, body: Data(#"{"type":"https://my-family-pal.com/errors/shopping-list-full","title":"Refused","status":422,"code":"shopping-list-full"}"#.utf8), contentType: "application/problem+json")
        await #expect(throws: MenuError(.validation, "shopping-list-full")) { _ = try await gateway(transport).addShoppingItems(familyId: "f-1", texts: ["Leite"]) }
    }

    @Test("[RF-ALI-COMPRAS-001] a cópia no aparelho volta como era, e uma cópia estragada é ignorada")
    func snapshot() async throws {
        let cache = InMemoryCacheStore()
        let store = ShoppingSnapshotStore(cache: cache)
        #expect(await store.read() == nil)
        let snapshot = ShoppingSnapshot(familyId: "f-1", list: fakeShoppingList, savedAt: Date(timeIntervalSince1970: 1_000))
        await store.write(snapshot)
        #expect(await store.read() == snapshot)
        await cache.set(Data("{".utf8), forKey: ShoppingSnapshotStore.key)
        #expect(await store.read() == nil)
    }
}
