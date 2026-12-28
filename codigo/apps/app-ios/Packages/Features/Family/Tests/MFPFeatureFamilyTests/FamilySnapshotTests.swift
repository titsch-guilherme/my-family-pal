#if canImport(UIKit)
import Foundation
import MFPAuth
import MFPConfig
import MFPDesignSystem
import MFPNavigation
import SnapshotTesting
import SwiftUI
import Testing
import UIKit
@testable import MFPFeatureFamily
import MFPFeatureFamilyFakes

/// Native capture tests of module 01 on iOS (ADR-0044): each screen state of `roteiro-de-captura.json`
/// (`ios` platform) with the simulated adapters (Guilherme's seed family, fixed date), in the compact,
/// medium and expanded sizes, light and dark. Writes `ios-<id>-<tamanho>[-escuro].png` to the `MFP_SNAPSHOTS_DIR` folder
/// (without the variable, it does not write: only renders). They run on the simulator: `scripts/snapshots.sh`.
///
/// Outside of here, covered by the Maestro flow: states that are system alerts or sheets (make
/// admin, remove, cancel invite, correct name, sign out and delete account) and the native share.
@MainActor @Suite(.serialized) struct FamilySnapshotTests {
    init() { T.portuguese = true }

    private func navigator() -> any Navigator { SemNavegacao() }
    private let legal = LegalLinks(environment: .dev, language: "pt-BR")

    @Test("[RF-IDF-FAMILIA-002][RF-IDF-CONVITE-003][RF-IDF-CONVITE-005] familia-admin")
    func familiaAdmin() async throws {
        let w = World()
        let model = FamilyListModel(useCases: w.useCases, flash: w.flash)
        await model.refresh()
        let largo = await wide(w, [])
        try await Captura.gravar("familia-admin", moldura: .destino, largo: largo, seloEm: Set(Captura.Tamanho.allCases)) { FamilyListView(model: model, navigator: navigator()) }
    }

    /// Familia · carregando (RF-IDF-SOBRE-001 C04): the list on screen while a refresh is in progress, "Sobre o app" still there.
    @Test("[RF-IDF-SOBRE-001] C04 Carregando ou sem conexão: familia-carregando")
    func familiaCarregando() async throws {
        let w = World()
        let model = FamilyListModel(useCases: w.useCases, flash: w.flash)
        await model.refresh()
        await w.gateway.setContextHangs(true)
        let refresh = Task { await model.userRefresh() }
        defer { refresh.cancel() }
        while !model.refreshing { await Task.yield() }
        try await Captura.gravar("familia-carregando", moldura: .destino, tamanhos: [.compact, .medium]) { FamilyListView(model: model, navigator: navigator()) }
    }

    /// DadosEConexao · atualizando: only the indicator at the top while the list is read again, and no offline notice.
    @Test("[RF-APP-DADOS-003] C03 dados-atualizando")
    func dadosAtualizando() async throws {
        let w = World()
        let model = FamilyListModel(useCases: w.useCases, flash: w.flash)
        await model.refresh()
        await w.gateway.setContextHangs(true)
        let refresh = Task { await model.userRefresh() }
        defer { refresh.cancel() }
        while !model.refreshing { await Task.yield() }
        try await Captura.gravar("dados-atualizando", moldura: .destino, tamanhos: [.compact]) { FamilyListView(model: model, navigator: navigator()) }
    }

    /// DadosEConexao · primeiraVez: nothing stored; the family is known and the skeleton stands for its members, still.
    @Test("[RF-APP-DADOS-001] C02 C03 dados-primeira-vez")
    func primeiraVez() async throws {
        let w = World()
        await w.gateway.setMembersHang(true)
        let model = FamilyListModel(useCases: w.useCases, flash: w.flash)
        let load = Task { await model.refresh() }
        defer { load.cancel() }
        while model.opening == nil { await Task.yield() }
        try await Captura.gravar("dados-primeira-vez", moldura: .destino, tamanhos: [.compact]) {
            FamilyListView(model: model, navigator: navigator()).environment(\.mfpSkeletonPinned, true)
        }
    }

