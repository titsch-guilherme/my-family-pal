#if canImport(UIKit)
import MFPDesignSystem
import SwiftUI
import Testing
@testable import MFPFeatureMenu
@testable import MFPFeatureMenuFakes

/// Captures of the shopping list (prototype ListaDeCompras; states of the module's `roteiro-de-captura.json`), in the suite
/// `scripts/snapshots.sh` runs for this package.
extension MenuSnapshotTests {
    private func shopping(_ id: String, _ w: ShoppingWorld, _ m: ShoppingModel) async throws {
        try await Captura.gravar(id) { ShoppingView(model: m, snackbar: w.snackbar, onBack: {}, onViewMenu: {}, leavesWithFocus: false) }
    }

    @Test("[RF-ALI-COMPRAS-001] C01 [RF-ALI-COMPRAS-002] C01 compras-lista")
    func comprasLista() async throws {
        let w = ShoppingWorld()
        try await shopping("compras-lista", w, await w.open())
    }

    @Test("[RF-ALI-COMPRAS-004] C01 compras-adicionar")
    func comprasAdicionar() async throws {
        let w = ShoppingWorld()
        let m = await w.open()
        m.startAdding()
        try await shopping("compras-adicionar", w, m)
    }

    @Test("[RF-ALI-COMPRAS-004] C03 compras-editar")
    func comprasEditar() async throws {
        let w = ShoppingWorld()
        let m = await w.open()
        m.startEditing(m.item("Parmesão"))
        try await shopping("compras-editar", w, m)
    }

    @Test("[RF-ALI-COMPRAS-004] C05 compras-removido")
    func comprasRemovido() async throws {
        let w = ShoppingWorld()
        let m = await w.open()
        m.remove(m.item("Parmesão"))
        await m.settle()
        try await shopping("compras-removido", w, m)
    }

    @Test("[RF-ALI-COMPRAS-005] C02 compras-comprados")
    func comprasComprados() async throws {
        let w = ShoppingWorld()
        let m = await w.open()
        m.showsChecked = true
        try await shopping("compras-comprados", w, m)
    }

    @Test("[RF-ALI-COMPRAS-007] C01 compras-limpo")
    func comprasLimpo() async throws {
        let w = ShoppingWorld()
        let m = await w.open()
        m.clear()
        await m.settle()
        try await shopping("compras-limpo", w, m)
    }

    @Test("[RF-ALI-COMPRAS-006] C02 compras-mover")
    func comprasMover() async throws {
        let w = ShoppingWorld()
        let m = await w.open()
        m.moving = "cebola"
        try await shopping("compras-mover", w, m)
    }

    @Test("[RF-ALI-COMPRAS-001] C03 compras-vazia")
    func comprasVazia() async throws {
        let w = ShoppingWorld(.emptyFamily)
        try await shopping("compras-vazia", w, await w.open())
    }

    @Test("[RF-ALI-COMPRAS-001] C05 compras-sem-conexao")
    func comprasSemConexao() async throws {
        let w = ShoppingWorld()
        let m = await w.open()
        w.connectivity.set(false)
        try await shopping("compras-sem-conexao", w, m)
    }
}
#endif
