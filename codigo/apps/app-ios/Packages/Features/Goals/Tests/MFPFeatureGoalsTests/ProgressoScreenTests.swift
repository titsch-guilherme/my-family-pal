import SwiftUI
import Testing
import ViewInspector
@testable import MFPDesignSystem
@testable import MFPFeatureGoals
@testable import MFPFeatureGoalsFakes

private let g = FakeGoalsGateway.self
@MainActor private let nav = AnyView(EmptyView())

// Capacidade `progresso`, mocked layer: the history, the entry sheet and the delete dialog over the in-memory gateway
// (DEC-291). RF-SAU-PROGRESSO-005, -007 and -008 have their own files.
@MainActor @Suite(.serialized) struct ProgressoScreenTests {
    init() { T.portuguese = true }

    private func detail(_ w: World, _ goal: String = FakeGoalsGateway.weightGoal, member: String? = nil) async -> (ProgressModel, ProgressDetailView) {
        let m = ProgressModel(useCases: w.useCases, session: GoalsSession(memberId: member), subject: .goal(goal))
        await m.refresh()
        return (m, ProgressDetailView(model: m, sectionNav: nav))
    }

    /// Opens the entry sheet from the button of the screen, and types the value.
    private func openEntry(_ m: ProgressModel, _ view: ProgressDetailView, _ value: String) throws {
        let measure = try #require(m.measure)
        let name = GFmt.measureName(measure)
        try screenButton(view, measure.measureId == nil ? T.progressRecord : T.progressRecordMeasure(name.lowercased(with: GFmt.locale))).tap()
        try screenType(view.formSheet, name, value)
    }

    private func save(_ m: ProgressModel, _ view: ProgressDetailView, _ title: String = T.progressSaveEntry) async throws {
        try screenButton(view.formSheet, title).tap()
        await until { m.form == nil && !m.busy }
    }

    @Test("[RF-SAU-PROGRESSO-001] C01 Registro válido: pela folha da tela, o atual e o % são recalculados")
    func valid() async throws {
        let w = World()
        let (m, view) = await detail(w)
        try openEntry(m, view, "80,0")
        #expect(m.form?.date == World.today)
        try await save(m, view)
        let goal = try await w.goal(g.weightGoal)
        #expect(goal.currentValue == 80 && goal.percentComplete == 75)
        #expect(try screenTexts(view).contains("75% concluído"))
    }

    @Test("[RF-SAU-PROGRESSO-001] C02 Data futura: a folha recusa e pede uma data até hoje")
    func futureDate() async throws {
        let (m, view) = await detail(World())
        try openEntry(m, view, "80,0")
        m.form?.date = World.today.adding(days: 1)
        #expect(try screenTexts(view.formSheet).contains(T.progressErrorFutureDate))
        #expect(try screenButton(view.formSheet, T.progressSaveEntry).isDisabled())
    }