    /// "Nome da família" dialog (the app's Dialog, drawn over the screen): column in compact/medium, list-detail in
    /// expanded (FamiliaAdaptativa `renomear`, with Marina open).
    @Test("[RF-IDF-FAMILIA-003] familia-renomear")
    func familiaRenomear() async throws {
        let w = World()
        let model = FamilyListModel(useCases: w.useCases, flash: w.flash)
        await model.refresh()
        let list = FamilyListModel(useCases: w.useCases, flash: w.flash)
        await list.refresh()
        let marina = await w.loaded("m-marina1")
        let legal = legal, nav = navigator()
        let largo = {
            AnyView(FamilyWideView(list: list, path: .constant([.familyMember(id: "m-marina1")]), makeMember: w.member,
                                   makeAdd: { AddMemberModel(useCases: w.useCases, flash: w.flash) }, legal: legal, navigator: nav,
                                   member: marina, renaming: true))
        }
        try await Captura.gravar("familia-renomear", moldura: .destino, largo: largo, seloEm: Set(Captura.Tamanho.allCases)) {
            FamilyListView(model: model, navigator: navigator(), renaming: true)
        }
    }

    @Test("[RF-IDF-CONVITE-001] adicionar-membro")
    func adicionarMembro() async throws {
        let w = World()
        let model = AddMemberModel(useCases: w.useCases, flash: w.flash)
        let largo = await wide(w, [.familyAdd], add: model)
        try await Captura.gravar("adicionar-membro", largo: largo) { AddMemberView(model: model, legal: legal) { _ in } }
    }

    @Test("[RF-IDF-MEMBRO-001][RF-IDF-CONVITE-001] adicionar-dependente")
    func adicionarDependente() async throws {
        let w = World()
        let model = AddMemberModel(useCases: w.useCases, flash: w.flash)
        model.name = "Lia"
        model.dependent = true
        let largo = await wide(w, [.familyAdd], add: model)
        try await Captura.gravar("adicionar-dependente", largo: largo) { AddMemberView(model: model, legal: legal) { _ in } }
    }

    @Test("[RF-IDF-MEMBRO-008][RF-IDF-MEMBRO-010][RF-IDF-FAMILIA-004][RF-IDF-FAMILIA-006] membro-adulto")
    func membroAdulto() async throws { try await membro("m-marina1", "membro-adulto") }

    @Test("[RF-IDF-CONVITE-003][RF-IDF-CONVITE-005][RF-IDF-CONVITE-006][RF-IDF-CONVITE-007] pendente-valido")
    func pendenteValido() async throws { try await membro("m-pedro2", "pendente-valido") }

    @Test("[RF-IDF-CONVITE-008][RF-IDF-CONVITE-005] pendente-expirado")
    func pendenteExpirado() async throws { try await membro("m-ana3", "pendente-expirado") }

    @Test("[RF-IDF-MEMBRO-002][RF-IDF-MEMBRO-003][RF-IDF-MEMBRO-004][RF-IDF-MEMBRO-007][RF-IDF-FAMILIA-007] dependente")
    func dependente() async throws { try await membro("m-lia1", "dependente") }

    @Test("[RF-IDF-AUTH-008][RF-IDF-AUTH-010][RF-IDF-FAMILIA-008] perfil-proprio")
    func perfilProprio() async throws { try await membro("m-guilherme", "perfil-proprio", largo: false) }

    /// Marina (member) sees Guilherme's profile: no action that deletes or takes access, so no danger zone.
    @Test("[RF-IDF-MEMBRO-008] C04 Perfil sem ação destrutiva não mostra a zona: membro-ve-outro")
    func membroVeOutro() async throws {
        let w = World("u-marina")
        let model = await w.loaded("m-guilherme")
        try await Captura.gravar("membro-ve-outro", tamanhos: [.compact]) { MemberView(model: model, navigator: navigator()) }
    }

    // Preferências (r27 and r28 of 01): the iPhone row of Idioma opens the system Settings, so the language sheet has no
    // iOS capture; the units sheet is the app's own, drawn over the screen.

    @Test("[RF-IDF-MEMBRO-011][RF-IDF-MEMBRO-012][RF-APP-NAV-010] preferencias")
    func preferencias() async throws { try await preferencias("preferencias", tamanhos: [.compact, .medium]) }

