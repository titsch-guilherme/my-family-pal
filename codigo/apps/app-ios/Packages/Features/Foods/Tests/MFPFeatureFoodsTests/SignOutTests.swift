import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

/// Signing out (RF-IDF-AUTH-008): the module lives as long as the app, so what the sections share leaves with the person (DIV-1995).
@MainActor @Suite struct SignOutTests {
    @Test("[RF-IDF-AUTH-008] C01 a meta que a pessoa ajustava e o diário aberto não passam para a próxima conta (DIV-1995)")
    func sharedStateLeaves() async {
        let module = FoodsModule(gateway: FakeFoodsGateway())
        module.changes.memberId = "marina"
        module.changes.date = module.useCases.today()
        module.changes.draftTargets = Targets(kcal: 1_850, proteinG: 95, carbsG: nil, fatG: nil)
        module.changes.changed(.targetsSaved)
        let version = module.changes.version
        module.signedOut()
        #expect(module.changes.memberId == nil && module.changes.date == nil && module.changes.draftTargets == nil)
        #expect(module.changes.take() == nil && module.changes.version > version)
    }
}
