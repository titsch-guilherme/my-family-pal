import Foundation
import Testing
@testable import MFPNavigation

/// Main navigation state on iOS (RF-APP-NAV-001, -002, -003, -005, -007 and -010; 00-compartilhado).
@MainActor @Suite struct AppRouterTests {
    private func router() -> AppRouter {
        let r = AppRouter()
        r.go(to: .home)
        return r
    }

    @Test("[RF-APP-NAV-001] C02 mesma ordem em todas as formas: barra, rail e gaveta usam a mesma lista")
    func sameOrderEveryForm() {
        let r = router()
        for _ in [NavigationForm.bar, .rail, .drawer] {
            #expect(Tab.arrange(r.navigationOrder, max: 5).drawer == Tab.defaultOrder)
            #expect(Tab.arrange(r.navigationOrder, max: 5).bar == Tab.defaultOrder)
        }
    }

    @Test("[RF-APP-NAV-001] C03 a module that does not exist yet does not show, not even disabled")
    func unreleasedModuleHidden() {
        #expect(Tab.normalize(["home", "calendar", "family"]) == [.home, .family, .nutrition, .health, .assistant])
        #expect(!Tab.allCases.map(\.rawValue).contains("calendar"))
    }

    @Test("[RF-APP-NAV-001] C04 a new destination goes at the end of the order saved by the member")
    func newModuleAtTheEnd() {
        // The order saved before the launch did not have the new destination (here, Family): it comes after the others.
        #expect(Tab.normalize(["home", "assistant", "nutrition", "health"]) == [.home, .assistant, .nutrition, .health, .family])
    }

    @Test("[RF-APP-NAV-002] C05 changing the width does not lose the place: the stack and the destination do not depend on the form")
    func widthChangeKeepsPlace() {
        let r = router()
        r.go(to: .familyMember(id: "m-lia1"))
        #expect(r.showsBar(form: .bar, keyboardOpen: false) == false)
        // Unfolded: the form becomes rail and nothing in the state changes.
        #expect(NavigationForm.forWidth(390) == .bar && NavigationForm.forWidth(900) == .rail)
        #expect(r.selectedTab == .family && r.familyPath == [.familyMember(id: "m-lia1")])
    }

    @Test("[RF-APP-NAV-003] C01 coming back to a destination resumes where it was left")
    func returnKeepsPlace() {
        let r = router()
        r.go(to: .familyMember(id: "m-lia1"))
        r.go(to: .goals)
        r.select(.assistant)
        r.select(.family)
        #expect(r.familyPath == [.familyMember(id: "m-lia1")])
        r.select(.health)
        #expect(r.section(of: .health) == .goals)
    }

    @Test("[RF-APP-NAV-003] C03 tapping the current destination on an inner screen goes back to the root")
    func reselectGoesToRoot() {
        let r = router()
        r.go(to: .familyMember(id: "m-lia1"))
        r.select(.family)
        #expect(r.familyPath.isEmpty && r.atRoot)
    }

    @Test("[RF-APP-NAV-003] C04 tapping the current destination already at the root scrolls to the top")
    func reselectAtRootScrolls() {
        let r = router()
        let before = r.reselections(of: .home)
        r.select(.home)
        #expect(r.reselections(of: .home) == before + 1)
        // Only the tapped destination reacts: the other roots keep their scroll.
        #expect(r.reselections(of: .family) == 0 && r.reselections(of: .health) == 0)
    }

    @Test("[RF-APP-NAV-003] C03 tapping Saúde on an inner Treinos screen asks the section to go back to its root")
    func reselectInnerHealthScreen() {
        let r = router()
        r.go(to: .workouts)
        r.workoutsDeep = true
        #expect(!r.atRoot)
        r.select(.health)
        // The count reaches the Treinos root view (mfpReselections), which empties its stack and reports the depth.
        #expect(r.reselections(of: .health) == 1)
    }

    @Test("[RF-APP-NAV-003] C02 switching destinations keeps the Alimentação screen opened by another section")
    func switchingKeepsNutritionEntry() {
        let r = router()
        r.go(to: .recipes)
        r.go(to: .diaryLogRecipe(recipeId: "receita-x"))
        let stack = r.nutritionEntries
        r.select(.family)
        r.select(.nutrition)
        // Same request, same stack identity: the form being filled is still there (RN-APP-NAV-004).
        #expect(r.nutritionEntry == .diaryLogRecipe(recipeId: "receita-x"))
        #expect(r.nutritionEntries == stack)
        // A new request opens a new screen, even for the same recipe.
        r.go(to: .diaryLogRecipe(recipeId: "receita-x"))
        #expect(r.nutritionEntries == stack + 1)
    }