    @Test("[RF-IDF-MEMBRO-012] C02 Modo simples: preferencias-unidades")
    func preferenciasUnidades() async throws { try await preferencias("preferencias-unidades", unidades: true) }

    @Test("[RF-IDF-MEMBRO-012] C03 Modo granular: preferencias-unidades-granular")
    func preferenciasUnidadesGranular() async throws {
        try await preferencias("preferencias-unidades-granular", unidades: true,
                               escolha: UnitChoice(bodyWeight: .kg, bodyMeasures: .cm, trainingLoad: .lb, food: .metric))
    }

    @Test("[RF-SAU-EXECUCAO-014] C01 C02 Som do fim do descanso: preferencias-som-descanso")
    func preferenciasSomDescanso() async throws { try await preferencias("preferencias-som-descanso", som: true) }

    @Test("[RF-IDF-MEMBRO-011] C07 Dependente com conta vinculada escolhe o próprio idioma: preferencias-dependente")
    func preferenciasDependente() async throws { try await preferencias("preferencias-dependente", dependente: true) }

    private static let treinos = TrainingDefaults(sets: 4, reps: 10, durationSeconds: 45, restSeconds: 120)

    @Test("[RF-SAU-TREINO-019] C01 Mudar os padrões: preferencias-treinos")
    func preferenciasTreinos() async throws { try await preferencias("preferencias-treinos", treinos: .fixed(Self.treinos), treinosAberto: true) }

    /// 25 series and "Salvar": the field says the limit.
    @Test("[RF-SAU-TREINO-019] C06 Valor fora do limite: preferencias-treinos-erro")
    func preferenciasTreinosErro() async throws {
        let erro = TrainingDefaultsModel.fixed(Self.treinos, typed: TrainingDraft(sets: "25", reps: "10", duration: "45", rest: "2:00"))
        try await preferencias("preferencias-treinos-erro", treinos: erro, treinosAberto: true)
    }

    @Test("[RF-SAU-TREINO-019] C05 Responsável define os do dependente: dependente-padroes-treino")
    func dependentePadroesTreino() async throws {
        let model = await World().loaded("m-lia1")
        let treinos = try #require(model.trainingDefaults())
        await treinos.load()
        try await Captura.gravar("dependente-padroes-treino", tamanhos: [.compact]) { MemberView(model: model, navigator: navigator(), training: treinos) }
    }

    private func preferencias(_ caso: String, tamanhos: [Captura.Tamanho] = [.compact], dependente: Bool = false,
                              unidades: Bool = false, escolha: UnitChoice? = nil, som: Bool = false,
                              treinos: TrainingDefaultsModel? = nil, treinosAberto: Bool = false) async throws {
        let store = MemberPreferencesStore()
        if let escolha { store.update(units: .set(escolha)) }
        let padroes = treinos ?? .fixed(TrainingDefaults(sets: 3, reps: 12, durationSeconds: 60, restSeconds: 90))
        try await Captura.gravar(caso, tamanhos: tamanhos) {
            PreferencesView(model: .fixed(dependent: dependente, training: dependente ? nil : padroes), preferences: store, navigator: navigator(),
                            systemLanguage: .portuguese, unitsOpen: unidades, soundOpen: som, trainingOpen: treinosAberto)
        }
    }

    // The confirmations of the member screen, in compact as in the capture script: the screen starts with the dialog the
    // button opens (`MemberView.opening`), drawn by the app's own Dialog over it.

    @Test("[RF-IDF-FAMILIA-004] promover-admin")
    func promoverAdmin() async throws { try await confirmacao("m-marina1", "promover-admin", .promote) }

    @Test("[RF-IDF-FAMILIA-006] remover-membro")
    func removerMembro() async throws { try await confirmacao("m-marina1", "remover-membro", .remove) }

    @Test("[RF-IDF-CONVITE-007] pendente-cancelar")
    func pendenteCancelar() async throws { try await confirmacao("m-pedro2", "pendente-cancelar", .cancelInvite) }

