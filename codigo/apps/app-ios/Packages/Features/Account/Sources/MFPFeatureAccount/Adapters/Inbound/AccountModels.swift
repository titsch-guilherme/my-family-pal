import MFPCommon
import Foundation
import MFPAuth
import MFPNavigation
import Observation
#if canImport(UIKit)
import UIKit
#endif

/// App launch (RF-IDF-AUTH-001/-006). The splash is the system default (empty `UILaunchScreen` in Info.plist, with the
/// app icon); when it ends, without a valid session comes the intro, and with a session (kept between launches and
/// refreshed by the provider) the account destination, skipping the intro. An expired or revoked session = no session.
public enum AppLaunch {
    public static func route(_ session: any SessionProvider) async -> Route {
        await session.currentSession() == nil ? .intro : .accountStart
    }
}

/// Intro and login (RF-IDF-AUTH-002/-003/-007/-009). Cancelling comes back here without an error message.
@Observable @MainActor
public final class IntroModel {
    public private(set) var busy = false
    /// Last result with a notice (`failed` or `restricted`); `nil` without a notice.
    public private(set) var outcome: SignInOutcome?
    public private(set) var next: Route?
    private let session: any SessionProvider
    private let testSignIn: any TestSignIn

    /// E-mail and password form of E2E test accounts (RF-IDF-TESTE-002): only in the Dev build with the toggle on.
    public private(set) var testSignInAvailable = false
    public private(set) var testBusy = false
    /// One notice for every refusal, without saying which part was wrong (RN-IDF-TESTE-007).
    public private(set) var testFailed = false

    public init(session: any SessionProvider, testSignIn: any TestSignIn = NoTestSignIn()) {
        self.session = session
        self.testSignIn = testSignIn
    }

    /// Reads the toggle; the form stays hidden until it answers on.
    public func loadTestSignIn() async { testSignInAvailable = await testSignIn.isAvailable() }

    public func signInWithPassword(email: String, password: String) async {
        let email = email.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !busy, !testBusy, !email.isEmpty, !password.isEmpty else { return }
        testBusy = true
        outcome = nil
        testFailed = false
        let result = await testSignIn.signIn(email: email, password: password)
        testBusy = false
        switch result {
        case .success: next = .accountStart
        case .blocked: next = .accountBlocked
        default: testFailed = true
        }
    }

    public func signIn() async {
        guard !busy else { return }
        busy = true
        outcome = nil
        testFailed = false
        let result = await session.signIn()
        busy = false
        switch result {
        case .success: next = .accountStart
        case .blocked: next = .accountBlocked
        case .cancelled: break
        case .failed, .restricted: outcome = result
        }
    }
}

/// "Sua conta está bloqueada" (RF-IDF-AUTH-012): leaving it goes back to the intro, to sign in with another account.
@Observable @MainActor
public final class BlockedAccountModel {
    public private(set) var next: Route?
    private let session: any SessionProvider
    private let pasteboard: @MainActor (String) -> Void

    /// Address of the support, the recipient of "Escrever para o suporte".
    public var supportMail: URL { URL(string: "mailto:\(A.blockedEmail)")! }

    public init(session: any SessionProvider, pasteboard: @escaping @MainActor (String) -> Void = BlockedAccountModel.systemPasteboard) {
        self.session = session
        self.pasteboard = pasteboard
    }

    public func copyAddress() { pasteboard(A.blockedEmail) }

    public func backToSignIn() async {
        await session.signOut()
        next = .intro
    }

    public static func systemPasteboard(_ text: String) {
        #if canImport(UIKit)
        UIPasteboard.general.string = text
        #endif
    }
}

/// Destination after login (RF-IDF-AUTH-005): terms, create family or home.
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

/// Terms of Use and Privacy Policy on first access (RF-IDF-AUTH-011).
@Observable @MainActor
public final class TermsModel {
    public private(set) var busy = false
    public private(set) var error = false
    public var refused = false
    public private(set) var next: Route?
    /// First name of the Google account, for the greeting ("Olá, Guilherme"); without a name, the greeting does not show.
    public private(set) var firstName: String?
    private let useCases: AccountUseCases
    private let session: any SessionProvider

    public init(useCases: AccountUseCases, session: any SessionProvider) { self.useCases = useCases; self.session = session }

    /// Says whose account is being created (`NewAccount.userId`; the tests replace it).
    var newAccountOwner: @MainActor (String?) -> Void = { NewAccount.userId = $0 }

    public func load() async {
        if let name = await session.currentSession()?.name { firstName = AccountRules.firstName(name) }
    }

    public func accept() async {
        guard !busy else { return }
        busy = true
        error = false
        defer { busy = false }
        do {
            newAccountOwner(await session.currentSession()?.userId)
            try await useCases.acceptTerms()
            next = .familyCreate
        } catch {
            self.error = true
        }
    }

    /// Refusing does not create an account; the session ends and the person goes back to the intro.
    public func backToStart() async {
        await session.signOut()
        next = .intro
    }
}

/// Account profile (RF-IDF-AUTH-008 and -010). With a family, the profile is the member one (family module).
@Observable @MainActor
public final class ProfileModel {
    public enum State: Equatable, Sendable { case loading, failed, ready(AccountContext) }
    public private(set) var state: State = .loading
    public private(set) var busy = false
    public private(set) var error = false
    public var needsReauth = false
    public private(set) var next: Route?
    /// E-mail of the Google account (from the ID token), on the card's "E-mail" row.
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
        error = false
        // FL-IDF-AUTH-05 E1: also when the sign-in was with another account. Closing the browser changes nothing (A3).
        let outcome = await session.reauthenticate()
        error = outcome == .failed || outcome == .restricted
    }
}
