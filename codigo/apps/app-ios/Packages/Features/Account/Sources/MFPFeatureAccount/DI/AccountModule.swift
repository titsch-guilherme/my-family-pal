import MFPAuth
import MFPNavigation
import MFPNetworking
import SwiftUI

/// Composição do módulo Account: introdução e login, destino após o login, termos e perfil da conta.
@MainActor
public final class AccountModule {
    public let useCases: AccountUseCases
    private let session: any SessionProvider

    public init(gateway: any AccountGateway, session: any SessionProvider) {
        useCases = AccountUseCases(gateway: gateway)
        self.session = session
    }

    public convenience init(client: APIClient, session: any SessionProvider) {
        self.init(gateway: HTTPAccountGateway(client: client), session: session)
    }

    /// Conta em memória, igual à semente do módulo família (dev sem serviço).
    public static func fake(session: any SessionProvider) -> AccountModule { AccountModule(gateway: FakeAccountGateway(), session: session) }

    public func makeIntroView(navigator: any Navigator) -> some View { IntroView(model: IntroModel(session: session), navigator: navigator) }
    public func makeStartView(navigator: any Navigator) -> some View { AccountStartView(model: AccountStartModel(useCases: useCases), navigator: navigator) }
    public func makeTermsView(navigator: any Navigator) -> some View { TermsView(model: TermsModel(useCases: useCases, session: session), navigator: navigator) }
    public func makeProfileView(navigator: any Navigator) -> some View { ProfileView(model: ProfileModel(useCases: useCases, session: session), navigator: navigator) }
}
