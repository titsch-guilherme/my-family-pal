import MFPAuth

/// App session: the development session kept between launches (RF-IDF-AUTH-006) and a notice to the app when it
/// ends, to go back to the intro from any screen.
struct AppSession: SessionProvider {
    let inner: any SessionProvider
    let onSignOut: @Sendable () async -> Void
    /// The account is blocked (RF-IDF-AUTH-012): told by a service, by the sign-in or by the refresh of the session.
    let onBlocked: @Sendable () async -> Void

    func accessToken() async -> String? {
        let token = await inner.accessToken()
        if token == nil, await inner.isBlocked() { await onBlocked() }
        return token
    }
    func currentSession() async -> Session? { await inner.currentSession() }
    func signIn() async -> SignInOutcome { await told(inner.signIn()) }
    /// Forwarded on purpose: the default of the port is a plain sign-in, which reuses the browser's Google session.
    func reauthenticate() async -> SignInOutcome { await told(inner.reauthenticate()) }
    func isBlocked() async -> Bool { await inner.isBlocked() }
    func block() async {
        await inner.block()
        if await inner.isBlocked() { await onBlocked() }
    }

    private func told(_ outcome: SignInOutcome) async -> SignInOutcome {
        if outcome == .blocked { await onBlocked() }
        return outcome
    }

    func signOut() async {
        await inner.signOut()
        await onSignOut()
    }
}
