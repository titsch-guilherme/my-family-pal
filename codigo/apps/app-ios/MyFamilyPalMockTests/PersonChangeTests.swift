import Foundation
import MFPFeatureHome
import MFPNavigation
import Testing
@testable import My_Family_Pal_Mock

/// What the app put together forgets when the session ends and when the person changes family (DIV-2100, DIV-2101): each
/// module has its own tests, and these prove that the app calls them.
@MainActor @Suite(.serialized) struct PersonChangeTests {
    private func openedHome() async -> AppDependencies {
        let defaults = UserDefaults.standard
        defaults.set("admin", forKey: "mfp.persona")
        defaults.set("0", forKey: "mfp.offline")
        defaults.set("dev-user", forKey: "mfp.session.user")
        let d = AppDependencies.variant()
        await d.launch()
        await d.homeModel.start(d.homeLaunched)
        await d.cache.set(Data("old".utf8), forKey: "old")
        return d
    }

    @Test("[RF-IDF-AUTH-006] (DIV-2100) o fim da sessão limpa o Início, o nome da saudação e o que o aparelho guarda")
    func endOfSession() async {
        let d = await openedHome()
        #expect(d.homeModel.context.isReady)
        await d.session.signOut()
        #expect(!d.homeModel.context.isReady && d.homeModel.sessionName == nil)
        #expect(await d.cache.value(forKey: "old") == nil)
        #expect(d.router.entry == .intro)
    }

    @Test("[RF-IDF-CONVITE-014] C03 (DIV-2772) \"Entrar com outra conta\" no convite: quem entra não vê as telas que a pessoa anterior tinha abertas")
    func anotherAccountByTheInvite() async {
        let d = await openedHome()
        d.router.go(to: .familyMember(id: "m-old"))
        d.router.workoutsDeep = true
        d.router.goalsDeep = true
        DestinationMember.shared.memberId = "m-old"
        d.recipes.flow.stack = [.create]
        d.menu.flow.stack = [.shopping]
        d.router.go(to: .invite(token: "convite"))
        // What the button does before the sign-in page opens: the main area leaves the screen, with its stacks and conversation.
        await d.session.signOut()
        #expect(d.router.entry == .intro && d.router.pendingInviteToken == "convite")
        _ = await d.session.signIn()
        d.router.go(to: .home)
        #expect(d.router.entry == nil && d.router.pendingInviteToken == nil && d.router.selectedTab == .home)
        #expect(d.router.familyPath.isEmpty && !d.router.workoutsDeep && !d.router.goalsDeep)
        #expect(DestinationMember.shared.memberId == nil)
        #expect(d.recipes.flow.stack.isEmpty && d.menu.flow.stack.isEmpty)
        #expect(!d.homeModel.context.isReady)
        #expect(await d.cache.value(forKey: "old") == nil)
        await d.session.signOut()
    }

    @Test("[RF-IDF-CONVITE-013] C02 (DIV-2101) a troca de família limpa o Início e o que o aparelho guarda, e lê o selo de Família de novo")
    func anotherFamily() async {
        let d = await openedHome()
        #expect(d.homeModel.context.isReady)
        await d.family.rememberFamily(true)  // as the accepted invite does
        await d.router.familyChanged()
        #expect(!d.homeModel.context.isReady)
        #expect(await d.cache.value(forKey: "old") == nil)
        // The accepted invite is known before the badge is read, so the app opens without a connection (DIV-2210).
        #expect(await d.cache.value(forKey: "family.member.v1") == Data([1]))
        for _ in 0..<200 where DestinationBadges.shared.badges[.family] == nil { try? await Task.sleep(for: .milliseconds(10)) }
        #expect(DestinationBadges.shared.badges[.family]?.count == 1)
        await d.homeModel.start(d.homeLaunched)
        #expect(d.homeModel.context.isReady)
    }
}