    @Test("[RF-SAU-EXECUCAO-017] C01 \"Abrir resumo\" opens the saved workout in Treinos, and back returns to the assistant")
    func savedWorkoutSummary() {
        let r = router()
        r.go(to: .assistant)
        r.go(to: .savedWorkoutSummary(sessionId: "s-1"))
        #expect(r.selectedTab == .health && r.section(of: .health) == .workouts && r.savedWorkout == "s-1")
        r.closeSavedWorkout(back: true)
        #expect(r.selectedTab == .assistant && r.savedWorkout == nil)
        // Closed by another way, the person stays where they are.
        r.go(to: .savedWorkoutSummary(sessionId: "s-2"))
        r.closeSavedWorkout(back: false)
        #expect(r.selectedTab == .health && r.savedWorkout == nil)
    }

    @Test("[RF-APP-NAV-005] C01 entry screens without navigation")
    func entryHidesNavigation() {
        let r = router()
        for route in [Route.intro, .accountStart, .accountTerms, .familyCreate] {
            r.go(to: route)
            #expect(r.entry == route && route.isEntry)
        }
    }

    @Test("[RF-APP-NAV-005] C02 root screens with navigation; C03 inner screen on the phone without the bar")
    func rootShowsBarInnerHides() {
        let r = router()
        r.go(to: .family)
        #expect(r.showsBar(form: .bar, keyboardOpen: false))
        r.go(to: .familyAdd)
        #expect(!r.showsBar(form: .bar, keyboardOpen: false))
    }

    @Test("[RF-APP-NAV-005] C04 inner screen on a wide screen: rail and drawer stay visible")
    func wideKeepsRail() {
        let r = router()
        r.go(to: .familyMember(id: "m-lia1"))
        // The bar does not show in rail/drawer, and the rail and drawer do not depend on `atRoot` (RootView always draws them).
        #expect(!r.showsBar(form: .rail, keyboardOpen: false) && !r.showsBar(form: .drawer, keyboardOpen: false))
        #expect(NavigationForm.forWidth(900) != .bar)
    }

    @Test("[RF-APP-NAV-005] C05 teclado aberto esconde a barra")
    func keyboardHidesBar() {
        let r = router()
        #expect(r.showsBar(form: .bar, keyboardOpen: false))
        #expect(!r.showsBar(form: .bar, keyboardOpen: true))
    }

    @Test("[RF-APP-NAV-007] C03 section remembered when coming back to the destination; C04 tapping a section in the drawer opens the destination on it")
    func sectionRemembered() {
        let r = router()
        r.go(to: .measurements)
        r.select(.home)
        r.select(.health)
        #expect(r.selectedTab == .health && r.section(of: .health) == .measurements)
        r.select(.home)
        r.go(to: .recipes)
        #expect(r.selectedTab == .nutrition && r.section(of: .nutrition) == .recipes)
    }

    @Test("[RF-APP-NAV-010] C07 restore the default order")
    func restoreDefault() {
        let r = router()
        r.saveNavigationOrder([.home, .assistant, .nutrition, .health, .family])
        #expect(r.navigationOrder.first(where: { $0 != .home }) == .assistant)
        r.saveNavigationOrder(nil)
        #expect(r.navigationOrder == Tab.defaultOrder)
    }

    @Test("[RF-APP-NAV-010] C08 the order belongs to each member: one's does not change another's")
    func orderPerMember() {
        let r = router()
        r.saveNavigationOrder([.home, .assistant, .nutrition, .health, .family]) // Guilherme
        r.sessionEnded() // he signs out; Jessica signs in on the same device
        #expect(r.navigationOrder == Tab.defaultOrder)
    }

    @Test("[RF-IDF-AUTH-008] C01 (DIV-1995) a tela da Alimentação que a pessoa abriu por outra seção não abre para a próxima conta",
          arguments: [Route.intro, .accountBlocked, .familyCreate])
    func nutritionScreenLeavesWithThePerson(leavingTo: Route) {
        let r = router()
        r.go(to: .diaryLogRecipe(recipeId: "receita-x"))
        r.select(.home)
        switch leavingTo {
        case .intro: r.sessionEnded()
        case .accountBlocked: r.sessionBlocked()
        default: r.go(to: leavingTo)
        }
        #expect(r.nutritionEntry == nil)
    }

    @Test("(DIV-2101) Entrar em outra família por convite refaz a área principal e volta à própria pessoa")
    func familyChanged() async {
        let r = router()
        r.go(to: .familyMember(id: "m-old"))
        r.workoutsDeep = true
        DestinationMember.shared.memberId = "m-old"
        // The app erases what it kept before the main area is built again, or a screen would read the old cache.
        var erasedAt: [Int] = []
        r.onFamilyChange = { erasedAt.append(r.familyChanges) }
        await r.familyChanged()
        #expect(erasedAt == [0])
        r.go(to: .home)
        #expect(r.familyChanges == 1)
        #expect(r.familyPath.isEmpty && !r.workoutsDeep)
        #expect(DestinationMember.shared.memberId == nil)
        #expect(r.entry == nil && r.selectedTab == .home)
    }

