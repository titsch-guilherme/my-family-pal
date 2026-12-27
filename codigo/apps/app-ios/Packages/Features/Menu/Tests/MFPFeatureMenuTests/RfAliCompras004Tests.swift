import Testing
@testable import MFPFeatureMenu
@testable import MFPFeatureMenuFakes

/// RF-ALI-COMPRAS-004: add, edit and remove an item (prototype ListaDeCompras, `adicionar`, `editar`, `removido`).
@MainActor @Suite struct RfAliCompras004Tests {
    @Test("[RF-ALI-COMPRAS-004] C01 Adicionar vários itens seguidos - entram no fim e o campo continua aberto e vazio")
    func c01() async throws {
        let w = ShoppingWorld()
        let m = await w.open()
        m.startAdding()
        m.done("Leite")
        #expect(m.field == .new)
        #expect(m.text == "")
        m.done(" Pão ")
        m.text = "Sal"
        m.leave(.new)  // leaving the field saves too
        #expect(m.lines.suffix(3) == ["Leite", "Pão", "Sal"])
        await m.settle()
        #expect(await w.service.toBuy.suffix(3).map(\.name) == ["Leite", "Pão", "Sal"])
        #expect(await w.sent.added == ["Leite", "Pão", "Sal"])
        #expect(m.field == nil)
    }

    @Test("[RF-ALI-COMPRAS-004] C02 Texto vazio - nada é adicionado e o campo fecha")
    func c02() async throws {
        let w = ShoppingWorld()
        let m = await w.open()
        m.startAdding()
        m.done("   ")
        #expect(m.field == nil)
        await m.settle()
        #expect(await w.sent.added.isEmpty)
    }

    @Test("[RF-ALI-COMPRAS-004] C03 Editar um item escrito - muda o texto no mesmo lugar")
    func c03() async throws {
        let w = ShoppingWorld()
        let m = await w.open()
        m.startEditing(m.item("Parmesão"))
        #expect(m.text == "Parmesão")
        m.done("Parmesão 200 g")
        #expect(m.lines[0] == "Parmesão 200 g")
        await m.settle()
        #expect(await w.service.toBuy[0] == .written("parmesao", "Parmesão 200 g"))
        #expect(await w.sent.changed.map(\.change) == [.text("Parmesão 200 g")])
    }

    @Test("[RF-ALI-COMPRAS-004] C03 Editar um item recém-adicionado, antes de o serviço responder - o campo abre e guarda o que foi escrito")
    func c03BeforeTheAnswer() async throws {
        let w = ShoppingWorld()
        let m = await w.open()
        await w.sent.hold()
        m.startAdding()
        m.done("Leite")
        m.startEditing(m.item("Leite"))
        let field = m.field
        m.text = "Leite integral"
        await w.sent.answer()
        await m.settle()
        #expect(await w.service.toBuy.last?.name == "Leite")
        #expect(m.field == field)
        #expect(m.text == "Leite integral")
        m.submit()
        await m.settle()
        let saved = try #require(await w.service.toBuy.last)
        #expect(saved.name == "Leite integral")
        #expect(m.lines.last == "Leite integral")
        #expect(await w.sent.changed.map(\.itemId) == [saved.itemId])
    }

    @Test("[RF-ALI-COMPRAS-004] C03 Salvar a edição antes de o serviço responder - o texto novo vai com o id do serviço")
    func c03SavedBeforeTheAnswer() async throws {
        let w = ShoppingWorld()
        let m = await w.open()
        await w.sent.hold()
        m.startAdding()
        m.done("Leite")
        m.startEditing(m.item("Leite"))
        m.done("Leite integral")
        #expect(m.lines.last == "Leite integral")
        await w.sent.answer()
        await m.settle()
        let saved = try #require(await w.service.toBuy.last)
        #expect(saved.name == "Leite integral")
        #expect(await w.sent.changed.map(\.itemId) == [saved.itemId])
    }

