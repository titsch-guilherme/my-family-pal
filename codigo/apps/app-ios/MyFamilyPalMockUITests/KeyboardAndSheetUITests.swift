import XCTest

/// Keyboard and sheets on the iPhone (RF-APP-TELA-001 and 002), mocked layer: the Mock app with real touches, the
/// system's keyboard and the system's sheets. The rules are in SheetAndKeyboardTests (unit layer). Each name says the
/// requirement and the case; `scripts/snapshots.sh` turns it into the form the audit reads. Needs the software keyboard
/// (codigo/e2e-mobile/scripts/teclado-ios.sh).
@MainActor final class KeyboardAndSheetUITests: XCTestCase {
    private var app: XCUIApplication!
    /// The rules of the low screen (RN-SAU-EXECUCAO-019 and RN-SAU-EXERCICIO-004, `DEC-2413`) are of a phone on its side.
    private let onAPhone = UIDevice.current.userInterfaceIdiom == .phone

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
        let dependent = app.switches.matching(NSPredicate(format: "label BEGINSWITH 'É dependente'")).firstMatch
        XCTAssertTrue(dependent.waitForExistence(timeout: 4))
        dependent.tap()
        let name = field("Nome")
        name.tap()
        name.typeText("Bento")
        let action = app.buttons["Adicionar à família"].firstMatch
        let top = keyboardTop()
        XCTAssertLessThanOrEqual(action.frame.maxY, top)
        keep("tela-formulario-teclado")
        action.tap()
        // The form gives way to the new member in one touch.
        XCTAssertTrue(app.staticTexts["Bento"].firstMatch.waitForExistence(timeout: 5))
        XCTAssertFalse(action.exists)
    }

    func test_RF_APP_TELA_001_C03_setDuringTheRest() {
        restInTheWorkout()
        XCTAssertTrue(app.buttons["Mais 15 segundos"].firstMatch.exists)
        let field = currentSet
        field.tap()
        let top = keyboardTop(), skip = app.buttons["Pular descanso"].firstMatch, log = logOverTheKeyboard
        XCTAssertTrue(log.waitForExistence(timeout: 4))
        // One under the other: the set, the rest in one line, without its adjustments, and the action.
        XCTAssertFalse(app.buttons["Mais 15 segundos"].firstMatch.exists)
        XCTAssertTrue(hittable(field) && hittable(skip) && hittable(log))
        XCTAssertLessThanOrEqual(field.frame.maxY, skip.frame.minY)
        XCTAssertLessThanOrEqual(skip.frame.maxY, log.frame.minY)
        XCTAssertLessThanOrEqual(log.frame.maxY, top)
        let time = app.staticTexts.matching(NSPredicate(format: "label MATCHES '0[0-9]:[0-9]{2}'")).firstMatch
        let before = time.label
        keep("tela-treino-teclado")
        expectation(for: NSPredicate(format: "label != %@", before), evaluatedWith: time)
        waitForExpectations(timeout: 4)
        log.tap()
        // The first touch logs it: the next set is the current one.
        XCTAssertTrue(app.buttons["Registrar série 3"].firstMatch.waitForExistence(timeout: 5))
    }

    func test_RF_APP_TELA_001_C04_nextFieldBehindTheKeyboard() {
        // Calorias rápidas is a page (prototype AdicionarAlimento `caloriasRapidas`): calories first, then the description.
        openQuickCalories()
        field("Calorias").tap()
        // Numbers: the bar goes to the next field; letters: the return key does.
        nextKey.tap()
        let description = field("Descrição")
        waitForFocus(description)
        assertAboveKeyboard(description, label: "Descrição")
        app.keyboards.buttons.matching(NSPredicate(format: "identifier == 'Next' OR label IN {'seguinte', 'Seguinte', 'próximo', 'Próximo'}")).firstMatch.tap()
        for label in ["Carboidrato", "Proteína", "Gordura"] {
            let next = field(label)
            waitForFocus(next)
            assertAboveKeyboard(next, label: label)
            if label != "Gordura" { nextKey.tap() }
        }
    }

    func test_RF_APP_TELA_001_C05_largeTextOnALowScreen() {
        // Landscape is the lowest screen an iPhone has.
        let name = addMemberOnItsSide(["-UIPreferredContentSizeCategoryName", "UICTContentSizeCategoryAccessibilityL"])
        XCTAssertTrue(hittable(name))
        XCTAssertLessThanOrEqual(name.frame.maxY, keyboardTop() + 1)
        shareAnswersTheFirstTap(scrollToShare())
    }

    func test_RF_APP_TELA_001_C07_onItsSideWithNormalText() {
        let name = addMemberOnItsSide()
        assertAboveKeyboard(name, label: "Nome")
        let help = app.staticTexts["Obrigatório. Até 60 caracteres."].firstMatch
        XCTAssertTrue(hittable(help))
        XCTAssertLessThanOrEqual(help.frame.maxY, keyboardTop() + 1, "ajuda de Nome atrás do teclado")
        let action = scrollToShare()
        // On the iPhone the drag closes the keyboard: the action is back in its place, and stays there when the form goes up.
        // The iPad shows the action without a drag, over the keyboard, and the keyboard stays.
        if onAPhone { XCTAssertFalse(app.keyboards.firstMatch.exists) }
        let place = action.frame
        app.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.3))
            .press(forDuration: 0.05, thenDragTo: app.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.7)),
                   withVelocity: .default, thenHoldForDuration: 0.1)
        settle()
        XCTAssertTrue(hittable(name))
        XCTAssertEqual(name.value as? String, "Bento")
        XCTAssertEqual(action.frame.minY, place.minY, accuracy: 1, "a ação fixa no rodapé")
        shareAnswersTheFirstTap(action)
    }

    // The forms with a page of their own follow the same rule (DIV-2593).

    func test_RF_APP_TELA_001_C07_newFoodOnItsSide() {
        openNewFood()
        assertFieldAndActionOnItsSide("Nome", action: "Salvar")
    }

    func test_RF_APP_TELA_001_C07_newRecipeOnItsSide() {
        launch()
        tab("Alimentação")
        tap("Receitas")
        tap("Adicionar")
        assertFieldAndActionOnItsSide("Nome", action: "Salvar receita")
    }

    func test_RF_APP_TELA_001_C07_newGoalOnItsSide() {
        launch()
        tab("Saúde")
        tap("Objetivos")
        // A goal of the example has reached its target: the dialog that offers to close it comes first.
        tap("Agora não")
        tap("Novo objetivo")
        let performance = app.descendants(matching: .any).matching(NSPredicate(format: "label BEGINSWITH 'Desempenho'")).firstMatch
        XCTAssertTrue(performance.waitForExistence(timeout: 5))
        performance.tap()
        tap("Continuar")
        assertFieldAndActionOnItsSide("Nome do desempenho", action: "Continuar")
    }

    func test_RF_APP_TELA_001_C07_workoutNameOnItsSide() {
        launch()
        tab("Saúde")
        let day = app.buttons.matching(NSPredicate(format: "label BEGINSWITH 'Dia 2'")).firstMatch
        XCTAssertTrue(day.waitForExistence(timeout: 6))
        day.tap()
        tap("Ações do treino")
        tap("Editar treino")
        assertFieldAndActionOnItsSide("Nome do treino", action: "Salvar")
    }

    func test_RF_APP_TELA_001_C07_newExerciseOnItsSide() {
        openLibrary()
        tap("Criar exercício da família")
        assertFieldAndActionOnItsSide("Nome", action: "Salvar e adicionar")
    }

    func test_RF_APP_TELA_001_C07_exerciseCopyOnItsSide() {
        openLibrary()
        let row = app.buttons.matching(NSPredicate(format: "label CONTAINS 'com barra'")).firstMatch
        scroll(to: row)
        row.tap()
        let copy = app.buttons["Duplicar como exercício da família"].firstMatch
        scroll(to: copy)
        copy.tap()
        assertFieldAndActionOnItsSide("Nome", action: "Salvar")
    }

    func test_RF_APP_TELA_001_C07_menuServingsOnItsSide() {
        launch()
        tab("Alimentação")
        tap("Cardápio")
        let adjust = app.buttons.matching(NSPredicate(format: "label BEGINSWITH 'Ajustar '")).firstMatch
        scroll(to: adjust)
        adjust.tap()
        assertFieldAndActionOnItsSide("Porção", action: "Salvar")
    }

    func test_RF_APP_TELA_001_C07_workoutNoteOnItsSide() {
        launch()
        tab("Saúde")
        let start = app.buttons.matching(NSPredicate(format: "label BEGINSWITH 'Iniciar treino'")).firstMatch
        XCTAssertTrue(start.waitForExistence(timeout: 10))
        start.tap()
        // The summary takes a note only with a set logged; the other exercises are skipped.
        tap("Registrar série")
        settle()
        for _ in 0..<20 where !app.buttons["Concluir treino"].firstMatch.exists {
            for label in ["Agora não", "Pular descanso", "Pular exercício"] where app.buttons[label].firstMatch.exists {
                app.buttons[label].firstMatch.tap()
                break
            }
            settle()
        }
        tap("Concluir treino")
        assertFieldAndActionOnItsSide("Nota do treino", action: "Salvar treino")
    }

    func test_RF_APP_TELA_001_C07_setDuringTheRestOnItsSide() {
        restInTheWorkout()
        // The field is chosen upright: on its side, with the keyboard closed, the rest covers the sets (DIV-2417).
        let field = currentSet
        scroll(to: field)
        field.tap()
        _ = keyboardTop()
        XCUIDevice.shared.orientation = .landscapeLeft
        settle()
        let top = min(keyboardTop(), app.buttons["Registrar série"].firstMatch.frame.minY)
        settle()
        XCTAssertGreaterThanOrEqual(field.frame.minY, 0)
        XCTAssertLessThanOrEqual(field.frame.maxY, top, "a série atrás do teclado")
        XCTAssertTrue(hittable(field))
    }

    // MARK: RF-SAU-EXECUCAO and RF-SAU-EXERCICIO

    /// "Próximo" over the load, and nothing over the repetitions, the last field (SAU-P-50).
    func test_RF_SAU_EXECUCAO_002_C04_nextFromTheLoad() {
        let (load, reps) = loadAndRepsOfTheWorkout()
        load.tap()
        XCTAssertTrue(nextKey.waitForExistence(timeout: 4))
        nextKey.tap()
        waitForFocus(reps)
        XCTAssertTrue(app.keyboards.firstMatch.exists, "o teclado fechou")
        XCTAssertTrue(nextKey.waitForNonExistence(timeout: 4), "a barra ficou nas repetições")
        XCTAssertTrue(app.buttons["Registrar série 1"].firstMatch.exists, "a série foi registrada sem querer")
    }

    /// Closing the keyboard logs the set (RN-SAU-EXECUCAO-004) only when the person closes it: the field that leaves the screen or
    /// loses the focus for another reason logs nothing (DIV-2865).
    func test_RF_SAU_EXECUCAO_002_C08_draggingTheScreenLogs() {
        let reps = typeReps()
        app.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.3))
            .press(forDuration: 0.05, thenDragTo: app.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5)))
        XCTAssertTrue(firstCheck.waitForNonExistence(timeout: 4), "fechar o teclado não registrou")
        XCTAssertFalse(reps.exists)
    }

    func test_RF_SAU_EXECUCAO_002_C08_turningKeepsWhatWasTyped() {
        for load in [false, true] {
            let typed = load ? typeLoad() : typeReps()
            let before = typed.value as? String
            for side in [UIDeviceOrientation.landscapeLeft, .portrait] {
                XCUIDevice.shared.orientation = side
                settle()
                settle()
                assertNothingLogged("virar o aparelho", typed, before)
                XCTAssertTrue(app.keyboards.firstMatch.exists, "o teclado fechou ao virar")
            }
        }
    }

    func test_RF_SAU_EXECUCAO_002_C08_leavingTheAppKeepsWhatWasTyped() {
        let reps = typeReps(), before = reps.value as? String
        XCUIDevice.shared.press(.home)
        settle()
        settle()
        app.activate()
        settle()
        assertNothingLogged("ir ao segundo plano", reps, before)
    }

    func test_RF_SAU_EXECUCAO_002_C08_aSheetKeepsWhatWasTyped() {
        let reps = typeReps(), before = reps.value as? String
        tap("Mais ações do exercício")
        settle()
        settle()
        tap("Fechar")
        settle()
        assertNothingLogged("abrir uma folha", reps, before)
    }

    /// The sheet with a field of its own takes the focus, and the one of the actions does not.
    func test_RF_SAU_EXECUCAO_002_C08_theNoteKeepsWhatWasTyped() {
        let reps = typeReps(), before = reps.value as? String
        tap("Nota")
        settle()
        settle()
        let note = app.textViews.firstMatch.exists ? app.textViews.firstMatch : app.textFields.firstMatch
        note.tap()
        settle()
        tap("Fechar")
        settle()
        assertNothingLogged("abrir a nota", reps, before)
    }

    func test_RF_SAU_EXECUCAO_002_C08_theDetailKeepsWhatWasTyped() {
        let reps = typeReps(), before = reps.value as? String
        // Its name, over the field, and not the segment of the progress, "Exercício 2 de 7: …".
        let name = app.buttons.allElementsBoundByIndex.first { !$0.label.hasPrefix("Exercício") && $0.label.contains(" com ") && $0.frame.maxY < reps.frame.minY }
        guard let name else { return XCTFail("sem o nome do exercício") }
        name.tap()
        settle()
        tap("Voltar")
        settle()
        assertNothingLogged("abrir o detalhe", reps, before)
    }

    private var firstCheck: XCUIElement { app.buttons["Registrar série 1"].firstMatch }

    private func typeReps() -> XCUIElement { type("7", in: loadAndRepsOfTheWorkout().reps) }
    private func typeLoad() -> XCUIElement { type("5", in: loadAndRepsOfTheWorkout().load) }

    private func type(_ text: String, in field: XCUIElement) -> XCUIElement {
        let before = field.value as? String
        field.tap()
        // By the key on the screen: `typeText` counts as a hardware keyboard, and closes the one on the screen.
        let key = app.keyboards.keys[text].firstMatch
        XCTAssertTrue(key.waitForExistence(timeout: 4) && key.isHittable, "sem o teclado na tela")
        key.tap()
        XCTAssertNotEqual(field.value as? String, before)
        return field
    }

    private func assertNothingLogged(_ what: String, _ field: XCUIElement, _ value: String?, line: UInt = #line) {
        XCTAssertTrue(firstCheck.exists, "\(what) registrou a série", line: line)
        XCTAssertEqual(field.value as? String, value, "\(what) perdeu o digitado", line: line)
    }

    /// The rest going on, the keyboard closed: the current set is whole over the strip, without scrolling (SAU-P-47).
    func test_RF_SAU_EXECUCAO_004_C13_currentSetOnItsSide() {
        restInTheWorkout()
        XCUIDevice.shared.orientation = .landscapeLeft
        settle()
        settle()
        let field = currentSet, more = app.buttons["Mais 15 segundos"].firstMatch, skip = app.buttons["Pular descanso"].firstMatch
        XCTAssertTrue(hittable(field) && hittable(more) && hittable(skip))
        XCTAssertLessThanOrEqual(field.frame.maxY, more.frame.minY, "a série atrás da faixa do descanso")
        XCTAssertLessThanOrEqual(more.frame.maxY, skip.frame.minY)
        XCTAssertTrue(app.frame.contains(skip.frame), "a ação inteira na tela: \(skip.frame)")
        // Adjusting shows "Usar … sempre" without moving the buttons under the finger.
        let before = more.frame
        more.tap()
        settle()
        XCTAssertEqual(more.frame, before)
        keep("tela-treino-deitado")
    }

    /// With the text at 200% the set and the strip do not fit together: the strip comes after the set, and scrolling shows
    /// "Pular descanso" whole (SAU-P-47).
    func test_RF_SAU_EXECUCAO_004_C13_largeTextOnItsSide() {
        restInTheWorkout(["-UIPreferredContentSizeCategoryName", "UICTContentSizeCategoryAccessibilityL"])
        XCUIDevice.shared.orientation = .landscapeLeft
        settle()
        settle()
        // On the iPad the strip stays at the bottom, and the set is reached by scrolling.
        if !onAPhone { scroll(to: currentSet) }
        XCTAssertTrue(hittable(currentSet))
        keep("tela-treino-deitado-letra-grande")
        let pause = app.buttons["Pausar"].firstMatch
        XCTAssertLessThanOrEqual(pause.frame.height, 50, "“Pausar” numa linha só, sem partir a palavra: \(pause.frame)")
        let skip = app.buttons["Pular descanso"].firstMatch
        scroll(to: skip, above: 1)
        settle()
        XCTAssertTrue(hittable(skip))
        XCTAssertTrue(app.frame.contains(skip.frame), "a ação inteira na tela: \(skip.frame)")
        keep("tela-treino-deitado-letra-grande-rolada")
    }

    /// The first result is right under the field, over the keyboard, and everything comes back when it closes (SAU-P-48).
    func test_RF_SAU_EXERCICIO_001_C08_searchOnItsSide() throws {
        try XCTSkipUnless(onAPhone, "a busca só toma a tela no celular deitado")
        openLibrary()
        let search = field("Buscar exercício")
        XCTAssertTrue(search.waitForExistence(timeout: 5))
        XCUIDevice.shared.orientation = .landscapeLeft
        settle()
        search.tap()
        search.typeText("remada")
        settle()
        XCTAssertTrue(app.buttons["Filtros"].firstMatch.waitForNonExistence(timeout: 4))
        XCTAssertTrue(app.buttons["Voltar"].firstMatch.exists)
        let first = app.buttons.matching(NSPredicate(format: "label CONTAINS[c] 'remada'")).firstMatch
        XCTAssertTrue(first.waitForExistence(timeout: 4))
        XCTAssertLessThanOrEqual(first.frame.maxY, keyboardTop(), "o primeiro resultado atrás do teclado")
        keep("tela-busca-deitada")
        search.typeText("\n")
        XCTAssertTrue(app.buttons["Filtros"].firstMatch.waitForExistence(timeout: 4))
    }

    /// "Trocar" on its side with the keyboard open: the search takes the sheet, the first result is whole under the field,
    /// and the sheet comes back with the text typed when the keyboard closes (SAU-P-56).
    func test_RF_SAU_EXECUCAO_005_C13_searchOnItsSide() throws {
        try XCTSkipUnless(onAPhone, "a busca só toma a folha no celular deitado")
        restInTheWorkout()
        tap("Pular descanso")
        settle()
        tap("Trocar exercício")
        tap("Buscar outro exercício")
        let search = field("Buscar exercício")
        XCTAssertTrue(search.waitForExistence(timeout: 5))
        let help = app.staticTexts.matching(NSPredicate(format: "label BEGINSWITH 'O treino não muda'")).firstMatch
        XCTAssertTrue(help.waitForExistence(timeout: 4))
        XCUIDevice.shared.orientation = .landscapeLeft
        settle()
        search.tap()
        search.typeText("supino")
        settle()
        XCTAssertTrue(help.waitForNonExistence(timeout: 4), "o texto da folha continua acima da busca")
        XCTAssertTrue(hittable(app.buttons["Fechar"].firstMatch))
        // Typing goes on after "Fechar" comes in beside the field: the focus stayed.
        XCTAssertEqual(search.value as? String, "supino")
        let first = app.buttons.matching(NSPredicate(format: "label CONTAINS[c] 'supino'")).firstMatch
        XCTAssertTrue(first.waitForExistence(timeout: 4))
        XCTAssertGreaterThanOrEqual(first.frame.minY, search.frame.maxY)
        XCTAssertLessThanOrEqual(first.frame.maxY, keyboardTop(), "o primeiro resultado atrás do teclado")
        keep("tela-trocar-busca-deitada")
        search.typeText("\n")
        XCTAssertTrue(help.waitForExistence(timeout: 4), "a folha não voltou")
        XCTAssertEqual(search.value as? String, "supino")
    }

    /// The notice covers only its card: the list under it opens a goal while it shows.
    func test_RF_SAU_OBJETIVO_005_C01_theListAnswersUnderTheNotice() {
        launch()
        tab("Saúde")
        tap("Objetivos")
        let goal = app.buttons.matching(NSPredicate(format: "label CONTAINS 'Chegar a 78 kg'")).firstMatch
        // The dialog that offers to close the goal that reached its target comes first.
        tap("Concluir objetivo")
        let notice = app.staticTexts["Objetivo concluído."].firstMatch
        XCTAssertTrue(notice.waitForExistence(timeout: 5))
        XCTAssertTrue(goal.exists)
        // Above the fixed button, with the navigation bar in place (DIV-2736).
        XCTAssertLessThan(notice.frame.maxY, app.buttons["Novo objetivo"].firstMatch.frame.minY)
        // By its place, so that XCTest does not wait for the notice to leave.
        goal.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.3)).tap()
        XCTAssertTrue(app.buttons.matching(NSPredicate(format: "label BEGINSWITH 'Registrar'")).firstMatch.waitForExistence(timeout: 2))
    }

    /// The question of a goal with entries has no button to give up: a drag down closes it, also one that starts on its text,
    /// and the goal stays (DIV-2615).
    func test_RF_SAU_OBJETIVO_006_C02_dragDownClosesTheQuestion() {
        launch()
        tab("Saúde")
        tap("Objetivos")
        tap("Agora não")
        let goal = app.buttons.matching(NSPredicate(format: "label CONTAINS 'Chegar a 78 kg'")).firstMatch
        XCTAssertTrue(goal.waitForExistence(timeout: 5))
        goal.tap()
        tap("Mais ações")
        tap("Excluir")
        let title = app.staticTexts["Excluir “Chegar a 78 kg”?"].firstMatch
        XCTAssertTrue(title.waitForExistence(timeout: 5))
        settle()
        drag(title, by: -150)
        XCTAssertTrue(title.exists)
        drag(title, by: 200)
        XCTAssertTrue(title.waitForNonExistence(timeout: 4))
        XCTAssertTrue(goal.waitForExistence(timeout: 4))
    }

    /// The first set logged, with its rest going on.
    private func restInTheWorkout(_ arguments: [String] = []) {
        launch(arguments)
        tab("Saúde")
        let start = app.buttons.matching(NSPredicate(format: "label BEGINSWITH 'Iniciar treino'")).firstMatch
        XCTAssertTrue(start.waitForExistence(timeout: 10))
        start.tap()
        tap("Registrar série")
        let notNow = app.buttons["Agora não"].firstMatch
        if notNow.waitForExistence(timeout: 2) { notNow.tap() }
        XCTAssertTrue(app.buttons["Pular descanso"].firstMatch.waitForExistence(timeout: 5))
        settle()
    }

    private var currentSet: XCUIElement { field("Repetições da série 2") }
    /// The action of the footer, and not the bar of the number pad, which has the same name.
    private var logOverTheKeyboard: XCUIElement {
        app.buttons.matching(NSPredicate(format: "label == 'Registrar série'")).allElementsBoundByIndex.min { $0.frame.minY < $1.frame.minY }
            ?? app.buttons["Registrar série"].firstMatch
    }

    private func openLibrary() {
        launch()
        tab("Saúde")
        tap("Biblioteca de exercícios")
    }

    /// With the phone on its side: the focused field stays whole over the keyboard, and scrolling reaches the main action.
    private func assertFieldAndActionOnItsSide(_ label: String, action: String, line: UInt = #line) {
        XCTAssertTrue(field(label).waitForExistence(timeout: 5), "sem \(label)", line: line)
        XCUIDevice.shared.orientation = .landscapeLeft
        settle()
        let field = field(label)
        scroll(to: field)
        field.tap()
        assertAboveKeyboard(field, label: label, line: line)
        let button = app.buttons[action].firstMatch
        scroll(to: button, above: 1)
        settle()
        XCTAssertTrue(hittable(button), line: line)
        XCTAssertTrue(app.frame.contains(button.frame), "a ação inteira na tela: \(button.frame)", line: line)
    }

    /// "Adicionar membro" with the phone on its side, "Bento" typed in "Nome" and the keyboard open.
    private func addMemberOnItsSide(_ arguments: [String] = []) -> XCUIElement {
        launch(arguments)
        tab("Família")
        scroll(to: app.buttons["Adicionar membro"].firstMatch)
        tap("Adicionar membro")
        XCUIDevice.shared.orientation = .landscapeLeft
        settle()  // the rotation and the new layout, in a full run the simulator is slower
        let name = field("Nome")
        scroll(to: name)
        name.tap()
        name.typeText("Bento")
        settle()  // the keyboard's own animation
        return name
    }

    /// Starts the workout and skips to the first exercise with a load: the two fields of its current set.
    private func loadAndRepsOfTheWorkout() -> (load: XCUIElement, reps: XCUIElement) {
        launch()
        tab("Saúde")
        let start = app.buttons.matching(NSPredicate(format: "label BEGINSWITH 'Iniciar treino'")).firstMatch
        XCTAssertTrue(start.waitForExistence(timeout: 10))
        start.tap()
        let load = field("Carga da série 1"), reps = field("Repetições da série 1")
        for _ in 0..<6 where !load.exists { tap("Pular exercício"); settle() }
        XCTAssertTrue(load.exists, "nenhum exercício com carga")
        return (load, reps)
    }

    /// The main action after scrolling to it: whole on the screen, over the keyboard if it is still open.
    private func scrollToShare() -> XCUIElement {
        let action = app.buttons["Compartilhar convite"].firstMatch
        scroll(to: action, above: 1)
        settle()  // dragging the form closes the keyboard, and the action goes back to its fixed place
        XCTAssertTrue(hittable(action))
        XCTAssertTrue(app.frame.contains(action.frame), "a ação inteira na tela: \(action.frame)")
        if app.keyboards.firstMatch.exists { XCTAssertLessThanOrEqual(action.frame.maxY, keyboardTop() + 1) }
        return action
    }

    /// Nothing over the action takes the touch: the first tap opens the share sheet, which covers the form.
    private func shareAnswersTheFirstTap(_ action: XCUIElement) {
        action.tap()
        let covered = XCTNSPredicateExpectation(predicate: NSPredicate(format: "hittable == false"), object: action)
        XCTAssertEqual(XCTWaiter().wait(for: [covered], timeout: 5), .completed, "o toque na ação não abriu o compartilhamento")
    }

    /// The current set of the running workout, as the case describes it: "Próximo" goes from the load to the repetitions,
    /// the last field, which has no bar (DIV-2448).
    func test_RF_APP_TELA_001_C06_nextOverTheNumberPad() {
        let (load, reps) = loadAndRepsOfTheWorkout()
        load.tap()
        XCTAssertTrue(nextKey.waitForExistence(timeout: 4))
        XCTAssertTrue(app.keyboards.firstMatch.exists)
        keep("tela-treino-teclado-iphone")
        nextKey.tap()
        waitForFocus(reps)
        XCTAssertTrue(app.keyboards.firstMatch.exists, "o teclado fechou")
        XCTAssertTrue(nextKey.waitForNonExistence(timeout: 4), "a barra ficou nas repetições, o último campo")
    }

    /// The same bar in the sheet of the sets.
    func test_RF_APP_TELA_001_C06_nextInTheSheetOfTheSets() {
        openSets()
        let load = field("Carga da série 1"), reps = field("Repetições da série 1")
        load.tap()
        XCTAssertTrue(nextKey.waitForExistence(timeout: 3))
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
        // While the finger holds it, the sheet is lower: taken from a timer, since the gesture waits for its end.
        let held = Timer.scheduledTimer(withTimeInterval: 1.6, repeats: false) { _ in
            MainActor.assumeIsolated { Self.save(XCUIScreen.main.screenshot(), as: "tela-folha-arrastando") }
        }
        let from = title.coordinate(withNormalizedOffset: CGVector(dx: -4, dy: 0.5))
        from.press(forDuration: 0.05, thenDragTo: from.withOffset(CGVector(dx: 0, dy: 135)), withVelocity: 300, thenHoldForDuration: 2)
        held.invalidate()
        settle()
        XCTAssertTrue(title.exists)
        XCTAssertEqual(title.frame.minY, before, accuracy: 2)
    }

    func test_RF_APP_TELA_002_C03_scrolledList() {
        openSets()
        for _ in 0..<8 { app.buttons["Adicionar série"].firstMatch.tap() }
        // The list of the sets, and not one of the screen behind the sheet.
        let list = app.scrollViews.containing(NSPredicate(format: "label == 'Remover série 2'")).firstMatch
        list.swipeUp(velocity: .slow)
        settle()
        // The one in the middle of those on the screen: the sheet of the iPad is lower and shows other rows.
        let rows = (2...11).map { app.buttons["Remover série \($0)"].firstMatch }.filter(\.isHittable)
        XCTAssertFalse(rows.isEmpty, "nenhuma série na tela")
        let row = rows[rows.count / 2]
        let before = row.frame.minY
        drag(row, by: 60, slowly: true)
        // The list goes back and the sheet stays where it is.
        XCTAssertTrue(app.buttons["Fechar"].firstMatch.exists)
        XCTAssertGreaterThan(row.frame.minY, before)
    }

    func test_RF_APP_TELA_002_C04_fieldInsideTheSheet() {
        openQuickCalories()
        let action = app.buttons["Registrar"].firstMatch
        let calories = field("Calorias")
        calories.tap()
        assertAboveKeyboard(calories, label: "Calorias")
        XCTAssertTrue(action.isHittable)
        let top = keyboardTop()
        XCTAssertLessThanOrEqual(action.frame.maxY, top)
        keep("tela-folha-teclado")
    }

    func test_RF_APP_TELA_002_C05_sending() {
        // A slow answer, long enough for the gestures below even on a busy machine.
        openPlannedLog(["-mfp.slow", "15"])
        tap("Registrar tudo")
        // While it sends: the drag, the touch outside and the close button do nothing, and nothing is asked.
        drag(plannedTitle, by: 600)
        app.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.04)).tap()
        let close = app.buttons["Fechar"].firstMatch
        XCTAssertTrue(close.exists, "the sheet is still open while it sends")
        XCTAssertFalse(close.isEnabled)
        XCTAssertTrue(plannedQuantity.exists)
        XCTAssertFalse(question.exists)
        // The answer closes it.
        XCTAssertTrue(plannedQuantity.waitForNonExistence(timeout: 25))
    }

    func test_RF_APP_TELA_002_C06_unsavedChange() {
        openPlannedLog()
        let quantity = plannedQuantity
        quantity.tap()
        quantity.typeText("5")
        let typed = quantity.value as? String
        dragDown()
        XCTAssertTrue(question.waitForExistence(timeout: 3))
        tap("Continuar editando")
        XCTAssertEqual(quantity.value as? String, typed)
        dragDown()
        XCTAssertTrue(question.waitForExistence(timeout: 3))
        tap("Descartar")
        XCTAssertTrue(quantity.waitForNonExistence(timeout: 4))
    }

    /// "Registrar tudo" goes on after the sheet is closed and the section changed, and ends where the person is. Its notice and the
    /// ones of that screen take each other's place: one at a time (DIV-2609).
    func test_RF_ALI_DIARIO_021_C05_endsInAnotherSection() {
        // Long enough for the steps below, on a busy machine too.
        openPlannedLog(["-mfp.slowcheck", "40"])
        tap("Registrar tudo")
        let answer = Date(timeIntervalSinceNow: 40)
        tap("Fechar")
        XCTAssertTrue(plannedQuantity.waitForNonExistence(timeout: 4), "the sheet waited for the reading")
        XCTAssertFalse(question.exists)
        tap("Cardápio")
        tap("Lista de compras")
        let logged = app.staticTexts.matching(NSPredicate(format: "label CONTAINS 'registrado: '")).firstMatch
        let removed = app.staticTexts.matching(NSPredicate(format: "label ENDSWITH ' removido.'")).firstMatch
        XCTAssertFalse(logged.exists, "it ended before the section changed")
        // A notice of the list, which stays for 10 s, is on screen when the app's arrives.
        RunLoop.current.run(until: answer.addingTimeInterval(-9))
        removeFirstItem()
        XCTAssertTrue(removed.waitForExistence(timeout: 2))
        XCTAssertTrue(logged.waitForExistence(timeout: 15), "the meal was not logged")
        XCTAssertTrue(removed.waitForNonExistence(timeout: 2), "two notices at once")
        XCTAssertEqual(app.buttons.matching(identifier: "Desfazer").count, 1)
        attach("registrado-na-lista")
        // And the other way round.
        removeFirstItem()
        XCTAssertTrue(removed.waitForExistence(timeout: 2))
        XCTAssertTrue(logged.waitForNonExistence(timeout: 2), "two notices at once")
        XCTAssertEqual(app.buttons.matching(identifier: "Desfazer").count, 1)
        attach("removido-depois-do-registro")
    }

    private func removeFirstItem() {
        let grip = app.buttons.matching(NSPredicate(format: "label BEGINSWITH 'Mover '")).firstMatch
        XCTAssertTrue(grip.waitForExistence(timeout: 6))
        // The text of the row opens its field: after the grip and the box.
        grip.coordinate(withNormalizedOffset: CGVector(dx: 3, dy: 0.5)).tap()
        tap("Remover")
    }

    private func attach(_ name: String) {
        let shot = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
        shot.name = name
        shot.lifetime = .keepAlways
        add(shot)
    }

    /// The question about a restriction covers the whole screen, and the diary under it is still the screen the person is on: it
    /// stays open, "Cancelar" goes back to the sheet, and "Registrar" logs, said by the diary, with "Desfazer".
    func test_RF_ALI_DIARIO_006_C07_theQuestionStaysOverTheSheet() {
        openPlannedLog()
        let swap = app.buttons.matching(NSPredicate(format: "label BEGINSWITH 'Trocar '")).firstMatch
        scroll(to: swap)
        swap.tap()
        let search = app.textFields.matching(NSPredicate(format: "placeholderValue BEGINSWITH 'Buscar'")).firstMatch
        XCTAssertTrue(search.waitForExistence(timeout: 5))
        search.tap()
        search.typeText("curry")
        let curry = app.buttons.matching(NSPredicate(format: "label BEGINSWITH 'Frango ao curry'")).firstMatch
        XCTAssertTrue(curry.waitForExistence(timeout: 6))
        curry.tap()
        let warning = app.staticTexts.matching(NSPredicate(format: "label CONTAINS 'mesmo assim?'")).firstMatch
        for answer in ["Cancelar", "Registrar"] {
            let all = app.buttons["Registrar tudo"].firstMatch
            scroll(to: all, above: 1)
            all.tap()
            XCTAssertTrue(warning.waitForExistence(timeout: 5))
            settle(); settle()
            XCTAssertTrue(warning.exists, "the question closed by itself")
            tap(answer)
            XCTAssertTrue(warning.waitForNonExistence(timeout: 4))
            if answer == "Cancelar" { XCTAssertTrue(plannedQuantity.waitForExistence(timeout: 3)) }
        }
        XCTAssertTrue(plannedQuantity.waitForNonExistence(timeout: 6))
        XCTAssertTrue(app.buttons["Desfazer"].firstMatch.waitForExistence(timeout: 5))
    }

    /// "Registrar <refeição>" has two heights: the first drag takes it from the whole screen to half, the next one asks to close.
    private func dragDown() {
        for _ in 0..<2 where !question.exists {
            drag(plannedTitle, by: 600)
            _ = question.waitForExistence(timeout: 1.5)
        }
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
        tap("Adicionar")
        XCTAssertTrue(field("Nome").waitForExistence(timeout: 5))
    }

    private func openQuickCalories(_ arguments: [String] = []) {
        launch(arguments)
        tab("Alimentação")
        tap("Diário")
        tap("Adicionar")
        tap("Almoço")
        tap("Calorias rápidas")
        XCTAssertTrue(field("Calorias").waitForExistence(timeout: 5))
    }

    /// "Comi o planejado" in the diary: the sheet "Registrar <refeição>" with each item and its quantity (RF-ALI-DIARIO-006).
    private func openPlannedLog(_ arguments: [String] = []) {
        launch(arguments)
        tab("Alimentação")
        tap("Diário")
        let ate = app.buttons["Comi o planejado"].firstMatch
        scroll(to: ate)
        ate.tap()
        XCTAssertTrue(plannedQuantity.waitForExistence(timeout: 5))
        settle()
    }

    private var plannedQuantity: XCUIElement { field("Quantidade") }
    private var plannedTitle: XCUIElement { app.staticTexts.matching(NSPredicate(format: "label BEGINSWITH 'Registrar ' AND NOT label BEGINSWITH 'Registrar tudo'")).firstMatch }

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
        let day = app.buttons.matching(NSPredicate(format: "label BEGINSWITH 'Dia 2'")).firstMatch
        XCTAssertTrue(day.waitForExistence(timeout: 6))
        day.tap()
        let more = app.buttons.matching(NSPredicate(format: "label == 'Ações de Remada curvada com barra'")).firstMatch
        scroll(to: more)
        more.tap()
    }

    private func openSets() {
        openExerciseActions()
        tap("Editar séries e descanso")
        XCTAssertTrue(field("Repetições da série 1").waitForExistence(timeout: 5))
        settle()
    }

    // MARK: What the tests read

    private var question: XCUIElement { app.staticTexts["Descartar o que você mudou?"].firstMatch }
    private var nextKey: XCUIElement { app.buttons["Próximo"].firstMatch }

    private func tab(_ label: String) {
        let button = self.button(label)
        XCTAssertTrue(button.waitForExistence(timeout: 15), "sem \(label)")
        button.tap()
    }

    /// A row and a destination with a badge say more after their name: "Família, 1 convite falhou".
    private func button(_ label: String) -> XCUIElement {
        let exact = app.buttons[label].firstMatch
        return exact.exists ? exact : app.buttons.matching(NSPredicate(format: "label == %@ OR label BEGINSWITH %@", label, label + ",")).firstMatch
    }

    private func tap(_ label: String) {
        let button = self.button(label)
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
        // Only the text right above the field: the same name ("Você") can be elsewhere on the screen.
        let title = app.staticTexts.matching(NSPredicate(format: "label BEGINSWITH %@", label)).allElementsBoundByIndex.last { (field.frame.minY - 24...field.frame.minY + 2).contains($0.frame.maxY) }
        guard let title else { return }
        // By its frame, not `isHittable`, which is false for a name that starts right at the top of what scrolls.
        let page = app.scrollViews.allElementsBoundByIndex.map(\.frame).filter { $0.contains(CGPoint(x: field.frame.midX, y: field.frame.midY)) }
        XCTAssertGreaterThanOrEqual(title.frame.minY, (page.map(\.minY).max() ?? 0) - 1, "rótulo de \(label) fora da tela", line: line)
    }

    private func waitForFocus(_ field: XCUIElement, line: UInt = #line) {
        let focused = expectation(for: NSPredicate(format: "hasKeyboardFocus == true"), evaluatedWith: field)
        wait(for: [focused], timeout: 4)
    }

    /// `above`: how far down the screen the element may end; 1 for the fixed action, which stands at the bottom.
    private func scroll(to element: XCUIElement, above limit: CGFloat = 0.8) {
        _ = element.waitForExistence(timeout: 4)
        // `isHittable` alone is true for a field under the button at the bottom.
        let floor = app.frame.height * limit
        for _ in 0..<10 where !(element.exists && element.isHittable && element.frame.maxY < floor) {
            // A drag that starts on the keyboard, or on the bar over the number pad, does not scroll the form behind it.
            let keyboard = app.keyboards.firstMatch
            let top = !keyboard.exists ? nil : nextKey.exists ? min(keyboard.frame.minY, nextKey.frame.minY) : keyboard.frame.minY
            let start = top.map { min(0.55, $0 / app.frame.height * 0.8) } ?? 0.55
            let from = app.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: start))
            from.press(forDuration: 0.05, thenDragTo: app.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: min(0.25, start / 2))),
                       withVelocity: .default, thenHoldForDuration: 0.1)
        }
    }

    private func drag(_ element: XCUIElement, by distance: CGFloat, slowly: Bool = false) {
        let from = element.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5))
        from.press(forDuration: 0.05, thenDragTo: from.withOffset(CGVector(dx: 0, dy: distance)),
                   withVelocity: slowly ? 100 : .fast, thenHoldForDuration: slowly ? 0.4 : 0)
    }

    /// Hittable within a few seconds: a scroll or a rotation may still be settling.
    private func hittable(_ e: XCUIElement) -> Bool {
        let expectation = XCTNSPredicateExpectation(predicate: NSPredicate(format: "hittable == true"), object: e)
        return XCTWaiter().wait(for: [expectation], timeout: 5) == .completed
    }

    private func settle() { RunLoop.current.run(until: Date(timeIntervalSinceNow: 0.7)) }

    /// The screen with the system's keyboard or sheet: evidence only, not compared with the prototype (DEC-636).
    private func keep(_ id: String) {
        settle()
        Self.save(XCUIScreen.main.screenshot(), as: id)
    }

    static func save(_ screenshot: XCUIScreenshot, as id: String) {
        guard let folder = ProcessInfo.processInfo.environment["MFP_SNAPSHOTS_DIR"] else { return }
        let url = URL(fileURLWithPath: folder).appendingPathComponent("ios-\(id)-compact.png")
        try? screenshot.pngRepresentation.write(to: url)
    }
}
