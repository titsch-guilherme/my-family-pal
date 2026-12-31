import Foundation
import MFPDesignSystem
import SwiftUI
import Testing
import ViewInspector
@testable import MFPFeatureWorkouts
@testable import MFPFeatureWorkoutsFakes

// The taps of the session screen that open a sheet over it, tapped on the drawn screen (ViewInspector, on the Mac).
@MainActor @Suite(.serialized) struct SessionScreenSheetsTests {
    init() { T.portuguese = true }

    /// Puxar 1 no Pullover com halter, com a primeira série feita (14 kg × 12).
    private func pullover() async throws -> (World, SessionModel, Int) {
        let w = await World()
        var s = try await w.start("w-pull1")
        let i = s.index(of: "dumbbell-pullover")
        SessionRules.go(&s, to: i)
        let flow = WorkoutsFlow(memberId: World.g)
        flow.session = s
        let m = SessionModel(useCases: w.uc, flow: flow)
        m.syncFields()
        m.logCurrentSet()
        return (w, m, i)
    }

    private func tap(_ label: String, _ m: SessionModel) throws {
        let view = SessionView(model: m, onExit: {}, onLibrary: { _ in }, onHistory: { _ in }, onDiscarded: {})
        try view.inspect().find(ViewType.Button.self, where: { b in
            (try? b.accessibilityLabel().string()) == label || b.findAll(ViewType.Text.self).contains { (try? $0.string()) == label }
        }).tap()
    }

    private func tapSet(_ n: Int, _ m: SessionModel) throws {
        let view = SessionView(model: m, onExit: {}, onLibrary: { _ in }, onHistory: { _ in }, onDiscarded: {})
        try view.inspect().find(where: { (try? $0.accessibilityLabel().string()) == T.sessionEditSetN(n) && (try? $0.callOnTapGesture()) != nil })
    }

    @Test("[RF-SAU-EXECUCAO-004] C01 O fim do descanso é anunciado ao leitor de tela, uma vez e com a série que vem")
    func restEndIsAnnounced() async throws {
        let (w, m, _) = try await pullover()
        var said: [String] = [], ended = 0
        m.announce = { said.append($0) }
        var last = m.restShown
        #expect(last == 60)
        // Second by second, as the screen; three more after the end.
        for _ in 0..<63 {
            w.clock.advance(1)
            let v = m.restShown
            if v != last, m.restChanged(from: last, to: v) { ended += 1 }
            last = v
        }
        #expect(said == ["Descanso acabou: série 2 de Pullover com halter"] && ended == 1)
    }

    @Test("[RF-SAU-EXECUCAO-004] C02 Pular ou encurtar o descanso não anuncia o fim")
    func skippedRestIsNotAnnounced() async throws {
        let (_, m, _) = try await pullover()
        m.announce = { Issue.record("anunciou \($0)") }
        #expect(!m.restChanged(from: 60, to: 0))
        m.skipRest()
        #expect(m.restShown == nil && !m.restChanged(from: 2, to: m.restShown))
    }

    @Test("[RF-SAU-EXECUCAO-002] C07 Tocar numa série já feita abre a correção dela")
    func correctFromTheRow() async throws {
        let (w, m, i) = try await pullover()
        try tapSet(1, m)
        #expect(m.sheet == .editSet)
        #expect(m.setEdit?.load == "14" && m.setEdit?.reps == "12")
        let before = SessionSummary(try #require(m.session), endedAt: w.clock.now).volumeKg
        m.setEdit?.load = "16"
        m.saveSet()
        let s = try #require(m.session)
        #expect(m.sheet == nil && m.setEdit == nil)
        #expect(s.exercises[i].sets[0].done && s.exercises[i].sets[0].value == LoggedSet(loadKg: 16, reps: 12))
        #expect(s.exercises[i].sets[0].record)
        #expect(SessionSummary(s, endedAt: w.clock.now).volumeKg > before)
    }

    @Test("[RF-SAU-EXECUCAO-002] C07 Correção que o serviço não aceita não é salva", arguments: [("14", ""), ("", "12"), ("14", "0"), ("1000", "12")])
    func refusedCorrection(_ load: String, _ reps: String) async throws {
        let (_, m, i) = try await pullover()
        m.openSet(0)
        m.setEdit?.load = load
        m.setEdit?.reps = reps
        #expect(m.editedSet == nil)
        m.saveSet()
        #expect(m.sheet == .editSet)
        #expect(m.session?.exercises[i].sets[0].value == LoggedSet(loadKg: 14, reps: 12))
    }

    @Test("[RF-SAU-EXECUCAO-002] C07 Só a série já feita abre a correção")
    func onlyDoneSets() async throws {
        let (_, m, _) = try await pullover()
        m.openSet(1)
        #expect(m.sheet == nil && m.setEdit == nil)
        #expect(throws: (any Error).self) { try tapSet(2, m) }
    }

    @Test("[RF-SAU-EXECUCAO-006] C01 \"Nota\" guarda a nota do exercício e a mostra na tela")
    func note() async throws {
        let (_, m, i) = try await pullover()
        try tap(T.healthNote, m)
        #expect(m.sheet == .note && m.noteText.isEmpty)
        m.noteText = "banco no furo 4"
        m.saveNote()
        #expect(m.sheet == nil)
        #expect(m.session?.exercises[i].note == "banco no furo 4")
        let view = SessionView(model: m, onExit: {}, onLibrary: { _ in }, onHistory: { _ in }, onDiscarded: {})
        #expect(throws: Never.self) { try view.inspect().find(text: T.healthNoteRef("banco no furo 4")) }
        // Aberta de novo, a folha traz o que está guardado.
        m.openNote()
        #expect(m.noteText == "banco no furo 4")
    }

    @Test("[RF-SAU-EXECUCAO-006] C02 A nota do treino, digitada no resumo, vai com a sessão salva")
    func sessionNote() async throws {
        let (w, session, _) = try await pullover()
        let m = SummaryModel(useCases: w.uc, flow: session.flow)
        await m.load()
        let view = SummaryView(model: m, onSaved: {}, onDiscarded: {})
        let field = try view.inspect().find(MfpField.self, where: { (try? $0.find(text: T.summaryNoteLabel)) != nil })
        try field.find(ViewType.TextField.self).setInput("Dormi mal")
        #expect(m.note == "Dormi mal")
        #expect(await m.save())
        #expect(await w.gateway.finished.first?.note == "Dormi mal")
    }

    @Test("[RF-SAU-EXECUCAO-004] \"Descanso\" muda o descanso das próximas séries, de 0:00 a 10:00")
    func rest() async throws {
        let (_, m, i) = try await pullover()
        let start = try #require(m.session?.exercises[i].restSeconds)
        try tap(T.sessionRestChip(Fmt.clock(start)), m)
        #expect(m.sheet == .rest)
        m.changeRest(by: 15)
        #expect(m.session?.exercises[i].restSeconds == start + 15)
        #expect(m.session?.exercises[i].restChanged == true)
        // O descanso que já corre não muda.
        #expect(m.session?.rest?.totalSeconds == start)
        for _ in 0..<60 { m.changeRest(by: 15) }
        #expect(m.session?.exercises[i].restSeconds == SessionRules.restMax)
        for _ in 0..<60 { m.changeRest(by: -15) }
        #expect(m.session?.exercises[i].restSeconds == 0)
    }
}
