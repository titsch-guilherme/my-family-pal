import XCTest

/// The module tour over the real Home of the Mock app (09-onboarding), mocked layer, with real touches and the device
/// turned: RF-ONB-REGISTRO-003 C03. `mfp.tour 1` starts from a device where nothing was seen.
@MainActor final class OnboardingUITests: XCTestCase {
    private var app: XCUIApplication!

    override func setUp() async throws {
        continueAfterFailure = false
        XCUIDevice.shared.orientation = .portrait
    }

    override func tearDown() async throws { XCUIDevice.shared.orientation = .portrait }

    private func launch() {
        app = XCUIApplication()
        app.launchArguments = ["-mfp.session.user", "dev-user", "-mfp.persona", "admin", "-mfp.offline", "0", "-mfp.tour", "1",
                               "-AppleLanguages", "(pt-BR)", "-AppleLocale", "pt_BR"]
        app.launch()
        XCTAssertTrue(app.staticTexts["A casa inteira num lugar só"].waitForExistence(timeout: 15))
    }

    private var navigation: XCUIElement { app.otherElements["Navegação principal"].firstMatch }

    func test_RF_ONB_REGISTRO_003_C03_turningKeepsThePage() {
        launch()
        // The app below takes no touch. XCTest still lists it, although VoiceOver reads only the tour (it is modal).
        XCTAssertFalse(app.buttons["Alimentação"].firstMatch.isHittable)
        for _ in 0..<3 { app.buttons["Continuar"].firstMatch.tap() }
        let health = app.staticTexts["Treine sem perder a conta"]
        XCTAssertTrue(health.waitForExistence(timeout: 3))
        XCUIDevice.shared.orientation = .landscapeLeft
        XCTAssertTrue(health.waitForExistence(timeout: 3))
        XCTAssertTrue(app.buttons["Continuar"].firstMatch.isHittable)
        XCUIDevice.shared.orientation = .portrait
        XCTAssertTrue(health.waitForExistence(timeout: 3))
        app.buttons["Pular"].firstMatch.tap()
        XCTAssertTrue(navigation.waitForExistence(timeout: 3))
    }
}
