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

    public init(gateway: any AccountGateway, session: any SessionProvider, environment: AppEnvironment) {
        useCases = AccountUseCases(gateway: gateway)
        self.session = session
        legal = LegalLinks(environment: environment)
    }

    public convenience init(client: APIClient, session: any SessionProvider, environment: AppEnvironment) {
        self.init(gateway: HTTPAccountGateway(client: client), session: session, environment: environment)
    }

    /// Conta em memória, igual à semente do módulo família (dev sem serviço). `persona` (testes E2E, ADR-0044):
    /// `admin` (padrão) ou `nova` (conta sem termos aceitos e sem família).
    public static func fake(session: any SessionProvider, environment: AppEnvironment, persona: String = "admin") -> AccountModule {
        AccountModule(gateway: persona == "nova" ? FakeAccountGateway(context: nil) : FakeAccountGateway(), session: session, environment: environment)
    }

    public func makeIntroView(navigator: any Navigator) -> some View { IntroView(model: IntroModel(session: session), legal: legal, navigator: navigator) }
    public func makeStartView(navigator: any Navigator) -> some View { AccountStartView(model: AccountStartModel(useCases: useCases), navigator: navigator) }
    public func makeTermsView(navigator: any Navigator) -> some View { TermsView(model: TermsModel(useCases: useCases, session: session), legal: legal, navigator: navigator) }
    public func makeProfileView(navigator: any Navigator) -> some View { ProfileView(model: ProfileModel(useCases: useCases, session: session), navigator: navigator) }
}
