import Foundation
import Observation

/// Estado de navegação do app (no pacote para ser testado sem o app: RF-APP-NAV-003, -005, -007, -010). Implementa a porta `Navigator` do core para as features.
@MainActor @Observable
public final class AppRouter: Navigator {
    public var selectedTab: Tab = .home
    /// Fluxo de entrada em tela cheia, sem as abas (introdução, destino após o login, termos, criar família).
    /// `nil` enquanto o app ainda não sabe se há sessão: mostra a abertura.
    public var entry: Route? = nil
    public var launched = false
    public var familyPath: [Route] = []
    public var showingAccount = false
    public var pendingInviteToken: String?
    /// "Mais" (RN-APP-NAV-002) e Personalizar navegação (RF-APP-NAV-010).
    public var showingMore = false
    public var showingNavigationSettings = false
    /// Última seção usada em cada destino com seções (RN-APP-NAV-008); abre na primeira na primeira visita.
    public var sections: [Tab: Route] = [:]
    /// Toques no destino atual, por destino (RF-APP-NAV-003, APP-P-01): a raiz rola ao topo e, em Saúde e Alimentação,
    /// a seção numa tela interna volta à raiz. Só o destino tocado reage; Família volta à raiz pela própria pilha.
    public var reselections: [Tab: Int] = [:]

    /// Toques no destino atual de `tab`, lidos pela tela dele (`mfpReselections`).
    public func reselections(of tab: Tab) -> Int { reselections[tab] ?? 0 }

    /// Preferências do membro (ADR-0070): a ordem dos destinos vale em todos os aparelhos dele (RN-APP-NAV-013).
    @ObservationIgnored public let preferences: MemberPreferencesStore
    /// Ordem dos destinos do membro (RN-APP-NAV-013), lida das preferências dele no serviço.
    public var navigationOrder: [Tab] { Tab.normalize(preferences.preferences.navigationOrder?.value ?? nil, available: available) }
    /// Destinos que esta variante do app mostra (ADR-0051): a Mock mostra todos; Dev e Prod só os que têm serviço
    /// implementado. Os demais não aparecem na navegação, no "Mais", no Personalizar nem nos atalhos.
    public let available: [Tab]

    /// `preferences`: as do membro com sessão (o app liga o serviço ao entrar); `available` são os destinos da variante,
    /// na ordem padrão.
    public init(preferences: MemberPreferencesStore = MemberPreferencesStore(), available: [Tab] = Tab.defaultOrder) {
        self.preferences = preferences
        self.available = Tab.defaultOrder.filter(available.contains)
    }

    /// Ordem padrão só com os destinos da variante (o "Restaurar padrão" do Personalizar volta a ela).
    public var defaultOrder: [Tab] { available }

    /// A rota pertence a um destino desta variante? Fluxos de entrada e convite não têm destino e são sempre permitidos.
    public func allows(_ route: Route) -> Bool {
        guard let tab = Tab.of(route) else { return true }
        return available.contains(tab)
    }

    /// Chave antiga da ordem guardada só no aparelho (antes da ADR-0070); o app a apaga ao abrir.
    public static let legacyOrderKey = "mfp.navigation.order"

    /// Salva a ordem (`nil` = padrão) nas preferências do membro: vale na hora e vai ao serviço (RF-APP-NAV-010 C01).
    @discardableResult
    public func saveNavigationOrder(_ order: [Tab]?) -> Task<Void, Never> {
        preferences.update(navigationOrder: .set(order.map { $0.map(\.rawValue).filter { $0 != Tab.fixedFirst.rawValue } }))
    }

    /// Seção atual de um destino com seções.
    public func section(of tab: Tab) -> Route { sections[tab] ?? tab.root }

    /// Toque num destino da navegação (RF-APP-NAV-003): troca, preservando o estado; no atual, volta à raiz ou rola ao topo.
    public func select(_ tab: Tab) {
        showingMore = false
        guard available.contains(tab) else { return }
        // Trocar de destino preserva a pilha e os rascunhos de cada um (RN-APP-NAV-004), inclusive a tela de Alimentação
        // aberta por outra seção.
        guard tab == selectedTab else { selectedTab = tab; return }
        if tab == .family && !familyPath.isEmpty { familyPath = [] } else { reselections[tab, default: 0] += 1 }
    }

