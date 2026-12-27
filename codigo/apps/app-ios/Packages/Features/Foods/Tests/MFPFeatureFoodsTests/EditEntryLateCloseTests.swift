import Testing
@testable import MFPFeatureFoods

/// "Alterar registro" opened from a meal: going back while "Salvar" still saves leaves the meal open when the save ends
/// (review of PR 402).
@MainActor @Suite struct EditEntryLateCloseTests {
    @Test func aLateCloseAfterBackKeepsTheMealOpen() {
        let flow = FoodsFlow(stack: [.meal(.breakfast), .editEntry("e1")])
        flow.pop(.editEntry("e1"))          // back
        flow.pop(.editEntry("e1"))          // the save ends
        #expect(flow.stack == [.meal(.breakfast)])
    }

    @Test func theCloseAtTheEndOfTheSaveLeavesThePage() {
        let flow = FoodsFlow(stack: [.meal(.breakfast), .editEntry("e1")])
        flow.pop(.editEntry("e1"))
        #expect(flow.stack == [.meal(.breakfast)])
    }
}