    @Test("[RF-IDF-AUTH-010] excluir-conta")
    func excluirConta() async throws { try await confirmacao("m-guilherme", "excluir-conta", .deleteAccount) }

    /// Prototype `reautenticacaoRecusada`: the own profile of an admin, with another admin in the family.
    @Test("[RF-IDF-AUTH-010] excluir-conta-recusada")
    func excluirContaRecusada() async throws {
        let w = World()
        #expect(await w.loaded("m-marina1").changeRole(.admin))
        let model = MemberModel(memberId: "m-guilherme", useCases: w.useCases, flash: w.flash, session: RefusedSession())
        await model.load()
        await model.reauthenticate()
        try await Captura.gravar("excluir-conta-recusada", tamanhos: [.compact]) { MemberView(model: model, navigator: navigator()) }
    }

    private struct RefusedSession: SessionProvider {
        func accessToken() async -> String? { nil }
        func reauthenticate() async -> SignInOutcome { .refused }
        func signOut() async {}
    }

    @Test("[RF-IDF-AUTH-008] sair-conta")
    func sairConta() async throws { try await confirmacao("m-guilherme", "sair-conta", .signOut) }

    @Test("[RF-IDF-MEMBRO-009] pendente-corrigir-nome")
    func pendenteCorrigirNome() async throws {
        let w = World()
        let model = await w.loaded("m-pedro2")
        try await Captura.gravar("pendente-corrigir-nome", tamanhos: [.compact]) { MemberView(model: model, navigator: navigator(), renaming: true) }
    }

    private func confirmacao(_ id: String, _ caso: String, _ dialogo: MemberDialog) async throws {
        let w = World()
        let model = await w.loaded(id)
        try await Captura.gravar(caso, tamanhos: [.compact]) { MemberView(model: model, navigator: navigator(), opening: dialogo) }
    }

    @Test("[RF-IDF-CONVITE-009][RF-IDF-CONVITE-004] aceitar-convite")
    func aceitarConvite() async throws {
        // Prototype "valido" state: valid invite, without a session (Sign in with Google and accept).
        let w = World(signedIn: false)
        let model = w.invite(FakeFamilyGateway.pedroToken)
        await model.refresh()
        try await Captura.gravar("aceitar-convite", moldura: .nenhuma) { InviteView(model: model, legal: legal, navigator: navigator()) }
    }

    @Test("[RF-IDF-CONVITE-010][RF-IDF-CONVITE-012] aceitar-convite-fluxo")
    func aceitarConviteFluxo() async throws {
        let w = World()
        let model = w.invite(FakeFamilyGateway.pedroToken)
        await model.refresh()
        await model.accept()
        try await Captura.gravar("aceitar-convite-fluxo", moldura: .nenhuma) { InviteView(model: model, legal: legal, navigator: navigator()) }
    }

    @Test("[RF-IDF-CONVITE-011] convite-indisponivel")
    func conviteIndisponivel() async throws {
        let w = World()
        let model = w.invite(FakeFamilyGateway.anaToken)
        await model.refresh()
        try await Captura.gravar("convite-indisponivel", moldura: .nenhuma) { InviteView(model: model, legal: legal, navigator: navigator()) }
    }

    /// "nova" persona (as in the Dev variant): Guilherme still without a family.
    @Test("[RF-IDF-FAMILIA-001][RF-IDF-AUTH-005] criar-familia")
    func criarFamilia() async throws {
        let w = World(FakeFamilyGateway.personaNova)
        let model = CreateFamilyModel(useCases: w.useCases, flash: w.flash, session: w.session)
        await model.refresh()
        try await Captura.gravar("criar-familia", moldura: .nenhuma) { CreateFamilyView(model: model, navigator: navigator()) }
    }

    // MARK: Sobre o app (SobreApp; internal screens of Family, no TabBar on the phone: RF-APP-NAV-005, DEC-215)

    /// The SobreApp prototype draws only the full screen; from 840 pt About is the list-detail detail (DEC-213).
    private let sobreTamanhos: [Captura.Tamanho] = [.compact, .medium]

