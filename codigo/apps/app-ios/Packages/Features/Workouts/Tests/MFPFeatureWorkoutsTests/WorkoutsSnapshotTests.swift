#if canImport(UIKit)
import AVFAudio
import Foundation
import MFPDesignSystem
import SnapshotTesting
import SwiftUI
import Testing
import UIKit
@testable import MFPFeatureWorkouts
@testable import MFPFeatureWorkoutsFakes

/// Testes de captura nativos de Treinos no iOS (ADR-0044): cada estado de BibliotecaExercicios, TreinosPlano,
/// ExecucaoTreino e ResumoTreino do `roteiro-de-captura.json` (plataforma `ios`) com o serviço em memória semeado como os
/// protótipos (Guilherme, Marina e o dependente Theo; "hoje" = 8 de dezembro, 8:14), nos tamanhos compact, medium e
/// expanded, claro e escuro. Grava `ios-<id>-<tamanho>[-escuro].png` em `MFP_SNAPSHOTS_DIR`. Rodam no simulador:
/// `scripts/snapshots.sh` com `MFP_SNAPSHOT_PACKAGES=Workouts`.
///
/// Fora daqui: `execucao-treino-segundo-plano` (Live Activity na tela bloqueada), capturado pelo fluxo Maestro.
@MainActor @Suite(.serialized) struct WorkoutsSnapshotTests {
    init() {
        T.portuguese = true
        Fmt.timeZone = FakeWorkoutsGateway.calendar.timeZone
    }

