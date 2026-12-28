import MFPDesignSystem
import MFPFeatureFamily
import MFPFeatureWorkouts
import MFPNavigation
import SwiftUI
import Testing
import UIKit
@testable import My_Family_Pal_Mock

/// Native capture tests of the main navigation and of data and connection on iOS (00-compartilhado, ADR-0044): the
/// whole app frame (`RootView`) of the Mock variant, with the in-memory adapters (Guilherme's seed family), in each
/// state of `roteiro-de-captura.json`, light and dark. Writes `ios-<id>-<size>[-escuro].png` to the `MFP_SNAPSHOTS_DIR` folder (without the
/// variable it only renders). They run on the simulator, hosted by the Mock app: `MFP_SNAPSHOT_PACKAGES=App scripts/snapshots.sh`.
/// Design adherence compares these captures; the end-to-end journeys (Maestro, real dev) prove the behaviour and are
/// not compared with the prototype (ADR-0066).
@MainActor @Suite(.serialized) struct NavigationSnapshotTests {
    enum Size: String {
        case compact, medium, expanded, large
        /// Same measurements as comparar-design.cjs; iPhone in compact and iPad (regular width) in the others.
        var screen: CGSize {
            switch self {
            case .compact: CGSize(width: 390, height: 844)
            case .medium: CGSize(width: 673, height: 841)
            case .expanded: CGSize(width: 1024, height: 768)
            case .large: CGSize(width: 1440, height: 900)
            }
        }
    }

    /// The Mock app as a launch builds it (`AppDependencies.variant()`), signed in, with the launch options of the
    /// E2E personas (`mfp.persona`, `mfp.offline`) given the way the app reads them.
    private func app(persona: String = "admin", offline: Bool = false, keepCache: Bool = false) async -> AppDependencies {
        let defaults = UserDefaults.standard
        defaults.set(persona, forKey: "mfp.persona")
        defaults.set(offline ? "1" : "0", forKey: "mfp.offline")
        defaults.set("dev-user", forKey: "mfp.session.user")
        // An order of the menu saved on the simulator by an earlier run would change the captures.
        for key in defaults.dictionaryRepresentation().keys
        where key.hasPrefix("mfp.preferences.") || key.hasPrefix("mfp.mock.preferences.") { defaults.removeObject(forKey: key) }
        DestinationBadges.shared.publish(.family, nil)
        let dependencies = AppDependencies.variant()
        if !keepCache { await dependencies.cache.removeAll() }
        await dependencies.launch()
        return dependencies
    }

    /// Renders the screen in a window of the Mock app that hosts the tests, lets the screens load what they show, and
    /// writes the image of that window. No safe area, like Roborazzi on Android and the captures of the feature
    /// packages: the prototype frame (390×844 etc.) is the app area, without status or gesture bars.
    private func capture<V: View>(_ id: String, _ size: Size = .compact, @ViewBuilder _ screen: () -> V,
                                  after act: @MainActor () -> Void = {}, press label: (@MainActor (String) -> Bool)? = nil) async throws {
        for style in [UIUserInterfaceStyle.light, .dark] { try await capture(id, size, style, screen, after: act, press: label) }
    }

