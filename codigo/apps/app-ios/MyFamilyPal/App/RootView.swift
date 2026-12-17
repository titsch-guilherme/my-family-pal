import MFPDesignSystem
import MFPFeatureFoods
import MFPFeatureMenu
import MFPFeatureRecipes
import MFPNavigation
import SwiftUI

private typealias Destination = MFPNavigation.Tab

/// Moldura do app com a navegação principal do protótipo aprovado (00-compartilhado, navegacao-principal,
/// RF-APP-NAV-*): TabBar em `compact` (< 600 pt), rail em `medium`/`expanded` e gaveta em `large`/`xlarge` (≥ 1200 pt),
/// pela largura da janela (ADR-0028), na ordem do membro com "Mais". Cada destino fica montado (estado, pilha e
/// rascunhos preservados ao trocar, RN-APP-NAV-004) num `TabView` com a barra do sistema escondida; só o atual
/// aparece e recebe toque e VoiceOver.
struct RootView: View {
    let dependencies: AppDependencies
    @Bindable var router: AppRouter
    @State private var badges = DestinationBadges.shared
    @State private var keyboardOpen = false

    var body: some View {
        Group {
            if !router.launched {
                ProgressView().frame(maxWidth: .infinity, maxHeight: .infinity).background(MfpColor.bgApp)
            } else if let entry = router.entry {
                entryView(entry).background(MfpColor.bgApp)
            } else {
                shell
            }
        }
        .task { await dependencies.launch() }
        // Signed in (or a family created): the member's preferences come from the service (ADR-0070).
        .onChange(of: router.entry == nil) { _, inMainArea in
            if inMainArea { Task { await dependencies.connectPreferences() } }
        }
        .fullScreenCover(item: inviteBinding) { invite in
            // Aceitar convite (RF-IDF-CONVITE-009 a -014), por cima de qualquer tela, com ou sem sessão: tela de entrada do
            // protótipo, sem barra; as ações do próprio convite levam ao app.
            NavigationStack {
                dependencies.family.makeInviteView(token: invite.token, navigator: router)
            }
        }
        // Seu perfil (sem família) em tela cheia, com a TopBar e o voltar do protótipo.
        .fullScreenCover(isPresented: $router.showingAccount) {
            NavigationStack { dependencies.account.makeProfileView(navigator: router) }
        }
        .fullScreenCover(isPresented: $router.showingNavigationSettings) {
            CustomizeNavigationView(router: router)
        }
        .sheet(isPresented: $router.showingMore) { moreSheet }
        #if os(iOS)
        .onReceive(NotificationCenter.default.publisher(for: UIResponder.keyboardWillShowNotification)) { _ in keyboardOpen = true }
        .onReceive(NotificationCenter.default.publisher(for: UIResponder.keyboardWillHideNotification)) { _ in keyboardOpen = false }
        #endif
        .environment(\.mfpKeyboardNext, AppText.keyboardNext)
        .environment(\.mfpSheetTexts, MfpSheetTexts(discardTitle: AppText.sheetDiscardTitle, keepEditing: AppText.sheetKeepEditing,
                                                    discard: AppText.sheetDiscard))
    }

    @ViewBuilder private func entryView(_ route: MFPNavigation.Route) -> some View {
        switch route {
        case .intro: dependencies.account.makeIntroView(navigator: router)
        case .accountStart: dependencies.account.makeStartView(navigator: router)
        case .accountTerms: dependencies.account.makeTermsView(navigator: router)
        default: dependencies.family.makeCreateFamilyView(navigator: router)
        }
    }

    // MARK: - Navegação

    private var arranged: (bar: [Destination], more: [Destination], drawer: [Destination]) { Destination.arrange(router.navigationOrder) }

    private func item(_ d: Destination) -> MfpNavItem {
        let badge = badges.badges[d]
        return MfpNavItem(id: d.rawValue, label: label(d), glyph: glyph(d), module: module(d), badge: badge?.count, badgeLabel: badge?.label)
    }

