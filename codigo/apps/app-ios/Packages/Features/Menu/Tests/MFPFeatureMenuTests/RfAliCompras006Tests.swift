import CoreGraphics
import Testing
@testable import MFPFeatureMenu
@testable import MFPFeatureMenuFakes

/// RF-ALI-COMPRAS-006: change the order of the items (prototype ListaDeCompras, `arrastar` and `mover`).
@MainActor @Suite struct RfAliCompras006Tests {
    /// Drags the row of `itemId` by `points` in a list of 52 pt lines, as the grip does, and drops it.
    private func drag(_ m: ShoppingModel, _ itemId: String, by points: CGFloat) async {
        let drag = ListDrag()
        let rows = m.list.toBuy.map { m.rowOf($0.itemId) }
        rows.forEach { drag.placed($0, height: 52) }
        for step in 1...4 { drag.move(m.rowOf(itemId), by: points * CGFloat(step) / 4, rows: rows) }
        if let place = drag.end() { m.move(place.id, before: place.before) }
        await m.settle()
    }

    @Test("[RF-ALI-COMPRAS-006] C01 Arrastar um item - Cebola vai da terceira linha ao topo, sem abrir Mover")
    func c01() async throws {
        let w = ShoppingWorld()
        let m = await w.open()
        await drag(m, "cebola", by: -104)
        #expect(m.lines.prefix(3) == ["Cebola · 2 grandes", "Parmesão", "Papel-toalha"])
        #expect(m.moving == nil)
        #expect(await w.service.toBuy[0].itemId == "cebola")
        #expect(await w.sent.changed.map(\.change) == [.place(before: "parmesao")])
    }

    @Test("[RF-ALI-COMPRAS-006] C01 Arrastar para baixo, e até o fim da lista")
    func c01Down() async throws {
        let w = ShoppingWorld()
        let m = await w.open()
        await drag(m, "parmesao", by: 52)
        #expect(m.lines.prefix(2) == ["Papel-toalha", "Parmesão"])
        await drag(m, "parmesao", by: 2600)
        #expect(m.lines.last == "Parmesão")
        #expect(await w.service.toBuy.last?.itemId == "parmesao")
        #expect(await w.sent.changed.last?.change == .place(before: nil))
    }

    @Test("[RF-ALI-COMPRAS-006] C01 Enquanto arrasta, as outras linhas abrem espaço; soltar no mesmo lugar não muda nada")
    func c01Room() {
        let drag = ListDrag()
        let rows = ["a", "b", "c"]
        rows.forEach { drag.placed($0, height: 52) }
        drag.move("a", by: 60, rows: rows)
        #expect(drag.isLifted("a"))
        #expect(rows.map(drag.shift) == [60, -52, 0])
        drag.move("a", by: 10, rows: rows)
        #expect(rows.map(drag.shift) == [10, 0, 0])
        #expect(drag.end() == nil)
        #expect(rows.map(drag.shift) == [0, 0, 0])
    }

    @Test("[RF-ALI-COMPRAS-006] C02 Mover sem arrastar - Mover para cima leva Cebola ao segundo lugar")
    func c02() async throws {
        let w = ShoppingWorld()
        let m = await w.open()
        m.moving = "cebola"
        m.moveUp()
        #expect(m.moving == nil)
        #expect(m.lines.prefix(3) == ["Parmesão", "Cebola · 2 grandes", "Papel-toalha"])
        await m.settle()
        m.moving = "cebola"
        m.moveDown()
        await m.settle()
        #expect(m.lines.prefix(3) == ["Parmesão", "Papel-toalha", "Cebola · 2 grandes"])
        #expect(await w.service.toBuy[2].itemId == "cebola")
    }

    @Test("[RF-ALI-COMPRAS-006] C02 o primeiro não sobe, o último não desce, e o penúltimo vai ao fim")
    func c02Ends() async throws {
        let w = ShoppingWorld()
        let m = await w.open()
        m.moving = "parmesao"
        #expect(m.movingItem?.isFirst == true)
        m.moving = "leite-de-coco"
        #expect(m.movingItem?.isLast == true)
        m.moving = "curry-em-po"
        m.moveDown()
        await m.settle()
        #expect(await w.service.toBuy.suffix(2).map(\.itemId) == ["leite-de-coco", "curry-em-po"])
    }

    @Test("[RF-ALI-COMPRAS-006] C02 Mover aberto antes de o serviço responder ao item novo ainda acha a linha")
    func c02JustAdded() async throws {
        let w = ShoppingWorld()
        let m = await w.open()
        await w.sent.hold()
        m.startAdding()
        m.done("Leite")
        m.moving = m.rowOf(m.item("Leite").itemId)
        await w.sent.answer()
        await m.settle()
        #expect(m.movingItem?.item.name == "Leite")
        m.moveUp()
        await m.settle()
        #expect(await w.service.toBuy.suffix(2).map(\.name) == ["Leite", "Leite de coco"])
    }
}
