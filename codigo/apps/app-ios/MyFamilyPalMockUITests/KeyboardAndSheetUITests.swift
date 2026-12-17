import XCTest

/// Keyboard and sheets on the iPhone (RF-APP-TELA-001 and 002), mocked layer: the Mock app with real touches, the
/// system's keyboard and the system's sheets. The rules are in SheetAndKeyboardTests (unit layer). Each name says the
/// requirement and the case; `scripts/snapshots.sh` turns it into the form the audit reads. Needs the software keyboard
/// (codigo/e2e-mobile/scripts/teclado-ios.sh).
@MainActor final class KeyboardAndSheetUITests: XCTestCase {
    private var app: XCUIApplication!

    override func setUp() async throws {
        continueAfterFailure = false
        XCUIDevice.shared.orientation = .portrait
    }

    override func tearDown() async throws { XCUIDevice.shared.orientation = .portrait }

    // MARK: RF-APP-TELA-001

    func test_RF_APP_TELA_001_C01_lastFieldOfALongForm() {
        openNewFood()
        let barcode = field("Código de barras")
        scroll(to: barcode)
        barcode.tap()
        assertAboveKeyboard(barcode, label: "Código de barras")
        barcode.typeText("789")
        assertAboveKeyboard(barcode, label: "Código de barras")
    }

    func test_RF_APP_TELA_001_C02_mainActionOnTheFirstTouch() {
        launch()
        tab("Família")
        tap("Adicionar membro")
        app.switches["É dependente"].firstMatch.exists ? app.switches["É dependente"].firstMatch.tap() : tap("É dependente")
        let name = field("Nome")
        name.tap()
        name.typeText("Bento")
        let action = app.buttons["Adicionar à família"].firstMatch
        XCTAssertLessThanOrEqual(action.frame.maxY, keyboardTop())
        keep("tela-formulario-teclado")
        action.tap()
        // The form gives way to the new member in one touch.
        XCTAssertTrue(app.staticTexts["Bento"].firstMatch.waitForExistence(timeout: 5))
        XCTAssertFalse(action.exists)
    }

    func test_RF_APP_TELA_001_C04_nextFieldBehindTheKeyboard() {
        openQuickCalories()
        let first = field("Descrição")
        first.tap()
        // Letters: the return key goes to the next field; numbers: the bar does.
        app.keyboards.buttons.matching(NSPredicate(format: "identifier == 'Next' OR label IN {'seguinte', 'Seguinte', 'próximo', 'Próximo'}")).firstMatch.tap()
        for label in ["Calorias", "Carboidrato", "Proteína", "Gordura"] {
            let next = field(label)
            waitForFocus(next)
            assertAboveKeyboard(next, label: label)
            if label != "Gordura" { nextKey.tap() }
        }
    }

    func test_RF_APP_TELA_001_C05_largeTextOnALowScreen() {
        // Landscape is the lowest screen an iPhone has.
        launch(["-UIPreferredContentSizeCategoryName", "UICTContentSizeCategoryAccessibilityL"])
        tab("Família")
        scroll(to: app.buttons["Adicionar membro"].firstMatch)
        tap("Adicionar membro")
        XCUIDevice.shared.orientation = .landscapeLeft
        let name = field("Nome")
        scroll(to: name)
        name.tap()
        name.typeText("Bento")
        XCTAssertTrue(name.isHittable)
        XCTAssertLessThanOrEqual(name.frame.maxY, keyboardTop() + 1)
        let action = app.buttons["Compartilhar convite"].firstMatch
        scroll(to: action)
        XCTAssertTrue(action.isHittable)
        XCTAssertLessThanOrEqual(action.frame.maxY, keyboardTop() + 1)
    }

    /// In the sheet of the sets. The set of the running workout gets its fields with the module 03 (RF-SAU-EXECUCAO-002).
    func test_RF_APP_TELA_001_C06_nextOverTheNumberPad() {
        openSets()
        let load = field("Carga da série 1"), reps = field("Repetições da série 1")
        load.tap()
        XCTAssertTrue(nextKey.waitForExistence(timeout: 3))
        keep("tela-treino-teclado-iphone")
        nextKey.tap()
        waitForFocus(reps)
        XCTAssertTrue(app.keyboards.firstMatch.exists)
    }

    // MARK: RF-APP-TELA-002

    func test_RF_APP_TELA_002_C01_dragToClose() {
        openRecipeActions()
        let title = sheetTitle
        drag(title, by: 500)
        XCTAssertTrue(title.waitForNonExistence(timeout: 4))
    }

