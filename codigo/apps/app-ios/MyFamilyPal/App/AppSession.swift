import MFPAuth

/// Sessão do app: a sessão de desenvolvimento guardada entre aberturas (RF-IDF-AUTH-006) e um aviso ao app quando ela
/// termina, para voltar à introdução de qualquer tela.
struct AppSession: SessionProvider {
    let inner: any SessionProvider
    let onSignOut: @Sendable () async -> Void

    func accessToken() async -> String? { await inner.accessToken() }
    func currentSession() async -> Session? { await inner.currentSession() }
    func signIn() async -> SignInOutcome { await inner.signIn() }
    func signOut() async {
        await inner.signOut()
        await onSignOut()
    }
}
