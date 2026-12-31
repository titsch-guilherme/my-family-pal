import CoreGraphics
import Testing
@testable import MFPDesignSystem

/// The limits of the sideways swipe that turns a page (`mfpSwipePages`; RF-ALI-DIARIO-002 C06, RF-ALI-CARDAPIO-008 C03,
/// RF-SAU-EXECUCAO-005 C05, RF-SAU-EXECUCAO-007 C05).
@Suite struct SwipePagesTests {
    @Test("Right to left is the next page, left to right the previous one", arguments: [MfpSwipe.Reach.page, .workout])
    func sides(_ reach: MfpSwipe.Reach) {
        #expect(MfpSwipe.page(CGSize(width: -200, height: 0), reach) == .next)
        #expect(MfpSwipe.page(CGSize(width: 200, height: 0), reach) == .previous)
    }

    @Test("The diary and the menu turn from 60 pt across") func pageDistance() {
        #expect(MfpSwipe.page(CGSize(width: 60, height: 0)) == .previous)
        #expect(MfpSwipe.page(CGSize(width: -59.9, height: 0)) == nil)
    }

    @Test("A workout turns from 80 pt across") func workoutDistance() {
        #expect(MfpSwipe.page(CGSize(width: 80, height: 0), .workout) == .previous)
        #expect(MfpSwipe.page(CGSize(width: -79.9, height: 0), .workout) == nil)
    }

    @Test("A slanted drag turns nothing: 1.5 times across for a page, twice for a workout") func slope() {
        #expect(MfpSwipe.page(CGSize(width: 150, height: 99)) == .previous)
        #expect(MfpSwipe.page(CGSize(width: 150, height: -100)) == nil)
        #expect(MfpSwipe.page(CGSize(width: 150, height: 99), .workout) == nil)
        #expect(MfpSwipe.page(CGSize(width: -200, height: 99), .workout) == .next)
        #expect(MfpSwipe.page(CGSize(width: -200, height: 100), .workout) == nil)
    }

    @Test("The swipe only takes the touch when it starts sideways; the rest is scrolling") func start() {
        #expect(MfpSwipe.begins(CGSize(width: -300, height: 100)))
        #expect(MfpSwipe.begins(CGSize(width: 300, height: -199)))
        #expect(!MfpSwipe.begins(CGSize(width: 300, height: 200)))
        #expect(!MfpSwipe.begins(CGSize(width: 0, height: 500)))
        #expect(!MfpSwipe.begins(.zero))
    }
}
