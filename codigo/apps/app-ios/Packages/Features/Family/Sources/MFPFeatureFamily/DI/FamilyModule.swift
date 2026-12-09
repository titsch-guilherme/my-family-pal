import MFPAuth
import MFPNavigation
import MFPNetworking
import SwiftUI

/// Composição do módulo Family: o app injeta o `APIClient` (real) ou usa o serviço em memória, e a sessão.
@MainActor
public final class FamilyModule {
    public let useCases: FamilyUseCases
    private let session: any SessionProvider
    private let flash = FamilyFlash()

    public init(gateway: any FamilyGateway, session: any SessionProvider) {
        self.useCases = FamilyUseCases(gateway: gateway)
        self.session = session
    }

    public convenience init(client: APIClient, session: any SessionProvider) {
        self.init(gateway: HTTPFamilyGateway(client: client), session: session)
    }

    /// Mesma família semente do web-app e do Android (dev sem serviço).
    public static func fake(session: any SessionProvider) -> FamilyModule { FamilyModule(gateway: FakeFamilyGateway(), session: session) }

    /// Aba Família: lista e, na pilha, perfis de membro e "Adicionar membro" (`path` vem do app).
    public func makeStack(path: Binding<[Route]>, navigator: any Navigator) -> some View {
        NavigationStack(path: path) {
            FamilyListView(model: FamilyListModel(useCases: useCases, flash: flash), navigator: navigator)
                .navigationDestination(for: Route.self) { route in
                    switch route {
                    case .familyMember(let id):
                        MemberView(model: MemberModel(memberId: id, useCases: self.useCases, flash: self.flash, session: self.session), navigator: navigator)
                            .id(id)
                    case .familyAdd:
                        AddMemberView(model: AddMemberModel(useCases: self.useCases, flash: self.flash)) { id in
                            path.wrappedValue = [.familyMember(id: id)]
                        }
                    default:
                        EmptyView()
                    }
                }
        }
    }

    /// "Criar sua família", tela de entrada sem a navegação do app.
    public func makeCreateFamilyView(navigator: any Navigator) -> some View {
        CreateFamilyView(model: CreateFamilyModel(useCases: useCases, flash: flash, session: session), navigator: navigator)
    }

    /// Aceitar convite aberto por deep link (`/invite/{token}`).
    public func makeInviteView(token: String, navigator: any Navigator) -> some View {
        InviteView(model: InviteModel(token: token, useCases: useCases, flash: flash, session: session), navigator: navigator).id(token)
    }
}
