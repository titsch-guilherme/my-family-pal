#if canImport(UIKit)
import Foundation
import MFPConfig
import MFPDesignSystem
import MFPNavigation
import SnapshotTesting
import SwiftUI
import Testing
import UIKit
@testable import MFPFeatureFamily
import MFPFeatureFamilyFakes

/// Testes de captura nativos do módulo 01 no iOS (ADR-0044): cada estado de tela do `roteiro-de-captura.json`
/// (plataforma `ios`) com os adaptadores simulados (família semente de Guilherme, data fixa), nos tamanhos compact,
/// medium e expanded, claro e escuro. Grava `ios-<id>-<tamanho>[-escuro].png` na pasta de `MFP_SNAPSHOTS_DIR`
/// (sem a variável, não grava: só renderiza). Rodam no simulador: `scripts/snapshots.sh`.
///
/// Fora daqui, cobertos pelo fluxo Maestro: estados que são alertas ou folhas do sistema (tornar
/// administrador, remover, cancelar convite, corrigir nome, sair e excluir conta) e o compartilhamento nativo.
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
        try await Captura.gravar("familia-admin", moldura: .destino, largo: largo) { FamilyListView(model: model, navigator: navigator()) }
    }

    /// Diálogo "Nome da família" (Dialog do app, desenhado sobre a tela): coluna em compact/medium, lista-detalhe em
    /// expanded (FamiliaAdaptativa `renomear`, com Marina aberta).
    @Test("[RF-IDF-FAMILIA-003] familia-renomear")
    func familiaRenomear() async throws {
        let w = World()
        let model = FamilyListModel(useCases: w.useCases, flash: w.flash)
        await model.refresh()
        let list = FamilyListModel(useCases: w.useCases, flash: w.flash)
        await list.refresh()
        let marina = await w.loaded("m-marina")
        let legal = legal, nav = navigator()
        let largo = {
            AnyView(FamilyWideView(list: list, path: .constant([.familyMember(id: "m-marina")]), makeMember: w.member,
                                   makeAdd: { AddMemberModel(useCases: w.useCases, flash: w.flash) }, legal: legal, navigator: nav,
                                   member: marina, renaming: true))
        }
        try await Captura.gravar("familia-renomear", moldura: .destino, largo: largo) {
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
    func membroAdulto() async throws { try await membro("m-marina", "membro-adulto") }

    @Test("[RF-IDF-CONVITE-003][RF-IDF-CONVITE-005][RF-IDF-CONVITE-006][RF-IDF-CONVITE-007] pendente-valido")
    func pendenteValido() async throws { try await membro("m-pedro", "pendente-valido") }

    @Test("[RF-IDF-CONVITE-008][RF-IDF-CONVITE-005] pendente-expirado")
    func pendenteExpirado() async throws { try await membro("m-ana", "pendente-expirado") }

    @Test("[RF-IDF-MEMBRO-002][RF-IDF-MEMBRO-003][RF-IDF-MEMBRO-004][RF-IDF-MEMBRO-007][RF-IDF-FAMILIA-007] dependente")
    func dependente() async throws { try await membro("m-lia", "dependente") }

    @Test("[RF-IDF-AUTH-008][RF-IDF-AUTH-010][RF-IDF-FAMILIA-008] perfil-proprio")
    func perfilProprio() async throws { try await membro("m-guilherme", "perfil-proprio", largo: false) }

    @Test("[RF-IDF-CONVITE-009][RF-IDF-CONVITE-004] aceitar-convite")
    func aceitarConvite() async throws {
        // Estado "valido" do protótipo: convite válido, sem sessão (Entrar com Google e aceitar).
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

    /// Persona "nova" (como na variante Dev): Guilherme ainda sem família.
    @Test("[RF-IDF-FAMILIA-001][RF-IDF-AUTH-005] criar-familia")
    func criarFamilia() async throws {
        let w = World(FakeFamilyGateway.personaNova)
        let model = CreateFamilyModel(useCases: w.useCases, flash: w.flash, session: w.session)
        await model.refresh()
        try await Captura.gravar("criar-familia", moldura: .nenhuma) { CreateFamilyView(model: model, navigator: navigator()) }
    }

    private func membro(_ id: String, _ caso: String, largo usaLargo: Bool = true) async throws {
        let w = World()
        let model = await w.loaded(id)
        let largo = await wide(w, [.familyMember(id: id)], member: model)
        try await Captura.gravar(caso, largo: usaLargo ? largo : nil) { MemberView(model: model, navigator: navigator()) }
    }

    /// A partir de 840 pt (expanded) a aba Família é lista-detalhe (FamiliaAdaptativa), com os modelos já carregados.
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

/// Diálogo aberto pela tela, sobre a captura inteira (como a cobertura do app no aparelho).
private struct CamadaDeDialogo: View {
    let host: MfpDialogHost
    var body: some View { if let content = host.content { content } }
}

private struct SemNavegacao: Navigator {
    func go(to route: Route) {}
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

    /// `largo`: a tela em `expanded` quando ali ela é outra (a lista-detalhe da aba Família), já com o rail ao lado.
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
