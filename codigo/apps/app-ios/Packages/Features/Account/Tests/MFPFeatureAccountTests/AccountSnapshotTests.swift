#if canImport(UIKit)
import Foundation
import MFPConfig
import MFPDesignSystem
import MFPNavigation
import MFPTesting
import SnapshotTesting
import SwiftUI
import Testing
import UIKit
@testable import MFPFeatureAccount
import MFPFeatureAccountFakes

/// Testes de captura nativos da conta (módulo 01, ADR-0044): introdução sem sessão e Termos no primeiro acesso, com
/// os adaptadores simulados, nos tamanhos compact, medium e expanded, claro e escuro. Grava
/// `ios-<id>-<tamanho>[-escuro].png` na pasta de `MFP_SNAPSHOTS_DIR`. Rodam no simulador: `scripts/snapshots.sh`.
@MainActor @Suite(.serialized) struct AccountSnapshotTests {
    init() { A.portuguese = true }

    private let legal = LegalLinks(environment: .dev, language: "pt-BR")

    @Test("[RF-IDF-AUTH-002][RF-IDF-AUTH-003] login")
    func login() async throws {
        let model = IntroModel(session: FakeSessionProvider(signedIn: false))
        try await Captura.gravar("login") { IntroView(model: model, legal: legal, navigator: SemNavegacao()) }
    }

    /// Conta nova: sem termos aceitos e sem família.
    @Test("[RF-IDF-AUTH-011] termos")
    func termos() async throws {
        let model = TermsModel(useCases: AccountUseCases(gateway: FakeAccountGateway(context: nil)), session: FakeSessionProvider())
        await model.load()   // saudação com o primeiro nome, como o .task da tela faz
        try await Captura.gravar("termos") { TermsView(model: model, legal: legal, navigator: SemNavegacao()) }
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
        /// Sem área segura, como o Roborazzi no Android: a moldura do protótipo (390×844 etc.) é a área do app, sem barra
        /// de status nem de gestos. As capturas do aparelho (Maestro) mostram o app com as barras reais.
        var safeArea: UIEdgeInsets { .zero }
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
