import Foundation
import MFPAuth
import MFPCommon
import MFPNetworking

/// Transport that returns predefined responses and records the requests received.
public final class StubTransport: HTTPTransport, @unchecked Sendable {
    private let lock = NSLock()
    private var _requests: [URLRequest] = []
    private let status: Int
    private let body: Data
    private let contentType: String

    public init(status: Int = 200, body: Data = Data("{}".utf8), contentType: String = "application/json") {
        self.status = status; self.body = body; self.contentType = contentType
    }

    public var requests: [URLRequest] { lock.withLock { _requests } }

    public func send(_ request: URLRequest) async throws -> (Data, HTTPURLResponse) {
        lock.withLock { _requests.append(request) }
        let response = HTTPURLResponse(url: request.url!, statusCode: status, httpVersion: nil,
                                       headerFields: ["Content-Type": contentType])!
        return (body, response)
    }
}

public struct FixedSession: SessionProvider {
    private let token: String?
    public init(token: String?) { self.token = token }
    public func accessToken() async -> String? { token }
    public func signOut() async {}
}

/// Predictable IDs for assertions.
public struct SequentialIDGenerator: IDGenerator {
    public init() {}
    public func uuid() -> String { "00000000-0000-4000-8000-000000000001" }
    public func randomHex(byteCount: Int) -> String { String(repeating: "ab", count: byteCount) }
}

public struct FixedClock: MFPClock {
    public let now: Date
    public init(now: Date = Date(timeIntervalSince1970: 0)) { self.now = now }
}

/// Controllable session in tests: the next login answers `nextSignIn`; counts sign-outs.
public actor FakeSessionProvider: SessionProvider {
    public private(set) var session: Session?
    public var nextSignIn: SignInOutcome = .success
    public private(set) var signOuts = 0
    public private(set) var accountChoices = 0
    private var blocked = false

    public init(signedIn: Bool = true) { session = signedIn ? Session(userId: "user-1", name: "Guilherme Silva", email: "guilherme@example.test") : nil }

    public func setNextSignIn(_ outcome: SignInOutcome) { nextSignIn = outcome }
    public func accessToken() async -> String? { session == nil ? nil : "test-token" }
    public func currentSession() async -> Session? { session }
    public func isBlocked() async -> Bool { blocked }
    public func block() async {
        guard session != nil else { return }
        session = nil
        blocked = true
    }
    public func signIn() async -> SignInOutcome {
        blocked = nextSignIn == .blocked
        if nextSignIn == .success { session = Session(userId: "user-1", name: "Guilherme Silva", email: "guilherme@example.test") }
        return nextSignIn
    }
    public func signInWithAnotherAccount() async -> SignInOutcome {
        accountChoices += 1
        return await signIn()
    }
    public func signOut() async {
        signOuts += 1
        blocked = false
        session = nil
    }
}
