import Testing
@testable import MFPDesignSystem

/// RF-APP-NAV-004 (00-compartilhado, navegacao-principal): current destination visible and announced in the iOS bar.
struct TabBarLookTests {
    let health = MfpNavItem(id: "health", label: "Saúde", glyph: "heart", module: .saude)
    let family = MfpNavItem(id: "family", label: "Família", glyph: "users")

    @Test("[RF-APP-NAV-004] C01 current destination highlighted with the module color and the label in bold")
    func currentHighlighted() {
        let current = MfpTabBarItemLook(item: health, active: true)
        #expect(current.moduleColor && current.boldLabel)
        let other = MfpTabBarItemLook(item: family, active: false)
        #expect(!other.moduleColor && !other.boldLabel)
    }

    @Test("[RF-APP-NAV-004] C02 screen reader: the current destination is announced as selected")
    func announcedSelected() {
        #expect(MfpTabBarItemLook(item: health, active: true).selectedTrait)
        #expect(!MfpTabBarItemLook(item: health, active: false).selectedTrait)
    }

    @Test("[RF-APP-NAV-004] C04 large font: 12 pt label on one line, without shrinking, and enlarged on long press")
    func largeFont() {
        let look = MfpTabBarItemLook(item: family, active: false)
        #expect(look.labelSize >= 12 && look.lineLimit == 1 && look.minimumScaleFactor == 1 && look.largeContentViewer)
        #expect(look.textSize == .large, "12 pt at any text size of the system")
    }
}