    /// Prototype's version and the sample license list (the app reads the build's one).
    private func sobreModel(_ a: AboutWorld) async -> AboutModel {
        let model = a.model(version: AppVersion(version: "1.0.0", build: "42"))
        await model.load()
        return model
    }

    @Test("[RF-IDF-SOBRE-001][RF-IDF-SOBRE-002][RF-IDF-SOBRE-003] sobre-inicio")
    func sobreInicio() async throws {
        let a = AboutWorld()
        let model = await sobreModel(a)
        try await Captura.gravar("sobre-inicio", tamanhos: sobreTamanhos) { AboutView(model: model) }
    }

    @Test("[RF-IDF-SOBRE-006] sobre-faq")
    func sobreFaq() async throws {
        let a = AboutWorld()
        let model = await sobreModel(a)
        try await Captura.gravar("sobre-faq", tamanhos: sobreTamanhos) { AboutFaqView(model: model, navigator: navigator()) }
    }

    @Test("[RF-IDF-SOBRE-006] C02 Abrir uma resposta: sobre-faq-aberta")
    func sobreFaqAberta() async throws {
        let model = await sobreModel(AboutWorld())
        // "De onde vêm os dados nutricionais?" open, below its question.
        try await Captura.gravar("sobre-faq-aberta", tamanhos: sobreTamanhos) { AboutFaqView(model: model, navigator: navigator(), expanded: ["food-2"]) }
    }

    @Test("[RF-IDF-SOBRE-004][RF-IDF-SOBRE-005] sobre-licencas")
    func sobreLicencas() async throws {
        let a = AboutWorld()
        let model = await sobreModel(a)
        try await Captura.gravar("sobre-licencas", tamanhos: sobreTamanhos) { AboutLicensesView(model: model) }
    }

    @Test("[RF-IDF-SOBRE-004] sobre-licenca-detalhe")
    func sobreLicencaDetalhe() async throws {
        let a = AboutWorld()
        let model = await sobreModel(a)
        try await Captura.gravar("sobre-licenca-detalhe", tamanhos: sobreTamanhos) { AboutLicenseView(model: model, licenseId: "Lucide@0.468.0") }
    }

    @Test("[RF-IDF-SOBRE-003][RF-IDF-SOBRE-005] sobre-sem-conexao")
    func sobreSemConexao() async throws {
        let a = AboutWorld()
        let model = await sobreModel(a)
        a.connectivity.set(false)
        model.open(model.legalURL(.terms))
        try await Captura.gravar("sobre-sem-conexao", tamanhos: sobreTamanhos) { AboutView(model: model) }
    }

    @Test("[RF-IDF-SOBRE-004] C05 Sem conexão: sobre-licencas-sem-conexao")
    func sobreLicencasSemConexao() async throws {
        let a = AboutWorld()
        let model = await sobreModel(a)
        a.connectivity.set(false)
        try await Captura.gravar("sobre-licencas-sem-conexao", tamanhos: sobreTamanhos) { AboutLicensesView(model: model) }
    }

    private func membro(_ id: String, _ caso: String, largo usaLargo: Bool = true) async throws {
        let w = World()
        let model = await w.loaded(id)
        let largo = await wide(w, [.familyMember(id: id)], member: model)
        try await Captura.gravar(caso, largo: usaLargo ? largo : nil, seloEm: usaLargo ? [.expanded] : []) { MemberView(model: model, navigator: navigator()) }
    }

    /// From 840 pt (expanded) the Family tab is list-detail (FamiliaAdaptativa), with the models already loaded.
    private func wide(_ w: World, _ path: [Route], member: MemberModel? = nil, add: AddMemberModel? = nil) async -> () -> AnyView {
        let list = FamilyListModel(useCases: w.useCases, flash: w.flash)
        await list.refresh()
        let legal = legal, nav = navigator()
        return {
            AnyView(FamilyWideView(list: list, path: .constant(path), makeMember: w.member,
                                   makeAdd: { AddMemberModel(useCases: w.useCases, flash: w.flash) }, legal: legal, navigator: nav,
                                   member: member, add: add))
        }
    }
}

/// Dialog opened by the screen, over the whole capture (like the app overlay on the device).
private struct CamadaDeDialogo: View {
    let host: MfpDialogHost
    var body: some View { if let content = host.content { content } }
}

