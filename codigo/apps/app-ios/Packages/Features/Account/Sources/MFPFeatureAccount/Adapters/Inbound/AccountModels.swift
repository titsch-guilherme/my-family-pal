import Foundation
import MFPAuth
import MFPNavigation
import Observation

/// Abertura do app (RF-IDF-AUTH-001/-006). A splash é a padrão do sistema (`UILaunchScreen` vazio no Info.plist, com o
/// ícone do app); quando ela termina, sem sessão válida vem a introdução, e com sessão (guardada entre aberturas e
/// renovada pelo provedor) o destino da conta, sem passar pela introdução. Sessão expirada ou revogada = sem sessão.
public enum AppLaunch {
    public static func route(_ session: any SessionProvider) async -> Route {
        await session.currentSession() == nil ? .intro : .accountStart
    }
}

/// Introdução e login (RF-IDF-AUTH-002/-003/-007/-009). Cancelar volta para cá sem mensagem de erro.
@Observable @MainActor
public final class IntroModel {
    public private(set) var busy = false
    /// Último resultado com aviso (`failed` ou `restricted`); `nil` sem aviso.
    public private(set) var outcome: SignInOutcome?
    public private(set) var next: Route?
    private let session: any SessionProvider

    public init(session: any SessionProvider) { self.session = session }

    public func signIn() async {
        guard !busy else { return }
        busy = true
        outcome = nil
        let result = await session.signIn()
        busy = false
        switch result {
        case .success: next = .accountStart
        case .cancelled: break
        case .failed, .restricted: outcome = result
        }
    }
}

/// Destino depois do login (RF-IDF-AUTH-005): termos, criar família ou início.
@Observable @MainActor
public final class AccountStartModel {
    public private(set) var failed = false
    public private(set) var next: Route?
    private let useCases: AccountUseCases

    public init(useCases: AccountUseCases) { self.useCases = useCases }

    public func start() async {
        failed = false
        do {
            next = switch try await useCases.start() {
            case .terms: .accountTerms
            case .createFamily: .familyCreate
            case .home: .home
            }
        } catch {
            failed = true
        }
    }
}

/// Termos de Uso e Política de Privacidade no primeiro acesso (RF-IDF-AUTH-011).
@Observable @MainActor
public final class TermsModel {
    public private(set) var busy = false
    public private(set) var error = false
    public var refused = false
    public private(set) var next: Route?
    /// Primeiro nome da conta Google, para a saudação ("Olá, Guilherme"); sem nome, a saudação não aparece.
    public private(set) var firstName: String?
    private let useCases: AccountUseCases
    private let session: any SessionProvider

    public init(useCases: AccountUseCases, session: any SessionProvider) { self.useCases = useCases; self.session = session }

    public func load() async {
        if let name = await session.currentSession()?.name { firstName = AccountRules.firstName(name) }
    }

    public func accept() async {
        guard !busy else { return }
        busy = true
        error = false
        defer { busy = false }
        do {
            try await useCases.acceptTerms()
            next = .familyCreate
        } catch {
            self.error = true
        }
    }

    /// Recusar não cria conta; a sessão termina e a pessoa volta à introdução.
    public func backToStart() async {
        await session.signOut()
        next = .intro
    }
}

/// Perfil da conta (RF-IDF-AUTH-008 e -010). Com família, o perfil é o de membro (módulo família).
@Observable @MainActor
public final class ProfileModel {
    public enum State: Equatable, Sendable { case loading, failed, ready(AccountContext) }
    public private(set) var state: State = .loading
    public private(set) var busy = false
    public private(set) var error = false
    public var needsReauth = false
    public private(set) var next: Route?
    /// E-mail da conta Google (do ID token), na linha "E-mail" do cartão.
    public private(set) var email: String?
    private let useCases: AccountUseCases
    private let session: any SessionProvider

    public init(useCases: AccountUseCases, session: any SessionProvider) { self.useCases = useCases; self.session = session }

    public func refresh() async {
        email = await session.currentSession()?.email
        do {
            guard let context = try await useCases.gateway.getMyContext() else { next = .accountTerms; return }
            if let memberId = context.memberId { next = .familyMember(id: memberId); return }
            state = .ready(context)
        } catch {
            state = .failed
        }
    }

    public func signOut() async {
        await session.signOut()
        next = .intro
    }

    public func deleteAccount() async {
        guard !busy else { return }
        busy = true
        error = false
        defer { busy = false }
        do {
            try await useCases.deleteAccount()
            await signOut()
        } catch let e as AccountError where e.code == AccountError.reauthenticationRequired {
            needsReauth = true
        } catch {
            self.error = true
        }
    }

    public func reauthenticate() async {
        needsReauth = false
        _ = await session.signIn()
    }
}
