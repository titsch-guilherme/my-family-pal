#if canImport(UIKit)
import Foundation
import MFPDesignSystem
import MFPNavigation
import MFPNetworking
import SnapshotTesting
import SwiftUI
import Testing
import UIKit
@testable import MFPFeatureHome
@testable import MFPFeatureHomeFakes

/// Testes de captura nativos do Início no iOS (ADR-0044): cada estado do `roteiro-de-captura.json` de 07-inicio
/// (plataforma `ios`) com os dados do protótipo (Guilherme, família Silva, terça-feira, 8 de dezembro), nos tamanhos
/// compact, medium, expanded e large, claro e escuro. Grava `ios-<id>-<tamanho>[-escuro].png` em `MFP_SNAPSHOTS_DIR`.
/// Rodam no simulador: `scripts/snapshots.sh` com `MFP_SNAPSHOT_PACKAGES=Home`.
@MainActor @Suite(.serialized) struct HomeSnapshotTests {
    init() { T.portuguese = true }

    /// 18:42 de 8 de dezembro no fuso do aparelho: a hora dos dados guardados no protótipo ("mostrando dados de 18:42").
    private static let savedAt = Calendar.current.date(from: DateComponents(year: 2026, month: 12, day: 8, hour: 18, minute: 42))!

    private func capturar(_ id: String, estado: String? = nil, offline: Bool = false, abaSaude: Bool = false, carregando: Bool = false) async throws {
        let preferences = MemberPreferencesStore()
        if let recorde = FakeHomeGateway.bestStreak[estado ?? ""] { _ = preferences.update(homeBestStreak: recorde) }
        let connectivity = FixedConnectivity(online: true)
        let model = HomeModel(gateway: FakeHomeGateway(state: estado), preferences: preferences, connectivity: connectivity,
                              clock: { FakeHomeGateway.timeOf(estado) }, wallClock: { Self.savedAt })
        model.sessionName = "Guilherme Silva"
        if carregando { Task { await model.start(HomeLaunched()) } } else { await model.start(HomeLaunched()) }
        if offline { connectivity.set(false) }
        try await Captura.gravar(id, familiaBadge: [nil, "semConexao"].contains(estado)) {
            HomeView(model: model, navigator: SemNavegacao(), shortcuts: [], launched: HomeLaunched())
                .environment(\.homeGuideModule, abaSaude ? .health : nil)
        }
    }

    @Test("[RF-INI-PAINEL-001] a [RF-INI-PAINEL-012] o painel em andamento")
    func andamento() async throws { try await capturar("painel-andamento") }

    @Test("[RF-INI-PASSOS-004] C01 [RF-INI-PAINEL-009] C01 família nova: o guia e os widgets vazios")
    func vazio() async throws { try await capturar("painel-vazio", estado: "vazio") }

    @Test("[RF-INI-PASSOS-004] C02 o guia na aba Alimentação")
    func guiaAlimentacao() async throws { try await capturar("painel-guia-alimentacao", estado: "guiaAlimentacao") }

    @Test("[RF-INI-PASSOS-004] C03 o guia na aba Saúde")
    func guiaSaude() async throws { try await capturar("painel-guia-saude", estado: "guiaSaude", abaSaude: true) }

    @Test("[RF-INI-PAINEL-011] C02 acima da meta, sem vermelho")
    func acimaDaMeta() async throws { try await capturar("painel-acima-da-meta", estado: "acimaDaMeta") }

    @Test("[RF-INI-PAINEL-004] C02 treino em andamento")
    func treinoEmAndamento() async throws { try await capturar("painel-treino-em-andamento", estado: "treinoEmAndamento") }

    @Test("[RF-INI-PAINEL-007] C01 C04 o dia completo, com a comemoração")
    func feito() async throws { try await capturar("painel-feito", estado: "feito") }

    @Test("[RF-INI-PAINEL-008] C03 a sequência zerada e o recorde")
    func sequenciaZerada() async throws { try await capturar("painel-sequencia-zerada", estado: "sequenciaZerada") }

    @Test("[RF-INI-RESUMO-007] C01 Saúde fora do ar")
    func erroSaude() async throws { try await capturar("painel-erro-saude", estado: "erroSaude") }

    @Test("[RF-INI-RESUMO-007] C02 C03 sem conexão: o guardado com a hora")
    func semConexao() async throws { try await capturar("painel-sem-conexao", estado: "semConexao", offline: true) }

    @Test("[RF-INI-RESUMO-007] C05 a primeira abertura: o lugar dos widgets")
    func carregando() async throws { try await capturar("painel-carregando", estado: "carregando", carregando: true) }
}

private struct SemNavegacao: Navigator { func go(to route: Route) {} }

@MainActor enum Captura {
    enum Tamanho: String, CaseIterable {
        case compact, medium, expanded, large
        /// Mesmas medidas do comparar-design.cjs; iPhone em compact e iPad (largura regular) nos demais.
        var tela: CGSize {
            switch self {
            case .compact: CGSize(width: 390, height: 844)
            case .medium: CGSize(width: 673, height: 841)
            case .expanded: CGSize(width: 1024, height: 768)
            case .large: CGSize(width: 1440, height: 900)
            }
        }
    }

    /// Destinos principais da moldura do app (RootView), na ordem padrão, com o Início em destaque; Família com o selo
    /// do convite não entregue, como no protótipo.
    static func destinos(familiaBadge: Bool) -> [MfpNavItem] {
        [MfpNavItem(id: "home", label: "Início", glyph: MfpGlyph.home),
         MfpNavItem(id: "nutrition", label: "Alimentação", glyph: MfpGlyph.food, module: .alimentacao),
         MfpNavItem(id: "health", label: "Saúde", glyph: MfpGlyph.health, module: .saude),
         MfpNavItem(id: "assistant", label: "Assistente", glyph: MfpGlyph.assistant, module: .assistente),
         MfpNavItem(id: "family", label: "Família", glyph: MfpGlyph.family, badge: familiaBadge ? 1 : nil)]
    }

    /// A tela na moldura do app: TabBar em `compact`, rail nos demais (gaveta em `large`), como o RootView.
    static func gravar<V: View>(_ id: String, familiaBadge: Bool, @ViewBuilder _ tela: () -> V) async throws {
        let pasta = ProcessInfo.processInfo.environment["MFP_SNAPSHOTS_DIR"].map { URL(fileURLWithPath: $0) }
        if let pasta { try FileManager.default.createDirectory(at: pasta, withIntermediateDirectories: true) }
        let itens = destinos(familiaBadge: familiaBadge)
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
                let raiz = Group {
                    if tamanho == .compact {
                        VStack(spacing: 0) {
                            pilha
                            MfpTabBar(items: itens, selected: "home", label: "", onSelect: { _ in })
                        }
                    } else {
                        HStack(spacing: 0) {
                            MfpNavRail(items: itens, selected: "home", expanded: tamanho == .large, label: "", onSelect: { _ in })
                            pilha.environment(\.mfpLeadingNavigationWidth, MfpNavRail.width(expanded: tamanho == .large))
                        }
                    }
                }
                    .background(MfpColor.bgApp)
                    .tint(MfpColor.actionPrimaryBg)
                    .environment(\.locale, Locale(identifier: "pt_BR"))
                    // Without animation: the snackbar is already in place, not on its way in.
                    .transaction { $0.disablesAnimations = true }
                let vc = UIHostingController(rootView: raiz)
                let config = ViewImageConfig(safeArea: .zero, size: tamanho.tela, traits: traits)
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
