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
    let flash = FamilyFlash()
    let legal: LegalLinks
    /// Conexão e o último estado guardado no aparelho (RF-APP-DADOS-001 a -004).
    let data: FamilyDataEnvironment
    let environment: AppEnvironment
    /// "Sobre o app" (RF-IDF-SOBRE-002, -004): the license list of the build and the installed version.
    let licenses: any LicenseSource
    let appVersion: AppVersion

    public init(gateway: any FamilyGateway, session: any SessionProvider, environment: AppEnvironment,
                data: FamilyDataEnvironment? = nil, licenses: any LicenseSource = BundleLicenseSource(),
                appVersion: AppVersion = .of()) {
        self.useCases = FamilyUseCases(gateway: gateway)
        self.session = session
        self.environment = environment
        legal = LegalLinks(environment: environment)
        self.data = data ?? FamilyDataEnvironment(connectivity: FixedConnectivity(), cache: InMemoryCacheStore())
        self.licenses = licenses
        self.appVersion = appVersion
    }

    public convenience init(client: APIClient, session: any SessionProvider, environment: AppEnvironment, data: FamilyDataEnvironment? = nil) {
        self.init(gateway: HTTPFamilyGateway(client: client), session: session, environment: environment, data: data)
    }

    /// The person left the account: the message still to show and the name of the family they left are not the next
    /// account's (RN-IDF-AUTH-007). What waits for the read model stays: it ends by itself in seconds.
    public func signedOut() {
        flash.toast = nil
        flash.leftFamily = nil
    }

    /// The person was in a family at the last reading: the app opens without a connection (FL-IDF-AUTH-02 E2, DIV-2210).
    /// Kept at every reading of the account or of the family, and when the person creates or joins one.
    public func hasSavedFamily() async -> Bool { await data.hasFamily() }
    public func rememberFamily(_ mayOpen: Bool) async { await data.rememberFamily(mayOpen) }

    /// The person's own member, when their profile is kept on the device and opens without a connection (DIV-2166).
    public func savedOwnMember() async -> String? {
        guard let kept = await data.read() else { return nil }
        let own = kept.data.viewer.memberId
        return kept.profiles[own] == nil ? nil : own
    }

    /// Aba Família: lista e, na pilha, perfis de membro e "Adicionar membro" (`path` vem do app); a partir de 840 pt de
    /// janela, lista-detalhe (FamiliaAdaptativa) com a mesma `path`.
    /// `preferences`: the member's own (language, units, navigation), shown and changed in Preferências.
    /// `entries`: changes when the app asks for a screen from outside Família; the stack is built again (DIV-2381).
    public func makeStack(path: Binding<[Route]>, entries: Int = 0, navigator: any Navigator, preferences: MemberPreferencesStore) -> some View {
        FamilyRootView(module: self, path: path, entries: entries, navigator: navigator, preferences: preferences)
    }

    /// Onde o selo de Família é publicado (a navegação lê `DestinationBadges.shared`; os testes trocam).
    public var publishBadge: @MainActor (DestinationBadge?) -> Void = { DestinationBadges.shared.publish(.family, $0) }

    /// Selo de Família ao entrar com sessão (RF-APP-NAV-006, RN-APP-NAV-007): aparece sem abrir Família (cr01 CMP-007).
    /// A lista o atualiza depois, a cada leitura. Uma leitura que falha deixa o selo como estava.
    public func refreshBadge() async {
        guard let count = try? await useCases.failedInviteCount(inFamily: { [data] in await data.rememberFamily($0) }) else { return }
        publishBadge(FamilyBadge.make(count: count))
    }

    func listModel() -> FamilyListModel {
        let model = FamilyListModel(useCases: useCases, flash: flash, env: data)
        model.publishFamilyBadge = { [weak self] in self?.publishBadge($0) }
        return model
    }
    func memberModel(_ id: String) -> MemberModel { MemberModel(memberId: id, useCases: useCases, flash: flash, session: session, env: data) }
    /// Public for the captures of the app frame, which add a member without the system's share sheet over the window.
    public func addModel() -> AddMemberModel { AddMemberModel(useCases: useCases, flash: flash) }
    func preferencesModel() -> PreferencesModel { PreferencesModel(useCases: useCases, env: data) }
    func aboutModel() -> AboutModel {
        AboutModel(useCases: useCases, flash: flash, env: data, licenses: licenses, appVersion: appVersion, environment: environment)
    }

    /// "Criar sua família", tela de entrada sem a navegação do app.
    public func makeCreateFamilyView(navigator: any Navigator) -> some View {
        CreateFamilyView(model: CreateFamilyModel(useCases: useCases, flash: flash, session: session, env: data), navigator: navigator)
    }

    /// Aceitar convite aberto por deep link (`/invite/{token}`).
    public func makeInviteView(token: String, navigator: any Navigator) -> some View {
        InviteView(model: InviteModel(token: token, useCases: useCases, flash: flash, session: session, cache: data.cache), legal: legal, navigator: navigator).id(token)
    }
}
