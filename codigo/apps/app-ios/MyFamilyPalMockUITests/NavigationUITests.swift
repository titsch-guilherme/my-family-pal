import XCTest

/// Main navigation on the iPhone (RF-APP-NAV-*), mocked layer, with real touches and the device turned.
@MainActor final class NavigationUITests: XCTestCase {
    private var app: XCUIApplication!

    override func setUp() async throws {
        continueAfterFailure = false
        XCUIDevice.shared.orientation = .portrait
    }

    override func tearDown() async throws { XCUIDevice.shared.orientation = .portrait }

    private func launch(_ arguments: [String] = [], offline: Bool = false) {
        app = XCUIApplication()
        app.launchArguments = ["-mfp.session.user", "dev-user", "-mfp.persona", "admin", "-mfp.offline", offline ? "1" : "0",
                               "-AppleLanguages", "(pt-BR)", "-AppleLocale", "pt_BR"] + arguments
        app.launch()
        XCTAssertTrue(navigation.waitForExistence(timeout: 15))
    }

    private var navigation: XCUIElement { app.otherElements["Navegação principal"].firstMatch }
    private var order: [String] {
        navigation.buttons.allElementsBoundByIndex.map { $0.label.components(separatedBy: ",")[0] }
    }

    /// A row and a destination with a badge say more after their name: "Família, 1 convite falhou".
    private func button(_ label: String) -> XCUIElement {
        app.buttons.matching(NSPredicate(format: "label == %@ OR label BEGINSWITH %@", label, label + ",")).firstMatch
    }

    private func tap(_ label: String) {
        let button = self.button(label)
        XCTAssertTrue(button.waitForExistence(timeout: 6), "sem \(label)")
        for _ in 0..<8 where !button.isHittable { app.swipeUp() }
        button.tap()
    }

    func test_RF_APP_NAV_010_C01_reorderAndSave() {
        launchInDefaultOrder()
        openSettings()
        tap("Mover Assistente para cima")
        tap("Mover Assistente para cima")
        tap("Salvar")
        XCTAssertTrue(app.staticTexts["Ordem da navegação salva"].waitForExistence(timeout: 3))
        app.terminate()
        launch()
        XCTAssertEqual(order, ["Início", "Assistente", "Alimentação", "Saúde", "Família"])
        restoreDefault()
    }

    func test_RF_APP_DADOS_005_C01_orderWithoutConnection() {
        launchInDefaultOrder()  // the family, read with a connection
        tap("Família")
        launch(offline: true)
        openSettings()
        tap("Mover Família para cima")
        tap("Salvar")
        tap("Voltar")  // the bar shows only at the main screens: Preferências, then the profile
        tap("Voltar")
        let changed = ["Início", "Alimentação", "Saúde", "Família", "Assistente"]
        XCTAssertEqual(order, changed, "vale na hora")
        // The connection is back: the service gets it, and it is what the next launches read.
        launch()
        XCTAssertEqual(order, changed)
        restoreDefault()
    }

    func test_RF_APP_NAV_002_C05_turningKeepsThePlace() {
        launch()
        tap("Família")
        tap("Adicionar membro")
        let name = app.textFields.matching(NSPredicate(format: "label BEGINSWITH 'Nome'")).firstMatch
        name.tap()
        name.typeText("Bento")
        XCUIDevice.shared.orientation = .landscapeLeft
        XCTAssertTrue(navigation.waitForExistence(timeout: 5), "o trilho aparece na tela interna")
        XCTAssertTrue(button("Família").isSelected)
        XCTAssertEqual(name.value as? String, "Bento")
        RunLoop.current.run(until: Date(timeIntervalSinceNow: 1.5))
        XCTAssertLessThanOrEqual(name.frame.maxY, app.buttons["Compartilhar convite"].firstMatch.frame.minY + 1, "o campo em foco inteiro acima do botão")
        XCUIDevice.shared.orientation = .portrait
        XCTAssertTrue(name.waitForExistence(timeout: 5))
        XCTAssertEqual(name.value as? String, "Bento")
    }

    func test_RF_APP_NAV_004_C02_screenReader() {
        launch()
        tap("Saúde")
        XCTAssertTrue(navigation.exists, "o leitor anuncia \"Navegação principal\"")
        let selected = navigation.buttons.allElementsBoundByIndex.filter(\.isSelected).map(\.label)
        XCTAssertEqual(selected, ["Saúde"])
    }

