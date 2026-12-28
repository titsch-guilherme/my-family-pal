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

    private final class Relogio { var agora: LocalDateTime; init(_ agora: LocalDateTime) { self.agora = agora } }

    /// `agir`: what the person did before the picture; `rolar`: the end of the screen, where the shortcuts are.
    private func capturar(_ id: String, estado: String? = nil, hora: LocalDateTime? = nil, pessoa: HomeContext? = nil, offline: Bool = false,
                          aba: GuideTabId? = nil, atalhos: [ShortcutOption] = [], snackbar: String? = nil, carregando: Bool = false,
                          tamanhos: [Captura.Tamanho] = Captura.Tamanho.allCases, rolar: Bool = false,
                          agir: @MainActor (HomeModel, @MainActor (LocalDateTime) -> Void) async -> Void = { _, _ in }) async throws {
        let preferences = MemberPreferencesStore()
        if let recorde = FakeHomeGateway.bestStreak[estado ?? ""] { _ = preferences.update(homeBestStreak: recorde) }
        let connectivity = FixedConnectivity(online: true)
        let relogio = Relogio(hora ?? FakeHomeGateway.timeOf(estado))
        let model = HomeModel(gateway: Pessoa(servico: FakeHomeGateway(state: estado), quem: pessoa), preferences: preferences,
                              store: SemMemoria(), connectivity: connectivity,
                              deviceWorkout: { FakePanel(state: estado).openWorkouts[$0] }, clock: { relogio.agora }, wallClock: { Self.savedAt })
        model.sessionName = "Guilherme Silva"
        if carregando { Task { await model.start(HomeLaunched()) } } else { await model.start(HomeLaunched()) }
        await agir(model) { relogio.agora = $0 }
        if offline { connectivity.set(false) }
        let center = MfpSnackbarCenter()
        if let snackbar { center.show(MfpSnackbarMessage(snackbar)) }
        // As the prototype draws it: in the app the card comes from Treinos, which this package does not see.
        var cartao: MfpSessionBar?
        if estado == "treinoEmAndamento" {
            cartao = MfpSessionBar(title: "Puxar 1", time: "12:04", meta: "Exercício 3 de 7", actionTitle: "Continuar", label: "Treino em andamento", action: {})
        }
        var pronto: (@MainActor () -> Bool)?
        if estado == "feito" { pronto = { @MainActor in model.panel?.celebrating == true } }
        try await Captura.gravar(id, familiaBadge: [nil, "semConexao"].contains(estado), tamanhos: tamanhos, rolar: rolar, cartao: cartao, pronto: pronto) {
            HomeView(model: model, navigator: SemNavegacao(), shortcuts: atalhos, launched: HomeLaunched(), snackbar: center)
                .environment(\.homeGuideModule, aba)
                .environment(\.mfpSkeletonPinned, carregando)
        }
    }

    @Test("[RF-INI-PAINEL-001] a [RF-INI-PAINEL-012] o painel em andamento")
    func andamento() async throws { try await capturar("painel-andamento") }

    @Test("[RF-INI-PASSOS-004] C01 [RF-INI-PAINEL-009] C01 família nova: o guia e os widgets vazios")
    func vazio() async throws { try await capturar("painel-vazio", estado: "vazio") }

    @Test("[RF-INI-PASSOS-004] C02 o guia na aba Alimentação")
    func guiaAlimentacao() async throws { try await capturar("painel-guia-alimentacao", estado: "guiaAlimentacao", aba: .nutrition) }

    @Test("[RF-INI-PASSOS-004] C03 o guia na aba Saúde")
    func guiaSaude() async throws { try await capturar("painel-guia-saude", estado: "guiaSaude", aba: .health) }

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

    // MARK: Evidence of flows the prototype does not draw (`so_evidencia` in the roteiro): not compared with it.

    @Test("[RF-INI-RESUMO-002] C03 dispensado o convite, o aviso do cardápio sobe")
    func avisoDispensado() async throws {
        try await capturar("painel-aviso-dispensado", tamanhos: [.compact]) { m, _ in m.dismissNotice("failed-invite:I-ANA") }
    }

    @Test("[RF-INI-RESUMO-002] C01 C04 o convite reenviado sai dos avisos")
    func conviteResolvido() async throws { try await capturar("painel-convite-resolvido", estado: "avisoDispensado", tamanhos: [.compact]) }

    @Test("[RF-INI-RESUMO-002] C05 o aviso dispensado não volta na abertura seguinte")
    func avisoNaoVolta() async throws {
        try await capturar("painel-aviso-nao-volta", estado: "avisoDispensado", tamanhos: [.compact]) { m, _ in
            m.dismissNotice("draft-menu:MENU-2026-12-07")
            await m.start(HomeLaunched())
        }
    }

    @Test("[RF-INI-PASSOS-003] C01 o guia dispensado não volta")
    func guiaDispensado() async throws {
        try await capturar("painel-guia-dispensado", estado: "vazio", tamanhos: [.compact]) { m, _ in
            m.dismissGuide()
            await m.start(HomeLaunched())
        }
    }

    @Test("[RF-INI-PASSOS-003] C02 a outra administradora ainda vê o guia")
    func guiaDaOutraAdministradora() async throws {
        try await capturar("painel-guia-da-outra-administradora", estado: "guiaAlimentacao",
                           pessoa: HomeContext(displayName: "Marina", familyId: "F-SILVA", memberId: "M-MARINA", isAdmin: true), tamanhos: [.compact])
    }

    @Test("[RF-INI-RESUMO-001] C05 a saudação segue o fuso do aparelho")
    func emLisboa() async throws {
        let instante = try #require(ISO8601DateFormatter().date(from: "2026-12-08T09:00:00Z"))
        var calendario = Calendar(identifier: .gregorian)
        calendario.timeZone = try #require(TimeZone(identifier: "Europe/Lisbon"))
        let lisboa = LocalDateTime(instante, calendar: calendario)
        try await capturar("painel-em-lisboa", estado: "nadaPendente", hora: lisboa, tamanhos: [.compact])
    }

    @Test("[RF-INI-RESUMO-001] C06 ao meio-dia a saudação vira, com a tela aberta")
    func viradaDaSaudacao() async throws {
        let dia = LocalDate(2026, 12, 8)
        try await capturar("painel-virada-da-saudacao", estado: "nadaPendente", hora: LocalDateTime(date: dia, hour: 11, minute: 59), tamanhos: [.compact]) { m, acertar in
            acertar(LocalDateTime(date: dia, hour: 12, minute: 0))
            await m.tick()
        }
    }

    @Test("[RF-INI-RESUMO-002] C06 [RF-INI-PASSOS-004] C05 nada pendente: sem avisos e sem guia")
    func nadaPendente() async throws { try await capturar("painel-nada-pendente", estado: "nadaPendente", tamanhos: [.compact]) }

    @Test("[RF-INI-RESUMO-001] C04 de madrugada ainda é noite")
    func deMadrugada() async throws {
        try await capturar("painel-de-madrugada", estado: "nadaPendente", hora: LocalDateTime(date: LocalDate(2026, 12, 8), hour: 3, minute: 0), tamanhos: [.compact])
    }

    @Test("[RF-INI-ATALHO-001] C02 [RF-INI-ATALHO-002] C03 os atalhos escolhidos")
    func comAtalhos() async throws {
        try await capturar("painel-com-atalhos", estado: "comAtalhos", atalhos: HomeShortcuts.resolve(FakeHomeGateway.shortcuts["comAtalhos"], ordered: Tab.defaultOrder),
                           tamanhos: [.compact, .expanded], rolar: true)
    }

    @Test("[RF-INI-ATALHO-003] C01 sem escolha, os destinos de Mais viram atalhos")
    func atalhosPadrao() async throws {
        try await capturar("painel-atalhos-padrao", estado: "comAtalhos", atalhos: HomeShortcuts.resolve(nil, ordered: Tab.defaultOrder, maxBar: 3), tamanhos: [.compact], rolar: true)
    }

    @Test("[RF-INI-RESUMO-007] C04 sem conexão, a ação que muda dados da família explica")
    func acaoSemConexao() async throws {
        try await capturar("painel-acao-sem-conexao", estado: "acaoSemConexao", offline: true, snackbar: T.dataOfflineAction, tamanhos: [.compact])
    }
}

