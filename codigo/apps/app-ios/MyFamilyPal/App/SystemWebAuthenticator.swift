import AuthenticationServices
import MFPAuth
import UIKit

/// `WebAuthenticator` sobre `ASWebAuthenticationSession` (login no navegador do sistema, ADR-0015). Fechar a folha
/// devolve `nil` (cancelado, RF-IDF-AUTH-007).
struct SystemWebAuthenticator: WebAuthenticator {
    func authenticate(url: URL, callbackScheme: String) async throws -> URL? {
        try await authenticate(url: url, callbackScheme: callbackScheme, ephemeral: false)
    }

    /// Ephemeral for the reauthentication: no shared cookies, so the person signs in again (cr01 IDF-002).
    func authenticate(url: URL, callbackScheme: String, ephemeral: Bool) async throws -> URL? {
        try await MainActor.run { Presenter() }.run(url: url, scheme: callbackScheme, ephemeral: ephemeral)
    }
}

@MainActor
private final class Presenter: NSObject, ASWebAuthenticationPresentationContextProviding {
    private var session: ASWebAuthenticationSession?

    func run(url: URL, scheme: String, ephemeral: Bool) async throws -> URL? {
        try await withCheckedThrowingContinuation { continuation in
            let session = ASWebAuthenticationSession(url: url, callback: .customScheme(scheme)) { callback, error in
                if let error = error as? ASWebAuthenticationSessionError, error.code == .canceledLogin {
                    continuation.resume(returning: nil)
                } else if let error {
                    continuation.resume(throwing: error)
                } else {
                    continuation.resume(returning: callback)
                }
            }
            session.presentationContextProvider = self
            session.prefersEphemeralWebBrowserSession = ephemeral
            self.session = session
            if !session.start() { continuation.resume(returning: nil) }
        }
    }

    nonisolated func presentationAnchor(for session: ASWebAuthenticationSession) -> ASPresentationAnchor {
        MainActor.assumeIsolated {
            UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }.flatMap(\.windows).first { $0.isKeyWindow } ?? ASPresentationAnchor()
        }
    }
}