    @Test("[RF-SAU-PROGRESSO-001] C03 Valor inválido: vazio, zero ou negativo não salva, e a folha indica o erro", arguments: ["", "0", "-3"])
    func invalid(value: String) async throws {
        let (m, view) = await detail(World())
        try openEntry(m, view, value)
        #expect(try screenButton(view.formSheet, T.progressSaveEntry).isDisabled())
        if !value.isEmpty { #expect(try screenTexts(view.formSheet).contains(T.progressErrorPositive)) }
    }

    @Test("[RF-SAU-PROGRESSO-001] C04 Registro em data anterior: entra na posição da data, e o atual continua o mais recente")
    func pastDate() async throws {
        let w = World()
        let (m, view) = await detail(w)
        try openEntry(m, view, "82,5")
        m.form?.date = World.today.adding(days: -14)
        try await save(m, view)
        let history = try await w.load().history(of: try await w.goal(g.weightGoal))
        let i = try #require(history.firstIndex { $0.value == 82.5 })
        #expect(i > 0 && history[i - 1].date >= history[i].date && history[i].date >= history[i + 1].date)
        #expect(try await w.goal(g.weightGoal).currentValue == 81.4)
        #expect(m.current?.value == 81.4)
    }

    @Test("[RF-SAU-PROGRESSO-001] C05 Alvo atingido: depois de salvar pela folha, a tela oferece concluir")
    func reached() async throws {
        let w = World()
        let (m, view) = await detail(w)
        try openEntry(m, view, "78")
        try await save(m, view)
        #expect(m.reachedPrompt?.goalId == g.weightGoal)
        #expect(try await w.goal(g.weightGoal).status == .active)
    }

    @Test("[RF-SAU-PROGRESSO-002] C01 Gráfico: os valores em ordem de data, até o último, com o alvo como referência")
    func chart() async throws {
        let (m, view) = await detail(World())
        let chart = try view.inspect().find(MfpProgressChart.self)
        #expect(m.chartPoints.map(\.date) == m.chartPoints.map(\.date).sorted() && m.chartPoints.count >= 8)
        #expect(m.chartPoints.last?.value == 81.4)
        let label = try chart.actualView().label
        #expect(label.contains("81,4 kg") && label.contains("78 kg"), "\(label)")
    }

    @Test("[RF-SAU-PROGRESSO-002] C02 Lista: data, valor, nota e quem registrou, se foi outra pessoa")
    func entries() async throws {
        let (m, view) = await detail(World())
        m.showAllEntries = true
        let rows = try view.inspect().findAll(ValueRow.self).map { try $0.actualView() }
        #expect(rows.count == 10)
        #expect(rows.contains { $0.title == "81,6 kg" && ($0.meta ?? "").contains(GFmt.day(Day(2026, 12, 1))) && ($0.meta ?? "").contains(T.progressRecordedBy("Marina")) })
        #expect(rows.contains { $0.title == "82,9 kg" && ($0.meta ?? "").contains(T.healthNoteRef("depois do feriado")) && !($0.meta ?? "").contains("registrado por") })
    }

    @Test("[RF-SAU-PROGRESSO-002] C03 Poucos dados: um ponto e Registre mais valores para ver a evolução")
    func singleEntry() async throws {
        let (m, view) = await detail(World(seed: .singleEntry))
        #expect(m.chartPoints.count == 1)
        #expect(throws: Never.self) { try view.inspect().find(MfpProgressChart.self) }
        #expect(try screenTexts(view).contains("Registre mais valores para ver a evolução"))
    }

    @Test("[RF-SAU-PROGRESSO-003] C01 Correção: tocar no registro, corrigir e salvar recalcula o histórico e o atual")
    func correct() async throws {
        let w = World()
        let (m, view) = await detail(w)
        try screenButton(view, "81,4 kg").tap()
        #expect(m.form?.entry?.value == 81.4)
        try screenType(view.formSheet, GFmt.measureName(.bodyWeight), "82,4")
        try await save(m, view, T.commonSave)
        #expect(try await w.goal(g.weightGoal).currentValue == 82.4)
        #expect(m.history.first?.value == 82.4 && m.history.count == 10)
    }

    @Test("[RF-SAU-PROGRESSO-003] C02 Dependente com conta vinculada: na tela dele os registros não abrem; na do responsável, abrem")
    func dependentDoesNotEdit() async throws {
        let (own, ownView) = await detail(World(viewer: g.theo), g.theoGoal)
        #expect(try ownView.inspect().findAll(ValueRow.self).allSatisfy { try $0.actualView().action == nil })
        #expect(try screenTexts(ownView).contains(T.progressOwnDependentBanner))
        own.openEdit(try #require(own.history.first))
        #expect(own.form == nil)
        let (_, guardian) = await detail(World(), g.theoGoal, member: g.theo)
        #expect(try guardian.inspect().findAll(ValueRow.self).allSatisfy { try $0.actualView().action != nil })
    }

    @Test("[RF-SAU-PROGRESSO-004] C01 Exclusão confirmada: o registro sai, e o atual e o gráfico são recalculados")
    func delete() async throws {
        let w = World()
        let (m, view) = await detail(w)
        let last = try #require(m.history.first)
        m.deleting = last
        try screenButton(view.deleteDialog(last), T.commonDelete).tap()
        await until { m.session.flash == .entryDeleted }
        #expect(flashText(.entryDeleted) == "Registro excluído.")
        #expect(try await w.goal(g.weightGoal).currentValue == 81.6)
        #expect(m.chartPoints.last?.value == 81.6 && m.history.count == 9)
    }

    @Test("[RF-SAU-PROGRESSO-004] C02 Registro inicial: a folha não oferece excluir e orienta a editar")
    func initialEntry() async throws {
        let (m, view) = await detail(World())
        m.openEdit(try #require(m.initialEntry))
        #expect(try screenTexts(view.formSheet).contains(T.progressStartEntryBody("Chegar a 78 kg")))
        #expect(!ProgressRules.canDelete(try #require(m.initialEntry)))
        let withDelete = try view.formSheet.inspect().findAll(ViewType.Button.self).filter { (try? $0.accessibilityLabel().string()) == T.progressDeleteEntry }
        #expect(withDelete.isEmpty)
        m.openEdit(try #require(m.history.first))
        #expect(try view.formSheet.inspect().findAll(ViewType.Button.self).contains { (try? $0.accessibilityLabel().string()) == T.progressDeleteEntry })
    }

    @Test("[RF-SAU-PROGRESSO-006] C01 Responsável registra: pela tela do Theo, com o responsável como autor")
    func guardian() async throws {
        let w = World()
        let (m, view) = await detail(w, g.theoGoal, member: g.theo)
        try openEntry(m, view, "40")
        try await save(m, view)
        let entry = try #require(try await w.load(g.theo).entries.first { $0.value == 40 })
        #expect(entry.memberId == g.theo && entry.createdBy == g.guilherme)
    }

    @Test("[RF-SAU-PROGRESSO-006] C02 Dependente com conta registra o próprio: pela tela dele, com ele como autor")
    func dependentOwn() async throws {
        let w = World(viewer: g.theo)
        let (m, view) = await detail(w, g.theoGoal)
        try openEntry(m, view, "38")
        try await save(m, view)
        #expect(try await w.load().entries.first { $0.value == 38 }?.createdBy == g.theo)
    }

    @Test("[RF-SAU-PROGRESSO-006] C03 Dependente não registra de outro: a tela só tem ele, e o serviço nega")
    func dependentOther() async throws {
        let w = World(viewer: g.theo)
        let (m, view) = await detail(w, g.theoGoal)
        let chips = try view.inspect().findAll(MfpChip<MfpMiniAvatar>.self)
        #expect(m.data?.members.map(\.memberId) == [g.theo] && chips.count <= 1)
        #expect(await thrown { _ = try await w.load(g.guilherme) } == .forbidden)
    }

    @Test("[RF-SAU-PROGRESSO-006] C04 Quem não é da família: não está entre os membros da tela, e o serviço nega")
    func outsider() async throws {
        let w = World(viewer: g.marina)
        let (m, _) = await detail(w, g.theoGoal, member: g.theo)
        #expect(m.data?.members.contains { $0.memberId == "pedro" } == false)
        let pedro = EntryDraft(memberId: "pedro", measure: .bodyWeight, unit: "kg", value: 54.2, date: World.today)
        #expect(await thrown { _ = try await w.gateway.recordProgress(g.familyId, pedro) } != nil)
    }
}