/// The sample family seen by `quem`.
private struct Pessoa: HomeGateway {
    let servico: FakeHomeGateway
    let quem: HomeContext?
    func myContext() async throws -> HomeContext { if let quem { quem } else { try await servico.myContext() } }
    func weekMenu(familyId: String, weekStart: LocalDate) async throws -> WeekMenu? { try await servico.weekMenu(familyId: familyId, weekStart: weekStart) }
    func failedInvites(familyId: String) async throws -> [FailedInvite] { try await servico.failedInvites(familyId: familyId) }
    func members(familyId: String) async throws -> [PanelMember] { try await servico.members(familyId: familyId) }
    func nutritionSummary(familyId: String, period: SummaryPeriod) async throws -> HomeNutritionSummary { try await servico.nutritionSummary(familyId: familyId, period: period) }
    func healthSummary(familyId: String, period: SummaryPeriod) async throws -> HomeHealthSummary { try await servico.healthSummary(familyId: familyId, period: period) }
    func ownConversations() async throws -> Int? { try await servico.ownConversations() }
}

/// Every opening is the first of the day: each picture opens the Home again, and the celebration shows once a day.
private struct SemMemoria: HomeStore {
    func snapshot() async -> HomeSnapshot? { nil }
    func keep(_ snapshot: HomeSnapshot) async {}
    func erase() async {}
    func lastCelebrated(memberId: String) async -> LocalDate? { nil }
    func celebrated(memberId: String, on date: LocalDate) async {}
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

