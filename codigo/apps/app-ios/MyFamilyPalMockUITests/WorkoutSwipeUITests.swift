import XCTest

/// Swiping the pages of a running workout on the iPhone, mocked layer, with real touches (DIV-2445): the swipe that starts
/// over a button turns the page and leaves the button alone.
@MainActor final class WorkoutSwipeUITests: XCTestCase {
    private var app: XCUIApplication!

    override func setUp() async throws {
        continueAfterFailure = false
        XCUIDevice.shared.orientation = .portrait
    }

    // RF-SAU-EXECUCAO-005 C05
    func test_RF_SAU_EXECUCAO_005_C05_swipeOverSkipKeepsTheNextExercise() {
        startWorkout()
        swipe(button("Pular exercício"), by: -140)
        XCTAssertTrue(page("Exercício 2 de").waitForExistence(timeout: 5))
        settle()
        // Skipping the second one would already show the third, with "Pulado: …".
        XCTAssertTrue(page("Exercício 2 de").exists)
        swipe(button("Pular exercício"), by: 140)
        XCTAssertTrue(page("Exercício 1 de").waitForExistence(timeout: 5))
        settle()
        XCTAssertTrue(page("Exercício 1 de").exists)
        XCTAssertFalse(app.staticTexts.matching(NSPredicate(format: "label CONTAINS 'Pulado'")).firstMatch.exists)
    }

    // RF-SAU-EXECUCAO-007 C05
    func test_RF_SAU_EXECUCAO_007_C05_swipeOverSaveGoesBackToTheWorkout() {
        startWorkout()
        // Every set done or skipped: "Salvar treino" would save at once, without asking.
        logTheSetsOfTheFirstExercise()
        for _ in 0..<12 where !button("Concluir treino").exists {
            button("Pular exercício").tap()
            settle()
        }
        button("Concluir treino").tap()
        XCTAssertTrue(summaryTitle.waitForExistence(timeout: 5), "o treino não ficou completo")
        settle()
        swipe(button("Salvar treino"), by: 140)
        XCTAssertTrue(page("Exercício ").waitForExistence(timeout: 5), "o treino foi salvo")
        XCTAssertFalse(app.staticTexts.matching(NSPredicate(format: "label BEGINSWITH 'Treino salvo'")).firstMatch.exists)
        // The button still answers to a touch.
        button("Última página: resumo do treino").tap()
        XCTAssertTrue(button("Salvar treino").waitForExistence(timeout: 5))
        settle()
        button("Salvar treino").tap()
        XCTAssertTrue(app.staticTexts.matching(NSPredicate(format: "label BEGINSWITH 'Treino salvo'")).firstMatch.waitForExistence(timeout: 5))
    }

    // MARK: The way there

    private func startWorkout() {
        app = XCUIApplication()
        app.launchArguments = ["-mfp.session.user", "dev-user", "-mfp.persona", "admin", "-mfp.offline", "0",
                               "-AppleLanguages", "(pt-BR)", "-AppleLocale", "pt_BR"]
        app.launch()
        let health = button("Saúde")
        XCTAssertTrue(health.waitForExistence(timeout: 15))
        health.tap()
        let start = app.buttons.matching(NSPredicate(format: "label BEGINSWITH 'Iniciar treino'")).firstMatch
        XCTAssertTrue(start.waitForExistence(timeout: 10))
        start.tap()
        XCTAssertTrue(page("Exercício 1 de").waitForExistence(timeout: 10))
        settle()
    }

    private func logTheSetsOfTheFirstExercise() {
        for _ in 0..<12 {
            if button("Agora não").exists { button("Agora não").tap() }
            else if button("Pular descanso").exists { button("Pular descanso").tap() }
            else if button("Registrar série").exists { button("Registrar série").tap() }
            else { return }
            settle()
        }
    }

    private var summaryTitle: XCUIElement { app.staticTexts["Treino concluído"].firstMatch }

    private func page(_ start: String) -> XCUIElement {
        app.staticTexts.matching(NSPredicate(format: "label BEGINSWITH %@", start)).firstMatch
    }

    private func button(_ label: String) -> XCUIElement {
        app.buttons.matching(NSPredicate(format: "label == %@ OR label BEGINSWITH %@ OR label BEGINSWITH %@", label, label + ",", label + " ")).firstMatch
    }

    /// Starts and ends over the button: lifting the finger there is what used to press it.
    private func swipe(_ element: XCUIElement, by distance: CGFloat) {
        XCTAssertTrue(element.waitForExistence(timeout: 5))
        let frame = element.frame
        let inside = min(abs(distance), frame.width - 16)
        let x = distance < 0 ? frame.maxX - 8 : frame.minX + 8
        let from = app.coordinate(withNormalizedOffset: .zero).withOffset(CGVector(dx: x, dy: frame.midY))
        from.press(forDuration: 0.05, thenDragTo: from.withOffset(CGVector(dx: distance < 0 ? -inside : inside, dy: 0)),
                   withVelocity: .default, thenHoldForDuration: 0)
    }

    private func settle() { RunLoop.current.run(until: Date(timeIntervalSinceNow: 0.8)) }
}
