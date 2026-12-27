import SwiftUI
import Testing
import ViewInspector
@testable import MFPDesignSystem
@testable import MFPFeatureGoals
@testable import MFPFeatureGoalsFakes
#if canImport(AppKit)
import AppKit
#endif

/// DIV-2186 (the DIV-2085 of the web): a command the service refuses, or does not answer, is always told to the person,
/// nothing typed is lost, and the same button tries again.
@Suite("DIV-2186 O serviço não aceita a ação em Objetivos e Medidas", .serialized) @MainActor struct AvisoDeFalhaTests {
    typealias G = FakeGoalsGateway
    let w = World()
    let session = GoalsSession()
    let notice = "Não foi possível concluir. Verifique a conexão e tente de novo."
    init() { T.portuguese = true }

    private func weightForm() async -> GoalFormModel {
        let m = GoalFormModel(useCases: w.useCases, session: session)
        m.type = .bodyWeight
        m.step = .values
        await m.refresh()
        m.targetText = "76"
        m.title = "Chegar a 76 kg"
        return m
    }

    @Test("[RF-SAU-OBJETIVO-002] Antes de ler o último peso não há \"Criar objetivo\" para tocar; depois, o valor de partida já está lá")
    func beforeTheRead() async throws {
        let m = GoalFormModel(useCases: w.useCases, session: session)
        m.type = .bodyWeight
        m.step = .values
        let view = GoalFormView(model: m, sectionNav: AnyView(EmptyView()))
        #expect(throws: (any Error).self) { try screenButton(view, T.goalsCreate) }
        #expect(try !screenTexts(view).contains(T.goalsStartValue))
        await m.refresh()
        #expect(!m.initialText.isEmpty)
        #expect(try screenTexts(view).contains(T.goalsStartValue))
        _ = try screenButton(view, T.goalsCreate)
    }

    @Test("[RF-SAU-OBJETIVO-002] Criar que falha avisa, mantém o que foi digitado e cria no toque seguinte")
    func create() async throws {
        let m = await weightForm()
        let before = await w.gateway.goals.count
        await w.gateway.setFailingCommands(true)
        try screenButton(GoalFormView(model: m, sectionNav: AnyView(EmptyView())), T.goalsCreate).tap()
        await until { session.flash != nil }
        #expect(session.flash == .failed && flashText(.failed) == notice)
        #expect(m.targetText == "76" && m.title == "Chegar a 76 kg" && m.createdGoalId == nil)
        #expect(await w.gateway.goals.count == before)
        await w.gateway.setFailingCommands(false)
        #expect(await m.save())
        #expect(session.flash == .goalCreated("Chegar a 76 kg"))
        #expect(await w.gateway.goals.count == before + 1)
    }

    @Test("[RF-SAU-OBJETIVO-004] Editar que falha avisa e não muda o objetivo")
    func edit() async throws {
        let goal = try await w.goal(G.weightGoal)
        let m = GoalFormModel(useCases: w.useCases, session: session, editing: goal)
        await m.refresh()
        m.targetText = "75"
        await w.gateway.setFailingCommands(true)
        #expect(await m.save() == false)
        #expect(session.flash == .failed)
        #expect(try await w.goal(G.weightGoal) == goal)
    }

    @Test("[RF-SAU-OBJETIVO-005] [RF-SAU-OBJETIVO-006] Concluir, arquivar, reativar e excluir que falham avisam, e o objetivo fica")
    func list() async throws {
        let m = GoalsListModel(useCases: w.useCases, session: session)
        await m.refresh()
        let goal = try await w.goal(G.weightGoal)
        await w.gateway.setFailingCommands(true)
        for action in [m.complete, m.archive, m.reactivate, m.delete] {
            session.flash = nil
            #expect(await action(goal) == false)
            #expect(session.flash == .failed)
        }
        #expect(try await w.goal(G.weightGoal) == goal)
    }

    @Test("[RF-SAU-PROGRESSO-001] [RF-SAU-PROGRESSO-003] Registrar, corrigir e excluir um valor que falham avisam na própria folha, com o valor digitado")
    func entry() async throws {
        let m = ProgressModel(useCases: w.useCases, session: session, subject: .measure(.bodyWeight))
        await m.refresh()
        let view = ProgressDetailView(model: m, sectionNav: AnyView(EmptyView()))
        let before = await w.gateway.entries.count
        await w.gateway.setFailingCommands(true)
        m.openNew()
        m.form?.valueText = "80,2"
        #expect(try !screenTexts(view.formSheet).contains(notice))
        #expect(await m.saveForm() == false)
        #expect(m.form?.valueText == "80,2")
        #expect(try screenTexts(view.formSheet).contains(notice))
        // The sheet covers the quick notice, so it is not shown twice.
        #expect(session.flash == nil)
        let last = try #require(m.history.first { ProgressRules.canDelete($0) })
        m.openEdit(last)
        #expect(try !screenTexts(view.formSheet).contains(notice))
        #expect(await m.delete(last) == false)
        #expect(try screenTexts(view.formSheet).contains(notice))
        #expect(await w.gateway.entries.count == before)
        await w.gateway.setFailingCommands(false)
        #expect(await m.saveForm())
        #expect(m.form == nil && session.flash == .entryUpdated)
    }