    /// Treinos fora da tela raiz (biblioteca, execução, resumo): a barra some, como nas telas empilhadas.
    public var workoutsDeep = false
    /// The workout in progress asked for from the Home; Treinos opens it and clears it.
    public var workoutToResume: WorkoutToResume?
    /// The creation of one's own goal asked for from the Home; Objetivos opens it once and clears it.
    public var creatingGoal = false
    /// Objetivos ou Medidas fora da tela raiz (progresso, formulário, avaliação).
    public var goalsDeep = false
    /// Diário, Alimentos, Receitas ou Cardápio fora da tela raiz (adicionar alimento, detalhe, meta, restrições, receita).
    public var foodsDeep = false
    /// Tela de Alimentação aberta por outra seção (Registrar no diário, Cadastrar alimento); a seção a abre ao entrar.
    public var nutritionEntry: Route?
    /// Aumenta a cada pedido de `nutritionEntry`: a pilha de Alimentação é recriada só num pedido novo (ou ao trocar de
    /// seção), não ao trocar de destino, para não descartar a tela em uso (RN-APP-NAV-004).
    public private(set) var nutritionEntries = 0

    /// Goes up at each screen of Família asked for from outside it: the stack is built again with that screen already in
    /// it. Pushed onto a stack that is off screen, it can stay blank and leave `familyPath` empty (DIV-2381).
    public private(set) var familyEntries = 0

    /// The saved workout whose summary was asked for, and the destination that asked: "Voltar" returns there.
    public private(set) var savedWorkout: String?
    private var savedWorkoutOrigin: Tab?

    /// The summary left the screen; with `back`, the person returns to where they opened it (the conversation).
    public func closeSavedWorkout(back: Bool) {
        guard savedWorkout != nil else { return }
        savedWorkout = nil
        if back, let origin = savedWorkoutOrigin, available.contains(origin) { selectedTab = origin }
        savedWorkoutOrigin = nil
    }

    /// Tela raiz do destino atual (a barra aparece só nela, RN-APP-NAV-006).
    public var atRoot: Bool {
        switch selectedTab {
        case .family: familyPath.isEmpty
        case .health: !(workoutsDeep && section(of: .health) == .workouts)
            && !(goalsDeep && [.goals, .measurements].contains(section(of: .health)))
        case .nutrition: !(foodsDeep && [.diary, .foods, .recipes, .menu].contains(section(of: .nutrition)))
        default: true
        }
    }

    /// RN-APP-NAV-006: a barra só nas telas raiz e escondida com o teclado aberto; o rail e a gaveta ficam sempre.
    public func showsBar(form: NavigationForm, keyboardOpen: Bool) -> Bool { form == .bar && onMainScreen(keyboardOpen: keyboardOpen) }

    /// Tela principal, em qualquer forma da navegação, com o teclado fechado.
    private func onMainScreen(keyboardOpen: Bool) -> Bool { atRoot && !keyboardOpen }

    /// Onde o cartão do treino em andamento aparece (RF-SAU-EXECUCAO-015 C01 e C02): nas telas principais, menos em
    /// Treinos, que já mostra o treino no próprio aviso.
    public func showsSessionBar(keyboardOpen: Bool) -> Bool {
        onMainScreen(keyboardOpen: keyboardOpen) && !(selectedTab == .health && section(of: .health) == .workouts)
    }