    @Test("[RF-ALI-COMPRAS-004] C03 O item novo recusado enquanto é editado some, e só a recusa dele é explicada")
    func c03Refused() async throws {
        let w = ShoppingWorld()
        let m = await w.open()
        await w.sent.hold()
        await w.sent.refuse("add", MenuError(.validation, "shopping-list-full"))
        m.startAdding()
        m.done("Leite")
        m.startEditing(m.item("Leite"))
        m.text = "Leite integral"
        await w.sent.answer()
        await m.settle()
        #expect(m.field == nil)
        #expect(m.lines.count == 9)
        #expect(w.snackbar.current?.text == "A lista chegou a 300 itens. Marque ou remova algum para adicionar outro.")
        #expect(await w.sent.changed.isEmpty)
    }

    @Test("[RF-ALI-COMPRAS-004] C04 Editar um item do cardápio - vira item escrito, e sem mudar o texto continua do cardápio")
    func c04() async throws {
        let w = ShoppingWorld()
        let m = await w.open()
        m.startEditing(m.item("Peito de frango"))
        m.submit()
        await m.settle()
        #expect(m.lines[5] == "Peito de frango · 875 g")
        #expect(await w.sent.changed.isEmpty)
        m.startEditing(m.item("Peito de frango"))
        m.done("Sobrecoxa 1 kg")
        await m.settle()
        #expect(m.lines[5] == "Sobrecoxa 1 kg")
        #expect(await w.service.toBuy[5] == .written("peito-de-frango", "Sobrecoxa 1 kg"))
    }

    @Test("[RF-ALI-COMPRAS-004] apagar o texto de um item não muda nada")
    func emptied() async throws {
        let w = ShoppingWorld()
        let m = await w.open()
        m.startEditing(m.item("Parmesão"))
        m.done(" ")
        await m.settle()
        #expect(m.lines[0] == "Parmesão")
        #expect(await w.sent.changed.isEmpty)
    }

    @Test("[RF-ALI-COMPRAS-004] tocar em outro item salva o que estava aberto")
    func anotherItem() async throws {
        let w = ShoppingWorld()
        let m = await w.open()
        m.startEditing(m.item("Parmesão"))
        m.text = "Parmesão ralado"
        m.startEditing(m.item("Azeite"))
        m.leave(.item("parmesao"))  // the first field tells it lost the focus after the second one opened
        #expect(m.field == .item("azeite"))
        #expect(m.text == "Azeite")
        await m.settle()
        #expect(await w.service.toBuy[0].name == "Parmesão ralado")
    }

    @Test("[RF-ALI-COMPRAS-004] C05 Remover e desfazer - Desfazer devolve ao mesmo lugar")
    func c05() async throws {
        let w = ShoppingWorld()
        let m = await w.open()
        m.startEditing(m.item("Parmesão"))
        m.remove(m.item("Parmesão"))
        #expect(!m.lines.contains("Parmesão"))
        await m.settle()
        #expect(w.snackbar.current?.text == "Parmesão removido.")
        #expect(w.snackbar.current?.actionLabel == "Desfazer")
        w.snackbar.performAction()
        await m.settle()
        #expect(m.lines[0] == "Parmesão")
        #expect(await w.sent.restored == [["parmesao"]])
        #expect(await w.sent.changed.isEmpty)
    }

    @Test("[RF-ALI-COMPRAS-004] C06 Lista no limite - o item não entra e o app pede para marcar ou remover algum")
    func c06() async throws {
        let w = ShoppingWorld(list: ShoppingList(toBuy: (0..<300).map { .written("i-\($0)", "Item \($0)") }))
        let m = await w.open()
        m.startAdding()
        #expect(w.snackbar.current?.text == "A lista chegou a 300 itens. Marque ou remova algum para adicionar outro.")
        #expect(m.field == nil)
        #expect(await w.sent.added.isEmpty)
    }

    @Test("[RF-ALI-COMPRAS-004] C06 Lista no limite por outra pessoa - a recusa do serviço tira o item da tela e explica")
    func c06ByAnother() async throws {
        let w = ShoppingWorld()
        let m = await w.open()
        await w.sent.refuse("add", MenuError(.validation, "shopping-list-full"))
        m.startAdding()
        m.done("Leite")
        #expect(m.lines.last == "Leite")
        await m.settle()
        #expect(w.snackbar.current?.text == "A lista chegou a 300 itens. Marque ou remova algum para adicionar outro.")
        #expect(!m.lines.contains("Leite"))
    }
}