    private var barItems: [MfpNavItem] {
        let a = arranged
        guard !a.more.isEmpty else { return a.bar.map(item) }
        let count = a.more.compactMap { badges.badges[$0]?.count }.reduce(0, +)
        let labels = a.more.compactMap { badges.badges[$0]?.label }
        return a.bar.map(item) + [MfpNavItem(id: Self.moreId, label: AppText.navMore, glyph: MfpGlyph.more, badge: count > 0 ? count : nil, badgeLabel: labels.isEmpty ? nil : labels.joined(separator: ", "))]
    }

    private static let moreId = "more"

    private var barSelection: String {
        Destination.barCurrent(router.selectedTab, in: arranged.drawer)?.rawValue ?? Self.moreId
    }

    private func onSelect(_ item: MfpNavItem) {
        if item.id == Self.moreId { router.showingMore = true; return }
        if let d = Destination(rawValue: item.id) { router.select(d) }
    }

    private var shell: some View {
        GeometryReader { geo in
            let form = NavigationForm.forWidth(geo.size.width)
            VStack(spacing: 0) {
                HStack(spacing: 0) {
                    if form != .bar {
                        let drawer = form == .drawer
                        MfpNavRail(
                            items: drawer ? arranged.drawer.map(item) : barItems,
                            selected: drawer ? router.selectedTab.rawValue : barSelection,
                            expanded: drawer,
                            label: AppText.shellMainNavigation,
                            sections: drawer ? railSections : [],
                            onSelect: onSelect,
                            onSelectSection: { section in
                                if let route = router.selectedTab.sections.first(where: { "\($0)" == section.id }) { router.go(to: route) }
                            }
                        )
                    }
                    // TabView só como contêiner que mantém cada destino montado e tira os outros do VoiceOver e do toque;
                    // a barra do sistema fica escondida e a navegação é a TabBar/rail próprios do protótipo.
                    TabView(selection: $router.selectedTab) {
                        ForEach(router.available, id: \.self) { d in
                            destination(d)
                                // Toques no destino atual: a raiz rola ao topo e a seção volta à raiz (RF-APP-NAV-003).
                                .environment(\.mfpReselections, router.reselections(of: d))
                                .tag(d)
                                .toolbar(.hidden, for: .tabBar)
                        }
                    }
                    .frame(maxWidth: .infinity, maxHeight: .infinity)
                    .environment(\.mfpLeadingNavigationWidth, form != .bar ? MfpNavRail.width(expanded: form == .drawer) : 0)
                }
                // RN-APP-NAV-006: a barra só nas telas raiz e escondida com o teclado aberto. Fica abaixo do conteúdo (não
                // por cima, como um safeAreaInset, que o TabView não repassa às telas: o botão do rodapé ficava sob a barra).
                if router.showsBar(form: form, keyboardOpen: keyboardOpen) {
                    MfpTabBar(items: barItems, selected: barSelection, label: AppText.shellMainNavigation, onSelect: onSelect)
                }
            }
        }
        .background(MfpColor.bgApp)
    }

    private var railSections: [MfpNavRail.Section] {
        let tab = router.selectedTab
        guard tab.sections.count > 1 else { return [] }
        let current = router.section(of: tab)
        return tab.sections.map { MfpNavRail.Section(id: "\($0)", label: sectionLabel($0), selected: $0 == current) }
    }

    // MARK: - Destinos

