#if canImport(UIKit)
import MFPDesignSystem
import SnapshotTesting
import SwiftUI
import Testing
import UIKit
@testable import MFPFeatureOnboarding

/// Native captures of the module tour on iOS (ADR-0044): every state of ApresentacaoModulos in the capture script, light
/// and dark, with the scene already formed. The news are the examples of the prototype: none is published. Writes
/// `ios-<id>-<size>[-escuro].png` to `MFP_SNAPSHOTS_DIR`: `MFP_SNAPSHOT_PACKAGES=Onboarding scripts/snapshots.sh`.
@MainActor @Suite(.serialized) struct OnboardingSnapshotTests {
    init() { T.portuguese = true }

    enum Size: String, CaseIterable {
        case compact, medium, expanded
        /// Same measurements as comparar-design.cjs; iPhone in compact and iPad (regular width) in the others.
        var screen: CGSize {
            switch self {
            case .compact: CGSize(width: 390, height: 844)
            case .medium: CGSize(width: 673, height: 841)
            case .expanded: CGSize(width: 1024, height: 768)
            }
        }
    }

    private static let tour: [PageView] = TourDefinition.packaged.pages.map { PageView($0.destination == nil ? .welcome($0) : .module($0, isNew: false)) }
    private static let shopping = PageText(title: "A lista de compras se escreve sozinha", body: "O cardápio da semana vira uma lista com tudo o que falta comprar.")
    private static let timed = PageText(title: "Exercícios por tempo", body: "Pranchas e alongamentos agora têm cronômetro no treino.")
    private static let grams = PageText(title: "Meta em gramas", body: "Defina proteína, carboidrato e gordura em gramas, sem fazer conta.")

    private static func news(_ scene: MfpScene, _ kicker: String, _ entries: PageText...) -> PageView {
        PageView(scene: scene, kicker: kicker, entries: entries, firstTime: false)
    }

    private func capture(_ id: String, _ pages: [PageView] = tour, at index: Int = 0, sizes: [Size] = [.compact],
                         text: UIContentSizeCategory = .large) async throws {
        let folder = ProcessInfo.processInfo.environment["MFP_SNAPSHOTS_DIR"].map { URL(fileURLWithPath: $0) }
        if let folder { try FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true) }
        for size in sizes {
            for dark in [false, true] {
                let traits = UITraitCollection { t in
                    t.horizontalSizeClass = size == .compact ? .compact : .regular
                    t.verticalSizeClass = .regular
                    t.userInterfaceIdiom = size == .compact ? .phone : .pad
                    t.userInterfaceStyle = dark ? .dark : .light
                    t.displayScale = 2
                    t.preferredContentSizeCategory = text
                }
                // Drawn finished: an image taken at rest is the same with the animation or without it.
                let screen = ModuleTour(pages: pages, index: index, still: true, onNext: {}, onBack: {}, onClose: {})
                    .tint(MfpColor.actionPrimaryBg)
                    .environment(\.locale, Locale(identifier: "pt_BR"))
                    .environment(\.dynamicTypeSize, DynamicTypeSize(text) ?? .large)
                    .transaction { $0.disablesAnimations = true }
                let controller = UIHostingController(rootView: screen)
                let config = ViewImageConfig(safeArea: .zero, size: size.screen, traits: traits)
                var image = UIImage()
                for _ in 0..<2 {
                    image = await withCheckedContinuation { (c: CheckedContinuation<UIImage, Never>) in
                        Snapshotting<UIViewController, UIImage>.image(on: config, traits: traits).snapshot(controller).run { c.resume(returning: $0) }
                    }
                }
                let png = try #require(image.pngData())
                #expect(image.size == size.screen)
                if let folder { try png.write(to: folder.appendingPathComponent("ios-\(id)-\(size.rawValue)\(dark ? "-escuro" : "").png")) }
            }
        }
    }

    @Test("[RF-ONB-MODULOS-001][RF-ONB-MODULOS-002][RF-ONB-MODULOS-003][RF-ONB-MODULOS-005] apresentacao-boas-vindas")
    func boasVindas() async throws { try await capture("apresentacao-boas-vindas", sizes: Size.allCases) }

    @Test("[RF-ONB-MODULOS-002][RF-ONB-MODULOS-004] apresentacao-familia")
    func familia() async throws { try await capture("apresentacao-familia", at: 1) }

    @Test("[RF-ONB-MODULOS-004] apresentacao-alimentacao")
    func alimentacao() async throws { try await capture("apresentacao-alimentacao", at: 2) }

    @Test("[RF-ONB-MODULOS-004] apresentacao-saude")
    func saude() async throws { try await capture("apresentacao-saude", at: 3) }

    @Test("[RF-ONB-MODULOS-001][RF-ONB-MODULOS-004] apresentacao-tarefas")
    func tarefas() async throws { try await capture("apresentacao-tarefas", at: 4) }

    @Test("[RF-ONB-MODULOS-002][RF-ONB-MODULOS-003][RF-ONB-REGISTRO-001] apresentacao-assistente")
    func assistente() async throws { try await capture("apresentacao-assistente", at: 5, sizes: Size.allCases) }

    @Test("[RF-ONB-REGISTRO-003] apresentacao-continuar")
    func continuar() async throws {
        // Who closed after Alimentação: the modules that were missing come with "Novo" (DEC-1375).
        try await capture("apresentacao-continuar", TourDefinition.packaged.pages.dropFirst(3).map { PageView(.module($0, isNew: true)) })
    }

    @Test("[RF-ONB-NOVIDADE-001] apresentacao-novidade")
    func novidade() async throws {
        try await capture("apresentacao-novidade", [Self.news(.nutrition, "Novidade em Alimentação", Self.shopping)], sizes: Size.allCases)
    }

    @Test("[RF-ONB-NOVIDADE-001] apresentacao-novidades")
    func novidades() async throws {
        try await capture("apresentacao-novidades", [Self.news(.nutrition, "Novidade em Alimentação", Self.shopping),
                                                     Self.news(.health, "Novidade em Saúde", Self.timed)])
    }

    @Test("[RF-ONB-NOVIDADE-003] apresentacao-acumuladas")
    func acumuladas() async throws {
        try await capture("apresentacao-acumuladas", [Self.news(.nutrition, "Novidades em Alimentação", Self.shopping, Self.grams)])
    }

    @Test("[RF-ONB-NOVIDADE-002] apresentacao-modulo-novo")
    func moduloNovo() async throws {
        try await capture("apresentacao-modulo-novo", [PageView(.module(TourDefinition.packaged.pages[4], isNew: true))])
    }

    @Test("[RF-ONB-MODULOS-004] apresentacao-movimento-reduzido")
    func movimentoReduzido() async throws { try await capture("apresentacao-movimento-reduzido", at: 2) }

    @Test("[RF-ONB-MODULOS-005] apresentacao-letra-grande")
    func letraGrande() async throws { try await capture("apresentacao-letra-grande", at: 2, text: .accessibilityExtraExtraExtraLarge) }
}
#endif