    @Test("[RF-IDF-AUTH-012] C01 C05 the blocked account takes the place of everything, links included, and leaves only to the intro")
    func accountBlocked() {
        let r = router()
        r.go(to: .family)
        r.go(to: .invite(token: "t"))
        r.showingMore = true
        r.sessionBlocked()
        #expect(r.entry == .accountBlocked)
        #expect(r.pendingInviteToken == nil && !r.showingMore && !r.showingAccount && r.familyPath.isEmpty)
        for route in [Route.invite(token: "t"), .home, .accountStart, .family] { r.go(to: route) }
        #expect(r.entry == .accountBlocked && r.pendingInviteToken == nil)
        r.sessionEnded()
        #expect(r.entry == .intro)
        r.go(to: .accountStart)
        #expect(r.entry == .accountStart)
    }

    @Test("[RF-APP-NAV-010] C05 current destination inside More: More shows as current")
    func currentInsideMore() {
        let seven = ["home", "nutrition", "health", "assistant", "family", "calendar", "shopping"]
        #expect(Tab.barCurrent("calendar", in: seven) == nil, "Calendar opened from More: the bar marks More")
        #expect(Tab.barCurrent("health", in: seven) == "health")
    }

    @Test("[RF-ALI-RECEITA-002] C01 Registrar no diário: a receita abre o Diário em Adicionar alimento, e a barra some")
    func logRecipeOpensDiary() {
        let r = router()
        r.go(to: .recipes)
        r.go(to: .diaryLogRecipe(recipeId: "receita-x"))
        #expect(r.selectedTab == .nutrition)
        #expect(r.section(of: .nutrition) == .diary)
        #expect(r.nutritionEntry == .diaryLogRecipe(recipeId: "receita-x"))
        r.foodsDeep = true
        #expect(!r.atRoot)
        // Back in Receitas by the section selector: nothing opens by itself any more.
        r.go(to: .recipes)
        #expect(r.nutritionEntry == nil)
    }

    @Test("[RF-ALI-RECEITA-003] C05 Cadastrar alimento: a receita abre Alimentos no cadastro, e outra seção esquece o pedido")
    func createFoodOpensFoods() {
        let r = router()
        r.go(to: .foodCreate)
        #expect(r.section(of: .nutrition) == .foods)
        #expect(r.nutritionEntry == .foodCreate)
        r.go(to: .diary)
        #expect(r.nutritionEntry == nil)
    }

    @Test("[RF-ALI-RECEITA-013] C01 Código de barras: a receita abre Alimentos no leitor e volta a Receitas")
    func ingredientBarcodeOpensFoods() {
        let r = router()
        r.go(to: .recipes)
        r.go(to: .ingredientBarcode)
        #expect(r.section(of: .nutrition) == .foods)
        #expect(r.nutritionEntry == .ingredientBarcode)
        r.go(to: .recipes)
        #expect(r.section(of: .nutrition) == .recipes)
        #expect(r.nutritionEntry == nil)
    }

    @Test("[RF-ALI-CARDAPIO-002] C03 Nova receita: o cardápio sem receitas abre Receitas no cadastro")
    func newRecipeOpensRecipes() {
        let r = router()
        r.go(to: .menu)
        r.go(to: .recipeCreate)
        #expect(r.section(of: .nutrition) == .recipes)
        #expect(r.nutritionEntry == .recipeCreate)
        r.foodsDeep = true
        #expect(!r.atRoot)
    }

    @Test("[RF-ALI-CARDAPIO-009] C01 Ver meta da Marina: o aviso do cardápio abre as metas do membro no Diário")
    func targetsOpenDiary() {
        let r = router()
        r.go(to: .menu)
        r.foodsDeep = true
        #expect(!r.atRoot)
        r.go(to: .memberTargets(memberId: "marina"))
        #expect(r.section(of: .nutrition) == .diary)
        #expect(r.nutritionEntry == .memberTargets(memberId: "marina"))
    }

    @Test("[RF-INI-PAINEL-002] C03 the ring of a member opens the Diário on them")
    func memberDiary() {
        let r = router()
        r.go(to: .memberDiary(memberId: "marina"))
        #expect(r.selectedTab == .nutrition && r.section(of: .nutrition) == .diary)
        #expect(r.nutritionEntry == .memberDiary(memberId: "marina"))
    }

