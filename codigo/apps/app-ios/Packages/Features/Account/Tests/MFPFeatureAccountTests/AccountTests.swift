import Synchronization
import Foundation
import MFPAuth
import MFPConfig
import MFPNavigation
import MFPNetworking
import MFPTesting
import Testing
@testable import MFPFeatureAccount
import MFPFeatureAccountFakes
import MFPAuthFakes
import ViewInspector

private actor Kept {
    private(set) var memberId: String?
    init(_ memberId: String?) { self.memberId = memberId; family = memberId != nil }
    private(set) var family: Bool
    func forget() { memberId = nil; family = false }
    func remember(_ mayOpen: Bool) { family = mayOpen }
    nonisolated var profile: SavedProfile {
        SavedProfile(memberId: { await self.memberId }, hasFamily: { await self.family }, remember: { await self.remember($0) }, forget: { await self.forget() })
    }
}

/// Answers `status`, or fails before reaching the service.
private struct Transport: HTTPTransport {
    let status: Int?
    func send(_ request: URLRequest) async throws -> (Data, HTTPURLResponse) {
        guard let status else { throw URLError(.notConnectedToInternet) }
        return (Data("{}".utf8), HTTPURLResponse(url: request.url!, statusCode: status, httpVersion: nil, headerFields: nil)!)
    }
}

/// Answers the first read and fails the others; accepts everything.
private actor ReadsOnceGateway: AccountGateway {
    private var context: AccountContext?
    private var read = false
    init(context: AccountContext) { self.context = context }
    func getMyContext() async throws -> AccountContext? {
        if read { throw AccountError() }
        read = true
        return context
    }
    func registerUserAccount(termsVersion: String) async throws {}
    func deleteUserAccount() async throws {}
}

/// Refuses every version as out of date; `readFails` makes the reads after the refusal fail.
private actor RefusingGateway: AccountGateway {
    let context: AccountContext, readFails: Bool
    private var refused = false
    init(context: AccountContext, readFails: Bool) { self.context = context; self.readFails = readFails }
    func getMyContext() async throws -> AccountContext? {
        if refused, readFails { throw AccountError() }
        return context
    }
    func registerUserAccount(termsVersion: String) async throws { refused = true; throw AccountError(AccountError.termsOutdated) }
    func deleteUserAccount() async throws {}
}

private struct NotRegistered: HTTPTransport {
    let body: String
    func send(_ request: URLRequest) async throws -> (Data, HTTPURLResponse) {
        (Data(body.utf8), HTTPURLResponse(url: request.url!, statusCode: 404, httpVersion: nil, headerFields: ["Content-Type": "application/problem+json"])!)
    }
}

private struct NoNavigator: Navigator { func go(to route: Route) {} }

@MainActor @Suite struct AccountTests {
    init() { A.portuguese = true }

    let noFamily = AccountContext(userId: "u-1", displayName: "Casey Lima", familyName: nil)

    private func start(_ context: AccountContext?) async -> Route? {
        let model = AccountStartModel(useCases: AccountUseCases(gateway: FakeAccountGateway(context: context)))
        await model.start()
        return model.next
    }

    @Test("[RF-IDF-AUTH-011] C03 nova versão dos termos: ao abrir o app, precisa aceitar de novo; aceitando, segue")
    func newTermsVersion() async throws {
        let old = AccountContext(userId: "u-guilherme", displayName: "Guilherme", familyName: "Família de Guilherme", memberId: "m-guilherme", termsAcceptedVersion: "terms-0.0+privacy-0.0")
        #expect(AccountRules.startDestination(old) == .terms)
        let gateway = FakeAccountGateway(context: old)
        try await AccountUseCases(gateway: gateway).acceptTerms(currentTermsVersion, of: old)
        #expect(AccountRules.startDestination(try await gateway.getMyContext()) == .home)
        let current = AccountContext(userId: "u-guilherme", displayName: "Guilherme", familyName: nil, termsAcceptedVersion: currentTermsVersion)
        #expect(AccountRules.startDestination(current) == .createFamily)
    }

