import MFPDesignSystem
import SwiftUI
import Testing
import ViewInspector
@testable import MFPFeatureMenu
@testable import MFPFeatureMenuFakes

/// The gateway gives the context without members when only their reading fails (DIV-2583): every screen still opens, and in
/// "Ajustar refeição" the person adjusts their own amounts. As the web's `sem-a-lista-de-membros`.
@MainActor @Suite struct MembersUnreadTests {
    let sat = MenuDay(2026, 12, 12)
    let rice = "alimento-arroz-branco-cru"

    private func unread(_ persona: FakeMenuPersona = .flexible) async -> MenuWorld {
        let w = MenuWorld(persona)
        await w.edit { $0.failMembers = true }
        return w
    }

    @Test("[RF-ALI-CARDAPIO-015] sem a lista de membros, Ajustar refeição abre, e só a própria quantidade é salva (DIV-2583)")
    func ownAmount() async throws {
        let w = await unread()
        let m = await w.adjust(sat, .lunch)
        let view = MenuMealView(model: m, snackbar: MfpSnackbarCenter(), onBack: {})
        #expect((try? view.inspect().find(text: "Você")) != nil)
        // The person's own target is read all the same.
        #expect(m.impact?.title == "Sábado, seu dia" && m.impact?.kcal?.ofTarget == "2.094 de 2.200 kcal")
        m.setAmount("guilherme", rice, 70)
        // Who is not in the list still counts in what there is to prepare.
        #expect(m.bar(rice)?.note == "Preparar 176 g no total: Você 70")
        #expect(await m.save())
        #expect(await w.meal(sat, .lunch)?.flexible.first?.members.map(\.amount) == [70, 60, 46.25])
    }

    @Test("[RF-ALI-CARDAPIO-015] C06 sem a lista de membros, Voltar ao calculado desfaz só a própria (DIV-2583)")
    func backToCalculated() async throws {
        let w = MenuWorld(.flexible)
        let before = await w.adjust(sat, .lunch)
        before.setAmount("guilherme", rice, 70)
        before.setAmount("marina", rice, 50)
        #expect(await before.save())
        await w.edit { $0.failMembers = true }
        let m = await w.adjust(sat, .lunch)
        #expect(m.content?.canGoBack == true)
        await m.backToCalculated()
        #expect(m.error == nil)
        #expect(await m.save())
        #expect(await w.meal(sat, .lunch)?.flexible.first?.members.map(\.amount) == [80, 50, 46.25])
    }

    @Test("sem a lista de membros, a semana, o Hoje e o passo a passo abrem (DIV-2583)")
    func otherScreens() async {
        let w = await unread()
        #expect(await w.week().s != nil)
        #expect(await w.today().state.value != nil)
        #expect(await w.plan().state.value != nil)
    }
}