    func test_RF_APP_TELA_002_C02_giveUpTheDrag() {
        openRecipeActions()
        let title = sheetTitle
        let before = title.frame.minY
        drag(title, by: 40, slowly: true)
        settle()
        XCTAssertTrue(title.exists)
        XCTAssertEqual(title.frame.minY, before, accuracy: 2)
    }

    func test_RF_APP_TELA_002_C03_scrolledList() {
        openSwap()
        let list = app.scrollViews.allElementsBoundByIndex.last!
        list.swipeUp(velocity: .slow)
        settle()
        let some = list.buttons.allElementsBoundByIndex.first { $0.isHittable }!
        let label = some.label, before = some.frame.minY
        drag(some, by: 60, slowly: true)
        let after = app.buttons[label].firstMatch
        XCTAssertTrue(app.buttons["Fechar"].firstMatch.exists)
        XCTAssertGreaterThan(after.frame.minY, before)
    }

    func test_RF_APP_TELA_002_C04_fieldInsideTheSheet() {
        openQuickCalories()
        let action = app.buttons["Registrar"].firstMatch
        let calories = field("Calorias")
        calories.tap()
        assertAboveKeyboard(calories, label: "Calorias")
        XCTAssertTrue(action.isHittable)
        XCTAssertLessThanOrEqual(action.frame.maxY, keyboardTop())
        keep("tela-folha-teclado")
    }

