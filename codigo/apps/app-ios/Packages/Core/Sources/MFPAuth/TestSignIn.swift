import Foundation

/// E-mail and password sign-in of E2E test accounts (ADR-0066, RF-IDF-TESTE-002). The build decides whether it exists:
/// only the Dev build wires a real one, shown while the Remote Config toggle `auth_password_sign_in_ui_enabled` is on;
/// Mock and Prod keep `NoTestSignIn`. The server decides whether the sign-in works (never in prod).
public protocol TestSignIn: Sendable {
    /// Whether the sign-in screen shows the form. `false` until the toggle was read, and when reading it fails.
    func isAvailable() async -> Bool
    /// `.failed` for every refusal, without saying which part was wrong (RN-IDF-TESTE-007).
    func signIn(email: String, password: String) async -> SignInOutcome
}

public struct NoTestSignIn: TestSignIn {
    public init() {}
    public func isAvailable() async -> Bool { false }
    public func signIn(email: String, password: String) async -> SignInOutcome { .failed }
}

/// What a session provider with a password flow offers (`CognitoSessionProvider` with a `PasswordAuthAPI`).
public protocol PasswordSignIn: Sendable {
    func signInWithPassword(email: String, password: String) async -> SignInOutcome
}

/// The password sign-in of a session provider, offered while the toggle says so.
public struct ToggledTestSignIn: TestSignIn {
    private let passwords: any PasswordSignIn
    private let toggle: @Sendable () async -> Bool
    public init(passwords: any PasswordSignIn, toggle: @escaping @Sendable () async -> Bool) {
        self.passwords = passwords
        self.toggle = toggle
    }

    public func isAvailable() async -> Bool { await toggle() }
    public func signIn(email: String, password: String) async -> SignInOutcome {
        guard await toggle() else { return .failed }
        return await passwords.signInWithPassword(email: email, password: password)
    }
}

/// `InitiateAuth` of the Cognito API, for E2E test accounts: public call, no AWS credentials. Tokens issued here are
/// refreshed here too. `nil` for every refusal (wrong password, unknown e-mail, toggle off, challenge); throws without
/// network, and `AccountBlockedError` for a blocked account, which Cognito only tells after the right password.
public protocol PasswordAuthAPI: Sendable {
    func signIn(email: String, password: String) async throws -> TokenResponse?
    func refresh(refreshToken: String) async throws -> TokenResponse?
}

public struct HTTPPasswordAuthAPI: PasswordAuthAPI {
    private let clientId: String
    private let endpoint: URL?
    private let session: URLSession

    public init(config: CognitoConfig, session: URLSession = .shared) {
        clientId = config.clientId
        endpoint = Self.region(of: config.domain).flatMap { URL(string: "https://cognito-idp.\($0).amazonaws.com/") }
        self.session = session
    }

    public func signIn(email: String, password: String) async throws -> TokenResponse? {
        try await initiate("USER_PASSWORD_AUTH", ["USERNAME": email.trimmingCharacters(in: .whitespacesAndNewlines), "PASSWORD": password])
    }

    public func refresh(refreshToken: String) async throws -> TokenResponse? {
        try await initiate("REFRESH_TOKEN_AUTH", ["REFRESH_TOKEN": refreshToken])
    }

    private func initiate(_ flow: String, _ parameters: [String: String]) async throws -> TokenResponse? {
        guard let endpoint else { return nil }
        var request = URLRequest(url: endpoint)
        request.httpMethod = "POST"
        request.setValue("application/x-amz-json-1.1", forHTTPHeaderField: "Content-Type")
        request.setValue("AWSCognitoIdentityProviderService.InitiateAuth", forHTTPHeaderField: "X-Amz-Target")
        request.httpBody = try JSONSerialization.data(withJSONObject: ["AuthFlow": flow, "ClientId": clientId, "AuthParameters": parameters])
        let (data, response) = try await session.data(for: request)
        let status = (response as? HTTPURLResponse)?.statusCode ?? 0
        if !(200..<300).contains(status), AccountBlockedError.isRefusal(String(decoding: data, as: UTF8.self)) { throw AccountBlockedError() }
        return try Self.answer(status, data)
    }

    /// Region of a Cognito prefix domain (`https://<prefix>.auth.<region>.amazoncognito.com`); `nil` for any other.
    static func region(of domain: URL) -> String? {
        guard let host = domain.host(), host.hasSuffix(".amazoncognito.com") else { return nil }
        let labels = host.split(separator: ".")
        guard labels.count == 5, labels[1] == "auth" else { return nil }
        return String(labels[2])
    }

    static func answer(_ status: Int, _ data: Data) throws -> TokenResponse? {
        // A challenge comes with 200 and no tokens: a refusal, not a failure of the service.
        if (200..<300).contains(status) { return parse(data) }
        // This API says "too many requests" with 400, the status of a refusal.
        let type = (try? JSONSerialization.jsonObject(with: data) as? [String: Any])?["__type"] as? String
        if type?.hasSuffix("TooManyRequestsException") == true { throw TokenEndpointUnavailable() }
        return try TokenAnswer.read(status, nil, body: data)
    }

    /// `AuthenticationResult` of the answer; a challenge (no result) is a refusal.
    static func parse(_ data: Data) -> TokenResponse? {
        guard let json = try? JSONSerialization.jsonObject(with: data) as? [String: Any],
              let result = json["AuthenticationResult"] as? [String: Any],
              let access = result["AccessToken"] as? String else { return nil }
        return TokenResponse(accessToken: access, idToken: result["IdToken"] as? String, refreshToken: result["RefreshToken"] as? String,
                             expiresIn: (result["ExpiresIn"] as? NSNumber)?.doubleValue ?? 3600)
    }
}
