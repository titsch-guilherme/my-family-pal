import Foundation
import MFPDesignSystem
import MFPNavigation
import Testing
@testable import MFPFeatureMenu
@testable import MFPFeatureMenuFakes

/// RF-ALI-COMPRAS-002: the ingredients of the approved menu in the list (prototypes Cardapio `aprovado`, ListaDeCompras).
@MainActor @Suite struct RfAliCompras002Tests {
    @Test("[RF-ALI-COMPRAS-002] C01 Aprovar o cardápio preenche a lista - Ver lista abre os itens com a quantidade para comprar")
    func c01() async throws {
        let week = await MenuWorld().withDraft().week(nextWeek)
        let snackbar = MfpSnackbarCenter()
        var opened = 0
        showMenuNotice(try #require(await week.approve()), snackbar) { opened += 1 }
        #expect(snackbar.current?.actionLabel == "Ver lista")
        snackbar.performAction()
        #expect(opened == 1)
        #expect(await ShoppingWorld().open().lines == [
            "Parmesão", "Papel-toalha", "Cebola · 2 grandes", "Arroz branco cru · 325 g", "Creme de leite · 350 g",
            "Peito de frango · 875 g", "Azeite · 25 g", "Curry em pó · 15 g", "Leite de coco · 350 mL",
        ])
    }

    @Test("[RF-ALI-COMPRAS-002] C06 Unidade configurada no app - em oz e fl oz, e a medida própria do alimento não muda")
    func c06() async throws {
        let m = await ShoppingWorld().open()
        let lines = UnitsInUse.$override.withValue(.imperial) { m.lines }
        #expect(lines.contains("Peito de frango · 30,9 oz"))
        #expect(lines.contains("Leite de coco · 11,9 fl oz"))
        #expect(lines.contains("Cebola · 2 grandes"))
    }

    @Test("[RF-ALI-COMPRAS-002] arredonda para cima - múltiplo de 5, kg e L a partir de 1000, e a medida própria no inteiro", arguments: [
        (ShoppingAmount(435.01), "440 g"), (ShoppingAmount(440), "440 g"), (ShoppingAmount(0.4), "5 g"), (ShoppingAmount(998), "1 kg"),
        (ShoppingAmount(1400), "1,4 kg"), (ShoppingAmount(1251, liquid: true), "1,26 L"),
        (ShoppingAmount(100, measure: ShoppingMeasure(1, "m", "large")), "1 grande"),
        (ShoppingAmount(100, measure: ShoppingMeasure(2.1, "m", "unit")), "3 unidades"),
        (ShoppingAmount(100, measure: ShoppingMeasure(1.2, "m", "caixinha")), "2 caixinhas"),
        (ShoppingAmount(100, measure: ShoppingMeasure(1.2, "m", "un")), "2 un"),
        (ShoppingAmount(100, measure: ShoppingMeasure(2, "m", "serving")), "2 porções padrão"),
    ])
    func roundsUp(_ amount: ShoppingAmount, _ text: String) {
        T.portuguese = true
        #expect(MFmt.shoppingAmount(amount, units: .international) == text)
    }
}
