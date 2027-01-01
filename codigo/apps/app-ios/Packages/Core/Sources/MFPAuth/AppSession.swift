/// App session: the session kept between launches (RF-IDF-AUTH-006) and a notice to the app when it ends, to erase what
/// the device keeps of the person and go back to the intro from any screen. It ends when the person leaves the account
/// and also when the service refuses to renew it (expired or revoked), which happens inside `accessToken` (DIV-2100).
public struct AppSession: SessionProvider {
    private let inner: any SessionProvider
    private let onEnd: @Sendable () async -> Void
    /// The account is blocked (RF-IDF-AUTH-012): told by a service, by the sign-in or by the refresh of the session.
    private let onBlocked: @Sendable () async -> Void

    public init(inner: any SessionProvider, onEnd: @escaping @Sendable () async -> Void, onBlocked: @escaping @Sendable () async -> Void) {
        self.inner = inner
        self.onEnd = onEnd
        self.onBlocked = onBlocked
    }

    public func accessToken() async -> String? {
        let before = await inner.currentSession()
        if let token = await inner.accessToken() { return token }
        // Without network there is no token either, but the session goes on.
        if before != nil, await inner.currentSession() == nil { await inner.isBlocked() ? onBlocked() : onEnd() }
        return nil
    }

    public func currentSession() async -> Session? { await inner.currentSession() }
    public func signIn() async -> SignInOutcome { await told(inner.signIn()) }
    /// Forwarded on purpose, these two: the default of the port is a plain sign-in, which reuses the browser's Google session.
    public func signInWithAnotherAccount() async -> SignInOutcome { await told(inner.signInWithAnotherAccount()) }
    public func reauthenticate() async -> SignInOutcome { await told(inner.reauthenticate()) }
    public func isBlocked() async -> Bool { await inner.isBlocked() }
    public func block() async {
        await inner.block()
        if await inner.isBlocked() { await onBlocked() }
    }

    private func told(_ outcome: SignInOutcome) async -> SignInOutcome {
        if outcome == .blocked { await onBlocked() }
        return outcome
    }

    public func signOut() async {
        await inner.signOut()
        await onEnd()
    }
}
