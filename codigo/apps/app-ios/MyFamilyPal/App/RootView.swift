import MFPDesignSystem
import MFPFeatureFoods
import MFPFeatureMenu
import MFPFeatureRecipes
import MFPFeatureWorkouts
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
    /// What the app itself confirms ("Ordem da navegação salva").
    @State var notices = MfpSnackbarCenter()
    /// The action dock on screen: the app's messages sit above it.
    @State private var docks = MfpDocks()

    var body: some View {
        Group {
            if !router.launched {
                ProgressView().frame(maxWidth: .infinity, maxHeight: .infinity).background(MfpColor.bgApp)
            } else if let entry = router.entry {
                entryView(entry).background(MfpColor.bgApp)
            } else {
                shell.id(router.familyChanges)
            }
        }
        .task { await dependencies.launch() }
        // Units of the account, else of the app language, for the screens of every feature (RN-IDF-MEMBRO-018).
        .onChange(of: router.preferences.preferences.units?.value ?? nil, initial: true) { _, units in
            UnitsInUse.shared.set(UnitChoice.effective(units, language: .of()))
        }
        // Rest end sound of the account, Classic when never chosen (RF-SAU-EXECUCAO-014).
        .onChange(of: router.preferences.preferences.restSound?.value ?? nil, initial: true) { _, sound in
            RestSoundInUse.shared.set(sound ?? .classic)
        }
        // "Registrar" that ended after its screen was left: said on the screen the person is on (RN-ALI-DIARIO-024).
        .onChange(of: dependencies.foods.changes.said) { _, said in
            guard let said else { return }
            let action = said.undoes || router.allows(.diary) ? said.actionLabel : nil
            notices.show(MfpSnackbarMessage(said.text, actionLabel: action), action: action == nil ? nil : {
                if said.undoes { return dependencies.foods.changes.undo(said) }
                dependencies.foods.changes.view(said)
                router.go(to: .diary)
            })
        }
        // Signed in (or a family created): the member's preferences come from the service (ADR-0070).
        .onChange(of: router.entry == nil) { _, inMainArea in
            Task { if inMainArea { await dependencies.connectPreferences() } else { await dependencies.leftMainArea() } }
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
            CustomizeNavigationView(router: router, onSaved: { notices.show(MfpSnackbarMessage(AppText.navigationSaved)) })
        }
        .sheet(isPresented: $router.showingMore) { moreSheet }
        #if os(iOS)
        .onReceive(NotificationCenter.default.publisher(for: UIResponder.keyboardWillShowNotification)) { _ in keyboardOpen = true }
        .onReceive(NotificationCenter.default.publisher(for: UIResponder.keyboardWillHideNotification)) { _ in keyboardOpen = false }
        #endif
        .environment(\.mfpOnline, dependencies.connectivity.isOnline)
        .environment(\.mfpKeyboardNext, AppText.keyboardNext)
        .environment(\.mfpSheetTexts, MfpSheetTexts(discardTitle: AppText.sheetDiscardTitle, keepEditing: AppText.sheetKeepEditing,
                                                    discard: AppText.sheetDiscard))
    }

    @ViewBuilder private func entryView(_ route: MFPNavigation.Route) -> some View {
        switch route {
        case .intro: dependencies.account.makeIntroView(navigator: router)
        case .accountBlocked: dependencies.account.makeBlockedView(navigator: router)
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

    private var barItems: [MfpNavItem] { MoreDestinations.barItems(arranged.bar.map(item), more: arranged.more.map(item)) }

    private var barSelection: String {
        Destination.barCurrent(router.selectedTab, in: arranged.drawer)?.rawValue ?? MoreDestinations.id
    }

    private func onSelect(_ item: MfpNavItem) {
        if item.id == MoreDestinations.id { router.showingMore = true; return }
        if let d = Destination(rawValue: item.id) { router.select(d) }
    }

    private var shell: some View {
        GeometryReader { geo in
            let form = NavigationForm.forWidth(geo.size.width)
            let above = sessionBar
            VStack(spacing: 0) {
                // At the top: over the keyboard on a phone on its side, the rail is taller than what is left for the screen.
                HStack(alignment: .top, spacing: 0) {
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
                                .environment(\.mfpAboveNavigation, d == router.selectedTab ? above : nil)
                        }
                    }
                    .frame(maxWidth: .infinity, maxHeight: .infinity)
                    .environment(\.mfpDocks, docks)
                    .environment(\.mfpAppSnackbars, notices)
                    .mfpSnackbar(notices, above: docks)
                    .environment(\.mfpLeadingNavigationWidth, form != .bar ? MfpNavRail.width(expanded: form == .drawer) : 0)
                    // Beside the rail or the drawer, at the end of the content column; the screens with a dock draw it above it.
                    .modifier(BelowContent(bar: docks.carriesAboveNavigation ? nil : above))
                }
                // RN-APP-NAV-006: a barra só nas telas raiz e escondida com o teclado aberto. Fica abaixo do conteúdo (não
                // por cima, como um safeAreaInset, que o TabView não repassa às telas: o botão do rodapé ficava sob a barra).
                if router.showsBar(form: form, keyboardOpen: keyboardOpen) {
                    MfpTabBar(items: barItems, selected: barSelection, label: AppText.shellMainNavigation, onSelect: onSelect)
                }
            }
        }
        .background(MfpColor.bgApp)
        .task { await dependencies.sessionBar.follow() }
    }

    /// Treino em andamento (RF-SAU-EXECUCAO-015); tocar abre a execução em Treinos.
    private var sessionBar: AnyView? {
        guard dependencies.sessionBar.session != nil, router.showsSessionBar(keyboardOpen: keyboardOpen) else { return nil }
        return AnyView(SessionBarView(model: dependencies.sessionBar) { router.go(to: .workouts) })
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
                dependencies.home.makeRootView(model: dependencies.homeModel, navigator: HomeNavigator(dependencies), shortcuts: router.homeShortcuts,
                                               launched: dependencies.homeLaunched, reselections: router.reselections(of: .home))
                    .toolbar(.hidden, for: .navigationBar)
            }
        case .health where router.section(of: .health) == .workouts:
            // Treinos desenha a própria TopBar (sobretítulo "Saúde", biblioteca) com o seletor de seção abaixo dela.
            NavigationStack {
                dependencies.workouts.makeRootView(sectionNav: AnyView(healthSections), sessionBar: dependencies.sessionBar, savedSession: router.savedWorkout,
                                                   onSavedSessionClosed: { router.closeSavedWorkout(back: $0) }, onDepthChange: { router.workoutsDeep = $0 },
                                                   resuming: router.workoutToResume != nil, onResumed: { router.workoutToResume = nil })
                    .toolbar(.hidden, for: .navigationBar)
            }
        case .health where [.goals, .measurements].contains(router.section(of: .health)):
            // Objetivos e Medidas desenham a própria TopBar com o seletor de seção e os membros abaixo dela.
            NavigationStack {
                dependencies.goals.makeRootView(section: router.section(of: .health) == .goals ? .goals : .measurements,
                                                sectionNav: AnyView(healthSections), onDepthChange: { router.goalsDeep = $0 },
                                                creating: router.creatingGoal, onCreating: { router.creatingGoal = false })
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
                        dependencies.foods.makeDiaryView(sectionNav: AnyView(nutritionSections), shoppingList: shoppingList, navigator: router, initial: initial,
                                                         connectivity: dependencies.connectivity, onDepthChange: { router.foodsDeep = $0 })
                    case .recipes:
                        dependencies.recipes.makeRootView(
                            sectionNav: AnyView(nutritionSections), shoppingList: shoppingList,
                            onLog: router.allows(.diary) ? { router.go(to: .diaryLogRecipe(recipeId: $0)) } : nil,
                            onCreateFood: router.allows(.foods) ? { router.go(to: .foodCreate) } : nil,
                            onReadBarcode: router.allows(.foods) ? { router.go(to: .ingredientBarcode) } : nil,
                            initial: router.nutritionEntry == .recipeCreate ? [.create] : [],
                            meal: { if case .recipesOfGroup(let meal) = router.nutritionEntry { meal } else { nil } }(),
                            onDepthChange: { router.foodsDeep = $0 })
                    case .menu:
                        dependencies.menu.makeRootView(connectivity: dependencies.connectivity, search: menuSearch, sectionNav: AnyView(nutritionSections), onLink: menuLink, onDepthChange: { router.foodsDeep = $0 })
                    default:
                        let asked: FoodsScreen? = switch router.nutritionEntry {
                        case .foodCreate: .create(barcode: nil)
                        case .ingredientBarcode: .barcode
                        default: nil
                        }
                        dependencies.foods.makeRootView(sectionNav: AnyView(nutritionSections), shoppingList: shoppingList,
                                                        initial: asked.map { [$0] } ?? [],
                                                        onDepthChange: { router.foodsDeep = $0 },
                                                        onCreateDone: asked != nil ? { foodId in
                                                            // Back to the recipe being written, with the food registered (RF-ALI-RECEITA-003 C05)
                                                            // or found by its barcode (RF-ALI-RECEITA-013).
                                                            if let foodId { dependencies.recipes.useCreatedFood(foodId) }
                                                            router.go(to: .recipes)
                                                        } : nil)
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
            dependencies.family.makeStack(path: $router.familyPath, entries: router.familyEntries, navigator: router, preferences: router.preferences)
        }
    }

    /// Where the menu leads: Receitas, Nova receita, or a member's targets in the Diary (RF-ALI-CARDAPIO-002, -009).
    private func menuLink(_ link: MenuLink) {
        switch link {
        case .recipes: router.go(to: .recipes)
        case .recipesOfGroup(let meal): router.go(to: .recipesOfGroup(meal: meal))
        case .recipeCreate: router.go(to: .recipeCreate)
        case .targets(let id):
            dependencies.foods.changes.memberId = id
            router.go(to: .memberTargets(memberId: id))
        }
    }

    /// The shopping list opened from Diário, Receitas or Alimentos, over that section (RF-ALI-COMPRAS-008); Cardápio opens its own.
    private var shoppingList: (@MainActor (_ onBack: @escaping () -> Void) -> AnyView)? {
        guard router.allows(.menu) else { return nil }
        return { back in
            AnyView(dependencies.menu.makeShoppingList(connectivity: dependencies.connectivity, onBack: back, onOpenMenu: { router.go(to: .menu) }))
        }
    }

    /// The search of the Diary over the menu, for the foods of a meal (RF-ALI-CARDAPIO-021, RN-ALI-CARDAPIO-027).
    private func menuSearch(_ request: MenuSearchRequest, onPicked: @escaping ([PickedItem]) -> Void, onBack: @escaping () -> Void) -> AnyView {
        let search = MenuMealSearch(date: DiaryDay(request.date.year, request.date.month, request.date.day), meal: .init(rawValue: request.meal.rawValue) ?? .lunch,
                                    room: request.room, swap: request.swap)
        return AnyView(dependencies.foods.makeMenuSearch(search, navigator: router, onPicked: { chosen in
            onPicked(chosen.map { PickedItem(food: $0.kind == .food, $0.itemId, measureId: $0.kind == .food ? $0.measureId : nil, quantity: $0.quantity, name: $0.name) })
        }, onBack: onBack))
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
        case .menu: dependencies.menu.makeRootView(connectivity: dependencies.connectivity, search: menuSearch)
        case .recipes: dependencies.recipes.makeRootView()
        case .diary: dependencies.foods.makeDiaryView(connectivity: dependencies.connectivity)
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
        MoreDestinationsView(items: arranged.more.map(item), selected: router.selectedTab.rawValue, onSelect: onSelect,
                             onCustomize: { router.go(to: .navigationSettings) }, onClose: { router.showingMore = false })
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

/// Where the Home leads: the router, after telling the section that opens whose data it shows and to start from its root.
struct HomeNavigator: Navigator {
    let router: AppRouter
    let foods: FoodsChanges
    let menu: MenuFlow

    @MainActor init(_ dependencies: AppDependencies) {
        router = dependencies.router; foods = dependencies.foods.changes; menu = dependencies.menu.flow
    }

    func go(to route: Route) {
        switch route {
        case .memberDiary(let id), .memberTargets(let id): foods.memberId = id; foods.date = nil
        // "Cardápio de hoje" opens today's meals, over the week (PQ-2850).
        case .menuToday: menu.stack = [.today]
        default: break
        }
        router.go(to: route)
    }

    func allows(_ route: Route) -> Bool { router.allows(route) }
}

/// What goes at the end of the content column, under every destination.
private struct BelowContent: ViewModifier {
    let bar: AnyView?

    func body(content: Content) -> some View {
        VStack(spacing: 0) {
            content
            if let bar { bar }
        }
    }
}