    @Test("[RF-INI-PAINEL-003] C01 Cardápio de hoje opens the Cardápio on today, again on each tap")
    func menuToday() {
        let r = router()
        r.go(to: .menuToday)
        let first = r.nutritionEntries
        #expect(r.section(of: .nutrition) == .menu)
        #expect(r.nutritionEntry == .menuToday)
        r.select(.home)
        r.go(to: .menuToday)
        #expect(r.nutritionEntries == first + 1)
    }

    @Test("[RF-INI-PAINEL-004] C02 Voltar ao treino opens Treinos on the workout in progress")
    func workoutInProgress() {
        let r = router()
        r.go(to: .workoutInProgress(workoutId: "W-A"))
        #expect(r.selectedTab == .health && r.section(of: .health) == .workouts)
        #expect(r.workoutToResume == WorkoutToResume(workoutId: "W-A"))
        // Asked and not opened yet when the person leaves: the next one does not go into it.
        r.sessionEnded()
        #expect(r.workoutToResume == nil)
    }

    @Test("[RF-INI-PASSOS-004] C04 Criar objetivo opens Objetivos on the creation, once")
    func createGoal() {
        let r = router()
        r.go(to: .goalCreate)
        #expect(r.selectedTab == .health && r.section(of: .health) == .goals)
        #expect(r.creatingGoal)
        r.sessionEnded()
        #expect(!r.creatingGoal)
    }

    @Test("the routes of the Home's panel belong to the destination of their module (ADR-0051)")
    func panelRoutesHaveOwner() {
        #expect(Tab.of(.memberDiary(memberId: "marina")) == .nutrition)
        #expect(Tab.of(.menuToday) == .nutrition)
        #expect(Tab.of(.workoutInProgress(workoutId: nil)) == .health)
        #expect(Tab.of(.goalCreate) == .health)
    }

    @Test("[RF-APP-NAV-010] C04 Preferências opens over the own profile, and from elsewhere as the Family root's next screen")
    func preferencesRoute() {
        let r = router()
        r.go(to: .familyMember(id: "m-guilherme"))
        r.go(to: .familyPreferences)
        #expect(r.selectedTab == .family && r.familyPath == [.familyMember(id: "m-guilherme"), .familyPreferences])
        r.go(to: .home)
        r.go(to: .familyPreferences)
        #expect(r.selectedTab == .family && r.familyPath == [.familyPreferences])
        #expect(Tab.of(.familyPreferences) == .family)
    }

    @Test("[RF-INI-RESUMO-001] C08 (DIV-2381) a Family screen asked from outside starts a new stack, and one from inside does not")
    func familyEntries() {
        let r = router()
        r.go(to: .family)
        r.select(.home)
        #expect(r.familyEntries == 0)
        r.go(to: .account)
        r.go(to: .familyMember(id: "m-guilherme"))
        #expect(r.familyEntries == 1 && !r.showingAccount && r.familyPath == [.familyMember(id: "m-guilherme")])
        // From inside: pushed over the profile, as always, and coming back to the destination keeps the stack.
        r.go(to: .familyPreferences)
        r.select(.home)
        r.select(.family)
        #expect(r.familyEntries == 1)
        r.select(.home)
        r.go(to: .familyPreferences)
        #expect(r.familyEntries == 2)
        // The list asked from outside with a screen open: a new stack too. Asked again, there is nothing to take off.
        r.select(.home)
        r.go(to: .family)
        #expect(r.familyEntries == 3 && r.familyPath.isEmpty)
        r.select(.home)
        r.go(to: .family)
        #expect(r.familyEntries == 3)
    }

    @Test("[RF-SAU-EXECUCAO-015] C01 the card shows on the main screens, whatever the form of the navigation")
    func sessionBarOnMainScreens() {
        let r = router()
        for route in [Route.home, .diary, .menu, .goals, .measurements, .assistant, .family] {
            r.go(to: route)
            #expect(r.showsSessionBar(keyboardOpen: false), "\(route)")
        }
    }

    @Test("[RF-SAU-EXECUCAO-015] C02 not in Treinos, on inner screens or with the keyboard open")
    func sessionBarHidden() {
        let r = router()
        #expect(!r.showsSessionBar(keyboardOpen: true))
        r.go(to: .workouts)
        #expect(!r.showsSessionBar(keyboardOpen: false))
        r.workoutsDeep = true
        #expect(!r.showsSessionBar(keyboardOpen: false))
        r.go(to: .familyMember(id: "m-lia1"))
        #expect(!r.showsSessionBar(keyboardOpen: false))
        r.go(to: .goals)
        r.goalsDeep = true
        #expect(!r.showsSessionBar(keyboardOpen: false))
    }
}
