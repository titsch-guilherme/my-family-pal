import Foundation
import MFPAuth
import MFPConfig
import MFPNavigation
import MFPTesting
import Testing
@testable import MFPFeatureAccount

@MainActor @Suite struct AccountTests {
    let noFamily = AccountContext(userId: "u-1", displayName: "Casey Lima", familyName: nil)

    private func start(_ context: AccountContext?) async -> Route? {
        let model = AccountStartModel(useCases: AccountUseCases(gateway: FakeAccountGateway(context: context)))
        await model.start()
        return model.next
    }

    @Test("[RF-IDF-AUTH-003] C01 entrar com Google segue para o destino da conta")
    func signsIn() async {
        let model = IntroModel(session: FakeSessionProvider(signedIn: false))
        await model.signIn()
        #expect(model.next == .accountStart)
    }

    @Test("[RF-IDF-AUTH-007] C01 cancelar o login volta sem erro")
    func cancels() async {
        let session = FakeSessionProvider(signedIn: false)
        await session.setNextSignIn(.cancelled)
        let model = IntroModel(session: session)
        await model.signIn()
        #expect(model.next == nil && model.outcome == nil)
    }

    @Test("[RF-IDF-AUTH-009] C01 conta não convidada no ambiente dev vê o aviso")
    func restricted() async {
        let session = FakeSessionProvider(signedIn: false)
        await session.setNextSignIn(.restricted)
        let model = IntroModel(session: session)
        await model.signIn()
        #expect(model.outcome == .restricted)
    }

    @Test("[RF-IDF-AUTH-005] C01/C02/C03 termos, criar família ou início")
    func destinations() async {
        #expect(await start(nil) == .accountTerms)
        #expect(await start(noFamily) == .familyCreate)
        #expect(await start(FakeAccountGateway.seeded) == .home)
    }

    @Test("[RF-IDF-AUTH-011] C01 aceitar cria a conta com a versão aceita")
    func acceptsTerms() async {
        let gateway = FakeAccountGateway(context: nil)
        let model = TermsModel(useCases: AccountUseCases(gateway: gateway), session: FakeSessionProvider())
        await model.accept()
        #expect(await gateway.acceptedVersion == currentTermsVersion)
        #expect(model.next == .familyCreate)
    }

    @Test("[RF-IDF-AUTH-011] C02 recusar sai da conta e não cria nada")
    func refusesTerms() async {
        let gateway = FakeAccountGateway(context: nil)
        let session = FakeSessionProvider()
        let model = TermsModel(useCases: AccountUseCases(gateway: gateway), session: session)
        model.refused = true
        await model.backToStart()
        #expect(await gateway.context == nil)
        #expect(await session.signOuts == 1)
        #expect(model.next == .intro)
    }

    @Test("[RF-IDF-AUTH-008] com família, o perfil é o do membro")
    func profileWithFamily() async {
        let model = ProfileModel(useCases: AccountUseCases(gateway: FakeAccountGateway()), session: FakeSessionProvider())
        await model.refresh()
        #expect(model.next == .familyMember(id: "m-guilherme"))
    }

    @Test("[RF-IDF-AUTH-008] C01 sair encerra a sessão e volta à introdução")
    func signsOut() async {
        let session = FakeSessionProvider()
        let model = ProfileModel(useCases: AccountUseCases(gateway: FakeAccountGateway(context: noFamily)), session: session)
        await model.refresh()
        #expect(model.state == .ready(noFamily))
        await model.signOut()
        #expect(await session.signOuts == 1)
        #expect(model.next == .intro)
    }

    @Test("[RF-IDF-AUTH-010] C01 exclui a conta e sai")
    func deletes() async {
        let gateway = FakeAccountGateway(context: noFamily)
        let session = FakeSessionProvider()
        let model = ProfileModel(useCases: AccountUseCases(gateway: gateway), session: session)
        await model.deleteAccount()
        #expect(await gateway.context == nil)
        #expect(await session.signOuts == 1)
    }

    @Test("[RF-IDF-AUTH-010] C04 login antigo pede para entrar de novo")
    func reauth() async {
        let gateway = FakeAccountGateway(context: noFamily, recentSignIn: false)
        let model = ProfileModel(useCases: AccountUseCases(gateway: gateway), session: FakeSessionProvider())
        await model.deleteAccount()
        #expect(model.needsReauth)
        #expect(await gateway.context == noFamily)
    }

    @Test("falha de rede ao abrir a conta permite tentar de novo")
    func retries() async {
        let gateway = FakeAccountGateway(context: noFamily)
        await gateway.setFailNext(AccountError())
        let model = AccountStartModel(useCases: AccountUseCases(gateway: gateway))
        await model.start()
        #expect(model.failed)
        await model.start()
        #expect(model.next == .familyCreate)
    }

    @Test("[RF-LND-LEGAL-002] C02 os links do aceite abrem as páginas públicas do mesmo ambiente")
    func legalLinks() {
        let dev = LegalLinks(environment: .dev, language: "pt-BR")
        #expect(dev.terms.absoluteString == "https://dev.my-family-pal.com/pt-br/terms/")
        #expect(dev.privacy.absoluteString == "https://dev.my-family-pal.com/pt-br/privacy/")
        #expect(LegalLinks(environment: .prod, language: "pt-BR").terms.absoluteString == "https://my-family-pal.com/pt-br/terms/")
        // en-US is the primary language: no prefix.
        let en = LegalLinks(environment: .dev, language: "en-US")
        #expect(en.terms.absoluteString == "https://dev.my-family-pal.com/terms/")
        #expect(en.privacy.absoluteString == "https://dev.my-family-pal.com/privacy/")
    }
}