    /// Returns where the touched button was in the window.
    @discardableResult
    private func capture<V: View>(_ id: String, _ size: Size, _ style: UIUserInterfaceStyle, _ screen: () -> V,
                                  after act: @MainActor () -> Void, press label: (@MainActor (String) -> Bool)?) async throws -> CGRect? {
        // The sheets and dialogs of the screen are drawn over it, as the prototype draws them.
        let host = MfpDialogHost()
        let root = screen()
            .overlay { DialogLayer(host: host) }
            .tint(MfpTint.color)
            .environment(\.locale, Locale(identifier: "pt_BR"))
            .environment(\.mfpDialogHost, host)
        let controller = UIHostingController(rootView: root)
        controller.traitOverrides.horizontalSizeClass = size == .compact ? .compact : .regular
        controller.traitOverrides.verticalSizeClass = .regular
        controller.traitOverrides.userInterfaceIdiom = size == .compact ? .phone : .pad
        controller.traitOverrides.userInterfaceStyle = style
        controller.traitOverrides.preferredContentSizeCategory = .large
        let scene = try #require(UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }.first)
        let window = UIWindow(windowScene: scene)
        let frame = CGRect(origin: .zero, size: size.screen)
        window.frame = frame
        window.rootViewController = controller
        window.isHidden = false
        defer { window.isHidden = true }
        window.layoutIfNeeded()
        let bars = window.safeAreaInsets
        controller.additionalSafeAreaInsets = UIEdgeInsets(top: -bars.top, left: -bars.left, bottom: -bars.bottom, right: -bars.right)
        // The screens read from the in-memory adapters in their own tasks; the image is taken when they are at rest.
        try await settle()
        act()
        try await settle()
        var touched: CGRect?
        if let label {
            Self.readable()
            try await settle()
            let button = try #require(Self.element(in: window, label), "the button is on screen")
            touched = window.convert(button.accessibilityFrame, from: scene.screen.coordinateSpace)
            #expect(button.accessibilityActivate())
            try await settle()
        }
        let format = UIGraphicsImageRendererFormat()
        format.scale = 2
        let image = UIGraphicsImageRenderer(size: size.screen, format: format).image { _ in
            window.drawHierarchy(in: frame, afterScreenUpdates: true)
        }
        let png = try #require(image.pngData())
        #expect(image.size == size.screen)
        if let folder = ProcessInfo.processInfo.environment["MFP_SNAPSHOTS_DIR"].map({ URL(fileURLWithPath: $0) }) {
            try FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
            try png.write(to: folder.appendingPathComponent("ios-\(id)-\(size.rawValue)\(style == .dark ? "-escuro" : "").png"))
        }
        return touched
    }

    /// SwiftUI only builds its accessibility elements when something asks for them, as the interface tests do.
    private static func readable() {
        let root = ProcessInfo.processInfo.environment["IPHONE_SIMULATOR_ROOT"] ?? ""
        guard let library = dlopen(root + "/usr/lib/libAccessibility.dylib", RTLD_NOW),
              let symbol = dlsym(library, "_AXSSetAutomationEnabled") else { return }
        unsafeBitCast(symbol, to: (@convention(c) (Int32) -> Void).self)(1)
    }

    /// The element VoiceOver reads with this label, found in the window the way an assistive technology walks it.
    private static func element(in root: NSObject, _ matches: (String) -> Bool) -> NSObject? {
        if root.isAccessibilityElement, root.accessibilityTraits.contains(.button), let label = root.accessibilityLabel, matches(label) { return root }
        var children = (root.accessibilityElements ?? []).compactMap { $0 as? NSObject }
        if children.isEmpty {
            let count = root.accessibilityElementCount()
            if count != NSNotFound, count > 0 { children = (0..<count).compactMap { root.accessibilityElement(at: $0) as? NSObject } }
        }
        if children.isEmpty, let view = root as? UIView { children = view.subviews }
        for child in children { if let found = element(in: child, matches) { return found } }
        return nil
    }

    private struct DialogLayer: View {
        let host: MfpDialogHost
        var body: some View { if let content = host.content { content } }
    }

    private func settle() async throws {
        for _ in 0..<10 {
            try await Task.sleep(for: .milliseconds(100))
            await Task.yield()
        }
    }

    /// The app opens on the account's destination (Início, once the opening screen has read the family); then the
    /// person goes to Família, the only area with data in the three apps (the example content of the script).
    private func family(_ id: String, _ size: Size = .compact, persona: String = "admin",
                        path: [MFPNavigation.Route] = []) async throws {
        let d = await app(persona: persona)
        try await capture(id, size, { RootView(dependencies: d, router: d.router) }, after: {
            #expect(d.router.entry == nil, "the app is past the opening screens")
            d.router.select(.family)
            d.router.familyPath = path
        })
    }

