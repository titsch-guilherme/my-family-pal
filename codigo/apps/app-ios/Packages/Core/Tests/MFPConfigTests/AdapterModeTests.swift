import Testing
import MFPConfig

/// The health fakes only come in with `MFPUseFakes = YES` (PR 68 review B1, DEC-082 item 5).
@Suite struct AdapterModeTests {
    private let cognito = "https://mfp-dev-auth.auth.us-east-1.amazoncognito.com"

    @Test("B1 flag on: account and health fakes")
    func flagOn() {
        #expect(AdapterMode.resolve(useFakes: "YES", authDomain: cognito) == AdapterMode(accountFakes: true, healthFakes: true))
        #expect(AdapterMode.resolve(useFakes: "YES", authDomain: "") == AdapterMode(accountFakes: true, healthFakes: true))
    }

    @Test("B1 flag off with Cognito: real login and the health service over HTTP")
    func flagOffWithCognito() {
        #expect(AdapterMode.resolve(useFakes: "NO", authDomain: cognito) == AdapterMode(accountFakes: false, healthFakes: false))
    }

    @Test("B1 flag off without Cognito (Prod today): in-memory session, but health still over HTTP")
    func flagOffWithoutCognito() {
        #expect(AdapterMode.resolve(useFakes: "NO", authDomain: "") == AdapterMode(accountFakes: true, healthFakes: false))
        #expect(AdapterMode.resolve(useFakes: nil, authDomain: nil) == AdapterMode(accountFakes: true, healthFakes: false))
        #expect(!AdapterMode.resolve(useFakes: "yes", authDomain: nil).healthFakes)
    }
}