    /// Não é captura: está aqui porque a sessão de áudio só existe no iOS, e esta é a suíte que roda no simulador.
    @Test("[RF-SAU-EXECUCAO-004] C11 Som com o aparelho no silencioso: toca no volume de mídia, por cima da música")
    func somNoSilencioso() throws {
        let raiz = (1...9).reduce(URL(filePath: #filePath)) { u, _ in u.deletingLastPathComponent() }
        let sons = try #require(Bundle(url: raiz.appending(path: "05-design/design-system/sons")))
        #expect(MfpRestSoundPlayer.play(fileName: "rest-countdown.wav", bundle: sons))
        // `.playback` ignora a chave de silencioso; `.mixWithOthers` deixa a música de outro app tocando.
        let audio = AVAudioSession.sharedInstance()
        #expect(audio.category == .playback)
        #expect(audio.categoryOptions.contains([.mixWithOthers, .duckOthers]))
        MfpRestSoundPlayer.cancel()
    }

    /// Também no simulador, por causa da sessão de áudio (RN-SAU-EXECUCAO-013: a música só abaixa durante o som).
    @Test("[RF-SAU-EXECUCAO-004] C07 Som nos últimos 3 segundos: a música volta ao volume dela quando o som acaba ou para")
    func musicaVolta() async throws {
        let raiz = (1...9).reduce(URL(filePath: #filePath)) { u, _ in u.deletingLastPathComponent() }
        let sons = try #require(Bundle(url: raiz.appending(path: "05-design/design-system/sons")))
        // Parado nos pulsos.
        #expect(MfpRestSoundPlayer.play(fileName: "rest-countdown.wav", bundle: sons))
        #expect(MfpRestSoundPlayer.holdsAudio)
        MfpRestSoundPlayer.cancel()
        #expect(!MfpRestSoundPlayer.holdsAudio)
        // Até o fim: no sinal longo o descanso já acabou, e cancelar não o corta.
        #expect(MfpRestSoundPlayer.play(fileName: "rest-countdown.wav", bundle: sons))
        try await Task.sleep(for: .seconds(3.4))
        MfpRestSoundPlayer.cancel()
        #expect(MfpRestSoundPlayer.holdsAudio)
        for _ in 0..<40 where MfpRestSoundPlayer.holdsAudio { try await Task.sleep(for: .milliseconds(100)) }
        #expect(!MfpRestSoundPlayer.holdsAudio)
    }

    // MARK: Montagem

    private func secoes() -> AnyView {
        AnyView(MfpSectionNav(label: T.navHealth, sections: [(T.navWorkoutsSection, true), (T.navGoals, false), (T.navMeasurements, false)], onSelect: { _ in }))
    }

    private func flow(_ w: World, member: String = World.g) -> WorkoutsFlow {
        let f = WorkoutsFlow(memberId: member)
        f.freeWorkoutName = T.workoutsFreeWorkout
        return f
    }

    private func plano(_ w: World, member: String = World.g, tab: TrainingModel.Tab = .overview,
                       prepare: (TrainingModel) async -> Void = { _ in }) async -> TrainingModel {
        let m = TrainingModel(useCases: w.uc, flow: flow(w, member: member))
        await m.refresh()
        // Como no protótipo: o Guilherme tinha aberto o Dia 3 (aba "Dia 3 · Pernas 1" e o painel do dia no tablet).
        if member == World.g, m.data?.days.contains(where: { $0.position == 2 && $0.workout != nil }) == true { m.openedDay = 2 }
        m.tab = tab
        await prepare(m)
        return m
    }

    private func gravarPlano(_ id: String, _ m: TrainingModel) async throws {
        try await Captura.gravar(id, moldura: .destino) { TrainingView(model: m, sectionNav: secoes()) }
    }

    /// Sessão do Puxar 1 em andamento há 32:14, no Pullover (exercício 4 de 7), com os três primeiros feitos.
    private func sessaoPullover(_ w: World, member: String = World.g, workout: String = "w-pull1", current: Int = 3,
                                logFirst: Bool = false, lastTimes: Int = 2, elapsed: TimeInterval = 32 * 60 + 14) async throws -> WorkoutsFlow {
        w.clock.advance(-elapsed)
        var s = try await w.start(workout, member: member)
        w.clock.advance(elapsed)
        for e in 0..<current {
            for i in s.exercises[e].sets.indices { _ = SessionRules.logSet(&s, exercise: e, set: i, value: nil, at: w.clock.now) }
        }
        s.rest = nil
        s.currentIndex = current
        if logFirst {
            _ = SessionRules.logSet(&s, exercise: current, set: 0, value: LoggedSet(loadKg: 14, reps: 14), at: w.clock.now.addingTimeInterval(-2))
        }
        s.lastActivityAt = w.clock.now
        // Como o protótipo e o Android: sem a indicação de carga fora do estado `sugestaoCarga` (só as 2 últimas sessões).
        s.exercises[current].history = Array(s.exercises[current].history.sorted { $0.date > $1.date }.prefix(lastTimes))
        await w.store.save(s)
        let f = flow(w, member: member)
        f.session = s
        f.sessionWorkout = await w.gateway.workout(workout)
        f.stack = [.session]
        return f
    }

    private func gravarSessao(_ id: String, _ w: World, _ f: WorkoutsFlow, deitado: Bool = false, prepare: (SessionModel) async -> Void = { _ in }) async throws {
        let m = SessionModel(useCases: w.uc, flow: f)
        await m.loadMembers()
        await prepare(m)
        try await Captura.gravar(id, deitado: deitado) { SessionView(model: m, onExit: {}, onLibrary: { _ in }, onHistory: { _ in }, onDiscarded: {}) }
    }

    // MARK: TreinosPlano

    @Test("[RF-SAU-TREINO-010] treinos-plano-visao-geral")
    func planoVisaoGeral() async throws {
        let w = await World()
        try await gravarPlano("treinos-plano-visao-geral", await plano(w))
    }

    @Test("[RF-SAU-TREINO-011][RF-SAU-TREINO-013] treinos-plano-dia")
    func planoDia() async throws {
        let w = await World()
        try await gravarPlano("treinos-plano-dia", await plano(w, tab: .day(2)))
    }

    @Test("[RF-SAU-TREINO-012][RF-SAU-TREINO-013][RF-SAU-TREINO-014] treinos-plano-acoes")
    func planoAcoes() async throws {
        let w = await World()
        let m = await plano(w, tab: .day(2)) { $0.sheet = .actions(itemId: "w-legs1-1") }
        try await gravarPlano("treinos-plano-acoes", m)
    }

    @Test("[RF-SAU-TREINO-012] treinos-plano-arrastar")
    func planoArrastar() async throws {
        let w = await World()
        let m = await plano(w, tab: .day(2))
        // Como no protótipo: a Mesa flexora (4º bloco do Pernas 1) solta da lista sobre o lugar do Leg press 45° (2º).
        let order = DragOrder()
        order.pose(3, over: 1)
        try await Captura.gravar("treinos-plano-arrastar", moldura: .destino) { TrainingView(model: m, sectionNav: secoes(), dragOrder: order) }
    }

    @Test("[RF-SAU-TREINO-011][RF-SAU-TREINO-015] treinos-plano-series")
    func planoSeries() async throws {
        let w = await World()
        let m = await plano(w, tab: .day(2)) { $0.sheet = .sets(itemId: "w-legs1-1") }
        try await gravarPlano("treinos-plano-series", m)
    }

    @Test("[RF-SAU-TREINO-014] treinos-plano-trocar")
    func planoTrocar() async throws {
        let w = await World()
        // O personalizado da família que o fluxo 01 cria entra nas sugestões, como no protótipo.
        _ = try await w.gateway.createCustomExercise(FakeWorkoutsGateway.boxStepUp)
        let m = await plano(w, tab: .day(2)) { await $0.openSwap(itemId: "w-legs1-1") }
        try await gravarPlano("treinos-plano-trocar", m)
    }

    @Test("[RF-SAU-TREINO-012] treinos-plano-removido")
    func planoRemovido() async throws {
        let w = await World()
        let m = await plano(w, tab: .day(2)) { await $0.remove(itemId: "w-legs1-3") }
        try await gravarPlano("treinos-plano-removido", m)
    }

    @Test("[RF-SAU-TREINO-016] treinos-plano-copiar")
    func planoCopiar() async throws {
        let w = await World()
        let m = await plano(w) { $0.sheet = .copy }
        try await gravarPlano("treinos-plano-copiar", m)
    }

    @Test("[RF-SAU-TREINO-016] treinos-plano-copiado")
    func planoCopiado() async throws {
        let w = await World()
        let m = await plano(w)
        if let marina = m.copyTargets.first(where: { $0.id == World.m }) { await m.copyPlan(to: marina) }
        m.tab = .overview
        try await gravarPlano("treinos-plano-copiado", m)
    }

    @Test("[RF-SAU-EXECUCAO-009] treinos-plano-em-andamento")
    func planoEmAndamento() async throws {
        let w = await World()
        _ = try await sessaoPullover(w)
        try await gravarPlano("treinos-plano-em-andamento", await plano(w))
    }

    @Test("[RF-SAU-TREINO-008] treinos-plano-dependente")
    func planoDependente() async throws {
        let w = await World()
        try await gravarPlano("treinos-plano-dependente", await plano(w, member: World.t))
    }

    @Test("[RF-SAU-EXECUCAO-001] treinos-plano-sessao-aberta")
    func planoSessaoAberta() async throws {
        let w = await World()
        _ = try await sessaoPullover(w)
        let m = await plano(w, tab: .day(2)) { _ = await $0.start() }
        try await gravarPlano("treinos-plano-sessao-aberta", m)
    }

    @Test("[RF-SAU-TREINO-001][RF-SAU-TREINO-003][RF-SAU-EXECUCAO-001] treinos-plano-vazio")
    func planoVazio() async throws {
        let w = await World(seed: .empty)
        try await gravarPlano("treinos-plano-vazio", await plano(w))
    }

    @Test("[RF-SAU-TREINO-001] C04 treinos-plano-sem-conexao")
    func planoSemConexao() async throws {
        let w = await World()
        await w.gateway.setOffline(true)
        let m = TrainingModel(useCases: w.uc, flow: WorkoutsFlow())
        await m.refresh()
        try await Captura.gravar("treinos-plano-sem-conexao", moldura: .destino) { TrainingView(model: m, sectionNav: secoes()).environment(\.mfpOnline, false) }
    }

    @Test("[RF-SAU-TREINO-002][RF-SAU-TREINO-004][RF-SAU-TREINO-005] treinos-plano-acoes-treino")
    func planoAcoesTreino() async throws {
        let w = await World()
        try await gravarPlano("treinos-plano-acoes-treino", await plano(w, tab: .day(2)) { $0.sheet = .workoutActions })
    }

    @Test("[RF-SAU-TREINO-007] C04 treinos-plano-registrar-feito")
    func planoRegistrarFeito() async throws {
        let w = await World()
        try await gravarPlano("treinos-plano-registrar-feito", await plano(w, tab: .day(2)) { $0.openLogDone() })
    }

    @Test("[RF-SAU-TREINO-007] C04 treinos-plano-registrado")
    func planoRegistrado() async throws {
        let w = await World()
        try await gravarPlano("treinos-plano-registrado", await plano(w, tab: .day(2)) { $0.openLogDone(); await $0.saveLogDone(); $0.tab = .overview })
    }

    @Test("[RF-SAU-TREINO-003] C05 treinos-plano-novo-treino")
    func planoNovoTreino() async throws {
        // The prototype suggests "Treino D", as if A, B and C were there.
        try await gravarPlano("treinos-plano-novo-treino", await plano(await World()) { $0.openNewWorkout(); $0.newWorkout?.name = "Treino D" })
    }

    @Test("[RF-SAU-TREINO-003] C07 treinos-plano-novo-treino-semanal")
    func planoNovoTreinoSemanal() async throws {
        try await gravarPlano("treinos-plano-novo-treino-semanal", await plano(await World(), member: World.m) { $0.openNewWorkout() })
    }

    @Test("[RF-SAU-TREINO-003] C09 treinos-plano-novo-treino-sem-plano")
    func planoNovoTreinoSemPlano() async throws {
        try await gravarPlano("treinos-plano-novo-treino-sem-plano", await plano(await World(seed: .empty)) { $0.openNewWorkout() })
    }

    @Test("[RF-SAU-TREINO-017] C01 treinos-plano-tirar-do-plano")
    func planoTirarDoPlano() async throws {
        try await gravarPlano("treinos-plano-tirar-do-plano", await plano(await World(), tab: .day(2)) { $0.askRemoveFromPlan() })
    }

    @Test("[RF-SAU-TREINO-018][RF-SAU-TREINO-016] treinos-plano-acoes-plano")
    func planoAcoesPlano() async throws {
        try await gravarPlano("treinos-plano-acoes-plano", await plano(await World()) { $0.sheet = .planActions })
    }

    @Test("[RF-SAU-TREINO-018] C02 treinos-plano-sem-plano")
    func planoSemPlano() async throws {
        try await gravarPlano("treinos-plano-sem-plano", await plano(await World()) { await $0.archivePlan() })
    }

    /// "Planos de treino" of Guilherme, with what is open over it.
    private func gravarPlanos(_ id: String, _ open: (PlansModel) -> Void = { _ in }) async throws {
        let w = await World()
        await w.gateway.seedSavedPlans()
        let m = PlansModel(training: await plano(w))
        await m.refresh()
        open(m)
        try await Captura.gravar(id) { PlansView(model: m, onBack: {}) }
    }

    private func guardado(_ m: PlansModel, _ id: String) -> PlanSummary { m.state.value!.saved.first { $0.id == id }! }

    @Test("[RF-SAU-TREINO-018] C01 treinos-plano-planos")
    func planos() async throws { try await gravarPlanos("treinos-plano-planos") }

    @Test("[RF-SAU-TREINO-018] C02 treinos-plano-arquivar-plano")
    func planosArquivar() async throws {
        try await gravarPlanos("treinos-plano-arquivar-plano") { $0.sheet = .archive($0.state.value!.active!) }
    }

    @Test("[RF-SAU-TREINO-018] C03 treinos-plano-escolher-plano")
    func planosEscolher() async throws {
        try await gravarPlanos("treinos-plano-escolher-plano") { $0.sheet = .choose(guardado($0, FakeWorkoutsGateway.strengthPlan)) }
    }

    @Test("[RF-SAU-TREINO-018] C04 treinos-plano-escolher-plano-outro")
    func planosEscolherOutro() async throws {
        try await gravarPlanos("treinos-plano-escolher-plano-outro") { $0.sheet = .choose(guardado($0, FakeWorkoutsGateway.wholeBodyPlan)) }
    }

    @Test("[RF-SAU-TREINO-018] C05 treinos-plano-excluir-plano")
    func planosExcluir() async throws {
        try await gravarPlanos("treinos-plano-excluir-plano") { $0.sheet = .delete(guardado($0, FakeWorkoutsGateway.strengthPlan)) }
    }

    private func gravarEdicao(_ id: String, _ m: TrainingModel) async throws {
        try await Captura.gravar(id) { TrainingView(model: m, sectionNav: secoes(), editing: "w-legs1") }
    }

    @Test("[RF-SAU-TREINO-003][RF-SAU-TREINO-004] treinos-plano-editar-treino")
    func planoEditarTreino() async throws {
        let w = await World()
        try await gravarEdicao("treinos-plano-editar-treino", await plano(w, tab: .day(2)))
    }

    @Test("[RF-SAU-TREINO-005] treinos-plano-excluir-treino")
    func planoExcluirTreino() async throws {
        let w = await World()
        try await gravarEdicao("treinos-plano-excluir-treino", await plano(w, tab: .day(2)) { $0.sheet = .deleteWorkout })
    }

    @Test("[RF-SAU-TREINO-006] treinos-plano-plano-semanal")
    func planoSemanal() async throws {
        let w = await World()
        try await gravarPlano("treinos-plano-plano-semanal", await plano(w, member: World.m))
    }

    @Test("[RF-SAU-TREINO-006][RF-SAU-TREINO-010] treinos-plano-criar-plano")
    func planoCriarPlano() async throws {
        let w = await World(seed: .empty)
        let m = await plano(w) { $0.sheet = .createPlan }
        try await Captura.gravar("treinos-plano-criar-plano", moldura: .destino) {
            TrainingView(model: m, sectionNav: secoes(), draftPlanName: "Empurrar, puxar e pernas")
        }
    }

    @Test("[RF-SAU-TREINO-016] treinos-plano-copiar-de")
    func planoCopiarDe() async throws {
        let w = await World()
        // Sem treinos ainda; a Marina tem o plano semanal "Semana ABC" (o do Theo fica de fora, como no protótipo).
        await w.gateway.clear(memberId: World.g)
        await w.gateway.clear(memberId: World.t)
        try await gravarPlano("treinos-plano-copiar-de", await plano(w) { await $0.openCopyFrom() })
    }

    // MARK: BibliotecaExercicios

    private func biblioteca(_ w: World, _ purpose: LibraryPurpose, query: String = "", prepare: (LibraryModel) async -> Void = { _ in }) async -> (LibraryModel, TrainingModel) {
        let training = await plano(w, tab: .day(2))
        let m = LibraryModel(purpose: purpose, useCases: w.uc, flow: training.flow)
        m.query = query
        await m.refresh()
        await prepare(m)
        await m.refresh()
        return (m, training)
    }

    private func gravarBiblioteca(_ id: String, _ m: LibraryModel, _ t: TrainingModel, swapChoice: String? = nil) async throws {
        try await Captura.gravar(id) { LibraryView(model: m, training: t, onBack: {}, onOpen: { _ in }, onDone: {}, swapChoice: swapChoice) }
    }

    @Test("[RF-SAU-EXERCICIO-001][RF-SAU-TREINO-003] biblioteca-exercicios-lista")
    func bibliotecaLista() async throws {
        let w = await World()
        let (m, t) = await biblioteca(w, .addToDay(position: 2), query: "remada") { m in
            m.toggle("one-arm-dumbbell-row"); m.toggle("barbell-bent-over-row")
        }
        try await gravarBiblioteca("biblioteca-exercicios-lista", m, t)
    }

    @Test("[RF-SAU-EXERCICIO-001] C08 biblioteca-exercicios-busca-deitada")
    func bibliotecaBuscaDeitada() async throws {
        let w = await World()
        let (m, t) = await biblioteca(w, .addToDay(position: 2), query: "remada") { m in
            m.toggle("one-arm-dumbbell-row"); m.toggle("barbell-bent-over-row")
        }
        try await comTeclado { teclado in
            try await Captura.gravar("biblioteca-exercicios-busca-deitada", deitado: true, teclado: teclado) {
                LibraryView(model: m, training: t, onBack: {}, onOpen: { _ in }, onDone: {})
            }
        }
    }

    /// The picture has no keyboard: the app is told that one took 200 points, and the block of the prototype marks its place.
    private func comTeclado(_ grava: (AnyView) async throws -> Void) async throws {
        #expect(!MfpKeyboard.shared.isOpen)
        NotificationCenter.default.post(name: UIResponder.keyboardWillChangeFrameNotification, object: nil,
                                        userInfo: [UIResponder.keyboardFrameEndUserInfoKey: CGRect(x: 0, y: 160, width: 800, height: 200)])
        defer { NotificationCenter.default.post(name: UIResponder.keyboardWillHideNotification, object: nil) }
        #expect(MfpKeyboard.shared.isOpen)
        let teclado = Text(verbatim: "Teclado do celular").font(MfpFont.sans(14, .subheadline, .medium))
            .foregroundStyle(Color(red: 0x55 / 255, green: 0x55 / 255, blue: 0x5C / 255))
            .frame(maxWidth: .infinity).frame(height: 200)
            .background(Color(red: 0xD9 / 255, green: 0xD9 / 255, blue: 0xDE / 255))
        try await grava(AnyView(teclado))
    }

    @Test("[RF-SAU-EXERCICIO-001] C03 biblioteca-exercicios-ingles")
    func bibliotecaIngles() async throws {
        // O aparelho em inglês (C03): a mesma busca, "row", com os nomes e os textos em en-US.
        T.portuguese = false
        defer { T.portuguese = true }
        let w = await World()
        let training = await plano(w, tab: .day(2))
        training.flow.language = .enUS
        let m = LibraryModel(purpose: .addToDay(position: 2), useCases: w.uc, flow: training.flow)
        m.query = "row"
        await m.refresh()
        m.toggle("one-arm-dumbbell-row"); m.toggle("barbell-bent-over-row")
        await m.refresh()
        try await gravarBiblioteca("biblioteca-exercicios-ingles", m, training)
    }

    @Test("[RF-SAU-EXERCICIO-001] biblioteca-exercicios-filtro")
    func bibliotecaFiltro() async throws {
        let w = await World()
        let (m, t) = await biblioteca(w, .addToDay(position: 2)) { m in
            m.toggle("one-arm-dumbbell-row"); m.toggle("dumbbell-pullover")
            await m.toggle(region: .back)
            await m.toggle(equipment: .dumbbellPair)
        }
        try await gravarBiblioteca("biblioteca-exercicios-filtro", m, t)
    }

    @Test("[RF-SAU-EXERCICIO-001] C07 biblioteca-exercicios-filtros")
    func bibliotecaFiltros() async throws {
        let w = await World()
        let (m, t) = await biblioteca(w, .addToDay(position: 2)) { m in
            m.toggle("one-arm-dumbbell-row"); m.toggle("dumbbell-pullover")
            await m.toggle(region: .back)
            await m.toggle(equipment: .dumbbellPair)
            m.filtersOpen = true
        }
        try await gravarBiblioteca("biblioteca-exercicios-filtros", m, t)
    }

    @Test("[RF-SAU-TREINO-014] biblioteca-exercicios-trocar")
    func bibliotecaTrocar() async throws {
        let w = await World()
        let (m, t) = await biblioteca(w, .swap(position: 1, itemId: "w-pull1-1", exerciseId: "barbell-bent-over-row",
                                                         inWorkout: await w.workout("w-pull1").items.map(\.exercise.id)))
        // O protótipo mostra a Remada baixa no cabo escolhida.
        try await gravarBiblioteca("biblioteca-exercicios-trocar", m, t, swapChoice: "seated-cable-row")
    }

    @Test("[RF-SAU-TREINO-014] C03 biblioteca-exercicios-trocar-ja-no-treino")
    func bibliotecaTrocarJaNoTreino() async throws {
        let w = await World()
        await w.gateway.onlyFinds("one-arm-dumbbell-row", word: "unilateral")
        let (m, t) = await biblioteca(w, .swap(position: 1, itemId: "w-pull1-1", exerciseId: "barbell-bent-over-row",
                                                         inWorkout: await w.workout("w-pull1").items.map(\.exercise.id)), query: "remada unilateral") { m in
            await m.toggle(region: .back)
        }
        try await gravarBiblioteca("biblioteca-exercicios-trocar-ja-no-treino", m, t)
    }

    @Test("[RF-SAU-EXERCICIO-001][RF-SAU-EXERCICIO-003] biblioteca-exercicios-vazio")
    func bibliotecaVazio() async throws {
        let w = await World()
        let (m, t) = await biblioteca(w, .addToDay(position: 2), query: "subida no caixote com mochila")
        try await gravarBiblioteca("biblioteca-exercicios-vazio", m, t)
    }

    @Test("[RF-SAU-EXERCICIO-003] biblioteca-exercicios-criar")
    func bibliotecaCriar() async throws {
        let w = await World()
        let (m, t) = await biblioteca(w, .addToDay(position: 2), query: "Subida no caixote com mochila") {
            $0.creating = true
            $0.draft = .init(name: "Subida no caixote com mochila", primary: [.glutes, .quadriceps], log: .weightReps)
        }
        try await Captura.gravar("biblioteca-exercicios-criar") {
            LibraryView(model: m, training: t, onBack: {}, onOpen: { _ in }, onDone: {})
        }
    }

    @Test("[RF-SAU-EXERCICIO-003] biblioteca-exercicios-criar-tempo")
    func bibliotecaCriarTempo() async throws {
        let w = await World()
        let (m, t) = await biblioteca(w, .addToDay(position: 2), query: "Cadeirinha na parede") {
            $0.creating = true
            $0.draft = .init(name: "Cadeirinha na parede", primary: [.glutes, .quadriceps], log: .countdown)
        }
        try await Captura.gravar("biblioteca-exercicios-criar-tempo") {
            LibraryView(model: m, training: t, onBack: {}, onOpen: { _ in }, onDone: {})
        }
    }

    @Test("[RF-SAU-EXERCICIO-002][RF-SAU-EXERCICIO-004] biblioteca-exercicios-detalhe")
    func bibliotecaDetalhe() async throws {
        let w = await World()
        let m = ExerciseModel(exerciseId: "dumbbell-pullover", useCases: w.uc, flow: flow(w))
        await m.refresh()
        try await Captura.gravar("biblioteca-exercicios-detalhe") {
            ExerciseView(model: m, history: false, addLabel: T.exercisesAddToWorkout, onBack: {})
        }
    }

    /// The detail with the family's video, or its sheet open with `link` typed (RF-SAU-EXERCICIO-007).
    private func video(_ id: String, seeded: Bool = false, link: String? = nil, save: Bool = false) async throws {
        let w = await World()
        if seeded {
            await w.gateway.seedVideo(exerciseId: "dumbbell-pullover", ExerciseVideo(url: "https://youtu.be/abc123XYZ_0", addedBy: World.g, addedAt: at(12, 15)))
        }
        let m = ExerciseModel(exerciseId: "dumbbell-pullover", useCases: w.uc, flow: flow(w))
        await m.refresh()
        if let link { m.editVideo(); m.videoLink = link }
        if save { await m.saveVideo() }
        try await Captura.gravar(id) { ExerciseView(model: m, history: false, addLabel: T.exercisesAddToWorkout, onBack: {}) }
    }

    @Test("[RF-SAU-EXERCICIO-007] C01 biblioteca-exercicios-detalhe-video")
    func bibliotecaDetalheVideo() async throws { try await video("biblioteca-exercicios-detalhe-video", seeded: true) }

    @Test("[RF-SAU-EXERCICIO-007] C01 biblioteca-exercicios-adicionar-video")
    func bibliotecaAdicionarVideo() async throws { try await video("biblioteca-exercicios-adicionar-video", link: "https://youtu.be/abc123XYZ_0") }

    @Test("[RF-SAU-EXERCICIO-007] C03 biblioteca-exercicios-video-invalido")
    func bibliotecaVideoInvalido() async throws { try await video("biblioteca-exercicios-video-invalido", link: "https://example.com/video", save: true) }

    @Test("[RF-SAU-EXERCICIO-005][RF-SAU-EXERCICIO-006] biblioteca-exercicios-historico")
    func bibliotecaHistorico() async throws {
        let w = await World()
        let m = ExerciseModel(exerciseId: "dumbbell-pullover", useCases: w.uc, flow: flow(w))
        await m.refresh()
        try await Captura.gravar("biblioteca-exercicios-historico") { ExerciseView(model: m, history: true, onBack: {}) }
    }

    @Test("[RF-SAU-EXERCICIO-005] C03 biblioteca-exercicios-historico-membro")
    func bibliotecaHistoricoMembro() async throws {
        let w = await World()
        // The two sessions of Marina in the prototype.
        await w.gateway.setHistory(memberId: World.m, exerciseId: "back-squat", [
            ExerciseHistoryEntry(sessionId: "m-1", date: at(11, 26), workoutName: "Treino livre", sets: [LoggedSet(loadKg: 55, reps: 8)]),
            ExerciseHistoryEntry(sessionId: "m-2", date: at(12, 4), workoutName: "Treino livre", sets: [LoggedSet(loadKg: 60, reps: 8)]),
        ])
        let m = ExerciseModel(exerciseId: "back-squat", useCases: w.uc, flow: flow(w, member: World.m))
        await m.refresh()
        try await Captura.gravar("biblioteca-exercicios-historico-membro") { ExerciseView(model: m, history: true, onBack: {}) }
    }

    // MARK: ExecucaoTreino

    @Test("[RF-SAU-EXECUCAO-002] execucao-treino-serie")
    func execucaoSerie() async throws {
        let w = await World()
        try await gravarSessao("execucao-treino-serie", w, try await sessaoPullover(w))
    }

    @Test("[RF-SAU-EXECUCAO-004] execucao-treino-permissao")
    func execucaoPermissao() async throws {
        let w = await World(decided: false)
        // Como o protótipo (r11): a série 1 registrada com 14 × 14 (recorde), a série 2 em edição e o descanso ainda
        // não contando enquanto a pergunta está aberta; o aviso cita a série 2.
        let f = try await sessaoPullover(w, logFirst: true)
        if var s = f.session { s.rest = nil; f.session = s }
        try await gravarSessao("execucao-treino-permissao", w, f) { await $0.askPermissionIfNeeded() }
    }

    @Test("[RF-SAU-EXECUCAO-004][RF-SAU-EXERCICIO-006] execucao-treino-descanso")
    func execucaoDescanso() async throws {
        let w = await World()
        try await gravarSessao("execucao-treino-descanso", w, try await sessaoPullover(w, logFirst: true))
    }

    @Test("[RF-SAU-EXECUCAO-004] C13 execucao-treino-deitado")
    func execucaoDeitado() async throws {
        let w = await World()
        try await gravarSessao("execucao-treino-deitado", w, try await sessaoPullover(w, logFirst: true), deitado: true)
    }

    @Test("[RF-SAU-EXERCICIO-006] C03 execucao-treino-primeira-vez")
    func execucaoPrimeiraVez() async throws {
        let w = await World()
        // Nobody did the exercise before: no "Recorde", no last 1RM and no note of the last time.
        await w.gateway.setHistory(memberId: World.g, exerciseId: "dumbbell-pullover", [])
        try await gravarSessao("execucao-treino-primeira-vez", w, try await sessaoPullover(w, logFirst: true))
    }

    @Test("[RF-SAU-EXECUCAO-004] execucao-treino-descanso-fim")
    func execucaoDescansoFim() async throws {
        let w = await World()
        let f = try await sessaoPullover(w, logFirst: true)
        w.clock.advance(90)
        try await gravarSessao("execucao-treino-descanso-fim", w, f)
    }

    /// Descanso de 90 s com 20 s corridos, como o `resting(20)` do Android.
    private func descansando(_ w: World, aos segundos: TimeInterval = 20) async throws -> WorkoutsFlow {
        let f = try await sessaoPullover(w, logFirst: true)
        w.clock.advance(segundos - 2)
        return f
    }

    /// Último exercício com as séries feitas: "Concluir treino" no rodapé.
    @Test("[RF-SAU-EXECUCAO-007] execucao-treino-ultimo")
    func execucaoUltimo() async throws {
        let w = await World()
        let f = try await sessaoPullover(w, current: 6)
        var s = try #require(f.session)
        for i in s.exercises[6].sets.indices {
            _ = SessionRules.logSet(&s, exercise: 6, set: i, value: LoggedSet(loadKg: 20, reps: 12), at: w.clock.now)
        }
        s.rest = nil
        s.currentIndex = 6
        // 20 kg × 12 na última vez: "1RM estimado da última vez: 28 kg", como no protótipo.
        s.exercises[6].history = [ExerciseHistoryEntry(sessionId: "s-rope", date: w.clock.now.addingTimeInterval(-6 * 86_400), workoutName: "Puxar 1",
                                                       sets: Array(repeating: LoggedSet(loadKg: 20, reps: 12), count: 3))]
        s.exercises[6].historyRead = true
        f.session = s
        try await gravarSessao("execucao-treino-ultimo", w, f)
    }

    @Test("[RF-SAU-EXECUCAO-001] execucao-treino-nao-iniciado")
    func execucaoNaoIniciado() async throws {
        let w = await World()
        let t = await plano(w)
        t.tab = .day(try #require(t.data?.days.first { $0.workout?.id == "w-pull1" }).position)
        await t.openExercise(try #require(t.selectedDay?.workout?.items[3]))
        try await gravarSessao("execucao-treino-nao-iniciado", w, t.flow)
    }

    @Test("[RF-SAU-EXECUCAO-011] execucao-treino-pausado")
    func execucaoPausado() async throws {
        let w = await World()
        try await gravarSessao("execucao-treino-pausado", w, try await descansando(w)) { $0.togglePause() }
    }

    @Test("[RF-SAU-EXECUCAO-004] execucao-treino-descanso-pausado")
    func execucaoDescansoPausado() async throws {
        let w = await World()
        try await gravarSessao("execucao-treino-descanso-pausado", w, try await descansando(w)) { $0.toggleRest() }
    }

    @Test("[RF-SAU-EXECUCAO-004] execucao-treino-descanso-ajustado")
    func execucaoDescansoAjustado() async throws {
        let w = await World()
        try await gravarSessao("execucao-treino-descanso-ajustado", w, try await descansando(w, aos: 2)) { $0.adjustRest(by: 15) }
    }

    @Test("[RF-SAU-EXECUCAO-012] execucao-treino-sugestao-carga")
    func execucaoSugestaoCarga() async throws {
        let w = await World()
        let f = try await sessaoPullover(w)
        let dia = { (d: Int) in Date(timeIntervalSince1970: 1_764_028_800 + Double(d) * 86_400) }   // 25/11, a cada 3 dias
        if var s = f.session {
            let i = s.currentIndex
            s.exercises[i].history = [[13, 12, 12], [12, 12, 12], [12, 12, 12]].enumerated().map { k, reps in
                ExerciseHistoryEntry(sessionId: "s-tip-\(k)", date: dia(6 - k * 3), workoutName: "Puxar 1",
                                     sets: reps.map { LoggedSet(loadKg: 14, reps: $0) })
            }
            s.exercises[i].historyRead = true
            // Como o estado `sugestaoCarga` do protótipo: sem nota da última vez.
            s.exercises[i].lastNote = nil
            f.session = s
            await w.store.save(s)
        }
        try await gravarSessao("execucao-treino-sugestao-carga", w, f) { $0.syncFields() }
    }

    // MARK: Série por tempo (RF-SAU-EXECUCAO-016)

    /// "Cardio e core" with `current` on screen. `gone` seconds of the clock (the 5 of "Prepare-se" included) when it runs.
    private func gravarTempo(_ id: String, _ current: Int, elapsed: TimeInterval = 32 * 60 + 14, gone: TimeInterval? = nil,
                             prepare: (SessionModel) -> Void = { _ in }) async throws {
        let w = await World()
        let f = flow(w)
        f.session = try await w.cardio(current: current, elapsed: elapsed)
        f.stack = [.session]
        try await gravarSessao(id, w, f) { m in
            m.signal = { _, _ in }
            m.syncFields()
            guard let gone else { return }
            w.clock.advance(-gone)
            m.startClock()
            w.clock.advance(gone)
            m.tick()
            prepare(m)
        }
    }

    @Test("[RF-SAU-EXECUCAO-016] C01 C09 execucao-treino-contagem")
    func tempoContagem() async throws { try await gravarTempo("execucao-treino-contagem", 1) }

    @Test("[RF-SAU-EXECUCAO-016] C01 execucao-treino-contagem-preparo")
    func tempoPreparo() async throws { try await gravarTempo("execucao-treino-contagem-preparo", 1, gone: 1) }

    @Test("[RF-SAU-EXECUCAO-016] C01 execucao-treino-contagem-correndo")
    func tempoCorrendo() async throws { try await gravarTempo("execucao-treino-contagem-correndo", 1, gone: 17) }

    @Test("[RF-SAU-EXECUCAO-016] C07 execucao-treino-contagem-pausada")
    func tempoPausada() async throws { try await gravarTempo("execucao-treino-contagem-pausada", 1, gone: 17) { $0.toggleClock() } }

    @Test("[RF-SAU-EXECUCAO-016] C02 execucao-treino-contagem-fim")
    func tempoFim() async throws { try await gravarTempo("execucao-treino-contagem-fim", 1, gone: 37) }

    @Test("[RF-SAU-EXECUCAO-016] C04 execucao-treino-contagem-lado")
    func tempoLado() async throws { try await gravarTempo("execucao-treino-contagem-lado", 2, gone: 36) }

    @Test("[RF-SAU-EXECUCAO-016] C05 execucao-treino-cronometro")
    func tempoCronometro() async throws { try await gravarTempo("execucao-treino-cronometro", 0, elapsed: 8) }

    @Test("[RF-SAU-EXECUCAO-016] C05 execucao-treino-cronometro-correndo")
    func tempoCronometroCorrendo() async throws {
        try await gravarTempo("execucao-treino-cronometro-correndo", 0, elapsed: 12 * 60 + 54, gone: 12 * 60 + 46)
    }

    @Test("[RF-SAU-EXECUCAO-016] C06 execucao-treino-cronometro-alvo")
    func tempoCronometroAlvo() async throws {
        try await gravarTempo("execucao-treino-cronometro-alvo", 0, elapsed: 23 * 60 + 49, gone: 23 * 60 + 41)
    }

    #if canImport(ActivityKit)
    /// The clock of the set on the lock screen, drawn as `execucao-treino-segundo-plano`.
    @Test("[RF-SAU-EXECUCAO-016] C11 execucao-treino-tempo-segundo-plano")
    func tempoSegundoPlano() async throws {
        let w = await World()
        var s = try await w.cardio(current: 1, elapsed: 32 * 60 + 14)
        SetTimerRules.start(&s, targetSeconds: 30, perSide: false, at: w.clock.now.addingTimeInterval(-17))
        try await gravarForaDoApp("execucao-treino-tempo-segundo-plano", w, s)
    }

    private func gravarForaDoApp(_ id: String, _ w: World, _ s: WorkoutSession) async throws {
        let state = WorkoutActivityAttributes.ContentState(try #require(SessionGlance(s, language: .ptBR)))
        let attributes = WorkoutActivityAttributes(sessionId: s.id, workoutName: s.workoutName)
        try await Captura.gravar(id, moldura: .nenhuma, tamanhos: [.compact]) {
            VStack {
                Spacer()
                LockScreenView(attributes: attributes, state: state, at: w.clock.now)
                    .background(Color.black.opacity(0.35), in: RoundedRectangle(cornerRadius: 24))
                    .padding(.horizontal, 12)
                    .padding(.bottom, 96)
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity)
            .background(Color(white: 0.18))
            .toolbar(.hidden, for: .navigationBar)
        }
    }

    /// Outside the app the rest shows as a Live Activity on the lock screen (ADR-0039). The system draws it there, so a
    /// test cannot reach the real lock screen: this draws the same view with the state the session publishes, on the
    /// tint the widget asks for. Evidence only (the script marks it so); the wallpaper is the system's.
    @Test("[RF-SAU-EXECUCAO-004] execucao-treino-segundo-plano")
    func execucaoSegundoPlano() async throws {
        let w = await World()
        let f = try await sessaoPullover(w, logFirst: true)
        let local = try #require(f.session)
        // The view is drawn at the instant of the test clock, not the system's: the capture is the same at any time.
        try await gravarForaDoApp("execucao-treino-segundo-plano", w, local)
    }
    #endif

    @Test("[RF-SAU-EXECUCAO-002] execucao-treino-peso-corporal")
    func execucaoPesoCorporal() async throws {
        let w = await World()
        let f = try await sessaoPullover(w, current: 0)
        if var s = f.session {
            _ = SessionRules.logSet(&s, exercise: 0, set: 0, value: LoggedSet(reps: 6), at: w.clock.now)
            _ = SessionRules.logSet(&s, exercise: 0, set: 1, value: LoggedSet(reps: 5), at: w.clock.now)
            s.rest = nil
            f.session = s
        }
        try await gravarSessao("execucao-treino-peso-corporal", w, f)
    }

    @Test("[RF-SAU-TREINO-013][RF-SAU-EXECUCAO-003] execucao-treino-superset")
    func execucaoSuperset() async throws {
        let w = await World()
        let f = try await sessaoPullover(w, current: 5)
        if var s = f.session {
            s.exercises[4].skipped = true
            for i in s.exercises[4].sets.indices { s.exercises[4].sets[i].done = false }
            _ = SessionRules.logSet(&s, exercise: 5, set: 0, value: LoggedSet(loadKg: 25, reps: 12), at: w.clock.now)
            // A primeira rodada do superset fechou: o Tríceps corda também tem 1 de 3 (lista lateral da r12).
            _ = SessionRules.logSet(&s, exercise: 6, set: 0, value: LoggedSet(loadKg: 20, reps: 12), at: w.clock.now)
            s.currentIndex = 5
            s.rest = nil
            f.session = s
        }
        try await gravarSessao("execucao-treino-superset", w, f)
    }

    @Test("[RF-SAU-EXECUCAO-005] execucao-treino-menu")
    func execucaoMenu() async throws {
        let w = await World()
        let f = try await sessaoPullover(w, logFirst: true)
        if var s = f.session { s.rest = nil; f.session = s }
        try await gravarSessao("execucao-treino-menu", w, f) { $0.sheet = .menu }
    }

    @Test("[RF-SAU-EXERCICIO-005] execucao-treino-historico")
    func execucaoHistorico() async throws {
        let w = await World()
        // As 6 últimas vezes no gráfico, como o protótipo; com a série 1 feita, não há indicação de carga.
        try await gravarSessao("execucao-treino-historico", w, try await sessaoPullover(w, logFirst: true, lastTimes: 6)) { $0.sheet = .history }
    }

    @Test("[RF-SAU-EXECUCAO-010] execucao-treino-dependente")
    func execucaoDependente() async throws {
        let w = await World()
        try await gravarSessao("execucao-treino-dependente", w, try await sessaoPullover(w, member: World.t, workout: "w-theo-a", current: 2, elapsed: 14 * 60 + 5))
    }

    @Test("[RF-SAU-EXECUCAO-009] execucao-treino-retomar")
    func execucaoRetomar() async throws {
        let w = await World()
        let f = try await sessaoPullover(w)
        // Começou hoje às 7:42 (9 de 21 séries) e ficou parada mais de 6 horas.
        w.clock.advance(6 * 3600)
        try await gravarSessao("execucao-treino-retomar", w, f)
    }

    @Test("[RF-SAU-EXECUCAO-001] execucao-treino-livre")
    func execucaoLivre() async throws {
        let w = await World()
        w.clock.advance(-12)
        let s = try await w.start(nil)
        w.clock.advance(12)
        let f = flow(w)
        f.session = s
        f.stack = [.session]
        try await gravarSessao("execucao-treino-livre", w, f)
    }

    @Test("[RF-SAU-EXECUCAO-005] execucao-treino-trocar-na-hora")
    func execucaoTrocarNaHora() async throws {
        let w = await World()
        // r12: a troca abre na série 2, com a 1 feita (Pullover 1 de 3), como os estados do descanso.
        let f = try await sessaoPullover(w, logFirst: true)
        if var s = f.session { s.rest = nil; f.session = s }
        try await gravarSessao("execucao-treino-trocar-na-hora", w, f) { await $0.openSwap() }
    }

    @Test("[RF-SAU-EXECUCAO-005] execucao-treino-trocar-busca")
    func execucaoTrocarBusca() async throws {
        let w = await World()
        let f = try await sessaoPullover(w, logFirst: true)
        if var s = f.session { s.rest = nil; f.session = s }
        try await gravarSessao("execucao-treino-trocar-busca", w, f) { m in
            await m.openSwap()
            m.swapSearching = true
            m.query = "supino"
            await m.search()
        }
    }

    @Test("[RF-SAU-EXECUCAO-005] C14 execucao-treino-trocar-busca-vazia")
    func execucaoTrocarBuscaVazia() async throws {
        let w = await World()
        let f = try await sessaoPullover(w)
        try await gravarSessao("execucao-treino-trocar-busca-vazia", w, f) { m in
            await m.openSwap()
            m.swapSearching = true
            // "supno" finds "supino": the search forgives a letter (ADR-0076).
            m.query = "trampolim"
            await m.search()
        }
    }

    @Test("[RF-SAU-EXECUCAO-005] C15 execucao-treino-trocar-busca-ja-no-treino")
    func execucaoTrocarBuscaJaNoTreino() async throws {
        let w = await World()
        await w.gateway.onlyFinds("one-arm-dumbbell-row", word: "unilateral")
        let f = try await sessaoPullover(w)
        try await gravarSessao("execucao-treino-trocar-busca-ja-no-treino", w, f) { m in
            await m.openSwap()
            m.swapSearching = true
            m.query = "remada unilateral"
            await m.search()
        }
    }

    @Test("[RF-SAU-EXECUCAO-005] C13 execucao-treino-trocar-busca-deitada")
    func execucaoTrocarBuscaDeitada() async throws {
        let w = await World()
        let f = try await sessaoPullover(w, logFirst: true)
        if var s = f.session { s.rest = nil; f.session = s }
        let m = SessionModel(useCases: w.uc, flow: f)
        await m.loadMembers()
        await m.openSwap()
        m.swapSearching = true
        m.query = "supino"
        await m.search()
        try await comTeclado { teclado in
            try await Captura.gravar("execucao-treino-trocar-busca-deitada", deitado: true, teclado: teclado) {
                SessionView(model: m, onExit: {}, onLibrary: { _ in }, onHistory: { _ in }, onDiscarded: {})
            }
        }
    }

    @Test("[RF-SAU-EXECUCAO-005] execucao-treino-adicionar-na-hora")
    func execucaoAdicionarNaHora() async throws {
        let w = await World()
        let f = try await sessaoPullover(w, logFirst: true)
        if var s = f.session { s.rest = nil; f.session = s }
        try await gravarSessao("execucao-treino-adicionar-na-hora", w, f) { m in
            m.openAdd()
            m.query = "encolhimento"
            await m.search()
        }
    }

    // MARK: ResumoTreino

    /// Puxar 1 inteiro (58 min, 21 séries, 6.748 kg), com a remada curvada trocada só hoje pela remada baixa no cabo (50 kg)
    /// e recordes no Pullover (14 × 14) e na barra fixa (7 repetições).
    private func resumo(_ w: World, done: Int = 7, empty: Bool = false, varias: Bool = false) async throws -> SummaryModel {
        w.clock.advance(-58 * 60)
        var s = try await w.start("w-pull1")
        w.clock.advance(58 * 60)
        if !empty {
            s.currentIndex = 1
            SessionRules.swap(&s, to: ex("seated-cable-row"), history: [])
            for e in 0..<done {
                for i in s.exercises[e].sets.indices {
                    var v = s.exercises[e].sets[i].value
                    if e == 0 { v = LoggedSet(reps: [6, 5, 7][i]) }
                    if e == 1 { v = LoggedSet(loadKg: 50, reps: [10, 10, 9][i]) }
                    if e == 2 { v = LoggedSet(loadKg: 22, reps: 10) }  // r12: 22 kg × 10 nas três, 1RM 29 kg
                    // Como na web: as cargas que somam os 6.748 kg do protótipo, atrás de "Ver os outros 3 exercícios".
                    if e == 4 { v = LoggedSet(loadKg: [56, 56, 60][i], reps: [12, 12, 10][i]) }
                    if e == 5 { v = LoggedSet(loadKg: [25, 26, 26][i], reps: [12, 10, 10][i]) }
                    if e == 3 { v = LoggedSet(loadKg: 14, reps: [14, 12, 12][i]) }
                    _ = SessionRules.logSet(&s, exercise: e, set: i, value: v, at: w.clock.now)
                }
            }
        }
        if varias {
            // As the web: two more sets of the pullover, and "Prancha" added at the end.
            for i in 3..<5 {
                SessionRules.addSet(&s, exercise: 3)
                _ = SessionRules.logSet(&s, exercise: 3, set: i, value: LoggedSet(loadKg: 14, reps: 12), at: w.clock.now)
            }
            SessionRules.go(&s, to: s.exercises.count - 1)
            SessionRules.addExercise(&s, ex("plank"), id: "added", history: [])
            for i in s.exercises[7].sets.indices { _ = SessionRules.logSet(&s, exercise: 7, set: i, at: w.clock.now) }
        }
        s.rest = nil
        s.endedAt = w.clock.now
        let f = flow(w)
        f.session = s
        f.sessionWorkout = await w.gateway.workout("w-pull1")
        f.stack = [.session, .summary]
        let m = SummaryModel(useCases: w.uc, flow: f)
        await m.load()
        return m
    }

    private func gravarResumo(_ id: String, _ m: SummaryModel) async throws {
        try await Captura.gravar(id) { SummaryView(model: m, onSaved: {}, onDiscarded: {}) }
    }

    @Test("[RF-SAU-EXECUCAO-007] resumo-treino-resumo")
    func resumoResumo() async throws {
        let w = await World()
        try await gravarResumo("resumo-treino-resumo", try await resumo(w))
    }

    @Test("[RF-SAU-EXECUCAO-008] C08 resumo-treino-varias-mudancas")
    func resumoVariasMudancas() async throws {
        let w = await World()
        try await gravarResumo("resumo-treino-varias-mudancas", try await resumo(w, varias: true))
    }

    @Test("[RF-SAU-EXECUCAO-007] resumo-treino-por-fazer")
    func resumoPorFazer() async throws {
        let w = await World()
        try await gravarResumo("resumo-treino-por-fazer", try await resumo(w, done: 6))
    }

    @Test("[RF-SAU-EXECUCAO-007] resumo-treino-corrigir")
    func resumoCorrigir() async throws {
        let w = await World()
        let m = try await resumo(w)
        // Série 1 do pullover com 16 já digitado, como o protótipo.
        m.editSet(try #require(m.flow.session?.exercises[3].id), 0)
        m.edit?.load = "16"
        try await gravarResumo("resumo-treino-corrigir", m)
    }

    @Test("[RF-SAU-EXECUCAO-007] resumo-treino-incompleto")
    func resumoIncompleto() async throws {
        let w = await World()
        let m = try await resumo(w, done: 6)
        #expect(await m.requestSave() == false)
        try await gravarResumo("resumo-treino-incompleto", m)
    }

    @Test("[RF-SAU-EXECUCAO-008] resumo-treino-descartar")
    func resumoDescartar() async throws {
        let w = await World()
        let m = try await resumo(w)
        m.dialog = .discard
        try await gravarResumo("resumo-treino-descartar", m)
    }

    @Test("[RF-SAU-EXECUCAO-007] resumo-treino-salvo")
    func resumoSalvo() async throws {
        let w = await World()
        let m = try await resumo(w)
        m.flow.flash = .saved(nextDay: 3, nextName: "Pernas 1")
        try await gravarResumo("resumo-treino-salvo", m)
    }

    @Test("[RF-SAU-EXECUCAO-009] resumo-treino-sem-rede")
    func resumoSemRede() async throws {
        let w = await World()
        let m = try await resumo(w)
        await w.gateway.setOffline(true)
        m.dialog = nil
        #expect(!(await m.save()) && m.savedOffline)
        try await gravarResumo("resumo-treino-sem-rede", m)
    }

    @Test("[RF-SAU-EXECUCAO-001][RF-SAU-EXECUCAO-007] resumo-treino-livre")
    func resumoLivre() async throws {
        let w = await World()
        let f = flow(w)
        f.session = try await sessaoLivre(w)
        f.stack = [.session, .summary]
        let m = SummaryModel(useCases: w.uc, flow: f)
        await m.load()
        // O estado mostra o momento depois de marcar "Salvar como treino novo" (padrão desmarcado).
        m.updateWorkout = true
        try await gravarResumo("resumo-treino-livre", m)
    }

    @Test("[RF-SAU-EXERCICIO-003] C03 resumo-treino-sem-grupo")
    func resumoSemGrupo() async throws {
        // Só a corrida criada pela família, sem grupo muscular: está na lista de exercícios, e o mapa fica sem cor.
        let w = await World()
        let corrida = try await w.uc.createCustomExercise(name: "Corrida na areia", primary: [], equipment: .other, logType: .duration,
                                                          stopwatch: true, createdBy: World.g)
        w.clock.advance(-24 * 60)
        var s = try await w.start(nil)
        w.clock.advance(24 * 60)
        SessionRules.addExercise(&s, corrida, id: "x1", history: [])
        _ = SessionRules.logSet(&s, exercise: 0, set: 0, value: LoggedSet(durationSeconds: 1_200), at: w.clock.now)
        s.rest = nil
        s.endedAt = w.clock.now
        let f = flow(w)
        f.session = s
        f.stack = [.session, .summary]
        let m = SummaryModel(useCases: w.uc, flow: f)
        await m.load()
        try await gravarResumo("resumo-treino-sem-grupo", m)
    }

    private func sessaoLivre(_ w: World) async throws -> WorkoutSession {
        // Treino livre de 24 min: supino inclinado com halteres (20 kg × 10, 10, 8) e crucifixo no cabo (15 kg × 12).
        w.clock.advance(-24 * 60)
        var s = try await w.start(nil)
        w.clock.advance(24 * 60)
        SessionRules.addExercise(&s, ex("incline-dumbbell-press"), id: "x1", history: [])
        SessionRules.addExercise(&s, ex("cable-crossover"), id: "x2", history: [])
        for (e, values) in [(0, [(20.0, 10), (20, 10), (20, 8)]), (1, [(15.0, 12), (15, 12), (15, 12)])] {
            for (i, v) in values.enumerated() {
                _ = SessionRules.logSet(&s, exercise: e, set: i, value: LoggedSet(loadKg: v.0, reps: v.1), at: w.clock.now)
            }
        }
        s.rest = nil
        s.endedAt = w.clock.now
        return s
    }

    /// Not a capture: the clock is read again every second on the real screen, which the model tests do not see (DIV-527).
    @Test("[RF-SAU-EXECUCAO-004] C09 Pausar o descanso, o relógio do treino segue na tela")
    func clockKeepsMovingOnScreen() async throws {
        let w = await World()
        var s = try await w.start("w-pull1")
        _ = SessionRules.logSet(&s, exercise: 0, set: 0, value: nil, at: w.clock.now)
        let f = flow(w)
        f.session = s; f.stack = [.session]
        let m = SessionModel(useCases: w.uc, flow: f)
        let window = UIWindow(frame: CGRect(x: 0, y: 0, width: 390, height: 844))
        window.rootViewController = UIHostingController(rootView: SessionView(model: m, onExit: {}, onLibrary: { _ in }, onHistory: { _ in }, onDiscarded: {}))
        window.isHidden = false
        defer { window.isHidden = true }
        // The top bar only: the workout name and its clock.
        func topBar() -> Data? {
            UIGraphicsImageRenderer(size: CGSize(width: 390, height: 120)).image { window.layer.render(in: $0.cgContext) }.pngData()
        }
        try await Task.sleep(for: .seconds(1.5))
        m.toggleRest()
        #expect(m.session?.rest?.isPaused == true)
        try await Task.sleep(for: .seconds(1.5))
        var last = topBar()
        for second in 1...4 {
            w.clock.advance(1)
            try await Task.sleep(for: .seconds(1.5))
            let now = topBar()
            #expect(now != last, "o relógio parou na tela na leitura \(second)")
            last = now
        }
    }

    @Test("[RF-SAU-EXECUCAO-007][RF-SAU-EXECUCAO-008] resumo-treino-sem-recorde")
    func resumoSemRecorde() async throws {
        let w = await World()
        try await gravarResumo("resumo-treino-sem-recorde", try await resumo(w, empty: true))
    }

    // MARK: Treino já salvo (RF-SAU-EXECUCAO-017)

    private func jaSalvo(_ w: World, _ s: WorkoutSession, livre: Bool = false) async throws -> SavedSummaryModel {
        let swaps = s.exercises.compactMap { e in e.swappedFrom.map { SavedChanges.Swap(from: $0.name(.ptBR), to: e.exercise.name(.ptBR)) } }
        let changes = livre ? nil : SavedChanges(swaps: swaps, loadsDiffer: true)
        await w.gateway.addSaved(savedSession(of: s, workoutName: livre ? nil : "Puxar 1", changes: changes, canSaveAsWorkout: livre,
                                               note: livre ? nil : "Dormi mal, o ombro incomodou na remada."))
        let m = SavedSummaryModel(sessionId: "s-saved", useCases: w.uc, flow: flow(w))
        await m.load()
        return m
    }

    private func gravarJaSalvo(_ id: String, _ m: SavedSummaryModel, tamanhos: [Captura.Tamanho] = Captura.Tamanho.allCases) async throws {
        try await Captura.gravar(id, tamanhos: tamanhos) { SavedSummaryView(model: m, onBack: {}) }
    }

    @Test("[RF-SAU-EXECUCAO-017] resumo-treino-ja-salvo")
    func resumoJaSalvo() async throws {
        let w = await World()
        try await gravarJaSalvo("resumo-treino-ja-salvo", try await jaSalvo(w, try #require(try await resumo(w).flow.session)))
    }

    @Test("[RF-SAU-EXECUCAO-017] resumo-treino-ja-salvo-marcado")
    func resumoJaSalvoMarcado() async throws {
        let w = await World()
        let m = try await jaSalvo(w, try #require(try await resumo(w).flow.session))
        m.updateWorkout = true
        try await gravarJaSalvo("resumo-treino-ja-salvo-marcado", m)
    }

    @Test("[RF-SAU-EXECUCAO-017] resumo-treino-ja-salvo-atualizado")
    func resumoJaSalvoAtualizado() async throws {
        let w = await World()
        let m = try await jaSalvo(w, try #require(try await resumo(w).flow.session))
        m.updateWorkout = true
        await m.take()
        // Só no celular, como no roteiro: levada a troca, a linha "Troca só de hoje" sai (como no web e no Android), e o
        // desenho largo ainda a mostra.
        try await gravarJaSalvo("resumo-treino-ja-salvo-atualizado", m, tamanhos: [.compact])
    }

    @Test("[RF-SAU-EXECUCAO-017] resumo-treino-ja-salvo-livre")
    func resumoJaSalvoLivre() async throws {
        let w = await World()
        let m = try await jaSalvo(w, try await sessaoLivre(w), livre: true)
        m.saveAsNew = true
        try await gravarJaSalvo("resumo-treino-ja-salvo-livre", m)
    }
}

/// Diálogo aberto pela tela, sobre a captura inteira (como a cobertura do app no aparelho).
private struct CamadaDeDialogo: View {
    let host: MfpDialogHost
    var body: some View { if let content = host.content { content } }
}

/// Renderiza uma tela (numa `NavigationStack`, como no app) com swift-snapshot-testing em cada tamanho e tema.
@MainActor
enum Captura {
    enum Tamanho: String, CaseIterable {
        case compact, medium, expanded, large
        /// Mesmas medidas do comparar-design.cjs; iPhone em compact e iPad (largura regular) nos demais. `large` está nas
        /// specs do iOS (app-ios.md das telas de Treinos): a gaveta com as seções no lugar do rail.
        var tela: CGSize {
            switch self {
            case .compact: CGSize(width: 390, height: 844)
            case .medium: CGSize(width: 673, height: 841)
            case .expanded: CGSize(width: 1024, height: 768)
            case .large: CGSize(width: 1440, height: 900)
            }
        }
        /// Sem área segura, como o Roborazzi no Android: a moldura do protótipo (390×844 etc.) é a área do app, sem barra
        /// de status nem de gestos. As capturas do aparelho (Maestro) mostram o app com as barras reais.
        var safeArea: UIEdgeInsets { .zero }
    }

    /// Destinos principais da moldura do app (RootView), na ordem padrão. Rótulos e glifos como em `AppText`/
    /// `DestinationAppearance` do alvo do app, que o pacote não enxerga.
    static let destinos: [MfpNavItem] = [
        MfpNavItem(id: "home", label: "Início", glyph: MfpGlyph.home),
        MfpNavItem(id: "nutrition", label: "Alimentação", glyph: MfpGlyph.food, module: .alimentacao),
        MfpNavItem(id: "health", label: "Saúde", glyph: MfpGlyph.health, module: .saude),
        MfpNavItem(id: "assistant", label: "Assistente", glyph: MfpGlyph.assistant, module: .assistente),
        MfpNavItem(id: "family", label: "Família", glyph: MfpGlyph.family),
    ]

    /// Moldura do app (RootView) em volta da tela: `destino` é a raiz de um destino principal (TabBar em `compact`, rail
    /// nos demais, como o teste de captura do Android faz com o MfpNavigationSuite); `detalhe` é uma tela empilhada no
    /// destino (sem TabBar no celular; o rail continua a partir de 600 pt); `nenhuma` são as telas de entrada.
    enum Moldura { case destino, detalhe, nenhuma }

    /// Seções de Saúde na gaveta, com Treinos em destaque (as quatro telas de Treinos).
    static let secoes: [MfpNavRail.Section] = [
        .init(id: "workouts", label: "Treinos", selected: true), .init(id: "goals", label: "Objetivos", selected: false),
        .init(id: "measurements", label: "Medidas", selected: false),
    ]

    /// `largo`: a tela em `expanded` quando ali ela é outra, já com o rail ao lado (não usado em Treinos).
    /// `deitado`: o celular deitado do protótipo, 800 x 360, gravado como `compact` e com o rail, que o app mostra a
    /// partir de 600 pt. `teclado`: o bloco que marca o lugar do teclado, por cima também do rail.
    static func gravar<V: View>(_ id: String, moldura: Moldura = .detalhe, largo: (() -> AnyView)? = nil, deitado: Bool = false, teclado: AnyView? = nil,
                                tamanhos todos: [Tamanho] = Tamanho.allCases, @ViewBuilder _ tela: () -> V) async throws {
        let tamanhos = deitado ? [Tamanho.compact] : todos
        let pasta = ProcessInfo.processInfo.environment["MFP_SNAPSHOTS_DIR"].map { URL(fileURLWithPath: $0) }
        if let pasta { try FileManager.default.createDirectory(at: pasta, withIntermediateDirectories: true) }
        for tamanho in tamanhos {
            for escuro in [false, true] {
                let traits = UITraitCollection { t in
                    t.horizontalSizeClass = tamanho == .compact ? .compact : .regular
                    t.verticalSizeClass = deitado ? .compact : .regular
                    t.userInterfaceIdiom = tamanho == .compact ? .phone : .pad
                    t.userInterfaceStyle = escuro ? .dark : .light
                    t.displayScale = 2
                    t.preferredContentSizeCategory = .large
                }
                let pilha = NavigationStack { tela() }
                let host = MfpDialogHost()
                let raiz = Group {
                    if moldura == .nenhuma || (moldura == .detalhe && tamanho == .compact && !deitado) {
                        pilha
                    } else if tamanho == .compact && !deitado {
                        VStack(spacing: 0) {
                            pilha
                            MfpTabBar(items: destinos, selected: "health", label: "", onSelect: { _ in })
                        }
                    } else {
                        HStack(alignment: .top, spacing: 0) {
                            // Gaveta em `large` (RF-APP-NAV-007): Treinos · Objetivos · Medidas abaixo de Saúde, Treinos em destaque.
                            MfpNavRail(items: destinos, selected: "health", expanded: tamanho == .large, label: "",
                                       sections: tamanho == .large ? secoes : [], onSelect: { _ in })
                            Group { if tamanho != .medium, let largo { largo() } else { pilha } }
                                .environment(\.mfpLeadingNavigationWidth, MfpNavRail.width(expanded: tamanho == .large))
                        }
                    }
                }
                    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .top)
                    .overlay { CamadaDeDialogo(host: host) }
                    .overlay(alignment: .bottom) { teclado }
                    .background(MfpColor.bgApp)
                    .tint(MfpColor.actionPrimaryBg)
                    .environment(\.locale, Locale(identifier: "pt_BR"))
                    .environment(\.mfpDialogHost, host)
                let vc = UIHostingController(rootView: raiz)
                let config = ViewImageConfig(safeArea: tamanho.safeArea, size: deitado ? CGSize(width: 800, height: 360) : tamanho.tela, traits: traits)
                // A primeira renderização de cada teste pega a tela no meio da entrada (snackbar, folha): renderiza uma
                // vez para aquecer e grava a segunda.
                var imagem = UIImage()
                for _ in 0..<(tamanho == .compact && !escuro ? 2 : 1) {
                    imagem = await withCheckedContinuation { (c: CheckedContinuation<UIImage, Never>) in
                        Snapshotting<UIViewController, UIImage>.image(on: config, traits: traits).snapshot(vc).run { c.resume(returning: $0) }
                    }
                }
                let nome = "ios-\(id)-\(tamanho.rawValue)" + (escuro ? "-escuro" : "") + ".png"
                let png = try #require(imagem.pngData())
                #expect(imagem.size.width > 0)
                if let pasta { try png.write(to: pasta.appendingPathComponent(nome)) }
            }
        }
    }
}
#endif