    @ViewBuilder private func destination(_ d: Destination) -> some View {
        switch d {
        case .home:
            NavigationStack {
                // The Home draws its own TopBar (greeting, date, "Atualizar" and the avatar).
                dependencies.home.makeRootView(model: dependencies.homeModel, navigator: router, shortcuts: router.homeShortcuts,
                                               launched: dependencies.homeLaunched, reselections: router.reselections(of: .home))
                    .toolbar(.hidden, for: .navigationBar)
            }
        case .health where router.section(of: .health) == .workouts:
            // Treinos desenha a própria TopBar (sobretítulo "Saúde", biblioteca) com o seletor de seção abaixo dela.
            NavigationStack {
                dependencies.workouts.makeRootView(sectionNav: AnyView(healthSections), onDepthChange: { router.workoutsDeep = $0 })
                    .toolbar(.hidden, for: .navigationBar)
            }
        case .health where [.goals, .measurements].contains(router.section(of: .health)):
            // Objetivos e Medidas desenham a própria TopBar com o seletor de seção e os membros abaixo dela.
            NavigationStack {
                dependencies.goals.makeRootView(section: router.section(of: .health) == .goals ? .goals : .measurements,
                                                sectionNav: AnyView(healthSections), onDepthChange: { router.goalsDeep = $0 })
                    .id(router.section(of: .health))
                    .toolbar(.hidden, for: .navigationBar)
            }
        case .nutrition where [.diary, .foods, .recipes, .menu].contains(router.section(of: .nutrition)):
            // Diário, Alimentos, Receitas e Cardápio desenham a própria TopBar com o seletor de seção abaixo dela (prototypes
            // Diario, Alimentos, Receitas, Cardapio). Uma seção aberta por outra (Registrar no diário, Cadastrar alimento, Nova
            // receita, Ver meta) entra na tela pedida.
            NavigationStack {
                Group {
                    switch router.section(of: .nutrition) {
                    case .diary:
                        let initial: [FoodsScreen] = switch router.nutritionEntry {
                        case .diaryLogRecipe(let id): [.logRecipe(id)]
                        case .memberTargets: [.targets]
                        default: []
                        }
                        dependencies.foods.makeDiaryView(sectionNav: AnyView(nutritionSections), navigator: router, initial: initial,
                                                         onDepthChange: { router.foodsDeep = $0 })
                    case .recipes:
                        dependencies.recipes.makeRootView(
                            sectionNav: AnyView(nutritionSections),
                            onLog: router.allows(.diary) ? { router.go(to: .diaryLogRecipe(recipeId: $0)) } : nil,
                            onCreateFood: router.allows(.foods) ? { router.go(to: .foodCreate) } : nil,
                            initial: router.nutritionEntry == .recipeCreate ? [.create] : [],
                            onDepthChange: { router.foodsDeep = $0 })
                    case .menu:
                        dependencies.menu.makeRootView(sectionNav: AnyView(nutritionSections), onLink: menuLink, onDepthChange: { router.foodsDeep = $0 })
                    default:
                        dependencies.foods.makeRootView(sectionNav: AnyView(nutritionSections),
                                                        initial: router.nutritionEntry == .foodCreate ? [.create(barcode: nil)] : [],
                                                        onDepthChange: { router.foodsDeep = $0 })
                    }
                }
                // Recriada ao trocar de seção ou num pedido novo de outra seção, não ao trocar de destino (RN-APP-NAV-004).
                .id("\(router.section(of: .nutrition))-\(router.nutritionEntries)")
                .toolbar(.hidden, for: .navigationBar)
            }
        case .nutrition, .health:
            NavigationStack {
                rootScreen(title: label(d)) {
                    VStack(alignment: .leading, spacing: MfpSpace.s3) {
                        MfpSectionNav(
                            label: d == .health ? AppText.navigationHealthSections : AppText.navigationNutritionSections,
                            sections: d.sections.map { (sectionLabel($0), $0 == router.section(of: d)) },
                            onSelect: { router.go(to: d.sections[$0]) }
                        )
                        .padding(.horizontal, MfpSpace.s4)
                        sectionView(router.section(of: d))
                    }
                }
            }
        case .assistant:
            NavigationStack {
                rootScreen(title: AppText.navAssistant) { dependencies.assistant.makeRootView() }
            }
        case .family:
            // Telas do módulo 01: a TopBar própria em cada uma fica com a implementação do módulo no iOS.
            dependencies.family.makeStack(path: $router.familyPath, navigator: router)
        }
    }

