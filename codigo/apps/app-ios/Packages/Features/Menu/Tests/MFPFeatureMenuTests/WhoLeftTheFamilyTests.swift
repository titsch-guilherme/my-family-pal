import Testing
@testable import MFPFeatureMenu
@testable import MFPFeatureMenuFakes

/// A draft keeps the warnings of when it was made: the ones about someone who left the family since then are not shown,
/// because only their id is known (DIV-2121).
@MainActor @Suite struct WhoLeftTheFamilyTests {
    @Test("[RF-ALI-MACRO-004] C02 Rascunho avisa que a meta mudou - o aviso sobre quem saiu da família não aparece, os outros continuam (DIV-2121)")
    func warningsAboutWhoLeft() {
        let gone = "01JH8Q5D3VQ4X7M2N9R6T1WZKC"
        let about = { (id: String) in ["targets-changed:\(id)", "coverage:\(id):2026-12-14:protein:62"] }
        let family = MenuContext(familyId: "familia-exemplo", memberId: "guilherme", canEdit: true, members: fakeMenuMembers)
        let views = warningViews(about(gone) + about("marina") + ["repeated-recipes"], context: family)
        #expect(views.map(\.id) == ["targets-changed:marina", "coverage:marina:protein", "repeated"])
        #expect(!views.contains { "\($0)".contains(gone) })
    }
}
