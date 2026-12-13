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
    public init(userId: String, displayName: String, familyName: String?, memberId: String? = nil, termsAcceptedVersion: String? = nil) {
        self.userId = userId; self.displayName = displayName; self.familyName = familyName; self.memberId = memberId
        self.termsAcceptedVersion = termsAcceptedVersion
    }
}

/// Version of the Terms of Use and Privacy Policy accepted when creating the account (PQ-051: texts to be defined).
public let currentTermsVersion = "terms-0.1+privacy-0.1"

/// Where the person goes after login (RF-IDF-AUTH-005).
public enum StartDestination: Equatable, Sendable { case terms, createFamily, home }

public struct AccountError: Error, Equatable, Sendable {
    public let code: String?
    public init(_ code: String? = nil) { self.code = code }
    public static let reauthenticationRequired = "reauthentication-required"
}

public enum AccountRules {
    public static func startDestination(_ context: AccountContext?) -> StartDestination {
        guard let context else { return .terms }
        // New version of the terms (RF-IDF-AUTH-011 C03): must accept again to continue.
        if let accepted = context.termsAcceptedVersion, accepted != currentTermsVersion { return .terms }
        return context.familyName == nil ? .createFamily : .home
    }

    public static func firstName(_ name: String) -> String { name.split(whereSeparator: \.isWhitespace).first.map(String.init) ?? "" }
}

/// Port to the service. `getMyContext` returns `nil` when there is no account yet.
public protocol AccountGateway: Sendable {
    func getMyContext() async throws -> AccountContext?
    func registerUserAccount(termsVersion: String) async throws
    func deleteUserAccount() async throws
}