    private static func rolagem(_ view: UIView) -> UIScrollView? {
        view as? UIScrollView ?? view.subviews.lazy.compactMap(rolagem).first
    }

    /// The content column: the screen and, below it, the card of the workout in progress.
    private static func coluna<V: View>(_ tela: V, cartao: MfpSessionBar?) -> some View {
        VStack(spacing: 0) {
            NavigationStack { tela }
            if let cartao { cartao }
        }
    }

    /// The picture of a screen that stays open. The strategy of the library puts the screen in a window and draws it at once,
    /// each time: the screen opens again and is drawn before that opening ends. Here it opens once, the picture waits for
    /// `pronto` to hold, and is drawn the same way (the layer, in the same traits), with nothing in between.
    private static func fotoAberta<V: View>(_ raiz: V, tamanho: Tamanho, traits: UITraitCollection, pronto: @MainActor () -> Bool) async throws -> UIImage {
        let vc = UIHostingController(rootView: raiz)
        vc.traitOverrides.horizontalSizeClass = traits.horizontalSizeClass
        vc.traitOverrides.verticalSizeClass = traits.verticalSizeClass
        vc.traitOverrides.userInterfaceIdiom = traits.userInterfaceIdiom
        vc.traitOverrides.userInterfaceStyle = traits.userInterfaceStyle
        vc.traitOverrides.displayScale = traits.displayScale
        vc.traitOverrides.preferredContentSizeCategory = traits.preferredContentSizeCategory
        let quadro = CGRect(origin: .zero, size: tamanho.tela)
        let janela = UIWindow(frame: quadro)
        janela.rootViewController = vc
        janela.isHidden = false
        defer { janela.isHidden = true }
        janela.layoutIfNeeded()
        // No safe area, as in the other pictures.
        let margens = vc.view.safeAreaInsets
        vc.additionalSafeAreaInsets = UIEdgeInsets(top: -margens.top, left: -margens.left, bottom: -margens.bottom, right: -margens.right)
        // True for 300 ms in a row: the opening takes it back for a moment, and the view needs its turn to draw it.
        var seguidas = 0
        for _ in 0..<300 {
            if seguidas == 15 { break }
            try await Task.sleep(for: .milliseconds(20))
            if pronto() { seguidas += 1 } else { seguidas = 0 }
        }
        #expect(seguidas == 15)
        janela.layoutIfNeeded()
        return UIGraphicsImageRenderer(bounds: quadro, format: UIGraphicsImageRendererFormat(for: traits)).image { contexto in
            janela.layer.render(in: contexto.cgContext)
        }
    }

    /// A tela na moldura do app: TabBar em `compact`, rail nos demais (gaveta em `large`), como o RootView; `cartao` fica
    /// abaixo do conteúdo. `pronto`: what the screen shows only after its own opening ends; then the picture is `fotoAberta`.
    static func gravar<V: View>(_ id: String, familiaBadge: Bool, tamanhos: [Tamanho], rolar: Bool, cartao: MfpSessionBar? = nil,
                                pronto: (@MainActor () -> Bool)? = nil, @ViewBuilder _ tela: () -> V) async throws {
        let pasta = ProcessInfo.processInfo.environment["MFP_SNAPSHOTS_DIR"].map { URL(fileURLWithPath: $0) }
        if let pasta { try FileManager.default.createDirectory(at: pasta, withIntermediateDirectories: true) }
        let itens = destinos(familiaBadge: familiaBadge)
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
                let pilha = coluna(tela(), cartao: cartao)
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
                var imagem = UIImage()
                if let pronto {
                    imagem = try await fotoAberta(raiz, tamanho: tamanho, traits: traits, pronto: pronto)
                } else {
                    let vc = UIHostingController(rootView: raiz)
                    let config = ViewImageConfig(safeArea: .zero, size: tamanho.tela, traits: traits)
                    for vez in 0..<2 {
                        if vez == 1, rolar, let lista = rolagem(vc.view) {
                            lista.setContentOffset(CGPoint(x: 0, y: max(0, lista.contentSize.height - lista.bounds.height)), animated: false)
                        }
                        imagem = await withCheckedContinuation { (c: CheckedContinuation<UIImage, Never>) in
                            Snapshotting<UIViewController, UIImage>.image(on: config, traits: traits).snapshot(vc).run { c.resume(returning: $0) }
                        }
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
