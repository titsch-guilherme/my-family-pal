import MFPAuth

/// App session: the development session kept between launches (RF-IDF-AUTH-006) and a notice to the app when it
/// ends, to go back to the intro from any screen.
struct AppSession: SessionProvider {
    let inner: any SessionProvider
    let onSignOut: @Sendable () async -> Void

    func accessToken() async -> String? { await inner.accessToken() }
    func currentSession() async -> Session? { await inner.currentSession() }
    func signIn() async -> SignInOutcome { await inner.signIn() }
    /// Forwarded on purpose: the default of the port is a plain sign-in, which reuses the browser's Google session.
    func reauthenticate() async -> SignInOutcome { await inner.reauthenticate() }
    func signOut() async {
        await inner.signOut()
        await onSignOut()
    }
}
