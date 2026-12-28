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
    /// `rolarAte`: the field whose label stops in the middle of the screen, as `rolar_ate` of the roteiro does in the prototype.
    /// `rolarAteTexto`: the same for the first text of the content that VoiceOver reads starting with these words.
    static func gravar<V: View>(_ id: String, moldura: Moldura = .detalhe, secao: Int = 0, largo: (() -> AnyView)? = nil, rolarAte: ((UITextField) -> Bool)? = nil, rolarAteTexto: String? = nil,
                                @ViewBuilder _ tela: () -> V) async throws {
        // The family of the prototype is in Brazil: times read in São Paulo ("às 7:42"), whatever the Mac's time zone.
        setenv("TZ", "America/Sao_Paulo", 1); tzset(); NSTimeZone.resetSystemTimeZone()
        NSTimeZone.default = TimeZone(identifier: "America/Sao_Paulo")!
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
                let vc = UIHostingController(rootView: raiz)
                let config = ViewImageConfig(safeArea: tamanho.safeArea, size: tamanho.tela, traits: traits)
                // A primeira renderização mede a TopBar (a folha a deixa fora do véu): grava a segunda. Com `rolarAte`, repete
                // até o rótulo parar no lugar.
                var imagem = UIImage(), falta: CGFloat = 0
                var texto: CGFloat?
                if let rolarAteTexto { texto = try await alturaDoTexto(rolarAteTexto, em: raiz, tela: tamanho.tela, traits: traits) }
                for vez in 0..<(rolarAte == nil && texto == nil ? 2 : 6) {
                    if vez > 0, let texto {
                        let rolagem = try rolagemDoConteudo(vc.view)
                        falta = rolar(rolagem, tela: tamanho.tela, centro: rolagem.convert(CGPoint(x: 0, y: texto), to: vc.view).y)
                        if vez > 1, abs(falta) < 1 { break }
                    } else if vez > 0, let rolarAte {
                        falta = try rolar(vc.view, tela: tamanho.tela, ate: rolarAte)
                        if vez > 1, abs(falta) < 1 { break }
                    }
                    imagem = await withCheckedContinuation { (c: CheckedContinuation<UIImage, Never>) in
                        Snapshotting<UIViewController, UIImage>.image(on: config, traits: traits).snapshot(vc).run { c.resume(returning: $0) }
                    }
                }
                #expect(abs(falta) < 1, "\(id) \(tamanho.rawValue): the label stopped \(falta) pt off")
                let nome = "ios-\(id)-\(tamanho.rawValue)" + (escuro ? "-escuro" : "") + ".png"
                let png = try #require(imagem.pngData())
                #expect(imagem.size.width > 0)
                if let pasta { try png.write(to: pasta.appendingPathComponent(nome)) }
            }
        }
    }

    private static func campos(_ v: UIView) -> [UITextField] { (v as? UITextField).map { [$0] } ?? v.subviews.flatMap(campos) }

    /// Scrolls the label of the field to the middle of `tela` and returns how far it was. The size comes from outside: after
    /// each image the library gives the view back the frame it had before, so its bounds are not the ones of the image.
    private static func rolar(_ raiz: UIView, tela: CGSize, ate escolhe: (UITextField) -> Bool) throws -> CGFloat {
        let achado = campos(raiz).first(where: escolhe)
        let campo = try #require(achado)
        var pai = campo.superview
        while let v = pai, !(v is UIScrollView) { pai = v.superview }
        let rolagem = try #require(pai as? UIScrollView)
        // The label is above the 48 pt box, 6 pt apart, and is 18 pt high: its center is 39 pt above the center of the box.
        return rolar(rolagem, tela: tela, centro: campo.convert(CGPoint(x: 0, y: campo.bounds.midY), to: raiz).y - 39)
    }

    /// Scrolls what is at `centro`, in the view of the image, to the middle of `tela` and returns how far it was.
    private static func rolar(_ rolagem: UIScrollView, tela: CGSize, centro: CGFloat) -> CGFloat {
        let fim = max(0, rolagem.contentSize.height + rolagem.adjustedContentInset.bottom - rolagem.bounds.height)
        let antes = rolagem.contentOffset.y
        rolagem.contentOffset.y = min(max(antes + centro - tela.height / 2, -rolagem.adjustedContentInset.top), fim)
        // At either end of the content there is nothing more to scroll, as in the browser.
        return rolagem.contentOffset.y - antes
    }

    private static func rolagens(_ v: UIView) -> [UIScrollView] { ((v as? UIScrollView).map { [$0] } ?? []) + v.subviews.flatMap(rolagens) }

    /// The scroll of the screen's content: the tallest one (the side navigation of `large` scrolls too).
    private static func rolagemDoConteudo(_ raiz: UIView) throws -> UIScrollView {
        try #require(rolagens(raiz).max { $0.contentSize.height < $1.contentSize.height })
    }

    private static func lidos(_ raiz: NSObject) -> [NSObject] {
        if raiz.isAccessibilityElement { return [raiz] }
        var filhos = (raiz.accessibilityElements ?? []).compactMap { $0 as? NSObject }
        if filhos.isEmpty {
            let n = raiz.accessibilityElementCount()
            if n != NSNotFound, n > 0 { filhos = (0..<n).compactMap { raiz.accessibilityElement(at: $0) as? NSObject } }
        }
        if filhos.isEmpty, let v = raiz as? UIView { filhos = v.subviews }
        return filhos.flatMap(lidos)
    }

    /// Where the text is inside the content that scrolls. SwiftUI has no view for a text, but says where VoiceOver finds it,
    /// in a window: the view of the image is in none. The place in the content is the same in both.
    private static func alturaDoTexto<V: View>(_ texto: String, em tela: V, tela tamanho: CGSize, traits: UITraitCollection) async throws -> CGFloat {
        // SwiftUI only builds the tree when something reads the screen: turned on as the UI tests do.
        if let lib = dlopen("/usr/lib/libAccessibility.dylib", RTLD_NOW), let f = dlsym(lib, "_AXSSetAutomationEnabled") {
            unsafeBitCast(f, to: (@convention(c) (Int32) -> Void).self)(1)
        }
        let vc = UIHostingController(rootView: tela)
        let janela = UIWindow(frame: CGRect(origin: .zero, size: tamanho))
        janela.traitOverrides.horizontalSizeClass = traits.horizontalSizeClass
        janela.traitOverrides.verticalSizeClass = traits.verticalSizeClass
        janela.traitOverrides.userInterfaceIdiom = traits.userInterfaceIdiom
        janela.traitOverrides.preferredContentSizeCategory = traits.preferredContentSizeCategory
        janela.rootViewController = vc
        janela.isHidden = false
        defer { janela.isHidden = true; janela.rootViewController = nil }
        janela.layoutIfNeeded()
        try await Task.sleep(for: .milliseconds(300))
        let rolagem = try rolagemDoConteudo(vc.view)
        let achado = try #require(lidos(rolagem).first { $0.accessibilityLabel?.hasPrefix(texto) == true }, "\(texto) is not on the screen")
        let quadro = achado.accessibilityFrame
        try #require(!quadro.isEmpty)
        return rolagem.convert(CGPoint(x: 0, y: quadro.midY), from: janela.screen.coordinateSpace).y
    }
}
#endif