    func test_RF_APP_TELA_002_C05_sending() {
        openQuickCalories(["-mfp.slow", "6"])
        let calories = field("Calorias")
        calories.tap()
        calories.typeText("250")
        app.buttons["Registrar"].firstMatch.tap()
        // While it sends: the drag, the touch outside and the close button do nothing, and nothing is asked.
        drag(app.staticTexts["Calorias rápidas"].firstMatch, by: 600)
        app.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.04)).tap()
        XCTAssertFalse(app.buttons["Fechar"].firstMatch.isEnabled)
        XCTAssertTrue(calories.exists)
        XCTAssertFalse(question.exists)
        // The answer closes it.
        XCTAssertTrue(calories.waitForNonExistence(timeout: 10))
    }

    func test_RF_APP_TELA_002_C06_unsavedChange() {
        openQuickCalories()
        let description = field("Descrição")
        description.tap()
        description.typeText("Bolo")
        drag(app.staticTexts["Calorias rápidas"].firstMatch, by: 600)
        XCTAssertTrue(question.waitForExistence(timeout: 3))
        tap("Continuar editando")
        XCTAssertEqual(description.value as? String, "Bolo")
        drag(app.staticTexts["Calorias rápidas"].firstMatch, by: 600)
        XCTAssertTrue(question.waitForExistence(timeout: 3))
        tap("Descartar")
        XCTAssertTrue(description.waitForNonExistence(timeout: 4))
    }

    func test_RF_APP_TELA_002_C07_closeWithoutDragging() {
        openRecipeActions()
        let title = sheetTitle
        tap("Fechar")
        XCTAssertTrue(title.waitForNonExistence(timeout: 4))
        // The screen it came from answers again.
        XCTAssertTrue(app.buttons["Mais ações"].firstMatch.isHittable)
    }

    func test_RF_APP_TELA_002_C08_onlyAChoiceChanged() {
        openSets()
        let choice = app.descendants(matching: .any).matching(NSPredicate(format: "label BEGINSWITH 'Aplicar às séries seguintes'")).firstMatch
        scroll(to: choice)
        choice.tap()
        tap("Fechar")
        XCTAssertTrue(question.waitForExistence(timeout: 3))
        tap("Continuar editando")
        // Back to how it was: nothing to lose.
        choice.tap()
        tap("Fechar")
        XCTAssertTrue(choice.waitForNonExistence(timeout: 4))
    }

    // MARK: Ways in

    private func launch(_ arguments: [String] = []) {
        app = XCUIApplication()
        app.launchArguments = ["-mfp.session.user", "dev-user", "-mfp.persona", "admin", "-mfp.offline", "0",
                               "-AppleLanguages", "(pt-BR)", "-AppleLocale", "pt_BR"] + arguments
        app.launch()
    }

    private func openNewFood() {
        launch()
        tab("Alimentação")
        tap("Alimentos")
        tap("Novo alimento")
        XCTAssertTrue(field("Nome").waitForExistence(timeout: 5))
    }

    private func openQuickCalories(_ arguments: [String] = []) {
        launch(arguments)
        tab("Alimentação")
        tap("Adicionar alimento")
        tap("Calorias rápidas")
        XCTAssertTrue(field("Calorias").waitForExistence(timeout: 5))
    }

    private func openRecipeActions() {
        launch()
        tab("Alimentação")
        tap("Receitas")
        let recipe = app.buttons.matching(NSPredicate(format: "label CONTAINS 'Frango ao curry'")).firstMatch
        scroll(to: recipe)
        recipe.tap()
        tap("Mais ações")
        XCTAssertTrue(app.buttons["Fechar"].firstMatch.waitForExistence(timeout: 5))
        settle()
    }

    private var sheetTitle: XCUIElement { app.buttons["Fechar"].firstMatch }

    private func openExerciseActions() {
        launch()
        tab("Saúde")
        let more = app.buttons.matching(NSPredicate(format: "label BEGINSWITH 'Mais ações'")).firstMatch
        scroll(to: more)
        more.tap()
    }

    private func openSets() {
        openExerciseActions()
        tap("Editar séries e descanso")
        XCTAssertTrue(field("Repetições da série 1").waitForExistence(timeout: 5))
        settle()
    }

    private func openSwap() {
        openExerciseActions()
        tap("Trocar exercício")
        XCTAssertTrue(app.buttons["Fechar"].firstMatch.waitForExistence(timeout: 5))
        settle()
    }

    // MARK: What the tests read

    private var question: XCUIElement { app.staticTexts["Descartar o que você mudou?"].firstMatch }
    private var nextKey: XCUIElement { app.buttons["Próximo"].firstMatch }

    private func tab(_ label: String) {
        let button = app.buttons[label].firstMatch
        XCTAssertTrue(button.waitForExistence(timeout: 15), "sem \(label)")
        button.tap()
    }

    private func tap(_ label: String) {
        let button = app.buttons[label].firstMatch
        XCTAssertTrue(button.waitForExistence(timeout: 6), "sem \(label)")
        button.tap()
    }

    private func field(_ label: String) -> XCUIElement {
        app.textFields.matching(NSPredicate(format: "label BEGINSWITH %@", label)).firstMatch
    }

    private func keyboardTop() -> CGFloat {
        XCTAssertTrue(app.keyboards.firstMatch.waitForExistence(timeout: 4), "sem teclado na tela (scripts/teclado-ios.sh)")
        settle()
        let keys = app.keyboards.firstMatch.frame.minY
        return nextKey.exists ? min(keys, nextKey.frame.minY) : keys
    }

    private func assertAboveKeyboard(_ field: XCUIElement, label: String, line: UInt = #line) {
        let top = keyboardTop()
        XCTAssertLessThanOrEqual(field.frame.maxY, top, "\(label) atrás do teclado", line: line)
        XCTAssertTrue(field.isHittable, line: line)
        let title = app.staticTexts.matching(NSPredicate(format: "label BEGINSWITH %@", label)).allElementsBoundByIndex.last { $0.frame.maxY <= field.frame.minY + 2 }
        if let title { XCTAssertTrue(title.isHittable, "rótulo de \(label) fora da tela", line: line) }
    }

    private func waitForFocus(_ field: XCUIElement, line: UInt = #line) {
        let focused = expectation(for: NSPredicate(format: "hasKeyboardFocus == true"), evaluatedWith: field)
        wait(for: [focused], timeout: 4)
    }

    private func scroll(to element: XCUIElement) {
        _ = element.waitForExistence(timeout: 4)
        for _ in 0..<10 where !(element.exists && element.isHittable) {
            let from = app.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.55))
            from.press(forDuration: 0.05, thenDragTo: app.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.25)),
                       withVelocity: .default, thenHoldForDuration: 0.1)
        }
    }

    private func drag(_ element: XCUIElement, by distance: CGFloat, slowly: Bool = false) {
        let from = element.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5))
        from.press(forDuration: 0.05, thenDragTo: from.withOffset(CGVector(dx: 0, dy: distance)),
                   withVelocity: slowly ? 100 : .fast, thenHoldForDuration: slowly ? 0.4 : 0)
    }

    private func settle() { RunLoop.current.run(until: Date(timeIntervalSinceNow: 0.7)) }

    /// The screen with the system's keyboard or sheet: evidence only, not compared with the prototype (DEC-636).
    private func keep(_ id: String) {
        settle()
        guard let folder = ProcessInfo.processInfo.environment["MFP_SNAPSHOTS_DIR"] else { return }
        let url = URL(fileURLWithPath: folder).appendingPathComponent("ios-\(id)-compact.png")
        try? XCUIScreen.main.screenshot().pngRepresentation.write(to: url)
    }
}
