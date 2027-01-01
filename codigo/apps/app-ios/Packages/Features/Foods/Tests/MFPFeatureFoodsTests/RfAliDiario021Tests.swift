import Foundation
import MFPDesignSystem
import Testing
import ViewInspector
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

/// RF-ALI-DIARIO-021: "Registrar" ends by itself, once, when the person leaves the screen (RN-ALI-DIARIO-024).
@MainActor @Suite struct RfAliDiario021Tests {
    private static let yogurt = "Iogurte natural integral"

    private func world(_ edit: (@Sendable (inout FakeFoodsState) -> Void)? = nil) -> FoodsWorld { FoodsWorld(edit: edit) }
    private func free() -> FoodsWorld { world { $0.restrictions = [:] } }

    private func quick(_ m: AddFoodModel, _ name: String) throws -> Chosen {
        let s = try #require(m.current)
        return .of(try #require((s.quick.recent + s.quick.favorites).first { $0.name == name }))
    }

    private func waiting(_ w: FoodsWorld, _ id: String) async throws {
        for _ in 0..<400 where await w.gateway.waitingReads(of: id) == 0 { try await Task.sleep(for: .milliseconds(5)) }
        #expect(await w.gateway.waitingReads(of: id) > 0)
    }

    /// "Quanto?" of `name`, for breakfast, with the quantity typed and "Registrar" tapped; the reads of `held` do not answer yet.
    /// It logs as the screen does.
    private func tapLog(_ w: FoodsWorld, _ m: AddFoodModel, _ name: String, quantity: String = "2", held: String) async throws -> Task<Void, Never> {
        let c = try quick(m, name)
        await m.openDetail(c)
        await w.gateway.holdReads(of: held)
        // What the details and the restrictions brought is known: "Registrar" reads them again only if they failed.
        let item = HowMuch(c, food: m.detailFood, recipe: m.detailRecipe, quantity: quantity, excluded: []).chosen
        let tapped = Task { if await m.readyToLog(c, logging: item) { await m.log([item]) } }
        try await waiting(w, held)
        return tapped
    }

    /// The restrictions could not be read when the screen opened, so "Registrar" waits for them.
    private func unread(_ w: FoodsWorld) async -> AddFoodModel {
        await w.gateway.failReads(of: "guilherme", times: 1)
        return await w.add(meal: .breakfast)
    }

    @Test("[RF-ALI-DIARIO-021] C01 Sair enquanto o app ainda lê - registra uma vez, com a quantidade informada", arguments: [false, true])
    func left(toAnotherScreen: Bool) async throws {
        let w = free()
        let m = await unread(w)
        let before = await logged(w)
        let tapped = try await tapLog(w, m, "Banana", held: "guilherme")
        m.closeDetail()
        if toAnotherScreen { m.leave() }
        #expect(!m.checking && !m.busy && w.changes.said == nil)
        // What the person chose next does not change what was asked.
        m.setMeal(.dinner)
        await w.gateway.answerReads(of: "guilherme")
        await tapped.value
        await m.goingOn?.value
        let new = await logged(w).filter { e in !before.contains { $0.entryId == e.entryId } }
        #expect(new.count == 1)
        #expect(new.first?.name == "Banana" && new.first?.meal == .breakfast && new.first?.quantity == 2)
        #expect(w.changes.said?.text == "Banana registrado no café da manhã." && w.changes.said?.actionLabel != nil)
        // The screen the person is on stays as it is: nothing closes by itself, and no general message waits for the next one.
        #expect(m.logs == 0 && m.error == nil && w.changes.notice == nil)
    }

    @Test("[RF-ALI-DIARIO-021] C01 o Diário aberto relê o dia quando o registro termina") func diaryKnows() async throws {
        let w = free()
        let m = await unread(w)
        let version = w.changes.version
        let tapped = try await tapLog(w, m, "Banana", held: "guilherme")
        m.leave()
        await w.gateway.answerReads(of: "guilherme")
        await tapped.value
        await m.goingOn?.value
        #expect(w.changes.version > version && w.changes.said?.logged == true)
        #expect(m.current?.diary?.entries.contains { $0.name == "Banana" && $0.meal == .breakfast } == true)
    }

    @Test("[RF-ALI-DIARIO-021] C02 Sair, e o item tem restrição - não registra, não pergunta e avisa") func restricted() async throws {
        let w = world()
        let m = await unread(w)
        let before = await logged(w).count
        let tapped = try await tapLog(w, m, Self.yogurt, held: "guilherme")
        m.closeDetail()
        await w.gateway.answerReads(of: "guilherme")
        await tapped.value
        await m.goingOn?.value
        #expect(w.changes.said?.text == "Iogurte natural integral não foi registrado: confira a restrição antes.")
        #expect(w.changes.said?.actionLabel == nil && m.warning == nil && m.error == nil)
        #expect(await logged(w).count == before)
    }

    @Test("[RF-ALI-DIARIO-021] C03 Sair, e não dá para gravar - a leitura falha") func readFails() async throws {
        let w = free()
        let m = await unread(w)
        let before = await logged(w).count
        let tapped = try await tapLog(w, m, "Banana", held: "guilherme")
        m.closeDetail()
        await w.gateway.failReads(of: "guilherme")
        await w.gateway.answerReads(of: "guilherme")
        await tapped.value
        await m.goingOn?.value
        #expect(w.changes.said?.text == "Não foi possível registrar Banana. Tente de novo." && m.error == nil)
        #expect(await logged(w).count == before)
    }

    @Test("[RF-ALI-DIARIO-021] C03 Sair, e não dá para gravar - a gravação falha: o aviso diz o alimento, sem o erro geral") func logFails() async throws {
        let w = free()
        let m = await w.add(meal: .breakfast)
        let before = await logged(w).count
        let tapped = try await tapLog(w, m, "Banana", held: FakeFoodsGateway.logs)
        #expect(m.busy)
        m.closeDetail()
        // The search takes the next "Registrar" meanwhile.
        #expect(!m.busy)
        await w.gateway.failReads(of: FakeFoodsGateway.logs, times: 1)
        await w.gateway.answerReads(of: FakeFoodsGateway.logs)
        await tapped.value
        #expect(w.changes.said?.text == "Não foi possível registrar Banana. Tente de novo." && m.error == nil)
        #expect(await logged(w).count == before)
    }

    @Test("[RF-ALI-DIARIO-021] C03 quem continua na tela vê o erro de sempre") func stays() async throws {
        let w = free()
        let m = await w.add(meal: .breakfast)
        await w.gateway.failReads(of: FakeFoodsGateway.logs, times: 1)
        await m.log([try quick(m, "Banana")])
        #expect(m.error == ActionError(FoodsError(.network, "offline")) && w.changes.said == nil && !m.busy)
    }

    private func choose(_ m: AddFoodModel, _ names: String...) throws { for n in names { m.toggle(try quick(m, n)) } }

    @Test("[RF-ALI-DIARIO-021] C04 Sair com vários itens escolhidos - registra todos, uma vez") func several() async throws {
        let w = free()
        let m = await w.add(meal: .breakfast)
        let before = await logged(w).count
        try choose(m, "Pão italiano", "Banana", Self.yogurt)
        await w.gateway.holdReads(of: "guilherme")
        let tapped = Task { await m.logChosen() }
        try await waiting(w, "guilherme")
        m.leave()
        #expect(m.current?.chosen.isEmpty == true && !m.checkingChosen)
        m.leave()
        await w.gateway.answerReads(of: "guilherme")
        await tapped.value
        await m.goingOn?.value
        #expect(await logged(w).count == before + 3)
        #expect(w.changes.said?.text == "3 itens registrados no café da manhã.")
    }

    @Test("[RF-ALI-DIARIO-021] C02 Sair com vários itens, um com restrição - não registra nenhum, avisa e eles voltam aos escolhidos") func severalRestricted() async throws {
        let w = world()
        let m = await w.add(meal: .breakfast)
        let before = await logged(w).count
        try choose(m, "Pão italiano", "Banana", Self.yogurt)
        await w.gateway.holdReads(of: "guilherme")
        let tapped = Task { await m.logChosen() }
        try await waiting(w, "guilherme")
        m.leave()
        #expect(m.current?.chosen.isEmpty == true)
        await w.gateway.answerReads(of: "guilherme")
        await tapped.value
        await m.goingOn?.value
        #expect(w.changes.said?.text == "Os 3 itens não foram registrados: confira as restrições antes." && m.warning == nil)
        #expect(await logged(w).count == before && m.current?.chosen.count == 3)
    }

    @Test("[RF-ALI-DIARIO-021] C04 \"Descartar\" e \"Escolher\" voltam atrás - nada é registrado") func takenBack() async throws {
        let w = free()
        let m = await unread(w)
        let before = await logged(w).count
        let one = try await tapLog(w, m, "Banana", held: "guilherme")
        // "Escolher", and "Quanto?" closes.
        m.choose(try quick(m, "Banana"))
        m.closeDetail()
        #expect(m.current?.chosen.map(\.name) == ["Banana"])
        await w.gateway.answerReads(of: "guilherme")
        await one.value
        #expect(m.goingOn == nil && w.changes.said == nil)
        await w.gateway.holdReads(of: "guilherme")
        let all = Task { await m.logChosen() }
        try await waiting(w, "guilherme")
        // "Descartar", and the screen closes.
        m.cancelLog()
        m.leave()
        await w.gateway.answerReads(of: "guilherme")
        await all.value
        #expect(m.goingOn == nil && w.changes.said == nil)
        #expect(await logged(w).count == before)
    }

    @Test("[RF-ALI-DIARIO-021] C04 \"Descartar\" com o registro já enviado - ele termina, e o app diz") func sentAlready() async throws {
        let w = free()
        let m = await w.add(meal: .breakfast)
        let before = await logged(w).count
        try choose(m, "Banana")
        await w.gateway.holdReads(of: FakeFoodsGateway.logs)
        let tapped = Task { await m.logChosen() }
        try await waiting(w, FakeFoodsGateway.logs)
        m.cancelLog()
        m.leave()
        await w.gateway.answerReads(of: FakeFoodsGateway.logs)
        await tapped.value
        #expect(await logged(w).count == before + 1)
        #expect(w.changes.said?.text == "Banana registrado no café da manhã." && w.changes.notice == nil)
    }

    @Test("[RF-ALI-DIARIO-021] C04 de volta à busca, o item a caminho sai do lote - cada um entra uma vez") func bothOnce() async throws {
        let w = free()
        let m = await unread(w)
        let before = await logged(w).count
        try choose(m, "Banana", "Pão italiano")
        let one = try await tapLog(w, m, "Banana", held: "guilherme")
        m.closeDetail()
        // "Descartar" speaks only of what is not on its way.
        #expect(m.current?.chosen.map(\.name) == ["Pão italiano"])
        let rest = Task { await m.logChosen() }
        while !m.checkingChosen { await Task.yield() }
        await w.gateway.answerReads(of: "guilherme")
        await one.value
        await m.goingOn?.value
        await rest.value
        let names = await logged(w).suffix(from: before).map(\.name)
        #expect(names.sorted() == ["Banana", "Pão italiano"])
        #expect(m.current?.chosen.isEmpty == true)
    }

    @Test("[RF-ALI-DIARIO-021] C04 abrir um item enquanto \"Registrar 2 itens\" lê - os dois entram, uma vez só, e o item continua aberto") func opened() async throws {
        let w = free()
        let m = await w.add(meal: .breakfast)
        let before = await logged(w).count
        try choose(m, "Banana", "Pão italiano")
        await w.gateway.holdReads(of: "guilherme")
        let tapped = Task { await m.logChosen() }
        try await waiting(w, "guilherme")
        let banana = try quick(m, "Banana")
        await m.openDetail(banana)
        await w.gateway.answerReads(of: "guilherme")
        await tapped.value
        await m.goingOn?.value
        #expect(await logged(w).count == before + 2)
        #expect(w.changes.said?.text == "2 itens registrados no café da manhã.")
        // The view closes "Quanto?" only when `logs` changes.
        #expect(m.logs == 0 && m.detailFood?.foodId == banana.itemId)
    }

    @Test("[RF-ALI-DIARIO-021] C02 o item escolhido que não entrou volta aos escolhidos") func putBack() async throws {
        let w = world()
        let m = await unread(w)
        try choose(m, Self.yogurt)
        let tapped = try await tapLog(w, m, Self.yogurt, held: "guilherme")
        m.closeDetail()
        #expect(m.current?.chosen.isEmpty == true)
        await w.gateway.answerReads(of: "guilherme")
        await tapped.value
        await m.goingOn?.value
        #expect(m.current?.chosen.map(\.name) == [Self.yogurt])
    }

    @Test("[RF-ALI-DIARIO-021] C01 sair da busca com \"Quanto?\" aberto - registra uma vez só") func leftWithDetailOpen() async throws {
        let w = free()
        let m = await unread(w)
        let before = await logged(w).count
        let tapped = try await tapLog(w, m, "Banana", held: "guilherme")
        m.leave()
        await w.gateway.answerReads(of: "guilherme")
        await tapped.value
        await m.goingOn?.value
        #expect(await logged(w).count == before + 1)
        #expect(w.changes.said?.text == "Banana registrado no café da manhã.")
    }

    @Test("[RF-ALI-DIARIO-021] C01 \"Ver diário\" do aviso - o dia e a pessoa do registro, com a tela aberta por cima fechada") func seeDiary() async throws {
        let w = free()
        let diary = await w.diary()
        let today = try #require(diary.day)
        await diary.go(date: today.date.adding(days: -1))
        let m = await unread(w)
        let tapped = try await tapLog(w, m, "Banana", held: "guilherme")
        m.leave()
        // Meanwhile the person looks at another day.
        await diary.go(date: today.date.adding(days: -3))
        await w.gateway.answerReads(of: "guilherme")
        await tapped.value
        await m.goingOn?.value
        let said = try #require(w.changes.said)
        let flow = FoodsFlow(stack: [.targets, .add(meal: nil)])
        let root = DiaryRootView(useCases: w.useCases, changes: w.changes, flow: flow)
        let asks = w.changes.dayAsks
        w.changes.view(said)
        #expect(w.changes.dayAsks == asks + 1)
        try root.inspect().find(where: { (try? $0.callOnChange(oldValue: asks, newValue: w.changes.dayAsks)) != nil })
        #expect(flow.stack.isEmpty)
        await diary.followAsked()?.value
        #expect(diary.day?.date == today.date.adding(days: -1) && diary.day?.memberId == today.memberId)
        #expect(diary.d.entries.contains { $0.name == "Banana" && $0.meal == .breakfast })
    }

    @Test("[RF-ALI-DIARIO-021] C01 \"Ver diário\" depois da meia-noite - o dia do registro, e não o novo dia") func seeDiaryAfterMidnight() throws {
        let changes = FoodsChanges(), day = DiaryDay(2026, 12, 14)
        changes.show(day, today: day)
        changes.say(.logged(count: 1, name: "Banana", meal: .dinner), memberId: "guilherme", date: day)
        #expect(changes.chosenDate(today: day.adding(days: 1)) == nil)
        changes.view(try #require(changes.said))
        #expect(changes.chosenDate(today: day.adding(days: 1)) == day)
    }

    /// "Registrar 1 item" of Banana, left with the log already sent and not answered.
    private func sentAndLeft(_ w: FoodsWorld, _ m: AddFoodModel) async throws -> Task<Void, Never> {
        try choose(m, "Banana")
        await w.gateway.holdReads(of: FakeFoodsGateway.logs)
        let first = Task { await m.logChosen() }
        try await waiting(w, FakeFoodsGateway.logs)
        m.leave()
        #expect(m.current?.chosen.isEmpty == true)
        return first
    }

    @Test("[RF-ALI-DIARIO-021] C03 o item registrado de novo enquanto o primeiro esperava - a falha do primeiro não o traz de volta", arguments: [false, true])
    func loggedAgain(alsoLeft: Bool) async throws {
        let w = free()
        let m = await w.add(meal: .breakfast)
        let before = await logged(w).count
        let first = try await sentAndLeft(w, m)
        try choose(m, "Banana")
        if alsoLeft {
            // The second one is left too, in the reads before its log.
            await w.gateway.holdReads(of: "guilherme")
            let second = Task { await m.logChosen() }
            try await waiting(w, "guilherme")
            m.leave()
            await w.gateway.letReadsPass(of: FakeFoodsGateway.logs)
            await w.gateway.answerReads(of: "guilherme")
            await second.value
            await m.goingOn?.value
        } else {
            await w.gateway.letReadsPass(of: FakeFoodsGateway.logs)
            await m.logChosen()
        }
        #expect(await logged(w).count == before + 1)
        await w.gateway.failReads(of: FakeFoodsGateway.logs, times: 1)
        await w.gateway.answerReads(of: FakeFoodsGateway.logs)
        await first.value
        #expect(w.changes.said?.text == "Não foi possível registrar Banana. Tente de novo.")
        #expect(m.current?.chosen.isEmpty == true)
        #expect(await logged(w).count == before + 1)
    }

    @Test("[RF-ALI-DIARIO-021] C03 o primeiro falha com o segundo ainda a caminho - o item só volta se o segundo também falhar", arguments: [false, true])
    func failsFirst(secondFails: Bool) async throws {
        let w = free()
        let m = await w.add(meal: .breakfast)
        let first = try await sentAndLeft(w, m)
        try choose(m, "Banana")
        await w.gateway.holdReads(of: "guilherme")
        let second = Task { await m.logChosen() }
        try await waiting(w, "guilherme")
        m.leave()
        await w.gateway.failReads(of: FakeFoodsGateway.logs, times: secondFails ? 2 : 1)
        await w.gateway.answerReads(of: FakeFoodsGateway.logs)
        await first.value
        #expect(m.current?.chosen.isEmpty == true)
        await w.gateway.answerReads(of: "guilherme")
        await second.value
        await m.goingOn?.value
        #expect(m.current?.chosen.map(\.name) == (secondFails ? ["Banana"] : []))
    }

    @Test("[RF-ALI-DIARIO-021] sair da conta durante a espera - nada é registrado nem dito à próxima") func signedOut() async throws {
        let w = free()
        let m = await unread(w)
        let before = await logged(w).count
        let tapped = try await tapLog(w, m, "Banana", held: "guilherme")
        m.leave()
        w.changes.signedOut()
        await w.gateway.answerReads(of: "guilherme")
        await tapped.value
        await m.goingOn?.value
        #expect(await logged(w).count == before && w.changes.said == nil)
    }
}
