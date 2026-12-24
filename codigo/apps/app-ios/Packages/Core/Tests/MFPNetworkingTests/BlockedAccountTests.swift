import Foundation
import MFPAuth
import MFPNetworking
import MFPTesting
import Testing

/// Blocked account (RF-IDF-AUTH-012): which refusals of the services end the session as blocked.
@Suite struct BlockedAccountTests {
    private func refused(_ status: Int, _ code: String) async -> (FakeSessionProvider, APIError?) {
        let session = FakeSessionProvider()
        let body = Data(#"{"type":"about:blank","title":"Refused","status":\#(status),"code":"\#(code)"}"#.utf8)
        let client = APIClient(baseURL: URL(string: "https://dev.my-family-pal.com")!,
                               transport: StubTransport(status: status, body: body, contentType: "application/problem+json"),
                               middlewares: .standard(session: session))
        do {
            _ = try await client.sendRaw(.query("/api/family/v1/families"))
            return (session, nil)
        } catch { return (session, error as? APIError) }
    }

    @Test("[RF-IDF-AUTH-012] C01 C03 the blocked refusal of any service, for the account or the family, ends the session as blocked")
    func blocked() async {
        let (session, error) = await refused(403, "account-blocked")
        #expect(await session.isBlocked())
        #expect(await session.currentSession() == nil)
        guard case .problem(let problem) = error else { Issue.record("the caller still gets the refusal"); return }
        #expect(problem.code == "account-blocked")
    }

    @Test("[RF-IDF-AUTH-012] C07 any other refusal keeps the session", arguments: [(403, "not-family-admin"), (409, "account-blocked"), (404, "not-found")])
    func others(status: Int, code: String) async {
        let (session, _) = await refused(status, code)
        #expect(await !session.isBlocked())
        #expect(await session.currentSession() != nil)
    }
}
