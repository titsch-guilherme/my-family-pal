import MFPCommon
import Foundation
import MFPAuth
import MFPContracts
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
        // `refused` only comes from a reauthentication.
        case .failed, .restricted, .refused: outcome = result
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
    /// Another version came into force with the screen open: nothing was accepted, and the screen shows the new number.
    public private(set) var newerVersion = false
    public var refused = false
    public private(set) var next: Route?
    /// First name of the Google account, for the greeting ("Olá, Guilherme"); without a name, the greeting does not show.
    public private(set) var firstName: String?
    /// Whether this is a new version for who already has an account; `nil` until the account is read. Asking for the first
    /// acceptance of who already has an account, even for a moment, would say that it does not exist.
    public private(set) var newVersion: Bool?
    /// The version of each document in force, the same that accepting records (RN-LND-LEGAL-004).
    public var versions: LegalVersions? { shown.flatMap(LegalVersions.init) }
    /// The version on the screen, and so the only one `accept` sends (DIV-2842).
    private var shown: String?
    /// The account that version was read with; `nil` when there is none yet.
    private var account: AccountContext?
    private let useCases: AccountUseCases
    private let session: any SessionProvider

    public init(useCases: AccountUseCases, session: any SessionProvider) { self.useCases = useCases; self.session = session }

    /// Says whose account is being created (`NewAccount.userId`; the tests replace it).
    var newAccountOwner: @MainActor (String?) -> Void = { NewAccount.userId = $0 }

    public func load() async {
        if let name = await session.currentSession()?.name { firstName = AccountRules.firstName(name) }
        // Once seen, it stays: the screen comes back from the browser with the documents.
        guard newVersion == nil else { return }
        do {
            let reading = try await useCases.gateway.readAccount()
            if Task.isCancelled { return }
            show(reading)
        } catch {
            if Task.isCancelled { return }
            // Without the account there is no telling which of the two texts is true: the start says that it could not be
            // read and offers to try again.
            next = .accountStart
        }
    }

    private func show(_ reading: AccountReading) {
        account = reading.account
        shown = AccountRules.termsInForce(reading)
        // Once seen, "Os termos mudaram" stays: this is read again only after the service refused the version.
        if newVersion != true { newVersion = reading.account.map(AccountRules.needsNewAcceptance) ?? false }
    }

    public func accept() async {
        guard !busy, let version = shown else { return }
        busy = true
        error = false
        newerVersion = false
        defer { busy = false }
        do {
            newAccountOwner(await session.currentSession()?.userId)
            next = try await useCases.acceptTerms(version, of: account) == .home ? .home : .familyCreate
        } catch {
            if (error as? AccountError)?.code == AccountError.termsOutdated, let reading = try? await useCases.gateway.readAccount() {
                show(reading)
                newerVersion = shown != version
            }
            self.error = !newerVersion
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
    /// The sign-in of "Excluir conta" was refused or of another account (RF-IDF-AUTH-010 C08).
    public private(set) var reauthRefused = false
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
        reauthRefused = false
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
        reauthRefused = false
        // FL-IDF-AUTH-05 E1: refused, or with another account. Closing the browser changes nothing (A3); without network it
        // is the connection that failed.
        let outcome = await session.reauthenticate()
        reauthRefused = outcome == .refused
        error = outcome == .failed
    }
}