    func test_RF_APP_NAV_004_C04_largestText() {
        launchInDefaultOrder()
        let normal = navigation.frame.height
        launch(["-UIPreferredContentSizeCategoryName", "UICTContentSizeCategoryAccessibilityXXXL"])
        // The labels keep their size, so they stay whole in one line. The enlarged label on a long press is the system's
        // (TabBarLookTests checks that it is on).
        XCTAssertEqual(navigation.frame.height, normal, accuracy: 1)
        XCTAssertEqual(order, ["Início", "Alimentação", "Saúde", "Assistente", "Família"])
    }

    func test_RF_APP_NAV_005_C05_keyboardHidesTheBar() {
        launch()
        tap("Alimentação")
        tap("Receitas")
        let search = app.textFields.matching(NSPredicate(format: "label BEGINSWITH 'Buscar'")).firstMatch
        XCTAssertTrue(search.waitForExistence(timeout: 6))
        XCTAssertTrue(navigation.exists, "a barra numa tela raiz")
        search.tap()
        search.typeText("frango")
        XCTAssertTrue(app.keyboards.firstMatch.waitForExistence(timeout: 3))
        XCTAssertFalse(navigation.exists, "a barra fica escondida enquanto o teclado está aberto")
        search.typeText("\n")
        XCTAssertTrue(navigation.waitForExistence(timeout: 5), "a barra volta quando o teclado fecha")
    }

    func test_RF_APP_NAV_007_C02_memberFollowsTheSection() {
        launch()
        tap("Saúde")
        tap("Treinos")
        tap("Theo")
        XCTAssertTrue(button("Theo").isSelected)
        tap("Objetivos")
        // A goal of the example data reached its target: the app asks once whether to conclude it.
        let notNow = app.buttons["Agora não"].firstMatch
        if notNow.waitForExistence(timeout: 3) { notNow.tap() }
        let theo = button("Theo")
        XCTAssertTrue(theo.waitForExistence(timeout: 6))
        XCTAssertTrue(theo.isSelected, "Objetivos abre com o Theo selecionado")
        tap("Você")
    }

    func test_RF_APP_NAV_007_C03_sectionRememberedWhenComingBack() {
        launch()
        tap("Saúde")
        tap("Medidas")
        XCTAssertTrue(button("Medidas").isSelected)
        tap("Início")
        tap("Saúde")
        let measures = button("Medidas")
        XCTAssertTrue(measures.waitForExistence(timeout: 6))
        XCTAssertTrue(measures.isSelected, "Saúde abre em Medidas")
        tap("Treinos")
    }

    // MARK: RF-INI-RESUMO-005

    func test_RF_INI_RESUMO_005_C01_theEntryOpensTheAssistant() {
        launch()
        tap("Peça algo ao assistente…")
        XCTAssertTrue(button("Peça algo ao assistente…").waitForNonExistence(timeout: 5), "o Início deu lugar ao Assistente")
        // The arrival is still the placeholder of module 04, without the message field (DIV-1341).
        let selected = navigation.buttons.allElementsBoundByIndex.filter(\.isSelected).map(\.label)
        XCTAssertEqual(selected, ["Assistente"])
        RunLoop.current.run(until: Date(timeIntervalSinceNow: 0.7))
        KeyboardAndSheetUITests.save(XCUIScreen.main.screenshot(), as: "painel-abrir-assistente")
    }

    private let standard = ["Início", "Alimentação", "Saúde", "Assistente", "Família"]

    /// The saved order outlives the app, so a test that stopped halfway must not change the next one.
    private func launchInDefaultOrder() {
        launch()
        if order != standard { restoreDefault() }
        XCTAssertEqual(order, standard)
    }

    private func restoreDefault() {
        openSettings()
        tap("Restaurar padrão")
        app.alerts.buttons.element(boundBy: 1).tap()
        tap("Voltar")
        tap("Voltar")
        tap("Voltar")
        XCTAssertTrue(navigation.waitForExistence(timeout: 5))
    }

    private func openSettings() {
        tap("Família")
        let me = app.buttons.matching(NSPredicate(format: "label CONTAINS 'Guilherme'")).firstMatch
        XCTAssertTrue(me.waitForExistence(timeout: 6))
        me.tap()
        tap("Preferências")  // Personalizar navegação lives in Preferências (DEC-761)
        tap("Personalizar navegação")
    }
}