    /// Where the menu leads: Receitas, Nova receita, or a member's targets in the Diary (RF-ALI-CARDAPIO-002, -009).
    private func menuLink(_ link: MenuLink) {
        switch link {
        case .recipes: router.go(to: .recipes)
        case .recipeCreate: router.go(to: .recipeCreate)
        case .targets(let id):
            dependencies.foods.changes.memberId = id
            router.go(to: .memberTargets(memberId: id))
        }
    }

    private var nutritionSections: some View {
        MfpSectionNav(label: AppText.navigationNutritionSections,
                      sections: Destination.nutrition.sections.map { (sectionLabel($0), $0 == router.section(of: .nutrition)) },
                      onSelect: { router.go(to: Destination.nutrition.sections[$0]) })
    }

    private var healthSections: some View {
        MfpSectionNav(label: AppText.navigationHealthSections,
                      sections: Destination.health.sections.map { (sectionLabel($0), $0 == router.section(of: .health)) },
                      onSelect: { router.go(to: Destination.health.sections[$0]) })
    }

    /// Tela raiz com a TopBar grande do protótipo no lugar da barra de navegação do sistema.
    private func rootScreen<Content: View>(title: String, @ViewBuilder content: () -> Content) -> some View {
        content()
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .top)
            .safeAreaInset(edge: .top, spacing: 0) { MfpTopBar(title, large: true) }
            .background(MfpColor.bgApp)
            .toolbar(.hidden, for: .navigationBar)
    }

    @ViewBuilder private func sectionView(_ route: MFPNavigation.Route) -> some View {
        switch route {
        case .menu: dependencies.menu.makeRootView()
        case .recipes: dependencies.recipes.makeRootView()
        case .diary: dependencies.foods.makeDiaryView()
        case .foods: dependencies.foods.makeRootView()
        case .workouts: dependencies.workouts.makeRootView()
        case .goals: dependencies.goals.makeRootView()
        default:
            // Medidas (Progresso e medidas, módulo 03): esqueleto até a tela do módulo existir.
            MfpCard {
                Text(AppText.navMeasurements).font(MfpFont.h2).foregroundStyle(MfpColor.textPrimary)
            }
            .padding(MfpSpace.s4)
        }
    }

    // MARK: - "Mais"

    private var moreSheet: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: MfpSpace.s2) {
                    ForEach(arranged.more, id: \.self) { d in
                        Button { router.select(d) } label: {
                            MfpListItem(label(d), meta: badges.badges[d]?.label, selected: d == router.selectedTab, chevron: true) {
                                MfpListItemIcon(path: glyph(d), module: module(d))
                            }
                        }
                        .buttonStyle(.plain)
                    }
                    Button { router.go(to: .navigationSettings) } label: {
                        MfpListItem(AppText.navigationCustomize, chevron: true)
                    }
                    .buttonStyle(.plain)
                }
                .padding(MfpSpace.s4)
            }
            .background(MfpColor.bgApp)
            .navigationTitle(AppText.navMore)
            .toolbar { ToolbarItem(placement: .cancellationAction) { Button(AppText.commonClose) { router.showingMore = false } } }
        }
        .presentationDetents([.medium, .large])
    }

    private func label(_ d: Destination) -> String { d.label }
    private func glyph(_ d: Destination) -> String { d.glyph }
    private func module(_ d: Destination) -> MfpModule? { d.module }

    private func sectionLabel(_ route: MFPNavigation.Route) -> String { route.sectionLabel }

    private var inviteBinding: Binding<InviteItem?> {
        Binding(get: { router.pendingInviteToken.map(InviteItem.init(token:)) },
                set: { if $0 == nil { router.pendingInviteToken = nil } })
    }
}

private struct InviteItem: Identifiable { let token: String; var id: String { token } }
