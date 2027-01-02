import Foundation

// Account of the signed-in person in servico-identidade-familia (RF-IDF-AUTH-005/-008/-010/-011). The family itself belongs to the
// family module; here it only matters whether there is one.

public struct AccountContext: Equatable, Sendable {
    public let userId: String
    public let displayName: String
    public let familyName: String?
    /// Member profile in the family, when there is one.
    public let memberId: String?
    /// Accepted terms version (GetMyContext). `nil` = unknown: does not ask for acceptance again.
    public let termsAcceptedVersion: String?
    /// Version in force on the service (GetMyContext, cr01 IDF-003). `nil` from services older than that field.
    public let currentTermsVersion: String?
    public init(userId: String, displayName: String, familyName: String?, memberId: String? = nil, termsAcceptedVersion: String? = nil, currentTermsVersion: String? = nil) {
        self.userId = userId; self.displayName = displayName; self.familyName = familyName; self.memberId = memberId
        self.termsAcceptedVersion = termsAcceptedVersion
        self.currentTermsVersion = currentTermsVersion
    }
}

/// What a read of the account says of the terms: the version in force also comes when there is no account yet, so a build
/// older than that version can still create one (DIV-2765). `nil` from services older than that field.
public struct AccountReading: Equatable, Sendable {
    public let account: AccountContext?
    public let currentTermsVersion: String?
    public init(_ account: AccountContext) { self.account = account; currentTermsVersion = account.currentTermsVersion }
    public init(withoutAccount currentTermsVersion: String?) { account = nil; self.currentTermsVersion = currentTermsVersion }
}

/// Version of the legal texts this build knows (`legal-versions.json`). Only a fallback: the service says which version is
/// in force (GetMyContext.currentTermsVersion, cr01 IDF-003), also before the account exists; this one is used against an older service.
public let currentTermsVersion = "terms-0.1+privacy-0.1"

/// Where the person goes after login (RF-IDF-AUTH-005).
public enum StartDestination: Equatable, Sendable { case terms, createFamily, home }

public struct AccountError: Error, Equatable, Sendable {
    public let code: String?
    public init(_ code: String? = nil) { self.code = code }
    public static let reauthenticationRequired = "reauthentication-required"
    /// The request did not reach the service.
    public static let noConnection = "no-connection"
    /// The service refuses an acceptance of a version that is no longer in force (`POST /v1/users`, 422).
    public static let termsOutdated = "terms-version-outdated"
}

public enum AccountRules {
    /// The version in force (RN-IDF-AUTH-011): the service's, or this build's when it does not say.
    public static func termsInForce(_ reading: AccountReading) -> String {
        guard let served = reading.currentTermsVersion, !served.isEmpty else { return currentTermsVersion }
        return served
    }

    public static func startDestination(_ context: AccountContext?) -> StartDestination {
        guard let context else { return .terms }
        // New version of the terms (RF-IDF-AUTH-011 C03): must accept again to continue.
        return needsNewAcceptance(context) ? .terms : afterTerms(context)
    }

    /// A newer version of the terms is in force than the one the account accepted (RF-IDF-AUTH-011 C03).
    public static func needsNewAcceptance(_ context: AccountContext) -> Bool {
        guard let accepted = context.termsAcceptedVersion else { return false }
        return accepted != termsInForce(AccountReading(context))
    }

    /// Where the person goes once the terms in force are accepted.
    public static func afterTerms(_ context: AccountContext?) -> StartDestination { context?.familyName == nil ? .createFamily : .home }

    public static func firstName(_ name: String) -> String { name.split(whereSeparator: \.isWhitespace).first.map(String.init) ?? "" }
}

/// What the device keeps of the person's family, for the app to open without a connection (FL-IDF-AUTH-02 E2, DIV-2210) and
/// the account to open the person's own profile (RN-APP-DADOS-001, DIV-2166). The Family module keeps it; the app connects the two.
public struct SavedProfile: Sendable {
    /// The member, only when the profile itself is kept.
    public let memberId: @Sendable () async -> String?
    /// The person had accepted the terms and was in a family at the last reading.
    public let hasFamily: @Sendable () async -> Bool
    /// The service says this account is in a family, and whether the app may open with it (no new terms to accept).
    public let remember: @Sendable (Bool) async -> Void
    /// The service says this account is in no family: what is kept of one leaves.
    public let forget: @Sendable () async -> Void
    public init(memberId: @escaping @Sendable () async -> String?, hasFamily: @escaping @Sendable () async -> Bool,
                remember: @escaping @Sendable (Bool) async -> Void, forget: @escaping @Sendable () async -> Void) {
        self.memberId = memberId; self.hasFamily = hasFamily; self.remember = remember; self.forget = forget
    }
    public static let none = SavedProfile(memberId: { nil }, hasFamily: { false }, remember: { _ in }, forget: {})
}

/// Port to the service. `getMyContext` returns `nil` when there is no account yet.
public protocol AccountGateway: Sendable {
    func getMyContext() async throws -> AccountContext?
    /// `getMyContext` with the version of the terms in force, also when there is no account yet.
    func readAccount() async throws -> AccountReading
    func registerUserAccount(termsVersion: String) async throws
    func deleteUserAccount() async throws
}

extension AccountGateway {
    public func readAccount() async throws -> AccountReading {
        try await getMyContext().map { AccountReading($0) } ?? AccountReading(withoutAccount: nil)
    }
}