private struct SemNavegacao: Navigator {
    func go(to route: Route) {}
}

/// Renders a screen (in a `NavigationStack`, as in the app) with swift-snapshot-testing in each size and theme.
@MainActor
enum Captura {
    enum Tamanho: String, CaseIterable {
        case compact, medium, expanded
        /// Same measurements as comparar-design.cjs; iPhone in compact and iPad (regular width) in the others.
        var tela: CGSize {
            switch self {
            case .compact: CGSize(width: 390, height: 844)
            case .medium: CGSize(width: 673, height: 841)
            case .expanded: CGSize(width: 1024, height: 768)
            }
        }
        /// No safe area, like Roborazzi on Android: the prototype frame (390×844 etc.) is the app area, without status
        /// or gesture bars. The device captures (Maestro) show the app with the real bars.
        var safeArea: UIEdgeInsets { .zero }
    }

    /// Main destinations of the app frame (RootView), in the default order. Labels and glyphs as in `AppText`/
    /// `DestinationAppearance` of the app target, which the package cannot see.
    static let destinos: [MfpNavItem] = [
        MfpNavItem(id: "home", label: "Início", glyph: MfpGlyph.home),
        MfpNavItem(id: "nutrition", label: "Alimentação", glyph: MfpGlyph.food, module: .alimentacao),
        MfpNavItem(id: "health", label: "Saúde", glyph: MfpGlyph.health, module: .saude),
        MfpNavItem(id: "assistant", label: "Assistente", glyph: MfpGlyph.assistant, module: .assistente),
        MfpNavItem(id: "family", label: "Família", glyph: MfpGlyph.family),
    ]

    /// App frame (RootView) around the screen: `destino` is the root of a main destination (TabBar in `compact`, rail
    /// in the others, as the Android capture test does with MfpNavigationSuite); `detalhe` is a screen pushed onto the
    /// destination (no TabBar on the phone; the rail stays from 600 pt); `nenhuma` are the entry screens.
    enum Moldura { case destino, detalhe, nenhuma }

    /// `largo`: the screen in `expanded` when it is a different one there (the Family tab list-detail), already with the rail beside it.
    /// `seloEm`: tamanhos em que a navegação mostra o selo "1" de Família (RF-APP-NAV-006, DEC-036), como no app depois
    /// que a lista do administrador carrega (o convite da Ana expirou); os protótipos Familia e FamiliaAdaptativa o mostram.
    static func gravar<V: View>(_ id: String, moldura: Moldura = .detalhe, largo: (() -> AnyView)? = nil,
                                seloEm: Set<Tamanho> = [], tamanhos: [Tamanho] = Tamanho.allCases,
                                @ViewBuilder _ tela: () -> V) async throws {
        let pasta = ProcessInfo.processInfo.environment["MFP_SNAPSHOTS_DIR"].map { URL(fileURLWithPath: $0) }
        if let pasta { try FileManager.default.createDirectory(at: pasta, withIntermediateDirectories: true) }
        for tamanho in tamanhos {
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
                let destinos = seloEm.contains(tamanho) ? Self.destinos.map { d in
                    d.id == "family" ? MfpNavItem(id: d.id, label: d.label, glyph: d.glyph, module: d.module, badge: 1, badgeLabel: "1 convite falhou") : d
                } : Self.destinos
                let host = MfpDialogHost()
                let raiz = Group {
                    if moldura == .nenhuma || (moldura == .detalhe && tamanho == .compact) {
                        pilha
                    } else if tamanho == .compact {
                        VStack(spacing: 0) {
                            pilha
                            MfpTabBar(items: destinos, selected: "family", label: "", onSelect: { _ in })
                        }
                    } else {
                        HStack(spacing: 0) {
                            MfpNavRail(items: destinos, selected: "family", expanded: false, label: "", onSelect: { _ in })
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
                let imagem = await withCheckedContinuation { (c: CheckedContinuation<UIImage, Never>) in
                    Snapshotting<UIViewController, UIImage>.image(on: config, traits: traits).snapshot(vc).run { c.resume(returning: $0) }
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