    @Test("[RF-SAU-PROGRESSO-007] Salvar e excluir a avaliação corporal que falham avisam, e nada se perde")
    func assessment() async throws {
        let m = AssessmentModel(useCases: w.useCases, session: session)
        await m.refresh()
        m.choice = AssessmentModel.free
        m.freeMeasures = [MeasureCatalog.bodyWeight]
        m.texts = [MeasureCatalog.bodyWeight: "80"]
        m.step = .values
        #expect(m.requestSave())
        await w.gateway.setFailingCommands(true)
        #expect(await m.save() == false)
        #expect(session.flash == .failed)
        #expect(m.step == .values && m.texts[MeasureCatalog.bodyWeight] == "80" && m.saved == nil)
        await w.gateway.setFailingCommands(false)
        #expect(await m.save())
        session.flash = nil
        await w.gateway.setFailingCommands(true)
        #expect(await m.deleteSaved() == false)
        #expect(session.flash == .failed && m.saved != nil)
        // Deleted, no notice goes to Medidas: "Registro salvo." would be wrong there.
        session.flash = nil
        await w.gateway.setFailingCommands(false)
        #expect(await m.deleteSaved())
        #expect(session.flash == nil && m.saved == nil)
    }

    #if canImport(AppKit)
    /// Whether the dark card of the snackbar is drawn at the bottom of the screen: a view that is not hosted never shows
    /// what its state holds, so this reads the pixels.
    private func drawsNotice(_ host: NSView) throws -> Bool {
        let image = try #require(host.bitmapImageRepForCachingDisplay(in: host.bounds))
        host.cacheDisplay(in: host.bounds, to: image)
        return (image.pixelsHigh * 3 / 4..<image.pixelsHigh).contains { y in
            let dark = stride(from: 0, to: image.pixelsWide, by: 4).count { x in (image.colorAt(x: x, y: y)?.brightnessComponent ?? 1) < 0.2 }
            return dark * 4 > image.pixelsWide / 2
        }
    }

    @Test("[RF-SAU-OBJETIVO-005] [RF-SAU-PROGRESSO-002] O aviso aparece com a tela já aberta, em Objetivos e em Medidas",
          arguments: [GoalsRootView.Section.goals, .measurements])
    func onScreen(section: GoalsRootView.Section) async throws {
        let host = NSHostingView(rootView: GoalsRootView(useCases: w.useCases, section: section, session: session, sectionNav: AnyView(EmptyView())))
        let window = NSWindow(contentRect: CGRect(x: 0, y: 0, width: 390, height: 844), styleMask: .borderless, backing: .buffered, defer: false)
        window.isReleasedWhenClosed = false
        window.appearance = NSAppearance(named: .aqua)  // the Mac may be in dark mode
        window.contentView = host
        window.orderFrontRegardless()
        defer { window.close() }
        await until { session.memberId != nil }  // read and shown
        try await Task.sleep(for: .milliseconds(500))
        #expect(try !drawsNotice(host))
        session.flash = .failed
        await until { session.flash == nil }
        try await Task.sleep(for: .milliseconds(500))
        #expect(try drawsNotice(host))
        #expect(session.flash == nil)
    }

    @Test("[RF-SAU-OBJETIVO-002] O aviso de quem acabou de criar já está na tela que abre, e uma vez só")
    func onArriving() async throws {
        let model = GoalsListModel(useCases: w.useCases, session: session)
        await model.refresh()
        session.flash = .goalCreated("Chegar a 76 kg")
        // The parent may build the screen again before it appears: the notice is still pending.
        _ = GoalsListView(model: model, sectionNav: AnyView(EmptyView()))
        #expect(goalsArrivalNotice(session).current?.text == flashText(.goalCreated("Chegar a 76 kg")))
        #expect(session.flash != nil)
        let host = NSHostingView(rootView: GoalsListView(model: model, sectionNav: AnyView(EmptyView())))
        let window = NSWindow(contentRect: CGRect(x: 0, y: 0, width: 390, height: 844), styleMask: .borderless, backing: .buffered, defer: false)
        window.isReleasedWhenClosed = false
        window.appearance = NSAppearance(named: .aqua)
        window.contentView = host
        window.orderFrontRegardless()
        defer { window.close() }
        await until { session.flash == nil }
        try await Task.sleep(for: .milliseconds(500))
        #expect(try drawsNotice(host))
        #expect(session.flash == nil && goalsArrivalNotice(session).current == nil)
    }

    @Test("[RF-SAU-OBJETIVO-002] O VoiceOver lê uma vez só o aviso de quem acabou de criar")
    func announcedOnce() async throws {
        let text = flashText(.goalCreated("Chegar a 61 kg"))
        let system = MfpSnackbarCenter.announce
        var heard: [String] = []
        MfpSnackbarCenter.announce = { heard.append($0) }
        defer { MfpSnackbarCenter.announce = system }
        let model = GoalsListModel(useCases: w.useCases, session: session)
        await model.refresh()
        session.flash = .goalCreated("Chegar a 61 kg")
        // The parent builds the screen more than once; only one of them appears.
        _ = GoalsListView(model: model, sectionNav: AnyView(EmptyView()))
        _ = GoalsListView(model: model, sectionNav: AnyView(EmptyView()))
        #expect(!heard.contains(text), "nothing is read before the screen appears")
        let host = NSHostingView(rootView: GoalsListView(model: model, sectionNav: AnyView(EmptyView())))
        let window = NSWindow(contentRect: CGRect(x: 0, y: 0, width: 390, height: 844), styleMask: .borderless, backing: .buffered, defer: false)
        window.isReleasedWhenClosed = false
        window.contentView = host
        window.orderFrontRegardless()
        defer { window.close() }
        await until { session.flash == nil }
        #expect(heard.filter { $0 == text }.count == 1)
    }
    #endif
}
