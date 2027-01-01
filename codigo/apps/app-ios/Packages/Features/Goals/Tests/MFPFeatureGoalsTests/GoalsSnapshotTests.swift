#if canImport(UIKit)
import Foundation
import MFPDesignSystem
import SnapshotTesting
import SwiftUI
import Testing
import UIKit
@testable import MFPFeatureGoals
@testable import MFPFeatureGoalsFakes

/// Testes de captura nativos de Objetivos, Progresso (Medidas) e Avaliação corporal no iOS (ADR-0044): cada estado do
/// `roteiro-de-captura.json` (plataforma `ios`) com o serviço em memória semeado como os protótipos (Guilherme, Marina e
/// o dependente Theo; "hoje" = 10 de dezembro), nos tamanhos compact, medium, expanded e large, claro e escuro. Grava
/// `ios-<id>-<tamanho>[-escuro].png` em `MFP_SNAPSHOTS_DIR`. Rodam no simulador: `scripts/snapshots.sh` com
/// `MFP_SNAPSHOT_PACKAGES=Goals`.
@MainActor @Suite(.serialized) struct GoalsSnapshotTests {
    private typealias F = FakeGoalsGateway

    init() {
        T.portuguese = true
        GFmt.timeZone = TimeZone(identifier: "UTC")!
    }

    // MARK: Montagem

    private func secoes(_ i: Int) -> AnyView {
        AnyView(MfpSectionNav(label: T.navigationHealthSections,
                              sections: [(T.navWorkoutsSection, i == 0), (T.goalsTitle, i == 1), (T.navMeasurements, i == 2)], onSelect: { _ in }))
    }

    private func lista(_ w: World, member: String? = nil, status: GoalStatus = .active, prompt: Bool = false,
                       flash: GoalsFlashEvent? = nil) async -> GoalsListModel {
        let m = GoalsListModel(useCases: w.useCases, session: GoalsSession(memberId: member))
        await m.refresh()
        if !prompt { m.skipReachedPrompt() }
        m.status = status
        m.session.flash = flash
        return m
    }

    private func gravarLista(_ id: String, _ m: GoalsListModel) async throws {
        // A tela consome o aviso pendente ao abrir: cada tamanho capturado o recebe de novo.
        let flash = m.session.flash
        try await Captura.gravar(id, moldura: .destino) {
            let _ = { m.session.flash = flash }()
            GoalsListView(model: m, sectionNav: secoes(1))
        }
    }

    private func formulario(_ w: World, editing: String? = nil, prepare: (GoalFormModel) -> Void = { _ in }) async throws -> GoalFormModel {
        var goal: Goal?
        if let editing { goal = try await w.goal(editing) }
        let m = GoalFormModel(useCases: w.useCases, session: GoalsSession(), editing: goal)
        await m.refresh()
        prepare(m)
        return m
    }

    private func gravarFormulario(_ id: String, _ m: GoalFormModel) async throws {
        try await Captura.gravar(id) { GoalFormView(model: m, sectionNav: secoes(1)) }
    }

    private func progresso(_ w: World, _ subject: ProgressModel.Subject, member: String? = nil,
                           prepare: (ProgressModel) async -> Void = { _ in }) async -> ProgressModel {
        let m = ProgressModel(useCases: w.useCases, session: GoalsSession(memberId: member), subject: subject)
        await m.refresh()
        await prepare(m)
        return m
    }

    private func gravarProgresso(_ id: String, _ m: ProgressModel, secao: Int = 1) async throws {
        let flash = m.session.flash
        try await Captura.gravar(id, secao: secao) {
            let _ = { m.session.flash = flash }()
            ProgressDetailView(model: m, sectionNav: secoes(secao))
        }
    }

