import Foundation
import MFPAuth
import MFPConfig
import MFPNavigation
import MFPTesting
import Testing
@testable import MFPFeatureAccount
import MFPFeatureAccountFakes

/// Introdução e login Google (TELA-IDF-LOGIN, RF-IDF-AUTH-002/-007) e a orientação a quem tem convite
/// (RF-IDF-CONVITE-004). O conteúdo da tela é o do catálogo de textos (`A`), que a `IntroView` mostra.
@MainActor @Suite(.serialized) struct IntroTests {
    init() { A.portuguese = true }

    @Test("(RF-IDF-AUTH-002) C01 a introdução tem o nome, um só botão, a dica do convite e o aviso legal com os links")
    func introContent() {
        #expect(A.brand == "My Family Pal")
        #expect(A.introContinue == "Continuar com Google")
        #expect(A.introInviteHint == "Tem um convite? Abra o link recebido.")
        #expect(A.introLegal == "Ao continuar, você concorda com os Termos de Uso e a Política de Privacidade.")
        // Os dois termos do aviso são links para as páginas públicas do mesmo ambiente.
        #expect(A.introLegal.contains(A.termsTerms) && A.introLegal.contains(A.termsPolicy))
        let legal = LegalLinks(environment: .dev, language: "pt-BR")
        #expect(legal.terms.absoluteString == "https://dev.my-family-pal.com/pt-br/terms/")
        #expect(legal.privacy.absoluteString == "https://dev.my-family-pal.com/pt-br/privacy/")
    }

    @Test("(RF-IDF-AUTH-002) C02 só há a entrada com Google: sem e-mail e senha, outros provedores ou cadastro")
    func onlyGoogle() async {
        // O único caminho de entrada do modelo é `signIn()` sem credenciais: o login Google do provedor de sessão.
        let session = FakeSessionProvider(signedIn: false)
        let model = IntroModel(session: session)
        await model.signIn()
        #expect(model.next == .accountStart)
        #expect(await session.currentSession()?.email == "guilherme@example.test")
        // Nenhum texto da introdução fala de senha, e-mail, cadastro ou outro provedor.
        for text in [A.introContinue, A.introInviteHint, A.introLegal, A.introFailed] {
            for word in ["senha", "Senha", "Cadastr", "cadastr", "Apple", "Facebook", "e-mail"] {
                #expect(!text.contains(word), "\(text) contém \(word)")
            }
        }
    }

    @Test("(RF-IDF-AUTH-007) C02 falha de rede ou do provedor mostra o aviso e permite tentar de novo, sem criar conta")
    func signInFails() async {
        let session = FakeSessionProvider(signedIn: false)
        let gateway = FakeAccountGateway(context: nil)
        await session.setNextSignIn(.failed)
        let model = IntroModel(session: session)
        await model.signIn()
        #expect(model.outcome == .failed)
        #expect(model.next == nil && !model.busy)
        #expect(A.introFailed == "Não foi possível entrar. Tente de novo.")
        // Nenhuma conta parcial: a conta só nasce ao aceitar os termos.
        let context = await gateway.context, accepted = await gateway.acceptedVersion
        #expect(context == nil && accepted == nil)
        #expect(await session.currentSession() == nil)
        // Tentar de novo: o mesmo botão, agora com sucesso.
        await session.setNextSignIn(.success)
        await model.signIn()
        #expect(model.outcome == nil && model.next == .accountStart)
    }

    @Test("(RF-IDF-CONVITE-004) C03 sem recuperar o convite após instalar, a introdução orienta a abrir o link de novo")
    func introGuidesToReopenLink() async {
        // No iOS o app não recupera o convite depois da instalação: abre na introdução, que orienta a abrir o link.
        #expect(await AppLaunch.route(FakeSessionProvider(signedIn: false)) == .intro)
        #expect(A.introInviteHint.contains("Abra o link recebido"))
    }
}
