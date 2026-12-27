import MFPCommon
import Foundation
import MFPAuth
import MFPNavigation
import Observation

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
        if result == .success { next = .accountStart } else { testFailed = true }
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
        case .cancelled: break
        case .failed, .restricted: outcome = result
        }
    }
}

/// Destination after login (RF-IDF-AUTH-005): terms, create family or home.
@Observable @MainActor
public final class AccountStartModel {
    public private(set) var failed = false
    public private(set) var next: Route?
    private let useCases: AccountUseCases
    private let saved: SavedProfile

    public init(useCases: AccountUseCases, saved: SavedProfile = .none) { self.useCases = useCases; self.saved = saved }

    public func start() async {
        failed = false
        do {
            switch try await useCases.start() {
            case .terms: await saved.remember(false); next = .accountTerms
            case .createFamily: await saved.forget(); next = .familyCreate
            case .home: await saved.remember(true); next = .home
            }
        } catch {
            // Without a connection the app opens with what the device keeps (FL-IDF-AUTH-02 E2, DIV-2210).
            if (error as? AccountError)?.code == AccountError.noConnection, await saved.hasFamily() { next = .home; return }
            failed = true
        }
    }
}

/// Terms of Use and Privacy Policy on first access (RF-IDF-AUTH-011). An account that accepted an older version sees
/// "Os termos mudaram" (Termos `novaVersao`, C03) and, refusing, goes back to the intro: its account stays.
@Observable @MainActor
public final class TermsModel {
    public private(set) var busy = false
    public private(set) var error = false
    public var refused = false
    public private(set) var next: Route?
    /// First name of the Google account, for the greeting ("Olá, Guilherme"); without a name, the greeting does not show.
    public private(set) var firstName: String?
    /// Whether this is a new version for who already has an account; `nil` until the account is read. Asking for the first
    /// acceptance of who already has an account, even for a moment, would say that it does not exist.
    public private(set) var newVersion: Bool?
    private let useCases: AccountUseCases
    private let session: any SessionProvider

    public init(useCases: AccountUseCases, session: any SessionProvider) { self.useCases = useCases; self.session = session }

    /// Says whose account is being created (`NewAccount.userId`; the tests replace it).
    var newAccountOwner: @MainActor (String?) -> Void = { NewAccount.userId = $0 }

    public func load() async {
        if let name = await session.currentSession()?.name { firstName = AccountRules.firstName(name) }
        // Once seen, it stays: the screen comes back from the browser with the documents.
        guard newVersion == nil else { return }
        let context = (try? await useCases.gateway.getMyContext()) ?? nil
        if Task.isCancelled { return }
        newVersion = context.map(AccountRules.needsNewAcceptance) ?? false
    }

    public func accept() async {
        guard !busy else { return }
        busy = true
        error = false
        defer { busy = false }
        do {
            newAccountOwner(await session.currentSession()?.userId)
            next = try await useCases.acceptTerms() == .home ? .home : .familyCreate
        } catch {
            self.error = true
        }
    }

    /// Refusing does not create an account ("Conta não criada"); a new version refused signs out, and the account stays.
    public func refuse() async {
        if newVersion == true { await backToStart() } else { refused = true }
    }

    /// The session ends and the person goes back to the intro.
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

    private let saved: SavedProfile

    public init(useCases: AccountUseCases, session: any SessionProvider, saved: SavedProfile = .none) {
        self.useCases = useCases; self.session = session; self.saved = saved
    }

    public func refresh() async {
        email = await session.currentSession()?.email
        do {
            guard let context = try await useCases.gateway.getMyContext() else { next = .accountTerms; return }
            if let memberId = context.memberId {
                await saved.remember(AccountRules.startDestination(context) == .home)
                next = .familyMember(id: memberId)
                return
            }
            await saved.forget()
            state = .ready(context)
        } catch {
            // Without a connection the profile kept on the device opens, and says from when it is (DIV-2166).
            if (error as? AccountError)?.code == AccountError.noConnection, let memberId = await saved.memberId() {
                next = .familyMember(id: memberId)
                return
            }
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
