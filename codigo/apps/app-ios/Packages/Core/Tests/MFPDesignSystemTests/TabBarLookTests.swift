import Testing
@testable import MFPDesignSystem

/// RF-APP-NAV-004 (00-compartilhado, navegacao-principal): destino atual visível e anunciado na barra do iOS.
struct TabBarLookTests {
    let health = MfpNavItem(id: "health", label: "Saúde", glyph: "heart", module: .saude)
    let family = MfpNavItem(id: "family", label: "Família", glyph: "users")

    @Test("[RF-APP-NAV-004] C01 destino atual destacado com a cor do módulo e o rótulo em negrito")
    func currentHighlighted() {
        let current = MfpTabBarItemLook(item: health, active: true)
        #expect(current.moduleColor && current.boldLabel)
        let other = MfpTabBarItemLook(item: family, active: false)
        #expect(!other.moduleColor && !other.boldLabel)
    }

    @Test("[RF-APP-NAV-004] C02 leitor de tela: o destino atual é anunciado como selecionado")
    func announcedSelected() {
        #expect(MfpTabBarItemLook(item: health, active: true).selectedTrait)
        #expect(!MfpTabBarItemLook(item: health, active: false).selectedTrait)
    }

    @Test("[RF-APP-NAV-004] C04 fonte grande: rótulo de 12 pt em uma linha, sem encolher, e ampliado ao segurar")
    func largeFont() {
        let look = MfpTabBarItemLook(item: family, active: false)
        #expect(look.labelSize >= 12 && look.lineLimit == 1 && look.minimumScaleFactor == 1 && look.largeContentViewer)
    }
}