    private func avaliacao(_ w: World, member: String? = nil, saved: String? = nil,
                           prepare: (AssessmentModel) -> Void = { _ in }) async throws -> AssessmentModel {
        var a: BodyAssessment?
        if let saved { a = try #require(try await w.load(member).assessments.first { $0.assessmentId == saved }) }
        let m = AssessmentModel(useCases: w.useCases, session: GoalsSession(memberId: member), saved: a)
        await m.refresh()
        prepare(m)
        return m
    }

    private func dobras3(_ m: AssessmentModel, abdominal: String = "22,5") {
        m.choice = MeasureCatalog.jp3Male
        m.step = .values
        m.texts = ["skinfold-chest": "12,0", "skinfold-abdominal": abdominal, "skinfold-thigh": "15,0"]
    }

    // MARK: Objetivos

    @Test("[RF-SAU-OBJETIVO-001] objetivos-lista")
    func objetivosLista() async throws { try await gravarLista("objetivos-lista", await lista(World())) }

    /// O cartão que o app põe acima da navegação, com os textos do protótipo; aqui, sobre o rodapé de Objetivos.
    @Test("[RF-SAU-EXECUCAO-015] C08 objetivos-aviso-com-treino")
    func objetivosAvisoComTreino() async throws { try await gravarTreino("objetivos-aviso-com-treino", time: "12:04", style: .running, flash: .goalArchived) }

    private func gravarTreino(_ id: String, time: String, style: MfpSessionBarStyle, flash: GoalsFlashEvent? = nil,
                              letra: UIContentSizeCategory = .large) async throws {
        let m = await lista(World())
        try await Captura.gravar(id, moldura: .destino, letra: letra) {
            let _ = { m.session.flash = flash }()
            GoalsListView(model: m, sectionNav: secoes(1))
                .environment(\.mfpAboveNavigation, AnyView(MfpSessionBar(title: "Puxar 1", time: time, meta: "Exercício 3 de 7",
                                                                         actionTitle: "Continuar", label: "Treino em andamento", style: style) {}))
        }
    }

    @Test("[RF-SAU-EXECUCAO-015] C01 C05 objetivos-treino-em-andamento")
    func objetivosTreinoEmAndamento() async throws { try await gravarTreino("objetivos-treino-em-andamento", time: "12:04", style: .running) }

    @Test("[RF-SAU-EXECUCAO-015] C03 objetivos-treino-descanso")
    func objetivosTreinoDescanso() async throws { try await gravarTreino("objetivos-treino-descanso", time: "Descanso 0:45", style: .rest) }

    @Test("[RF-SAU-EXECUCAO-015] C09 objetivos-treino-letra-grande")
    func objetivosTreinoLetraGrande() async throws {
        try await gravarTreino("objetivos-treino-letra-grande", time: "Descanso 0:45", style: .rest, letra: .accessibilityExtraLarge)
    }

    @Test("[RF-SAU-OBJETIVO-001] objetivos-vazio")
    func objetivosVazio() async throws { try await gravarLista("objetivos-vazio", await lista(World(), member: F.marina)) }

    @Test("[RF-SAU-OBJETIVO-001] objetivos-outro-adulto")
    func objetivosOutroAdulto() async throws {
        try await gravarLista("objetivos-outro-adulto", await lista(World(viewer: F.marina), member: F.guilherme))
    }

    @Test("[RF-SAU-OBJETIVO-007] objetivos-dependente-proprio")
    func objetivosDependenteProprio() async throws {
        try await gravarLista("objetivos-dependente-proprio", await lista(World(viewer: F.theo)))
    }

    @Test("[RF-SAU-OBJETIVO-002] objetivos-criar-tipo")
    func objetivosCriarTipo() async throws {
        try await gravarFormulario("objetivos-criar-tipo", try await formulario(World()) { $0.type = .bodyWeight })
    }

    @Test("[RF-SAU-OBJETIVO-002] objetivos-criar-medida")
    func objetivosCriarMedida() async throws {
        let m = try await formulario(World()) {
            $0.type = .bodyMeasure
            $0.step = .measure
            $0.measureId = "circumference-waist"
        }
        try await gravarFormulario("objetivos-criar-medida", m)
    }

    @Test("[RF-SAU-OBJETIVO-002] objetivos-criar-valores")
    func objetivosCriarValores() async throws {
        let m = try await formulario(World(seed: .waistWithoutGoal)) {
            $0.type = .bodyMeasure
            $0.measureId = "circumference-waist"
            $0.step = .values
            $0.initialText = "90,5"
            $0.targetText = "86"
            $0.deadline = Day(2027, 2, 28)
            $0.title = "Reduzir a cintura para 86 cm"
        }
        try await gravarFormulario("objetivos-criar-valores", m)
    }

    @Test("[RF-SAU-OBJETIVO-002] objetivos-criado")
    func objetivosCriado() async throws {
        try await gravarLista("objetivos-criado", await lista(World(), flash: .goalCreated("Reduzir a cintura para 86 cm")))
    }

    @Test("[RF-SAU-OBJETIVO-005] C02 objetivos-arquivado")
    func objetivosArquivado() async throws {
        try await gravarLista("objetivos-arquivado", await lista(World(), flash: .goalArchived))
    }

    @Test("[RF-SAU-OBJETIVO-005] objetivos-alvo-atingido")
    func objetivosAlvoAtingido() async throws { try await gravarLista("objetivos-alvo-atingido", await lista(World(), prompt: true)) }

    @Test("[RF-SAU-OBJETIVO-004] objetivos-acoes")
    func objetivosAcoes() async throws {
        let w = World()
        let m = await lista(w)
        m.actionsFor = try await w.goal(F.weightGoal)
        try await gravarLista("objetivos-acoes", m)
    }

    @Test("[RF-SAU-OBJETIVO-004] objetivos-editar")
    func objetivosEditar() async throws {
        try await gravarFormulario("objetivos-editar", try await formulario(World(), editing: F.weightGoal))
    }

    @Test("[RF-SAU-OBJETIVO-004] C03 objetivos-editar-descartar")
    func objetivosEditarDescartar() async throws {
        let m = try await formulario(World(), editing: F.weightGoal) { $0.askingToDiscard = true }
        try await Captura.gravar("objetivos-editar-descartar") {
            GoalFormView(model: m, sectionNav: secoes(1))
                .environment(\.mfpSheetTexts, MfpSheetTexts(discardTitle: "Descartar o que você mudou?", keepEditing: "Continuar editando", discard: "Descartar"))
        }
    }

    @Test("[RF-SAU-OBJETIVO-001][RF-SAU-OBJETIVO-005] objetivos-concluidos")
    func objetivosConcluidos() async throws { try await gravarLista("objetivos-concluidos", await lista(World(), status: .completed)) }

    @Test("[RF-SAU-OBJETIVO-001] objetivos-arquivados")
    func objetivosArquivados() async throws { try await gravarLista("objetivos-arquivados", await lista(World(), status: .archived)) }

    @Test("[RF-SAU-OBJETIVO-006] objetivos-excluir")
    func objetivosExcluir() async throws {
        let w = World()
        let m = await lista(w)
        m.deleting = try await w.goal(F.weightGoal)
        try await gravarLista("objetivos-excluir", m)
    }

    @Test("[RF-SAU-OBJETIVO-006] objetivos-excluir-simples")
    func objetivosExcluirSimples() async throws {
        // A cintura só tem o registro de partida: confirmação simples (RF-SAU-OBJETIVO-006 C02).
        let w = World()
        let m = await lista(w)
        m.deleting = try await w.goal(F.waistGoal)
        try await gravarLista("objetivos-excluir-simples", m)
    }

    @Test("[RF-SAU-OBJETIVO-007] objetivos-dependente")
    func objetivosDependente() async throws { try await gravarLista("objetivos-dependente", await lista(World(), member: F.theo)) }

    @Test("[RF-SAU-OBJETIVO-007] objetivos-aviso-dependente")
    func objetivosAvisoDependente() async throws {
        let m = await lista(World(), member: F.theo)
        m.healthNotice = true
        try await gravarLista("objetivos-aviso-dependente", m)
    }

    // MARK: Progresso

    @Test("[RF-SAU-PROGRESSO-002][RF-SAU-PROGRESSO-005] progresso-medidas")
    func progressoMedidas() async throws {
        let m = MeasuresModel(useCases: World().useCases, session: GoalsSession())
        await m.refresh()
        try await Captura.gravar("progresso-medidas", moldura: .destino, secao: 2) { MeasuresView(model: m, sectionNav: secoes(2)) }
    }

    @Test("[RF-SAU-OBJETIVO-003][RF-SAU-PROGRESSO-002] progresso-objetivo")
    func progressoObjetivo() async throws { try await gravarProgresso("progresso-objetivo", await progresso(World(), .goal(F.weightGoal))) }

    @Test("[RF-SAU-OBJETIVO-003][RF-SAU-PROGRESSO-002] progresso-foco")
    func progressoFoco() async throws {
        try await gravarProgresso("progresso-foco", await progresso(World(), .goal(F.weightGoal)) { $0.focus = 4 })
    }

    @Test("[RF-SAU-OBJETIVO-003][RF-SAU-PROGRESSO-002] progresso-tabela")
    func progressoTabela() async throws {
        try await gravarProgresso("progresso-tabela", await progresso(World(), .goal(F.weightGoal)) { $0.showTable = true })
    }

    @Test("[RF-SAU-PROGRESSO-002] progresso-um-registro")
    func progressoUmRegistro() async throws {
        try await gravarProgresso("progresso-um-registro", await progresso(World(seed: .singleEntry), .goal(F.weightGoal)))
    }

    @Test("[RF-SAU-PROGRESSO-001] progresso-registrar")
    func progressoRegistrar() async throws {
        let m = await progresso(World(), .goal(F.weightGoal)) {
            $0.openNew()
            $0.form?.valueText = "80,9"
        }
        try await gravarProgresso("progresso-registrar", m)
    }

    @Test("[RF-SAU-PROGRESSO-001] progresso-registrado")
    func progressoRegistrado() async throws {
        let m = await progresso(World(), .goal(F.weightGoal)) {
            $0.openNew()
            $0.form?.valueText = "80,9"
            _ = await $0.saveForm()
        }
        try await gravarProgresso("progresso-registrado", m)
    }

    @Test("[RF-SAU-PROGRESSO-001] progresso-erro")
    func progressoErro() async throws {
        let m = await progresso(World(), .goal(F.weightGoal)) {
            $0.openNew()
            $0.form?.valueText = "0"
            $0.form?.date = World.today.adding(days: 3)
        }
        try await gravarProgresso("progresso-erro", m)
    }

    @Test("[RF-SAU-PROGRESSO-003] progresso-registro")
    func progressoRegistro() async throws {
        let m = await progresso(World(), .goal(F.weightGoal)) { p in
            if let e = p.history.first(where: { $0.entryId == F.marinaEntry }) { p.openEdit(e) }
        }
        try await gravarProgresso("progresso-registro", m)
    }

    @Test("[RF-SAU-PROGRESSO-003] progresso-partida")
    func progressoPartida() async throws {
        let m = await progresso(World(), .goal(F.weightGoal)) { p in
            if let e = p.history.first(where: { $0.entryId == F.initialWeightEntry }) { p.openEdit(e) }
        }
        try await gravarProgresso("progresso-partida", m)
    }

    @Test("[RF-SAU-PROGRESSO-004] progresso-excluir")
    func progressoExcluir() async throws {
        let m = await progresso(World(), .goal(F.weightGoal)) { p in p.deleting = p.history.first { $0.entryId == F.marinaEntry } }
        try await gravarProgresso("progresso-excluir", m)
    }

    @Test("[RF-SAU-PROGRESSO-005] progresso-sem-objetivo")
    func progressoSemObjetivo() async throws {
        let m = await progresso(World(seed: .waistWithoutGoal), .measure(.catalog("circumference-waist")))
        try await gravarProgresso("progresso-sem-objetivo", m, secao: 2)
    }

    @Test("[RF-SAU-PROGRESSO-006] progresso-dependente")
    func progressoDependente() async throws {
        try await gravarProgresso("progresso-dependente", await progresso(World(), .goal(F.theoGoal), member: F.theo))
    }

    @Test("[RF-SAU-PROGRESSO-006] progresso-dependente-conta")
    func progressoDependenteConta() async throws {
        try await gravarProgresso("progresso-dependente-conta", await progresso(World(viewer: F.theo), .goal(F.theoGoal), member: F.theo))
    }

    @Test("[RF-SAU-OBJETIVO-004][RF-SAU-OBJETIVO-007] progresso-acoes-dependente")
    func progressoAcoesDependente() async throws {
        let m = await progresso(World(), .goal(F.theoGoal), member: F.theo) { $0.actionsFor = $0.goal }
        #expect(m.actionsFor != nil)
        try await gravarProgresso("progresso-acoes-dependente", m)
    }

    // MARK: Avaliação corporal

    @Test("[RF-SAU-PROGRESSO-007] avaliacao-corporal-protocolo")
    func avaliacaoProtocolo() async throws {
        let m = try await avaliacao(World()) { $0.choice = MeasureCatalog.jp3Male }
        try await Captura.gravar("avaliacao-corporal-protocolo", secao: 2) { AssessmentView(model: m) }
    }

    @Test("[RF-SAU-PROGRESSO-007] avaliacao-corporal-dobras3")
    func avaliacaoDobras3() async throws {
        let m = try await avaliacao(World()) { dobras3($0) }
        try await Captura.gravar("avaliacao-corporal-dobras3", secao: 2) { AssessmentView(model: m) }
    }

    @Test("[RF-SAU-PROGRESSO-007] avaliacao-corporal-erro-faixa")
    func avaliacaoErroFaixa() async throws {
        let m = try await avaliacao(World()) { dobras3($0, abdominal: "95") }
        try await Captura.gravar("avaliacao-corporal-erro-faixa", secao: 2) { AssessmentView(model: m) }
    }

    @Test("[RF-SAU-PROGRESSO-008] avaliacao-corporal-perfil")
    func avaliacaoPerfil() async throws {
        let m = try await avaliacao(World()) {
            dobras3($0)
            $0.step = .profile
            // C03: the stored profile (male, 14/03/1996) shown to check or change.
            $0.sex = .male
            $0.birthDate = Day(1996, 3, 14)
        }
        try await Captura.gravar("avaliacao-corporal-perfil", secao: 2) { AssessmentView(model: m) }
    }

    @Test("[RF-SAU-PROGRESSO-007] avaliacao-corporal-confirmar")
    func avaliacaoConfirmar() async throws {
        let m = try await avaliacao(World()) { dobras3($0) }
        try await Captura.gravar("avaliacao-corporal-confirmar", secao: 2) { AssessmentView(model: m, confirming: true) }
    }

    @Test("[RF-SAU-PROGRESSO-008] avaliacao-corporal-resultado")
    func avaliacaoResultado() async throws {
        let m = try await avaliacao(World(), saved: F.assessment1210)
        try await Captura.gravar("avaliacao-corporal-resultado", secao: 2) { AssessmentView(model: m) }
    }

    @Test("[RF-SAU-PROGRESSO-007] avaliacao-corporal-circunferencias")
    func avaliacaoCircunferencias() async throws {
        let m = try await avaliacao(World()) {
            $0.choice = MeasureCatalog.circumferencesFull
            $0.step = .values
            $0.texts = ["circumference-neck": "39,0", "circumference-shoulders": "118,0", "circumference-chest": "101,5",
                        "circumference-waist": "90,5", "circumference-abdomen": "93,0", "circumference-hips": "100,0",
                        "circumference-arm-relaxed-right": "34,5", "circumference-arm-relaxed-left": "34,0",
                        "circumference-arm-flexed-right": "38,0", "circumference-arm-flexed-left": "37,5",
                        "circumference-thigh-right": "58,5", "circumference-thigh-left": "58,0"]
        }
        try await Captura.gravar("avaliacao-corporal-circunferencias", secao: 2) { AssessmentView(model: m) }
    }

    @Test("[RF-SAU-PROGRESSO-007][RF-SAU-PROGRESSO-008] avaliacao-corporal-dependente")
    func avaliacaoDependente() async throws {
        let m = try await avaliacao(World(), member: F.theo) {
            $0.choice = AssessmentModel.free
            $0.freeMeasures = ["circumference-waist", "circumference-arm-relaxed-right"]
            $0.step = .values
            $0.texts = ["circumference-waist": "62,0", "circumference-arm-relaxed-right": "22,5"]
        }
        try await Captura.gravar("avaliacao-corporal-dependente", secao: 2) { AssessmentView(model: m) }
    }

    @Test("[RF-SAU-PROGRESSO-008] avaliacao-corporal-excluir")
    func avaliacaoExcluir() async throws {
        let m = try await avaliacao(World(), saved: F.assessment1210)
        try await Captura.gravar("avaliacao-corporal-excluir", secao: 2) { AssessmentView(model: m, deleting: true) }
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
        /// specs do iOS (app-ios.md de Objetivos, Progresso e AvaliacaoCorporal): a gaveta com as seções no lugar do rail.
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

    /// `largo`: a tela em `expanded` quando ali ela é outra, já com o rail ao lado (não usado em Objetivos).
    /// Seções de Saúde na gaveta (`large`, RF-APP-NAV-007): Treinos · Objetivos · Medidas, com a da tela em destaque.
    static func secoes(_ i: Int) -> [MfpNavRail.Section] {
        [.init(id: "workouts", label: T.navWorkoutsSection, selected: i == 0), .init(id: "goals", label: T.goalsTitle, selected: i == 1),
         .init(id: "measurements", label: T.navMeasurements, selected: i == 2)]
    }

    /// `secao`: a seção de Saúde da tela (1 Objetivos, 2 Medidas), em destaque na gaveta.
    static func gravar<V: View>(_ id: String, moldura: Moldura = .detalhe, secao: Int = 1, letra: UIContentSizeCategory = .large, largo: (() -> AnyView)? = nil,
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
                    t.preferredContentSizeCategory = letra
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
                            MfpNavRail(items: destinos, selected: "health", expanded: tamanho == .large, label: "",
                                       sections: tamanho == .large ? secoes(secao) : [], onSelect: { _ in })
                            if tamanho != .medium, let largo { largo() } else { pilha }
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
                // A primeira renderização mede a TopBar (a folha a deixa fora do véu): grava a segunda.
                var imagem = UIImage()
                for _ in 0..<2 {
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
