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

/// Testes de captura nativos do módulo 01 no iOS (ADR-0044): cada estado de tela do `roteiro-de-captura.json`
/// (plataforma `ios`) com os adaptadores simulados (família semente de Guilherme, data fixa), nos tamanhos compact,
/// medium e expanded, claro e escuro. Grava `ios-<id>-<tamanho>[-escuro].png` na pasta de `MFP_SNAPSHOTS_DIR`
/// (sem a variável, não grava: só renderiza). Rodam no simulador: `scripts/snapshots.sh`.
///
/// Fora daqui, cobertos pelo fluxo Maestro: estados que são alertas ou folhas do sistema (renomear, tornar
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
        try await Captura.gravar("familia-admin") { FamilyListView(model: model, navigator: navigator()) }
    }

    @Test("[RF-IDF-CONVITE-001] adicionar-membro")
    func adicionarMembro() async throws {
        let w = World()
        let model = AddMemberModel(useCases: w.useCases, flash: w.flash)
        try await Captura.gravar("adicionar-membro") { AddMemberView(model: model, legal: legal) { _ in } }
    }

    @Test("[RF-IDF-MEMBRO-001][RF-IDF-CONVITE-001] adicionar-dependente")
    func adicionarDependente() async throws {
        let w = World()
        let model = AddMemberModel(useCases: w.useCases, flash: w.flash)
        model.name = "Teo"
        model.dependent = true
        try await Captura.gravar("adicionar-dependente") { AddMemberView(model: model, legal: legal) { _ in } }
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
    func perfilProprio() async throws { try await membro("m-guilherme", "perfil-proprio") }

    @Test("[RF-IDF-CONVITE-009][RF-IDF-CONVITE-004] aceitar-convite")
    func aceitarConvite() async throws {
        let w = World()
        let model = w.invite(FakeFamilyGateway.pedroToken)
        await model.refresh()
        try await Captura.gravar("aceitar-convite") { InviteView(model: model, legal: legal, navigator: navigator()) }
    }

    @Test("[RF-IDF-CONVITE-010][RF-IDF-CONVITE-012] aceitar-convite-fluxo")
    func aceitarConviteFluxo() async throws {
        let w = World()
        let model = w.invite(FakeFamilyGateway.pedroToken)
        await model.refresh()
        await model.accept()
        try await Captura.gravar("aceitar-convite-fluxo") { InviteView(model: model, legal: legal, navigator: navigator()) }
    }

    @Test("[RF-IDF-CONVITE-011] convite-indisponivel")
    func conviteIndisponivel() async throws {
        let w = World()
        let model = w.invite(FakeFamilyGateway.anaToken)
        await model.refresh()
        try await Captura.gravar("convite-indisponivel") { InviteView(model: model, legal: legal, navigator: navigator()) }
    }

    /// Persona "nova" (como na variante Dev): Guilherme ainda sem família.
    @Test("[RF-IDF-FAMILIA-001][RF-IDF-AUTH-005] criar-familia")
    func criarFamilia() async throws {
        let w = World(FakeFamilyGateway.personaNova)
        let model = CreateFamilyModel(useCases: w.useCases, flash: w.flash, session: w.session)
        await model.refresh()
        try await Captura.gravar("criar-familia") { CreateFamilyView(model: model, navigator: navigator()) }
    }

    private func membro(_ id: String, _ caso: String) async throws {
        let model = await World().loaded(id)
        try await Captura.gravar(caso) { MemberView(model: model, navigator: navigator()) }
    }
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
        var safeArea: UIEdgeInsets { self == .compact ? UIEdgeInsets(top: 47, left: 0, bottom: 34, right: 0) : UIEdgeInsets(top: 24, left: 0, bottom: 20, right: 0) }
    }

    static func gravar<V: View>(_ id: String, @ViewBuilder _ tela: () -> V) async throws {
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
                let raiz = NavigationStack { tela() }
                    .tint(MfpColor.actionPrimaryBg)
                    .environment(\.locale, Locale(identifier: "pt_BR"))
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
