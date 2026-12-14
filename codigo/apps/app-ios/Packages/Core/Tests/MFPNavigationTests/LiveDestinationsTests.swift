import XCTest
@testable import MFPNavigation

final class LiveDestinationsTests: XCTestCase {
    func testDevShowsNutrition() {
        XCTAssertEqual(LiveDestinations.tabs(isDev: true), [.home, .nutrition, .health, .family])
    }

    func testProdHidesNutritionAndAssistantUntilTheirGate() {
        XCTAssertEqual(LiveDestinations.tabs(isDev: false), [.home, .health, .family])
    }
}
