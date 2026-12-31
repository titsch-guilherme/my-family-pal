import MFPCommon
import Testing
@testable import MFPFeatureFoods

/// DIV-2035: the plural of a measure with a free name, made up by the family or from the base catalog, whose names are in
/// English also when the app is in Portuguese. The cases are the web's (`measure-plural.test.ts`).
@Suite(.serialized) struct Div2035MeasurePluralTests {
    private func written(_ names: [String], pt: Bool) -> [String] { names.map { MeasureText.label($0, quantity: 2, pt: pt) } }

    @Test("[RF-ALI-DIARIO-006] C05 três escumadeiras no Diário")
    @MainActor func diary() {
        T.portuguese = true
        #expect(DiaryFmt.quantityText(3, "escumadeira") == "3 escumadeiras")
        #expect(DiaryFmt.quantityText(1, "escumadeira") == "1 escumadeira")
    }

    @Test("[RF-ALI-DIARIO-006] C05 em português: palavra inteira terminada em vogal muda; abreviação, expressão e as outras ficam")
    func portuguese() {
        #expect(written(["escumadeira", "caixinha", "concha", "sachê", "bisnagão", "porção", "grão", "mão", "pão", "colher"], pt: true)
            == ["escumadeiras", "caixinhas", "conchas", "sachês", "bisnagões", "porções", "grãos", "mãos", "pães", "colheres"])
        let same = ["un", "pct", "pote da vó", "barril", "anel"]
        #expect(written(same, pt: true) == same)
    }

    @Test("[RF-ALI-DIARIO-006] C05 palavras curtas também mudam; siglas de três letras ficam")
    func shortWords() {
        #expect(written(["ovo", "noz", "pé", "pá", "lua"], pt: true) == ["ovos", "nozes", "pés", "pás", "luas"])
        #expect(written(["cda", "jar", "can"], pt: true) == ["cda", "jar", "can"])
        #expect(written(["jar", "can", "box", "egg"], pt: false) == ["jars", "cans", "boxes", "eggs"])
    }

    @Test("[RF-ALI-DIARIO-006] C05 em português, as medidas do catálogo base não ganham plural inventado")
    func baseCatalog() {
        let same = ["roll", "container", "cracker", "order", "shell", "pepper", "tbsp", "jumbo", "mini"]
        #expect(written(same, pt: true) == same)
        #expect(written(["cookie", "package", "potato"], pt: true) == ["cookies", "packages", "potatoes"])
    }

    @Test("[RF-ALI-DIARIO-006] C05 em inglês: es, ies, os irregulares e os que não mudam")
    func english() {
        #expect(written(["sandwich", "pouch", "dash", "patty", "pastry", "berry", "kidney", "leaf", "loaf", "half", "goose", "tomato", "roll", "container"], pt: false)
            == ["sandwiches", "pouches", "dashes", "patties", "pastries", "berries", "kidneys", "leaves", "loaves", "halves", "geese", "tomatoes", "rolls", "containers"])
        let same = ["goldfish", "crayfish", "shrimp", "each", "jumbo", "chips", "tbsp", "un"]
        #expect(written(same, pt: false) == same)
    }
}
