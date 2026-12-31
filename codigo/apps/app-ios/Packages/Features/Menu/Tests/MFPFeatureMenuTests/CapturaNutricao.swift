#if canImport(UIKit)
import Foundation
import MFPDesignSystem
import SnapshotTesting
import SwiftUI
import Testing
import UIKit

struct CamadaDeDialogo: View {
    let host: MfpDialogHost
    var body: some View { if let content = host.content { content } }
}

/// Renderiza uma tela (numa `NavigationStack`, como no app) com swift-snapshot-testing em cada tamanho e tema. Cópia do
/// `Captura` de Objetivos com a moldura de Alimentação (destino "nutrition" e as seções Diário, Cardápio, Receitas e
/// Alimentos).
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

    /// Seções de Alimentação (RF-APP-NAV-007), na ordem do app: Cardápio · Diário · Receitas · Alimentos.
    /// Desde a r17 do 00 o Diário vem primeiro: Diário · Cardápio · Receitas · Alimentos.
    static let nomesDasSecoes = ["Diário", "Cardápio", "Receitas", "Alimentos"]

    /// Seções de Alimentação na gaveta (`large`), com a da tela em destaque.
    static func secoes(_ i: Int) -> [MfpNavRail.Section] {
        nomesDasSecoes.enumerated().map { .init(id: "nutrition-\($0.offset)", label: $0.element, selected: $0.offset == i) }
    }

    /// As abas de seção no topo da tela (`MfpSectionNav`), como o RootView passa a cada tela de Alimentação.
    static func abas(_ i: Int) -> AnyView {
        AnyView(MfpSectionNav(label: "Seções de alimentação", sections: nomesDasSecoes.enumerated().map { ($0.element, $0.offset == i) }, onSelect: { _ in }))
    }

    /// `secao`: a seção de Alimentação da tela (0 Diário, 1 Cardápio, 2 Receitas, 3 Alimentos), em destaque na gaveta.
    static func gravar<V: View>(_ id: String, moldura: Moldura = .detalhe, secao: Int = 1, largo: (() -> AnyView)? = nil,
                                pronto: (@MainActor () -> Bool)? = nil, @ViewBuilder _ tela: () -> V) async throws {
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
                            MfpTabBar(items: destinos, selected: "nutrition", label: "", onSelect: { _ in })
                        }
                    } else {
                        HStack(spacing: 0) {
                            MfpNavRail(items: destinos, selected: "nutrition", expanded: tamanho == .large, label: "",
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
                var imagem = UIImage()
                if let pronto {
                    imagem = try await fotoAberta(raiz, tamanho: tamanho, traits: traits, pronto: pronto)
                } else {
                    let vc = UIHostingController(rootView: raiz)
                    let config = ViewImageConfig(safeArea: tamanho.safeArea, size: tamanho.tela, traits: traits)
                    // A primeira renderização mede a TopBar (a folha a deixa fora do véu): grava a segunda.
                    for _ in 0..<2 {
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

    /// The picture of a screen that reads something as it opens, as in the captures of Home: the library opens the screen again
    /// for each picture and draws it before that reading ends. Here it opens once, and the picture waits for `pronto` to hold.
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
        // The safe area of the size, and not the one of the simulator.
        let margens = vc.view.safeAreaInsets, alvo = tamanho.safeArea
        vc.additionalSafeAreaInsets = UIEdgeInsets(top: alvo.top - margens.top, left: alvo.left - margens.left,
                                                   bottom: alvo.bottom - margens.bottom, right: alvo.right - margens.right)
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
}
#endif
