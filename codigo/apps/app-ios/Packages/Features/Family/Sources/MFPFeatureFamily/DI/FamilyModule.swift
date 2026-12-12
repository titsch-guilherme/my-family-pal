import MFPAuth
import MFPConfig
import MFPNavigation
import MFPNetworking
import MFPStorage
import SwiftUI

/// Composição do módulo Family: o app injeta o `APIClient` (real) ou usa o serviço em memória, e a sessão.
@MainActor
public final class FamilyModule {
    public let useCases: FamilyUseCases
    private let session: any SessionProvider
    private let flash = FamilyFlash()
    let legal: LegalLinks
    /// Conexão e o último estado guardado no aparelho (RF-APP-DADOS-001 a -004).
    let data: FamilyDataEnvironment

    public init(gateway: any FamilyGateway, session: any SessionProvider, environment: AppEnvironment,
                data: FamilyDataEnvironment? = nil) {
        self.useCases = FamilyUseCases(gateway: gateway)
        self.session = session
        legal = LegalLinks(environment: environment)
        self.data = data ?? FamilyDataEnvironment(connectivity: FixedConnectivity(), cache: InMemoryCacheStore())
    }

    public convenience init(client: APIClient, session: any SessionProvider, environment: AppEnvironment, data: FamilyDataEnvironment? = nil) {
        self.init(gateway: HTTPFamilyGateway(client: client), session: session, environment: environment, data: data)
    }

    /// Mesma família semente do web-app e do Android (dev sem serviço). `persona` (testes E2E, ADR-0044): `admin`
    /// (padrão, Guilherme logado), `nova` (usuário ainda sem conta registrada e sem família) ou `dependente` (a Lia com a
    /// conta vinculada de dependente, RF-APP-NAV-008).
    public static func fake(session: any SessionProvider, environment: AppEnvironment, persona: String = "admin",
                            data: FamilyDataEnvironment? = nil) -> FamilyModule {
        FamilyModule(gateway: FakeFamilyGateway(currentUserId: persona == "nova" ? FakeFamilyGateway.personaNova
                                                                : persona == "dependente" ? FakeFamilyGateway.personaDependente : "u-guilherme",
                                         now: FakeFamilyGateway.prototypeClock()), session: session, environment: environment, data: data)
    }

    /// Aba Família: lista e, na pilha, perfis de membro e "Adicionar membro" (`path` vem do app); a partir de 840 pt de
    /// janela, lista-detalhe (FamiliaAdaptativa) com a mesma `path`.
    public func makeStack(path: Binding<[Route]>, navigator: any Navigator) -> some View {
        FamilyRootView(module: self, path: path, navigator: navigator)
    }

    func listModel() -> FamilyListModel { FamilyListModel(useCases: useCases, flash: flash, env: data) }
    func memberModel(_ id: String) -> MemberModel { MemberModel(memberId: id, useCases: useCases, flash: flash, session: session, env: data) }
    func addModel() -> AddMemberModel { AddMemberModel(useCases: useCases, flash: flash) }

    /// "Criar sua família", tela de entrada sem a navegação do app.
    public func makeCreateFamilyView(navigator: any Navigator) -> some View {
        CreateFamilyView(model: CreateFamilyModel(useCases: useCases, flash: flash, session: session), navigator: navigator)
    }

    /// Aceitar convite aberto por deep link (`/invite/{token}`).
    public func makeInviteView(token: String, navigator: any Navigator) -> some View {
        InviteView(model: InviteModel(token: token, useCases: useCases, flash: flash, session: session), legal: legal, navigator: navigator).id(token)
    }
}
