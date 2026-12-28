import MFPConfig
import MFPTesting
import Testing
@testable import MFPFeatureFamily
@testable import MFPFeatureFamilyFakes

/// Signing out (RF-IDF-AUTH-008): the module lives as long as the app (DIV-1995).
@MainActor @Suite struct SignOutTests {
    @Test("[RF-IDF-AUTH-008] C01 a próxima conta não lê o nome da família que quem saiu tinha deixado (DIV-1995)")
    func leftFamilyLeaves() {
        let module = FamilyModule(gateway: FakeFamilyGateway(), session: FixedSession(token: nil), environment: .dev)
        module.flash.familyLeft("f-1", name: "Silva")
        module.flash.toast = "Convite enviado"
        module.signedOut()
        #expect(module.flash.leftFamily == nil && module.flash.toast == nil)
        #expect(module.flash.hasJustLeft("f-1"), "the read model may still name it, and the app must not go back to it")
    }
}
