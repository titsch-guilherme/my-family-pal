import MFPAuth
import MFPConfig
import MFPNavigation
import MFPNetworking
import SwiftUI

/// Composição do módulo Account: introdução e login, destino após o login, termos e perfil da conta.
@MainActor
public final class AccountModule {
    public let useCases: AccountUseCases
    private let session: any SessionProvider
    private let legal: LegalLinks
    private let testSignIn: any TestSignIn
    /// Set by the app, from what the Family module keeps (DIV-2166, DIV-2210).
    public var savedProfile = SavedProfile.none

    /// `testSignIn`: the e-mail and password sign-in of E2E test accounts (ADR-0066); only the Dev build passes one.
    public init(gateway: any AccountGateway, session: any SessionProvider, environment: AppEnvironment, testSignIn: any TestSignIn = NoTestSignIn()) {
        useCases = AccountUseCases(gateway: gateway)
        self.testSignIn = testSignIn
        self.session = session
        legal = LegalLinks(environment: environment)
    }

    public convenience init(client: APIClient, session: any SessionProvider, environment: AppEnvironment, testSignIn: any TestSignIn = NoTestSignIn()) {
        self.init(gateway: HTTPAccountGateway(client: client), session: session, environment: environment, testSignIn: testSignIn)
    }

    public func makeIntroView(navigator: any Navigator) -> some View { IntroView(model: IntroModel(session: session, testSignIn: testSignIn), legal: legal, navigator: navigator) }
    public func makeBlockedView(navigator: any Navigator) -> some View { BlockedAccountView(model: BlockedAccountModel(session: session), navigator: navigator) }
    public func makeStartView(navigator: any Navigator) -> some View { AccountStartView(model: AccountStartModel(useCases: useCases, saved: savedProfile), navigator: navigator) }
    public func makeTermsView(navigator: any Navigator) -> some View { TermsView(model: TermsModel(useCases: useCases, session: session), legal: legal, navigator: navigator) }
    public func makeProfileView(navigator: any Navigator) -> some View { ProfileView(model: ProfileModel(useCases: useCases, session: session, saved: savedProfile), navigator: navigator) }
}
