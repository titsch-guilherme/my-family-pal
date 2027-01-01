/// App session: the session kept between launches (RF-IDF-AUTH-006) and a notice to the app when it ends, to erase what
/// the device keeps of the person and go back to the intro from any screen. It ends when the person leaves the account
/// and also when the service refuses to renew it (expired or revoked), which happens inside `accessToken` (DIV-2100).
public struct AppSession: SessionProvider {
    private let inner: any SessionProvider
    private let onEnd: @Sendable () async -> Void
    /// The account is blocked (RF-IDF-AUTH-012): told by a service, by the sign-in or by the refresh of the session.
    private let onBlocked: @Sendable () async -> Void
    private let ends = Ends()

    public init(inner: any SessionProvider, onEnd: @escaping @Sendable () async -> Void, onBlocked: @escaping @Sendable () async -> Void) {
        self.inner = inner
        self.onEnd = onEnd
        self.onBlocked = onBlocked
    }

    public func accessToken() async -> String? {
        let (before, ended) = (await inner.currentSession(), await ends.count)
        if let token = await inner.accessToken() { return token }
        // Without network there is no token either, but the session goes on. Nor is an end told twice: the person may have
        // left the account during the renewal, and a late notice would close the sign-in of who comes next (DIV-2617).
        if before != nil, await inner.currentSession() == nil, await ends.add(after: ended) {
            await inner.isBlocked() ? onBlocked() : onEnd()
        }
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
        await ends.add()
        await inner.signOut()
        await onEnd()
    }
}

/// How many times the session ended, for each end to be told once.
private actor Ends {
    private(set) var count = 0
    func add() { count += 1 }
    /// False when it has already ended since `seen`: who ended it tells the app.
    func add(after seen: Int) -> Bool {
        guard count == seen else { return false }
        count += 1
        return true
    }
}
