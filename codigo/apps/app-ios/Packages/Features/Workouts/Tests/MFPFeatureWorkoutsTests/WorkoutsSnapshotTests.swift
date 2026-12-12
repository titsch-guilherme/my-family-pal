#if canImport(UIKit)
import Foundation
import MFPDesignSystem
import SnapshotTesting
import SwiftUI
import Testing
import UIKit
@testable import MFPFeatureWorkouts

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
        m.tab = tab
        await prepare(m)
        return m
    }

    private func gravarPlano(_ id: String, _ m: TrainingModel) async throws {
        try await Captura.gravar(id, moldura: .destino) { TrainingView(model: m, sectionNav: secoes()) }
    }

    /// Sessão do Puxar 1 em andamento há 32:14, no Pullover (exercício 4 de 7), com os três primeiros feitos.
    private func sessaoPullover(_ w: World, member: String = World.g, workout: String = "w-pull1", current: Int = 3,
                                logFirst: Bool = false) async throws -> WorkoutsFlow {
        w.clock.advance(-(32 * 60 + 14))
        var s = try await w.start(workout, member: member)
        w.clock.advance(32 * 60 + 14)
        for e in 0..<current {
            for i in s.exercises[e].sets.indices { _ = SessionRules.logSet(&s, exercise: e, set: i, value: nil, at: w.clock.now) }
        }
        s.rest = nil
        s.currentIndex = current
        if logFirst {
            _ = SessionRules.logSet(&s, exercise: current, set: 0, value: LoggedSet(loadKg: 14, reps: 14), at: w.clock.now.addingTimeInterval(-2))
        }
        s.lastActivityAt = w.clock.now
        await w.store.save(s)
        let f = flow(w, member: member)
        f.session = s
        f.sessionWorkout = await w.gateway.workout(workout)
        f.stack = [.session]
        return f
    }

    private func gravarSessao(_ id: String, _ w: World, _ f: WorkoutsFlow, prepare: (SessionModel) async -> Void = { _ in }) async throws {
        let m = SessionModel(useCases: w.uc, flow: f)
        await m.loadMembers()
        await prepare(m)
        try await Captura.gravar(id) { SessionView(model: m, onExit: {}, onLibrary: { _ in }, onHistory: { _ in }, onDiscarded: {}) }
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

    @Test("[RF-SAU-TREINO-011][RF-SAU-TREINO-015] treinos-plano-series")
    func planoSeries() async throws {
        let w = await World()
        // As séries que o protótipo mostra na folha: 140 × 12, 150 × 12 e 150 × 10.
        var legs = await w.workout("w-legs1")
        legs.items[1].sets = [SetTarget(reps: 12, loadKg: 140), SetTarget(reps: 12, loadKg: 150), SetTarget(reps: 10, loadKg: 150)]
        try await w.gateway.saveWorkout(legs)
        let m = await plano(w, tab: .day(2)) { $0.sheet = .sets(itemId: "w-legs1-1") }
        try await gravarPlano("treinos-plano-series", m)
    }

    @Test("[RF-SAU-TREINO-014] treinos-plano-trocar")
    func planoTrocar() async throws {
        let w = await World()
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
        let m = await plano(w) { _ = await $0.start() }
        try await gravarPlano("treinos-plano-sessao-aberta", m)
    }

    @Test("[RF-SAU-TREINO-001][RF-SAU-TREINO-003][RF-SAU-EXECUCAO-001] treinos-plano-vazio")
    func planoVazio() async throws {
        let w = await World(seed: .empty)
        try await gravarPlano("treinos-plano-vazio", await plano(w))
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

    private func gravarBiblioteca(_ id: String, _ m: LibraryModel, _ t: TrainingModel) async throws {
        try await Captura.gravar(id) { LibraryView(model: m, training: t, onBack: {}, onOpen: { _ in }, onDone: {}) }
    }

    @Test("[RF-SAU-EXERCICIO-001][RF-SAU-TREINO-003] biblioteca-exercicios-lista")
    func bibliotecaLista() async throws {
        let w = await World()
        let (m, t) = await biblioteca(w, .addToDay(position: 2), query: "remada") { m in
            m.toggle("one-arm-dumbbell-row"); m.toggle("dumbbell-pullover")
        }
        try await gravarBiblioteca("biblioteca-exercicios-lista", m, t)
    }

    @Test("[RF-SAU-EXERCICIO-001] biblioteca-exercicios-filtro")
    func bibliotecaFiltro() async throws {
        let w = await World()
        let (m, t) = await biblioteca(w, .addToDay(position: 2), query: "remada") { m in
            m.toggle("one-arm-dumbbell-row"); m.toggle("dumbbell-pullover")
            await m.toggle(region: .back)
            await m.toggle(equipment: .dumbbellPair)
        }
        try await gravarBiblioteca("biblioteca-exercicios-filtro", m, t)
    }

    @Test("[RF-SAU-TREINO-014] biblioteca-exercicios-trocar")
    func bibliotecaTrocar() async throws {
        let w = await World()
        let (m, t) = await biblioteca(w, .swap(position: 1, itemId: "w-pull1-1", exerciseId: "barbell-bent-over-row"))
        try await gravarBiblioteca("biblioteca-exercicios-trocar", m, t)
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
        let (m, t) = await biblioteca(w, .addToDay(position: 2), query: "Subida no caixote com mochila") { $0.creating = true }
        try await Captura.gravar("biblioteca-exercicios-criar") {
            LibraryView(model: m, training: t, onBack: {}, onOpen: { _ in }, onDone: {}, draftName: "Subida no caixote com mochila")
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

    @Test("[RF-SAU-EXERCICIO-005][RF-SAU-EXERCICIO-006] biblioteca-exercicios-historico")
    func bibliotecaHistorico() async throws {
        let w = await World()
        let m = ExerciseModel(exerciseId: "dumbbell-pullover", useCases: w.uc, flow: flow(w))
        await m.refresh()
        try await Captura.gravar("biblioteca-exercicios-historico") { ExerciseView(model: m, history: true, onBack: {}) }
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
        try await gravarSessao("execucao-treino-permissao", w, try await sessaoPullover(w)) {
            // Como no app: a pergunta vem logo depois de registrar a primeira série (o aviso cita a série 2).
            $0.logCurrentSet()
            await $0.askPermissionIfNeeded()
        }
    }

    @Test("[RF-SAU-EXECUCAO-004][RF-SAU-EXERCICIO-006] execucao-treino-descanso")
    func execucaoDescanso() async throws {
        let w = await World()
        try await gravarSessao("execucao-treino-descanso", w, try await sessaoPullover(w, logFirst: true))
    }

    @Test("[RF-SAU-EXECUCAO-004] execucao-treino-descanso-fim")
    func execucaoDescansoFim() async throws {
        let w = await World()
        let f = try await sessaoPullover(w, logFirst: true)
        w.clock.advance(90)
        try await gravarSessao("execucao-treino-descanso-fim", w, f)
    }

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
        try await gravarSessao("execucao-treino-historico", w, try await sessaoPullover(w, logFirst: true)) { $0.sheet = .history }
    }

    @Test("[RF-SAU-EXECUCAO-010] execucao-treino-dependente")
    func execucaoDependente() async throws {
        let w = await World()
        // O estado do protótipo: o "Corpo todo A" do Theo com os sete exercícios mostrados (os de puxar), no Pullover com
        // halter de 14 kg por halter (exercício 4 de 7).
        var theo = await w.workout("w-theo-a")
        theo.items = await w.workout("w-pull1").items.enumerated().map { i, it in
            WorkoutItem(id: "w-theo-a-\(i)", exercise: it.exercise,
                        sets: it.exercise.id == "dumbbell-pullover" ? Array(repeating: SetTarget(reps: 12, loadKg: 14), count: 3) : it.sets,
                        restSeconds: it.restSeconds, supersetId: it.supersetId)
        }
        try await w.gateway.saveWorkout(theo)
        try await gravarSessao("execucao-treino-dependente", w, try await sessaoPullover(w, member: World.t, workout: "w-theo-a", current: 3))
    }

    @Test("[RF-SAU-EXECUCAO-009] execucao-treino-retomar")
    func execucaoRetomar() async throws {
        let w = await World()
        let f = try await sessaoPullover(w)
        if var s = f.session {
            s.lastActivityAt = at(12, 7, 19, 10)
            s.startedAt = s.lastActivityAt.addingTimeInterval(-(32 * 60 + 14))
            f.session = s
            await w.store.save(s)
        }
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

    // MARK: ResumoTreino

    /// Puxar 1 inteiro (58 min), com a remada curvada trocada pela unilateral, recordes no Pullover e na barra.
    private func resumo(_ w: World, done: Int = 7, empty: Bool = false) async throws -> SummaryModel {
        w.clock.advance(-58 * 60)
        var s = try await w.start("w-pull1")
        w.clock.advance(58 * 60)
        if !empty {
            let row = ex("one-arm-dumbbell-row")
            s.currentIndex = 1
            SessionRules.swap(&s, to: row, history: [])
            // Como no protótipo: 3 séries na remada unilateral de hoje.
            s.exercises[1].sets.removeLast()
            for e in 0..<done {
                for i in s.exercises[e].sets.indices {
                    var v = s.exercises[e].sets[i].value
                    if e == 0 { v = LoggedSet(reps: [6, 5, 7, 5][i]) }
                    if e == 1 { v = LoggedSet(loadKg: 26, reps: [10, 10, 9, 9][i]) }
                    if e == 3 { v = LoggedSet(loadKg: 14, reps: [14, 12, 12][i]) }
                    _ = SessionRules.logSet(&s, exercise: e, set: i, value: v, at: w.clock.now)
                }
            }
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

    @Test("[RF-SAU-EXECUCAO-007] resumo-treino-incompleto")
    func resumoIncompleto() async throws {
        let w = await World()
        let m = try await resumo(w, done: 5)
        m.onAppear()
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
        m.flow.session?.pendingOptions = SaveOptions()
        try await gravarResumo("resumo-treino-sem-rede", m)
    }

    @Test("[RF-SAU-EXECUCAO-007][RF-SAU-EXECUCAO-008] resumo-treino-sem-recorde")
    func resumoSemRecorde() async throws {
        let w = await World()
        try await gravarResumo("resumo-treino-sem-recorde", try await resumo(w, empty: true))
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
        case compact, medium, expanded
        /// Mesmas medidas do comparar-design.cjs; iPhone em compact e iPad (largura regular) nos demais.
        var tela: CGSize {
            switch self {
            case .compact: CGSize(width: 390, height: 844)
            case .medium: CGSize(width: 673, height: 841)
            case .expanded: CGSize(width: 1024, height: 768)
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

    /// `largo`: a tela em `expanded` quando ali ela é outra, já com o rail ao lado (não usado em Treinos).
    static func gravar<V: View>(_ id: String, moldura: Moldura = .detalhe, largo: (() -> AnyView)? = nil,
                                @ViewBuilder _ tela: () -> V) async throws {
        let pasta = ProcessInfo.processInfo.environment["MFP_SNAPSHOTS_DIR"].map { URL(fileURLWithPath: $0) }
        if let pasta { try FileManager.default.createDirectory(at: pasta, withIntermediateDirectories: true) }
        for tamanho in Tamanho.allCases {
            for escuro in [false, true] {
                let traits = UITraitCollection { t in
                    t.horizontalSizeClass = tamanho == .compact ? .compact : .regular
                    t.verticalSizeClass = .regular
                    t.userInterfaceIdiom = tamanho == .compact ? .phone : .pad
                    t.userInterfaceStyle = escuro ? .dark : .light
                    t.displayScale = 2
                    t.preferredContentSizeCategory = .large
                }
                let pilha = NavigationStack { tela() }
                let host = MfpDialogHost()
                let raiz = Group {
                    if moldura == .nenhuma || (moldura == .detalhe && tamanho == .compact) {
                        pilha
                    } else if tamanho == .compact {
                        VStack(spacing: 0) {
                            pilha
                            MfpTabBar(items: destinos, selected: "health", label: "", onSelect: { _ in })
                        }
                    } else {
                        HStack(spacing: 0) {
                            MfpNavRail(items: destinos, selected: "health", expanded: false, label: "", onSelect: { _ in })
                            if tamanho == .expanded, let largo { largo() } else { pilha }
                        }
                    }
                }
                    .overlay { CamadaDeDialogo(host: host) }
                    .background(MfpColor.bgApp)
                    .tint(MfpColor.actionPrimaryBg)
                    .environment(\.locale, Locale(identifier: "pt_BR"))
                    .environment(\.mfpDialogHost, host)
                let vc = UIHostingController(rootView: raiz)
                let config = ViewImageConfig(safeArea: tamanho.safeArea, size: tamanho.tela, traits: traits)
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
