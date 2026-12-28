import XCTest
@testable import MFPNavigation

final class LiveDestinationsTests: XCTestCase {
    /// Dev and Prod share the list (DEC-343, DEC-2560).
    func testDevAndProdShowNutritionAndHideTheAssistant() {
        XCTAssertEqual(LiveDestinations.tabs, [.home, .nutrition, .health, .family])
    }
}
