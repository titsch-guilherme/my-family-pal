import MFPFeatureFoods
import MFPFeatureMenu
import MFPFeatureRecipes
import Testing
@testable import My_Family_Pal_Mock

/// The composition root tells every module that keeps something in memory that the person left (RF-IDF-AUTH-008, DIV-1995).
/// What each one drops is proved in its own package. One test at a time: the variant keeps its session in the defaults.
@MainActor @Suite(.serialized) struct SignOutCleanupTests {
    @Test("[RF-IDF-AUTH-008] C01 sair da conta limpa o que os módulos guardam em memória (DIV-1995)")
    func signOutReachesTheModules() async {
        let app = AppDependencies.variant()
        await app.homeModel.start(app.homeLaunched)
        #expect(app.homeModel.savedAt != nil)
        app.foods.changes.memberId = "marina"
        app.recipes.changes.saveDraft("new", RecipeForm())
        app.recipes.flow.stack = [.create]
        app.menu.flow.stack = [.shopping]

        await app.session.signOut()
        #expect(app.homeModel.savedAt == nil)
        #expect(app.foods.changes.memberId == nil)
        #expect(app.recipes.changes.draft("new") == nil && app.recipes.flow.stack.isEmpty)
        #expect(app.menu.flow.stack.isEmpty)
    }

    @Test("[RF-IDF-FAMILIA-008] C01 sair da família, sem sair da conta, também limpa o que os módulos guardam dela (DIV-1998)")
    func leavingTheFamilyReachesTheModules() async {
        let app = AppDependencies.variant()
        _ = await app.session.signIn()
        #expect(await app.session.currentSession() != nil)
        await app.homeModel.start(app.homeLaunched)
        app.foods.changes.memberId = "marina"
        app.recipes.changes.saveDraft("new", RecipeForm())
        app.menu.flow.stack = [.shopping]

        await app.leftMainArea()
        #expect(app.homeModel.savedAt == nil && app.foods.changes.memberId == nil)
        #expect(app.recipes.changes.draft("new") == nil && app.menu.flow.stack.isEmpty)
        #expect(await app.session.currentSession() != nil)
        await app.session.signOut()
    }
}