    // DIV-2191: "Os termos mudaram" is for who already has an account; "Antes de começar", for who does not.
    @Test("[RF-IDF-AUTH-011] C03 a tela só diz que os termos mudaram a quem já tem conta, e aceitar leva quem tem família ao início")
    func newVersionScreen() async {
        let old = AccountContext(userId: "u-1", displayName: "Guilherme", familyName: "Família de Guilherme", memberId: "m-1", termsAcceptedVersion: "terms-0.0+privacy-0.0")
        let again = TermsModel(useCases: AccountUseCases(gateway: FakeAccountGateway(context: old)), session: FakeSessionProvider())
        again.newAccountOwner = { _ in }
        #expect(again.newVersion == nil)
        await again.load()
        #expect(again.newVersion == true)
        await again.accept()
        #expect(again.next == .home)
        // The screen comes back from the documents: the text stays, even with the account already up to date.
        await again.load()
        #expect(again.newVersion == true)
        let first = TermsModel(useCases: AccountUseCases(gateway: FakeAccountGateway(context: nil)), session: FakeSessionProvider())
        await first.load()
        #expect(first.newVersion == false)
    }

    @Test("[RF-IDF-AUTH-011] C03 recusar a versão nova sai da conta sem apagá-la")
    func refusesNewVersion() async {
        let old = AccountContext(userId: "u-1", displayName: "Guilherme", familyName: "Família de Guilherme", memberId: "m-1", termsAcceptedVersion: "terms-0.0+privacy-0.0")
        let gateway = FakeAccountGateway(context: old)
        let session = FakeSessionProvider()
        let model = TermsModel(useCases: AccountUseCases(gateway: gateway), session: session)
        await model.load()
        await model.refuse()
        #expect(!model.refused)
        #expect(await session.signOuts == 1)
        #expect(await gateway.context == old)
        #expect(model.next == .intro)
    }

    // cr01 IDF-003: the service says which version is in force; this build's constant is only a fallback.
    @Test("[RF-IDF-AUTH-011] C03 a versão em vigor vem do serviço: pede o aceite e envia a versão do serviço")
    func servedTermsVersion() async throws {
        let served = "terms-0.2+privacy-0.2"
        let context = AccountContext(userId: "u-1", displayName: "Guilherme", familyName: "Família de Guilherme", memberId: "m-1", termsAcceptedVersion: currentTermsVersion, currentTermsVersion: served)
        #expect(AccountRules.startDestination(context) == .terms)
        let gateway = FakeAccountGateway(context: context)
        try await AccountUseCases(gateway: gateway).acceptTerms(AccountRules.termsInForce(AccountReading(context)), of: context)
        #expect(await gateway.acceptedVersion == served)
        #expect(AccountRules.startDestination(try await gateway.getMyContext()) == .home)
        #expect(AccountRules.termsInForce(AccountReading(withoutAccount: nil)) == currentTermsVersion)
        #expect(AccountRules.termsInForce(AccountReading(noFamily)) == currentTermsVersion)
    }

