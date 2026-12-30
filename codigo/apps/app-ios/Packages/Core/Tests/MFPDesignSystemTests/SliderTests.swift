import Testing
@testable import MFPDesignSystem

/// Slider (3-aprovado): the same cases as the web component.
struct SliderTests {
    private let rice = MfpSliderScale(min: 0, max: 138, step: 5, mark: 46)
    private let serving = MfpSliderScale(min: 0.5, max: 3, step: 0.25, mark: 1)

    @Test func landsOnTheMarkWhenNearAndOnTheStepElsewhere() {
        #expect(rice.snap(47.9) == 46)
        #expect(rice.snap(71) == 70)
        #expect(rice.snap(1) == 0)
        #expect(rice.snap(138) == 138)
        #expect(serving.snap(1.1) == 1)
        #expect(serving.snap(1.4) == 1.5)
    }

    @Test func aStepStopsAtTheMarkOnTheWay() {
        #expect(rice.moved(45, by: 1) == 46)
        #expect(rice.moved(46, by: 1) == 50)
        #expect(rice.moved(50, by: -1) == 46)
        #expect(rice.moved(46, by: -1) == 45)
        #expect(rice.moved(0, by: -1) == 0)
        #expect(serving.moved(3, by: 1) == 3)
    }

    @Test func aValueTypedPastTheEndStaysAtTheEndOfTheBar() {
        #expect(rice.part(200) == 1)
        #expect(rice.moved(200, by: -1) == 135)
        #expect(MfpSliderScale(min: 0, max: 0, step: 5).part(0) == 0)
    }

    @Test func adding0Point1DoesNotLeaveNoise() {
        #expect(MfpSliderScale(min: 0, max: 1, step: 0.1).snap(0.3) == 0.3)
    }
}