    public func go(to route: Route) {
        // Blocked account: links and screens still finishing their work do not take its screen away.
        if entry == .accountBlocked, route != .intro { return }
        launched = true
        switch route {
        case .intro, .accountBlocked, .accountStart, .accountTerms, .familyCreate:
            entry = route
            showingAccount = false
            // The main area is left behind (signed out, or no family any more): its stacks pointed at screens of the
            // previous family and must not come back when the person enters again.
            familyPath = []
            nutritionEntry = nil
            selectedTab = .home
            if route == .accountBlocked {
                pendingInviteToken = nil
                showingMore = false
                showingNavigationSettings = false
            }
            return
        case .invite(let token):
            pendingInviteToken = token
            return
        case .account:
            showingAccount = true
            return
        case .navigationSettings:
            showingMore = false
            showingNavigationSettings = true
            return
        default:
            break
        }
        // Destino que a variante não mostra (ADR-0051): a navegação é ignorada, como se o link não existisse.
        guard allows(route) else { return }
        // Saindo do destino da conta (abertura com sessão), um convite recebido na abertura (link frio) continua na
        // frente; nas demais navegações (inclusive as do próprio convite) ele fecha.
        if entry != .accountStart { pendingInviteToken = nil }
        // Asked from another destination or from the profile cover, and not from Família itself.
        let outsideFamily = selectedTab != .family || showingAccount
        entry = nil
        showingAccount = false
        switch route {
        case .home: selectedTab = .home
        case .foods, .diary, .recipes, .menu:
            selectedTab = .nutrition
            sections[.nutrition] = route
            // A seção pedida de novo, com uma tela de entrada aberta, volta à raiz dela.
            if nutritionEntry != nil { nutritionEntry = nil; nutritionEntries += 1 }
        case .diaryLogRecipe, .foodCreate, .ingredientBarcode, .recipeCreate, .recipesOfGroup, .memberTargets, .memberDiary,
             .menuToday:
            selectedTab = .nutrition
            sections[.nutrition] = switch route {
            case .foodCreate, .ingredientBarcode: .foods
            case .recipeCreate, .recipesOfGroup: .recipes
            case .menuToday: .menu
            default: .diary
            }
            nutritionEntry = route
            nutritionEntries += 1
        case .savedWorkoutSummary(let id):
            if savedWorkout == nil { savedWorkoutOrigin = selectedTab }
            savedWorkout = id
            selectedTab = .health
            sections[.health] = .workouts
        case .workouts, .goals, .measurements:
            selectedTab = .health
            sections[.health] = route
        case .goalCreate:
            selectedTab = .health
            sections[.health] = .goals
            creatingGoal = true
        case .workoutInProgress(let workoutId):
            selectedTab = .health
            sections[.health] = .workouts
            workoutToResume = WorkoutToResume(workoutId: workoutId)
        case .assistant: selectedTab = .assistant
        case .family:
            selectedTab = .family
            // The same in the other direction: a screen taken off a stack that is off screen.
            if outsideFamily, !familyPath.isEmpty { familyEntries += 1 }
            familyPath = []
        case .familyMember, .familyAdd, .familyAbout, .familyAboutFaq, .familyAboutLicenses, .familyAboutLicense:
            selectedTab = .family
            familyPath = route.familyStack
            if outsideFamily { familyEntries += 1 }
        case .familyPreferences:
            // Over the own profile when it is open (back returns to it); else on its own, over the Family list.
            let onTop = selectedTab == .family && familyPath.last.map { if case .familyMember = $0 { true } else { false } } == true
            selectedTab = .family
            familyPath = onTop ? familyPath + [route] : [route]
            if outsideFamily { familyEntries += 1 }
        default: break
        }
    }

    /// Goes up when the person changes family by an invite: the app builds the main area again, because each destination
    /// stays mounted with what it read of the previous family (DIV-2101).
    public private(set) var familyChanges = 0

    /// What the app erases and reads again when the family changes, given by the app: it runs before the main area is built again.
    @ObservationIgnored public var onFamilyChange: (@MainActor () async -> Void)?

    public func familyChanged() async {
        familyPath = []
        workoutsDeep = false
        goalsDeep = false
        creatingGoal = false
        workoutToResume = nil
        foodsDeep = false
        nutritionEntry = nil
        DestinationMember.shared.memberId = nil
        DestinationBadges.shared.clearAll()
        await onFamilyChange?()
        familyChanges += 1
    }

    /// Sessão encerrada (sair, excluir conta, renovação recusada): volta à introdução; um convite aberto continua na frente.
    /// As preferências são de cada membro (RN-APP-NAV-013): a sessão encerrada as esquece no aparelho, para quem entrar
    /// depois não herdar as de outro membro (DEC-034); elas continuam no serviço.
    public func sessionEnded() { leaveSession(to: .intro) }

    /// The account is blocked (RF-IDF-AUTH-012): its screen takes the place of everything, also of an open invite.
    public func sessionBlocked() { leaveSession(to: .accountBlocked) }

    private func leaveSession(to route: Route) {
        familyPath = []
        // Another person can enter from here (an invite, "Entrar com outra conta"): no section says it is still inside a
        // screen of the one before (DIV-2772).
        workoutsDeep = false
        goalsDeep = false
        foodsDeep = false
        savedWorkout = nil; savedWorkoutOrigin = nil
        creatingGoal = false
        workoutToResume = nil
        preferences.configure(nil, member: nil)
        DestinationMember.shared.memberId = nil
        DestinationBadges.shared.clearAll()
        go(to: route)
    }
}

/// `workoutId` is `nil` when the workout in progress is not known by the Home: Treinos finds the open one.
public struct WorkoutToResume: Equatable, Sendable {
    public let workoutId: String?
    public init(workoutId: String?) { self.workoutId = workoutId }
}