    @Test("[RF-IDF-AUTH-011] C01 (DIV-2842) a tela mostra, em cada documento, a versão que o aceite registra")
    func termsScreenShowsTheVersionInForce() async throws {
        let source = URL(filePath: #filePath).deletingLastPathComponent().appending(path: "../../../../../../../contratos/legal/legal-versions.json")
        struct Legal: Decodable { struct Text: Decodable { let version: String }; let terms: Text, privacy: Text }
        let published = try JSONDecoder().decode(Legal.self, from: Data(contentsOf: source))
        let links = LegalLinks(environment: .dev, language: "pt-BR")
        func screen(_ context: AccountContext?) async throws -> [String] {
            let model = TermsModel(useCases: AccountUseCases(gateway: FakeAccountGateway(context: context)), session: FakeSessionProvider())
            await model.load()
            return try TermsView(model: model, legal: links, navigator: NoNavigator()).inspect().findAll(ViewType.Text.self).compactMap { try? $0.string() }
                // The list item keeps the dot on the line of what comes before it.
                .map { $0.replacingOccurrences(of: "\u{00A0}", with: " ") }
        }
        let first = try await screen(nil)
        #expect(first.filter { $0.hasPrefix("Versão") } == ["Versão \(published.terms.version)", "Versão \(published.privacy.version)"])
        let changed = AccountContext(userId: "u-1", displayName: "Guilherme", familyName: "Família de Guilherme", memberId: "m-1",
                                     termsAcceptedVersion: currentTermsVersion, currentTermsVersion: "terms-0.3+privacy-0.2")
        #expect(try await screen(changed).filter { $0.hasPrefix("Versão") } == ["Versão 0.3 · o que mudou está no início", "Versão 0.2 · o que mudou está no início"])
    }

    private let serving02 = AccountContext(userId: "u-1", displayName: "Guilherme", familyName: "Família de Guilherme", memberId: "m-1",
                                           termsAcceptedVersion: currentTermsVersion, currentTermsVersion: "terms-0.2+privacy-0.2")

    private func texts(_ model: TermsModel) throws -> [String] {
        try TermsView(model: model, legal: LegalLinks(environment: .dev, language: "pt-BR"), navigator: NoNavigator()).inspect()
            .findAll(ViewType.Text.self).compactMap { try? $0.string() }
    }

    @Test("[RF-IDF-AUTH-011] C03 (DIV-2842) se outra versão entra em vigor com a tela aberta, nada é aceito: a tela mostra o número novo e avisa")
    func acceptsOnlyTheVersionShown() async throws {
        let gateway = FakeAccountGateway(context: serving02)
        let model = TermsModel(useCases: AccountUseCases(gateway: gateway), session: FakeSessionProvider())
        model.newAccountOwner = { _ in }
        await model.load()
        #expect(model.versions?.terms == "0.2")
        await gateway.setTermsInForce("terms-0.3+privacy-0.2")
        await model.accept()
        #expect(await gateway.acceptedVersion == nil)
        #expect(model.next == nil && model.newerVersion && !model.error && !model.busy)
        #expect(model.versions?.terms == "0.3")
        #expect(try texts(model).contains(A.termsNewerVersion))
        #expect(try !texts(model).contains(A.profileError))
        await model.accept()
        #expect(await gateway.acceptedVersion == "terms-0.3+privacy-0.2")
        #expect(model.next == .home && !model.newerVersion)
    }

    @Test("[RF-IDF-AUTH-011] C03 (DIV-2842) versão recusada sem número novo para mostrar: fica o erro de sempre", arguments: [false, true])
    func refusedWithNothingNewToShow(readFails: Bool) async throws {
        let model = TermsModel(useCases: AccountUseCases(gateway: RefusingGateway(context: serving02, readFails: readFails)), session: FakeSessionProvider())
        model.newAccountOwner = { _ in }
        await model.load()
        await model.accept()
        #expect(model.error && !model.newerVersion && model.next == nil)
        #expect(model.versions?.terms == "0.2")
        #expect(try texts(model).contains(A.profileError))
    }

    @Test("[RF-IDF-AUTH-011] C03 (DIV-2842) sem ler a conta, a tela não diz que é o primeiro acesso: volta ao começo, que oferece tentar de novo")
    func unreadAccountIsNotAFirstAccess() async {
        let gateway = FakeAccountGateway(context: serving02)
        await gateway.setFailNext(AccountError())
        let model = TermsModel(useCases: AccountUseCases(gateway: gateway), session: FakeSessionProvider())
        await model.load()
        #expect(model.newVersion == nil && model.versions == nil)
        #expect(model.next == .accountStart)
        // Nothing was on the screen to accept.
        await model.accept()
        #expect(await gateway.acceptedVersion == nil)
    }

    @Test("[RF-IDF-AUTH-011] C03 aceita a versão nova, quem tem família vai ao início mesmo que nenhuma leitura depois disso responda")
    func acceptedWithNoReadAfterwards() async {
        let gateway = ReadsOnceGateway(context: serving02)
        let model = TermsModel(useCases: AccountUseCases(gateway: gateway, wait: { _ in }, awaitingRead: { _ in }), session: FakeSessionProvider())
        model.newAccountOwner = { _ in }
        await model.load()
        await model.accept()
        #expect(model.next == .home && !model.error)
    }

    @Test("[RF-IDF-AUTH-011] C01 (DIV-2765) sem conta, a tela mostra e envia a versão em vigor que o serviço diz; sem ela, a do app",
          arguments: [("terms-0.4+privacy-0.2", "terms-0.4+privacy-0.2"), (nil, currentTermsVersion)] as [(String?, String)])
    func firstAccessUsesTheServedVersion(served: String?, sent: String) async throws {
        let gateway = FakeAccountGateway(context: nil)
        await gateway.setTermsWithoutAccount(served)
        let model = TermsModel(useCases: AccountUseCases(gateway: gateway), session: FakeSessionProvider())
        model.newAccountOwner = { _ in }
        await model.load()
        #expect(model.newVersion == false)
        #expect("terms-\(model.versions?.terms ?? "")+privacy-\(model.versions?.privacy ?? "")" == sent)
        await model.accept()
        #expect(await gateway.acceptedVersion == sent)
        #expect(model.next == .familyCreate)
    }

    @Test("[RF-IDF-AUTH-011] C01 (DIV-2765) o 404 de quem ainda não tem conta traz a versão em vigor; de um serviço antigo, não traz")
    func accountNotRegisteredTellsTheTerms() async throws {
        func read(_ extra: String) async throws -> AccountReading {
            let transport = NotRegistered(body: #"{"type":"about:blank","title":"Not Found","status":404,"code":"account-not-registered"\#(extra)}"#)
            return try await HTTPAccountGateway(client: APIClient(baseURL: URL(string: "https://example.test")!, transport: transport, middlewares: [])).readAccount()
        }
        #expect(try await read(#","currentTermsVersion":"terms-0.4+privacy-0.2""#) == AccountReading(withoutAccount: "terms-0.4+privacy-0.2"))
        #expect(try await read("") == AccountReading(withoutAccount: nil))
    }

    @Test("[RF-IDF-AUTH-011] C01 aceitar espera a leitura alcançar a conta nova antes de seguir")
    func acceptWaitsForTheReadModel() async throws {
        // Manual test of 2026-12-13 (B8): GetMyContext still had no account right after RegisterUserAccount.
        let gateway = LaggingAccountGateway(readsUntilVisible: 3)
        let waits = WaitLog()
        let marks = MarkLog()
        try await AccountUseCases(gateway: gateway, wait: { await waits.add($0) }, awaitingRead: { marks.add($0) }).acceptTerms(currentTermsVersion, of: nil)
        #expect(await gateway.reads == 3)
        #expect(await waits.count == 2)
        #expect(marks.all == [true, false])
    }

    // E2E journey 01 against dev (2026-12-14): the read model took 9.5 s, longer than every wait here.
    @Test("[RF-IDF-AUTH-011] C01 se a leitura não alcança a conta nas esperas, a tela seguinte fica sabendo que a conta existe")
    func acceptLeavesWordOfTheNewAccount() async throws {
        let marks = MarkLog()
        try await AccountUseCases(gateway: LaggingAccountGateway(readsUntilVisible: 100), wait: { _ in }, awaitingRead: { marks.add($0) }).acceptTerms(currentTermsVersion, of: nil)
        #expect(marks.all == [true])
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

    @Test("[RF-IDF-AUTH-005] C01/C03 termos, criar família ou início")
    func destinations() async {
        #expect(await start(nil) == .accountTerms)
        #expect(await start(noFamily) == .familyCreate)
        #expect(await start(FakeAccountGateway.seeded) == .home)
    }

    @Test("[RF-IDF-AUTH-011] C01 aceitar cria a conta com a versão aceita")
    func acceptsTerms() async {
        let gateway = FakeAccountGateway(context: nil)
        let model = TermsModel(useCases: AccountUseCases(gateway: gateway), session: FakeSessionProvider())
        // The mark of the new account belongs to the session that accepted (review of PR 219).
        var owner: String?
        model.newAccountOwner = { owner = $0 }
        await model.load()
        await model.accept()
        #expect(await gateway.acceptedVersion == currentTermsVersion)
        #expect(model.next == .familyCreate)
        #expect(owner == "user-1")
    }

    @Test("[RF-IDF-AUTH-011] C02 recusar sai da conta e não cria nada")
    func refusesTerms() async {
        let gateway = FakeAccountGateway(context: nil)
        let session = FakeSessionProvider()
        let model = TermsModel(useCases: AccountUseCases(gateway: gateway), session: session)
        await model.load()
        await model.refuse()
        #expect(model.refused)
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

    @Test("[RF-IDF-AUTH-008] C01 sem conexão, o perfil que não abriu ainda deixa sair da conta (DIV-2165)")
    func signsOutWithoutTheAccount() async throws {
        let gateway = FakeAccountGateway(context: noFamily), session = FakeSessionProvider()
        await gateway.setFailNext(AccountError())
        let model = ProfileModel(useCases: AccountUseCases(gateway: gateway), session: session)
        await model.refresh()
        #expect(model.state == .failed)
        let screen = try ProfileView(model: model, navigator: NoNavigator()).inspect()
        #expect((try? screen.find(button: "Tentar de novo")) != nil)
        #expect((try? screen.find(button: "Sair da conta")) != nil)
        #expect((try? screen.find(button: "Excluir conta")) == nil)
        await model.signOut()
        #expect(await session.signOuts == 1)
        #expect(model.next == .intro)
    }

    /// The profile's model without a connection or with another failure, over what the device keeps.
    private func opened(_ error: AccountError?, context: AccountContext? = FakeAccountGateway.seeded, kept: Kept) async -> ProfileModel {
        let gateway = FakeAccountGateway(context: context)
        await gateway.setFailNext(error)
        let model = ProfileModel(useCases: AccountUseCases(gateway: gateway), session: FakeSessionProvider(),
                                 saved: kept.profile)
        await model.refresh()
        return model
    }

    @Test("[RF-APP-DADOS-001] C01 sem conexão, a conta abre o perfil guardado no aparelho (DIV-2166)")
    func opensTheSavedProfile() async {
        let model = await opened(AccountError(AccountError.noConnection), kept: Kept("m-guilherme"))
        #expect(model.next == .familyMember(id: "m-guilherme") && model.state != .failed)
    }

    @Test("[RF-APP-DADOS-001] C01 sem conexão e sem perfil guardado, fica a falha com a saída da conta (DIV-2166)")
    func nothingSaved() async {
        let model = await opened(AccountError(AccountError.noConnection), kept: Kept(nil))
        #expect(model.next == nil && model.state == .failed)
    }

    @Test("[RF-APP-DADOS-001] C01 uma falha que não é de conexão não abre o perfil guardado (DIV-2166)", arguments: [nil, "account-blocked"])
    func otherFailures(code: String?) async {
        let model = await opened(AccountError(code), kept: Kept("m-guilherme"))
        #expect(model.next == nil && model.state == .failed)
    }

    @Test("[RF-APP-DADOS-001] C01 o serviço diz que a conta está sem família e o que o aparelho guardava sai (DIV-2166)")
    func forgets() async {
        let kept = Kept("m-guilherme"), model = await opened(nil, context: noFamily, kept: kept)
        #expect(model.state == .ready(noFamily))
        #expect(await kept.memberId == nil)
    }

    @Test("[RF-APP-DADOS-001] C01 a leitura que não chega ao serviço é falta de conexão; a recusa dele, não (DIV-2166)")
    func gatewayTellsThemApart() async throws {
        func code(_ transport: Transport) async -> String? {
            do {
                _ = try await HTTPAccountGateway(client: APIClient(baseURL: URL(string: "https://example.test")!, transport: transport, middlewares: [])).getMyContext()
                return "none"
            } catch { return (error as? AccountError)?.code }
        }
        #expect(await code(Transport(status: nil)) == AccountError.noConnection)
        #expect(await code(Transport(status: 500)) != AccountError.noConnection)
    }

    @Test("[RF-IDF-AUTH-010] C02 exclui a conta e sai")
    func deletes() async {
        let gateway = FakeAccountGateway(context: noFamily)
        let session = FakeSessionProvider()
        let model = ProfileModel(useCases: AccountUseCases(gateway: gateway), session: session)
        await model.deleteAccount()
        #expect(await gateway.context == nil)
        #expect(await session.signOuts == 1)
    }

    private struct Reauthentication: SessionProvider {
        let outcome: SignInOutcome
        func accessToken() async -> String? { nil }
        func signIn() async -> SignInOutcome { .success }
        func reauthenticate() async -> SignInOutcome { outcome }
        func signOut() async {}
    }

    @Test("[RF-IDF-AUTH-010] C08 Google recusado ou de outra conta mostra que a conta não foi excluída; sem rede, o texto de conexão; fechar o navegador não muda nada",
          arguments: [(SignInOutcome.refused, true, false), (.failed, false, true), (.cancelled, false, false), (.success, false, false)])
    func reauthenticationOutcome(outcome: SignInOutcome, refused: Bool, failed: Bool) async throws {
        let model = ProfileModel(useCases: AccountUseCases(gateway: FakeAccountGateway(context: noFamily)), session: Reauthentication(outcome: outcome))
        await model.refresh()
        await model.reauthenticate()
        #expect(model.reauthRefused == refused)
        #expect(model.error == failed)
        let screen = try ProfileView(model: model, navigator: NoNavigator()).inspect()
        let refusal = "Não deu para confirmar que é você, e a conta não foi excluída. Use a mesma conta deste perfil."
        #expect(((try? screen.find(text: refusal)) != nil) == refused)
        #expect(((try? screen.find(text: A.profileError)) != nil) == failed)
        #expect((try? screen.find(button: "Excluir conta")) != nil)
    }

    @Test("[RF-IDF-AUTH-010] C02 sem família, a confirmação de \"Excluir conta\" lista o que se perde")
    func deletionListsWhatIsLost() async throws {
        let model = ProfileModel(useCases: AccountUseCases(gateway: FakeAccountGateway(context: noFamily)), session: FakeSessionProvider())
        await model.refresh()
        let drawn = try ProfileView(model: model, navigator: NoNavigator()).deletion.inspect().findAll(ViewType.Text.self).compactMap { try? $0.string() }
        for item in [A.profileDeleteItem1, A.profileDeleteItem2, A.profileDeleteItem3] { #expect(drawn.contains(item), "\(item)") }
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

    private func launched(_ error: AccountError?, context: AccountContext? = FakeAccountGateway.seeded, kept: Kept) async -> AccountStartModel {
        let gateway = FakeAccountGateway(context: context)
        await gateway.setFailNext(error)
        let model = AccountStartModel(useCases: AccountUseCases(gateway: gateway), saved: kept.profile)
        await model.start()
        return model
    }

    @Test("[RF-IDF-AUTH-006] C01 com a sessão válida e sem conexão, o app abre com a família guardada no aparelho (DIV-2210)")
    func opensWithoutAConnection() async {
        let model = await launched(AccountError(AccountError.noConnection), kept: Kept("m-guilherme"))
        #expect(model.next == .home && !model.failed)
    }

    @Test("[RF-IDF-AUTH-006] C01 sem conexão e sem nada guardado, ou com outra falha, o app pede para tentar de novo (DIV-2210)")
    func staysOnTheFailure() async {
        let empty = await launched(AccountError(AccountError.noConnection), kept: Kept(nil))
        #expect(empty.next == nil && empty.failed)
        for code in [nil, "account-blocked"] {
            let refused = await launched(AccountError(code), kept: Kept("m-guilherme"))
            #expect(refused.next == nil && refused.failed)
        }
    }

    @Test("[RF-IDF-AUTH-006] C01 basta uma leitura da conta com família para o app abrir depois sem conexão (DIV-2210)")
    func oneReadingIsEnough() async {
        let kept = Kept(nil)
        #expect(await launched(nil, kept: kept).next == .home)
        #expect(await launched(AccountError(AccountError.noConnection), kept: kept).next == .home)
    }

    @Test("[RF-IDF-AUTH-011] C03 com termos novos por aceitar, o app não abre sem conexão com o que estava guardado (DIV-2210)")
    func newTermsStillToAccept() async {
        let old = AccountContext(userId: "u-guilherme", displayName: "Guilherme", familyName: "Família de Guilherme", memberId: "m-guilherme",
                                 termsAcceptedVersion: "terms-0.0+privacy-0.0")
        let kept = Kept("m-guilherme")
        #expect(await launched(nil, context: old, kept: kept).next == .accountTerms)
        #expect(await launched(AccountError(AccountError.noConnection), context: old, kept: kept).failed)
        // The account's own screen reads the same context and does not undo it.
        #expect(await opened(nil, context: old, kept: kept).next == .familyMember(id: "m-guilherme"))
        #expect(await launched(AccountError(AccountError.noConnection), context: old, kept: kept).failed)
    }

    @Test("[RF-IDF-AUTH-006] C01 quem ficou sem família não abre mais com a que estava guardada (DIV-2210)")
    func launchForgets() async {
        let kept = Kept("m-guilherme")
        #expect(await launched(nil, context: noFamily, kept: kept).next == .familyCreate)
        #expect(await launched(AccountError(AccountError.noConnection), context: noFamily, kept: kept).failed)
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

/// Sessão que o provedor não consegue mais renovar (expirada ou revogada): sem sessão até um novo login.
private actor EndedSession: SessionProvider {
    private var signedIn = false
    func accessToken() async -> String? { signedIn ? "novo-token" : nil }
    func currentSession() async -> Session? { signedIn ? Session(userId: "u-1") : nil }
    func signIn() async -> SignInOutcome { signedIn = true; return .success }
    func signOut() async { signedIn = false }
}

/// Abertura do app: splash do sistema e o destino depois dela (RF-IDF-AUTH-001), sessão entre aberturas (RF-IDF-AUTH-006).
@MainActor @Suite struct LaunchTests {
    private func home(after route: Route) async -> Route? {
        guard route == .accountStart else { return route }
        let model = AccountStartModel(useCases: AccountUseCases(gateway: FakeAccountGateway(context: FakeAccountGateway.seeded)))
        await model.start()
        return model.next
    }

    @Test("[RF-IDF-AUTH-001] C01 a splash é a padrão do sistema, sem tela de abertura própria")
    func systemSplash() throws {
        // Info.plist do alvo do app (MyFamilyPal/), a partir deste arquivo: Packages/Features/Account/Tests/<alvo>/.
        let plist = URL(fileURLWithPath: #filePath).deletingLastPathComponent()
            .appendingPathComponent("../../../../../MyFamilyPal/Info.plist").standardizedFileURL
        let info = try #require(PropertyListSerialization.propertyList(from: Data(contentsOf: plist), format: nil) as? [String: Any])
        let launch = try #require(info["UILaunchScreen"] as? [String: Any])
        #expect(launch.isEmpty, "UILaunchScreen vazio: fundo e ícone padrão do sistema")
        #expect(info["UILaunchStoryboardName"] == nil)
    }

    @Test("[RF-IDF-AUTH-001] C02 fim da splash sem sessão mostra a introdução")
    func withoutSession() async {
        #expect(await AppLaunch.route(FakeSessionProvider(signedIn: false)) == .intro)
    }

    @Test("[RF-IDF-AUTH-001][RF-IDF-AUTH-006] C03/C01 com sessão válida vai ao destino da conta sem a introdução")
    func withSession() async {
        let route = await AppLaunch.route(FakeSessionProvider(signedIn: true))
        #expect(route == .accountStart)
        #expect(await home(after: route) == .home)
    }

    @Test("[RF-IDF-AUTH-006] C01 a sessão fica guardada entre aberturas")
    func keptBetweenLaunches() async {
        let key = "mfp.test.session.\(UUID().uuidString)"
        defer { UserDefaults.standard.removeObject(forKey: key) }
        #expect(await AppLaunch.route(InMemorySessionProvider(defaultsKey: key)) == .intro)
        _ = await InMemorySessionProvider(defaultsKey: key).signIn()
        // Nova abertura: outro provedor lê a sessão guardada.
        #expect(await AppLaunch.route(InMemorySessionProvider(defaultsKey: key)) == .accountStart)
    }

    @Test("[RF-IDF-AUTH-006] C02 sessão expirada ou revogada mostra a introdução e, após novo login, o início")
    func endedSession() async {
        let session = EndedSession()
        #expect(await AppLaunch.route(session) == .intro)
        let intro = IntroModel(session: session)
        await intro.signIn()
        #expect(intro.next == .accountStart)
        #expect(await home(after: await AppLaunch.route(session)) == .home)
    }
}

/// The read model sees the new account only after some reads (eventual consistency).
private actor LaggingAccountGateway: AccountGateway {
    let readsUntilVisible: Int
    private(set) var reads = 0
    private var registered = false
    init(readsUntilVisible: Int) { self.readsUntilVisible = readsUntilVisible }
    func getMyContext() async throws -> AccountContext? {
        guard registered else { return nil }
        reads += 1
        return reads >= readsUntilVisible ? AccountContext(userId: "u-1", displayName: "Guilherme", familyName: nil, termsAcceptedVersion: currentTermsVersion) : nil
    }
    func registerUserAccount(termsVersion: String) async throws { registered = true }
    func deleteUserAccount() async throws {}
}

private final class MarkLog: Sendable {
    private let marks = Mutex<[Bool]>([])
    func add(_ value: Bool) { marks.withLock { $0.append(value) } }
    var all: [Bool] { marks.withLock { $0 } }
}

private actor WaitLog {
    private(set) var count = 0
    func add(_: Duration) { count += 1 }
}