    @Test("[RF-APP-NAV-001][RF-APP-NAV-002][RF-APP-NAV-004] nav-barra")
    func navBarra() async throws { try await family("nav-barra") }

    @Test("[RF-APP-NAV-001][RF-APP-NAV-002][RF-APP-NAV-004] nav-rail")
    func navRail() async throws { try await family("nav-rail", .medium) }

    @Test("[RF-APP-NAV-001][RF-APP-NAV-002][RF-APP-NAV-004] nav-gaveta")
    func navGaveta() async throws {
        try await family("nav-gaveta", .expanded)
        try await family("nav-gaveta", .large)
    }

    @Test("[RF-APP-NAV-005] nav-tela-interna")
    func navTelaInterna() async throws { try await family("nav-tela-interna", path: [.familyMember(id: "m-marina1")]) }

    @Test("[RF-APP-NAV-010] nav-mais-personalizar")
    func navMaisPersonalizar() async throws { try await family("nav-mais-personalizar", path: [.familyMember(id: "m-guilherme"), .familyPreferences]) }

    /// What `router.showingNavigationSettings` presents over the app (a full-screen cover).
    @Test("[RF-APP-NAV-010] nav-personalizar")
    func navPersonalizar() async throws {
        let d = await app()
        try await capture("nav-personalizar") { CustomizeNavigationView(router: d.router) }
    }

    /// Marked and not saved yet, as in the prototype: "Salvar" is available.
    @Test("[RF-INI-ATALHO-002] C01 personalizar-atalhos")
    func personalizarAtalhos() async throws { try await shortcuts("personalizar-atalhos", ["nutrition/recipes", "health/measurements"]) }

    @Test("[RF-INI-ATALHO-002] C02 personalizar-atalhos-limite")
    func personalizarAtalhosLimite() async throws {
        try await shortcuts("personalizar-atalhos-limite", ["nutrition/recipes", "health/measurements", "health/workouts", "nutrition/diary"])
    }

    private func shortcuts(_ id: String, _ picked: [String]) async throws {
        let d = await app()
        let screen = CustomizeNavigationView(router: d.router)
        try await capture(id) { screen } after: { _ = Task { try await screen.pick(picked) } }
    }

    /// Saved: the destination behind says so, with the new order in the bar.
    @Test("[RF-APP-NAV-010][RF-APP-DADOS-005] C01 nav-ordem-salva")
    func navOrdemSalva() async throws {
        let d = await app()
        let notices = MfpSnackbarCenter()
        try await capture("nav-ordem-salva") { RootView(dependencies: d, router: d.router, notices: notices) } after: {
            d.router.select(.family)
            d.router.saveNavigationOrder([.home, .nutrition, .assistant, .health, .family])
            notices.show(MfpSnackbarMessage(AppText.navigationSaved))
        }
        d.router.saveNavigationOrder(nil)
    }

    /// Ana's invite expired: Família carries the badge once the administrator's list loads.
    @Test("[RF-APP-NAV-006] nav-selo")
    func navSelo() async throws {
        try await family("nav-selo")
        #expect(DestinationBadges.shared.badges[.family]?.count == 1)
    }

    @Test("[RF-APP-NAV-007] nav-secoes")
    func navSecoes() async throws {
        let d = await app()
        try await capture("nav-secoes") { RootView(dependencies: d, router: d.router) } after: { d.router.select(.health) }
    }

    @Test("[RF-APP-NAV-007] nav-secoes-alimentacao")
    func navSecoesAlimentacao() async throws {
        let d = await app()
        // Diário opens first (DEC-526); the prototype's state shows the Cardápio section.
        try await capture("nav-secoes-alimentacao") { RootView(dependencies: d, router: d.router) } after: { d.router.go(to: .menu) }
    }

