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

    private func tap(_ label: String) {
        let button = app.buttons[label].firstMatch
        XCTAssertTrue(button.waitForExistence(timeout: 6), "sem \(label)")
        for _ in 0..<8 where !button.isHittable { app.swipeUp() }
        button.tap()
    }

    func test_RF_APP_NAV_010_C01_reorderAndSave() {
        launch()
        XCTAssertEqual(order, ["Início", "Alimentação", "Saúde", "Assistente", "Família"])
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
        launch()  // the family, read with a connection
        tap("Família")
        launch(offline: true)
        openSettings()
        tap("Mover Família para cima")
        tap("Salvar")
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
        XCTAssertTrue(navigation.buttons["Família"].isSelected)
        XCTAssertEqual(name.value as? String, "Bento")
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
        launch()
        let normal = navigation.frame.height
        launch(["-UIPreferredContentSizeCategoryName", "UICTContentSizeCategoryAccessibilityXXXL"])
        // The labels keep their size, so they stay whole in one line. The enlarged label on a long press is the system's
        // (TabBarLookTests checks that it is on).
        XCTAssertEqual(navigation.frame.height, normal, accuracy: 1)
        XCTAssertEqual(order, ["Início", "Alimentação", "Saúde", "Assistente", "Família"])
    }

    private func restoreDefault() {
        openSettings()
        tap("Restaurar padrão")
        app.alerts.buttons.element(boundBy: 1).tap()
        tap("Voltar")
    }

    private func openSettings() {
        tap("Família")
        let me = app.buttons.matching(NSPredicate(format: "label CONTAINS 'Guilherme'")).firstMatch
        XCTAssertTrue(me.waitForExistence(timeout: 6))
        me.tap()
        tap("Personalizar navegação")
    }
}
