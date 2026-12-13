import MFPAuth
import MFPConfig
import MFPNavigation
import MFPNetworking
import MFPStorage
import SwiftUI

/// Composition of the Family module: the app injects the (real) `APIClient` or uses the in-memory service, and the session.
@MainActor
public final class FamilyModule {
    public let useCases: FamilyUseCases
    private let session: any SessionProvider
    private let flash = FamilyFlash()
    let legal: LegalLinks
    /// Connection and the last state stored on the device (RF-APP-DADOS-001 to -004).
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

    /// The same seed family as the web-app and Android (dev without a service). `persona` (E2E tests, ADR-0044): `admin`
    /// (default, Guilherme signed in), `nova` (user without a registered account and without family) or `dependente` (Lia with the
    /// linked dependent account, RF-APP-NAV-008).
    public static func fake(session: any SessionProvider, environment: AppEnvironment, persona: String = "admin",
                            data: FamilyDataEnvironment? = nil) -> FamilyModule {
        FamilyModule(gateway: FakeFamilyGateway(currentUserId: persona == "nova" ? FakeFamilyGateway.personaNova
                                                                : persona == "dependente" ? FakeFamilyGateway.personaDependente : "u-guilherme",
                                         now: FakeFamilyGateway.prototypeClock()), session: session, environment: environment, data: data)
    }

    /// Family tab: list and, in the stack, member profiles and "Adicionar membro" (`path` comes from the app); from 840 pt of
    /// window, list-detail (FamiliaAdaptativa) with the same `path`.
    public func makeStack(path: Binding<[Route]>, navigator: any Navigator) -> some View {
        FamilyRootView(module: self, path: path, navigator: navigator)
    }

    func listModel() -> FamilyListModel { FamilyListModel(useCases: useCases, flash: flash, env: data) }
    func memberModel(_ id: String) -> MemberModel { MemberModel(memberId: id, useCases: useCases, flash: flash, session: session, env: data) }
    func addModel() -> AddMemberModel { AddMemberModel(useCases: useCases, flash: flash) }

    /// "Criar sua família", entry screen without the app navigation.
    public func makeCreateFamilyView(navigator: any Navigator) -> some View {
        CreateFamilyView(model: CreateFamilyModel(useCases: useCases, flash: flash, session: session), navigator: navigator)
    }

    /// Accept an invite opened by deep link (`/invite/{token}`).
    public func makeInviteView(token: String, navigator: any Navigator) -> some View {
        InviteView(model: InviteModel(token: token, useCases: useCases, flash: flash, session: session), legal: legal, navigator: navigator).id(token)
    }
}
