import CoreGraphics
import Testing
@testable import MFPDesignSystem

/// Where the snackbar goes (DEC-751): centered in the window and, in the food screens, 84 pt above its bottom edge.
struct SnackbarPlacementTests {
    private let phone = CGRect(x: 0, y: 0, width: 390, height: 844)

    @Test func onAPhoneWithA34PointSafeAreaItRisesTo84AboveTheBottom() {
        // The screen fills the window; the card starts above the 34 pt safe area and the 12 pt below it (844-34-12 = 798).
        let o = MfpSnackbarPlacement.offset(window: phone, host: phone, safeBottom: 34, docks: 0, bottom: 84)
        #expect(o == CGSize(width: 0, height: 760 - 798))
    }

    @Test func itNeverGoesBelowItsAnchorSoTheDocksStayUncovered() {
        // 34 pt safe area plus a 72 pt dock: the card already starts at 844-34-72-12 = 726, above 760.
        let o = MfpSnackbarPlacement.offset(window: phone, host: phone, safeBottom: 34, docks: 72, bottom: 84)
        #expect(o.height == 0)
    }

    @Test func inAPaneBesideTheRailItMovesToTheWindowsCenter() {
        // A 673 pt window with an 80 pt rail: the pane's center is 80 pt + 593/2, the window's 336.5.
        let window = CGRect(x: 0, y: 0, width: 673, height: 841)
        let pane = CGRect(x: 80, y: 0, width: 593, height: 841)
        let o = MfpSnackbarPlacement.offset(window: window, host: pane, safeBottom: 0, docks: 0, bottom: nil)
        #expect(o == CGSize(width: 336.5 - 376.5, height: 0))
    }

    @Test func itHoldsWhereverTheWindowSitsOnTheScreen() {
        // The snapshot host places the window far from the origin: only the difference between the frames counts.
        let moved = phone.offsetBy(dx: 10_000, dy: 10_000)
        let o = MfpSnackbarPlacement.offset(window: moved, host: moved, safeBottom: 34, docks: 0, bottom: 84)
        #expect(o == CGSize(width: 0, height: -38))
    }
}