    @Test("[RF-APP-NAV-007] nav-secoes-gaveta")
    func navSecoesGaveta() async throws {
        let d = await app()
        // The example of the prototype: no expired invite, and the day of "Pernas 1" open beside the list.
        try await capture("nav-secoes-gaveta", .large) { RootView(dependencies: d, router: d.router) } after: {
            d.router.select(.health)
            DestinationBadges.shared.publish(.family, nil)
        } press: { $0.contains("Pernas 1") }
    }

    /// Wide window: the drawer lists the sections of Saúde, and touching one opens Saúde in it.
    @Test("[RF-APP-NAV-007] C04 Seções na gaveta")
    func sectionsInTheDrawer() async throws {
        let d = await app()
        try await capture("nav-secoes-gaveta-objetivos", .large, .light, { RootView(dependencies: d, router: d.router) },
                          after: { d.router.select(.health) }, press: { $0 == "Objetivos" })
        #expect(d.router.selectedTab == .health)
        #expect(d.router.section(of: .health) == .goals)
    }

    /// A free workout of Guilherme under way, with Medidas open: the card is above the bar of the phone and, in a wide
    /// window, in the middle of the content column, beside the drawer. Touching it opens the workout in Treinos.
    @Test("[RF-SAU-EXECUCAO-015] C01 C05 the card in the app, on the phone and in a wide window")
    func sessionBarInTheApp() async throws {
        for size in [Size.compact, .large] {
            let d = await app()
            let uc = d.workouts.useCases
            if let open = await uc.ongoingOnDevice() { await uc.discard(open) }
            let data = try await uc.overview(memberId: nil)
            let session = try await uc.start(workout: nil, member: data.member, viewer: data.viewer, freeName: "Treino livre")
            let card = try await capture("nav-treino-em-andamento", size, .light, { RootView(dependencies: d, router: d.router) },
                                         after: { d.router.go(to: .measurements) }, press: { $0.hasPrefix("Treino em andamento") })
            let frame = try #require(card)
            let side = size == .large ? MfpNavRail.width(expanded: true) : 0
            #expect(frame.minX >= side && frame.maxX <= size.screen.width && frame.maxY <= size.screen.height, "\(frame)")
            #expect(abs(frame.midX - (side + size.screen.width) / 2) < 1, "\(frame)")
            #expect(d.router.section(of: .health) == .workouts && d.router.workoutsDeep, "the workout is open")
            await uc.discard(session)
        }
    }

    /// Without a connection, touching "Adicionar membro": the notice, and nothing kept to send later.
    @Test("[RF-APP-DADOS-004] C01 dados-acao-indisponivel")
    func dadosAcaoIndisponivel() async throws {
        // An app for each theme: the notice lives 4 s from the first touch, so in a shared app it was leaving in the second image.
        for style in [UIUserInterfaceStyle.light, .dark] {
            let online = await app()
            try await capture("dados-acao-indisponivel", .compact, style, { RootView(dependencies: online, router: online.router) },
                              after: { online.router.select(.family) }, press: nil)
            let offline = await app(offline: true, keepCache: true)
            try await capture("dados-acao-indisponivel", .compact, style, { RootView(dependencies: offline, router: offline.router) },
                              after: { offline.router.select(.family) }, press: { $0 == "Adicionar membro" })
            #expect(offline.router.familyPath.isEmpty, "the form does not open")
        }
    }

    /// The opening screen before an account: no bar, rail or drawer (only on the web is it a received invite).
    @Test("[RF-APP-NAV-005] C01 nav-entrada")
    func navEntrada() async throws {
        let d = await app()
        try await capture("nav-entrada") { RootView(dependencies: d, router: d.router) } after: { d.router.go(to: .intro) }
        #expect(d.router.entry == .intro)
    }

