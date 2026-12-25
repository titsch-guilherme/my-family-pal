import MFPAuthFakes
import MFPNavigation
import MFPTesting
import SwiftUI
import Testing
import ViewInspector
@testable import MFPFeatureAccount
@testable import MFPFeatureAccountFakes

private struct NoNavigation: Navigator {
    func go(to route: Route) {}
}

/// Profile without family (RF-IDF-AUTH-008), mocked layer (DEC-291): the SwiftUI screen read on the Mac.
@MainActor @Suite struct ProfileScreenTests {
    @Test("[RF-IDF-AUTH-008] C01 sem ter lido a conta, dá para sair")
    func signsOutWithoutReadingTheAccount() async throws {
        let gateway = FakeAccountGateway()
        await gateway.setFailNext(AccountError())
        let session = FakeSessionProvider()
        let model = ProfileModel(useCases: AccountUseCases(gateway: gateway), session: session)
        await model.refresh()
        #expect(model.state == .failed)
        let view = try ProfileView(model: model, navigator: NoNavigation()).inspect()
        #expect(throws: Never.self) { try view.find(text: A.commonRetry) }
        #expect(throws: Never.self) { try view.find(text: A.profileSignOut) }
        #expect(throws: (any Error).self) { try view.find(text: A.profileDelete) }
        await model.signOut()
        #expect(await session.signOuts == 1)
        #expect(model.next == .intro)
    }
}
