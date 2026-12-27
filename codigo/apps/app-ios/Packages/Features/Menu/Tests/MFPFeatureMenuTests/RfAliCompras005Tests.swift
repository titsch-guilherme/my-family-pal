import Testing
@testable import MFPFeatureMenu
@testable import MFPFeatureMenuFakes

/// RF-ALI-COMPRAS-005: check as bought and uncheck (prototype ListaDeCompras, `comprados`).
@MainActor @Suite struct RfAliCompras005Tests {
    @Test("[RF-ALI-COMPRAS-005] C01 Marcar um item - sai de a comprar e a contagem passa a 5 comprados")
    func c01() async throws {
        let w = ShoppingWorld()
        let m = await w.open()
        m.check("parmesao", true)
        #expect(MFmt.checkedCount(m.bought.count) == "5 comprados")  // at once, before the service answers
        #expect(!m.lines.contains("Parmesão"))
        await m.settle()
        #expect(await w.service.checked[0].itemId == "parmesao")
        #expect(m.bought.first == "Parmesão")
    }

    @Test("[RF-ALI-COMPRAS-005] C02 Ver os comprados - do marcado por último ao mais antigo")
    func c02() async throws {
        #expect(await ShoppingWorld().open().bought == ["Ovos", "Limão", "Extrato de baunilha", "Tortilha"])
    }

    @Test("[RF-ALI-COMPRAS-005] C03 Desmarcar - volta ao fim de a comprar")
    func c03() async throws {
        let w = ShoppingWorld()
        let m = await w.open()
        m.check("limao", false)
        await m.settle()
        #expect(m.lines.last == "Limão")
        #expect(MFmt.checkedCount(m.bought.count) == "3 comprados")
        #expect(await w.service.toBuy.last?.checkedAt == nil)
    }

    @Test("[RF-ALI-COMPRAS-005] marcar o item que acabou de ser escrito usa o id que o serviço deu")
    func justAdded() async throws {
        let w = ShoppingWorld()
        let m = await w.open()
        await w.sent.hold()
        m.startAdding()
        m.done("Leite")
        m.check(m.item("Leite").itemId, true)  // before the service answers
        #expect(m.bought.count == 5)
        await w.sent.answer()
        await m.settle()
        #expect(await w.service.checked[0].name == "Leite")
        #expect(m.bought.count == 5)
    }

    @Test("[RF-ALI-COMPRAS-005] marcar vários seguidos - nenhum volta enquanto o serviço responde")
    func several() async throws {
        let w = ShoppingWorld()
        let m = await w.open()
        for id in ["parmesao", "azeite", "cebola"] { m.check(id, true) }
        #expect(m.bought.prefix(3) == ["Cebola", "Azeite", "Parmesão"])
        await m.settle()
        #expect(m.bought.prefix(3) == ["Cebola", "Azeite", "Parmesão"])
        #expect(await w.service.checked.count == 7)
    }

    @Test("[RF-ALI-COMPRAS-005] o item que outra pessoa já tirou - avisa e a lista volta a ser a do serviço")
    func gone() async throws {
        let w = ShoppingWorld()
        let m = await w.open()
        await w.sent.refuse("check", MenuError(.notFound, "shopping-item-not-found"))
        m.check("parmesao", true)
        await m.settle()
        #expect(w.snackbar.current?.text == "Este item já saiu da lista.")
        #expect(m.bought.count == 4)
    }
}
