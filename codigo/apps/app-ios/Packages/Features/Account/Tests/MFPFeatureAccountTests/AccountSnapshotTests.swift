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

/// Native capture tests of the account (module 01, ADR-0044): intro without a session and Terms on first access, with
/// the simulated adapters, in the compact, medium and expanded sizes, light and dark. Writes
/// `ios-<id>-<tamanho>[-escuro].png` to the `MFP_SNAPSHOTS_DIR` folder. They run on the simulator: `scripts/snapshots.sh`.
@MainActor @Suite(.serialized) struct AccountSnapshotTests {
    init() { A.portuguese = true }

    private let legal = LegalLinks(environment: .dev, language: "pt-BR")

    @Test("[RF-IDF-AUTH-002][RF-IDF-AUTH-003] login")
    func login() async throws {
        let model = IntroModel(session: FakeSessionProvider(signedIn: false))
        try await Captura.gravar("login") { IntroView(model: model, legal: legal, navigator: SemNavegacao()) }
    }

    @Test("[RF-IDF-AUTH-012] conta-bloqueada")
    func contaBloqueada() async throws {
        let session = FakeSessionProvider(signedIn: false)
        try await Captura.gravar("conta-bloqueada") { BlockedAccountView(model: BlockedAccountModel(session: session) { _ in }, navigator: SemNavegacao()) }
        // A new center for each image: the message goes away by itself after 4 s.
        try await Captura.gravar("conta-bloqueada-copiado") { enderecoCopiado(session) }
    }

    private func enderecoCopiado(_ session: FakeSessionProvider) -> some View {
        let notices = MfpSnackbarCenter()
        notices.show(MfpSnackbarMessage(A.blockedCopied))
        return BlockedAccountView(model: BlockedAccountModel(session: session) { _ in }, navigator: SemNavegacao(), notices: notices)
    }

    /// New account: no accepted terms and no family.
    @Test("[RF-IDF-AUTH-011] termos")
    func termos() async throws {
        let model = TermsModel(useCases: AccountUseCases(gateway: FakeAccountGateway(context: nil)), session: FakeSessionProvider())
        await model.load()   // greeting with the first name, as the screen's .task does
        try await Captura.gravar("termos") { TermsView(model: model, legal: legal, navigator: SemNavegacao()) }
    }

    /// Account that accepted an older version (Termos `novaVersao`).
    @Test("[RF-IDF-AUTH-011] termos-nova-versao")
    func termosNovaVersao() async throws {
        let old = AccountContext(userId: "u-guilherme", displayName: "Guilherme Silva", familyName: "Família de Guilherme", memberId: "m-guilherme", termsAcceptedVersion: "terms-0.0+privacy-0.0")
        let model = TermsModel(useCases: AccountUseCases(gateway: FakeAccountGateway(context: old)), session: FakeSessionProvider())
        await model.load()
        try await Captura.gravar("termos-nova-versao") { TermsView(model: model, legal: legal, navigator: SemNavegacao()) }
    }

    /// "Não aceito" on first access (Termos `recusou`).
    @Test("[RF-IDF-AUTH-011] termos-recusou")
    func termosRecusou() async throws {
        let model = TermsModel(useCases: AccountUseCases(gateway: FakeAccountGateway(context: nil)), session: FakeSessionProvider())
        await model.load()
        await model.refuse()
        try await Captura.gravar("termos-recusou") { TermsView(model: model, legal: legal, navigator: SemNavegacao()) }
    }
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