    /// Seven destinations (the app has five): Saúde opened from "Mais" leaves "Mais" current in the bar.
    @Test("[RF-APP-NAV-010] C05 nav-mais-atual")
    func navMaisAtual() async throws {
        let order = ["Início", "Calendário", "Tarefas", "Alimentação", "Saúde", "Assistente", "Família"]
        let glyphs = [MfpGlyph.home, MfpGlyph.document, MfpGlyph.check, MfpGlyph.food, MfpGlyph.health, MfpGlyph.assistant, MfpGlyph.family]
        let arranged = MFPNavigation.Tab.arrange(zip(order, glyphs).map { MfpNavItem(id: $0, label: $0, glyph: $1) })
        let bar = MfpTabBar(items: MoreDestinations.barItems(arranged.bar, more: arranged.more),
                            selected: MFPNavigation.Tab.barCurrent("Saúde", in: order) ?? MoreDestinations.id,
                            label: AppText.shellMainNavigation, onSelect: { _ in })
        #expect(bar.selected == MoreDestinations.id)
        try await capture("nav-mais-atual") {
            VStack(spacing: 0) { Spacer(); bar }.background(MfpColor.bgApp).ignoresSafeArea()
        }
    }

    @Test("[RF-APP-NAV-005] nav-tela-interna-larga")
    func navTelaInternaLarga() async throws { try await family("nav-tela-interna-larga", .medium, path: [.familyMember(id: "m-marina1")]) }

    /// Lia, with the linked dependent account: the family without "Adicionar membro".
    @Test("[RF-APP-NAV-008] nav-dependente")
    func navDependente() async throws { try await family("nav-dependente", persona: "dependente") }

    /// Back to Família after another destination: what the device kept shows at once.
    @Test("[RF-APP-DADOS-001] dados-guardado")
    func dadosGuardado() async throws {
        let d = await app()
        try await capture("dados-guardado") { RootView(dependencies: d, router: d.router) } after: { d.router.select(.family) }
        try await capture("dados-guardado") { RootView(dependencies: d, router: d.router) } after: {
            d.router.select(.home)
            d.router.select(.family)
        }
    }

    /// The list right after it was read again (the pull gesture itself is the system's).
    @Test("[RF-APP-DADOS-002] dados-atualizado")
    func dadosAtualizado() async throws { try await family("dados-atualizado") }

    /// The family was read with a connection; the app opens again without one and shows what the device kept.
    @Test("[RF-APP-DADOS-003][RF-APP-DADOS-004] dados-sem-conexao")
    func dadosSemConexao() async throws {
        let online = await app()
        try await capture("dados-sem-conexao") { RootView(dependencies: online, router: online.router) } after: { online.router.select(.family) }
        let offline = await app(offline: true, keepCache: true)
        try await capture("dados-sem-conexao") { RootView(dependencies: offline, router: offline.router) } after: { offline.router.select(.family) }
    }

    /// Back from "Adicionar membro", with Bia's invite ready: she is at the end of the list, and the notice confirms the
    /// invite. The form is submitted through its own model, because the system's share sheet covers the window; one app for
    /// each appearance, because the notice goes away by itself.
    @Test("[RF-APP-DADOS-006] C02 dados-voltou-da-criacao")
    func dadosVoltouDaCriacao() async throws {
        for style in [UIUserInterfaceStyle.light, .dark] {
            let d = await app()
            let add = d.family.addModel()
            add.name = "Bia"
            guard case .shared? = await add.submit() else { Issue.record("expected the invite of Bia"); return }
            try await capture("dados-voltou-da-criacao", .compact, style, { RootView(dependencies: d, router: d.router) },
                              after: { d.router.select(.family) }, press: nil)
        }
    }

    // MARK: Keyboard and sheets (RF-APP-TELA-001 and 002); the open sheet is in RecipesSnapshotTests, and
    // what needs the system's own, in KeyboardAndSheetUITests.

    @Test("[RF-APP-TELA-001] tela-formulario")
    func telaFormulario() async throws { try await family("tela-formulario", path: [.familyAdd]) }
}
