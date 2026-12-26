import Foundation
import MFPDesignSystem
import MFPNetworking
import MFPStorage
@testable import MFPFeatureMenu
@testable import MFPFeatureMenuFakes

/// 12/12/2026, 9:30 on this device: the clock of the prototype ListaDeCompras.
let shoppingNow = Calendar.current.date(from: DateComponents(year: 2026, month: 12, day: 12, hour: 9, minute: 30))!

/// The shopping list over the in-memory service, with what the service got. As the Android `MenuTestSupport`.
@MainActor
final class ShoppingWorld {
    let gateway: FakeMenuGateway
    let sent: RecordedShopping
    let connectivity = FixedConnectivity()
    let cache = InMemoryCacheStore()
    let snackbar = MfpSnackbarCenter()
    lazy var useCases = ShoppingUseCases(gateway: sent, snapshots: ShoppingSnapshotStore(cache: cache), now: { shoppingNow })

    init(_ persona: FakeMenuPersona = .adult, list: ShoppingList? = nil) {
        T.portuguese = true
        var state = FakeMenuState(persona)
        if let list { state.shopping = list }
        gateway = FakeMenuGateway(state)
        sent = RecordedShopping(gateway)
    }

    /// The screen's model, not opened yet; its messages go to the Snackbar as in the screen.
    func closed() -> ShoppingModel {
        let m = ShoppingModel(useCases: useCases, connectivity: connectivity)
        m.onNotice = notices(of: m, in: snackbar)
        return m
    }

    func open() async -> ShoppingModel {
        let m = closed()
        m.open()
        await m.settle()
        return m
    }

    var service: ShoppingList { get async { await gateway.state.shopping } }
    func edit(_ change: @Sendable (inout ShoppingList) -> Void) async { await gateway.edit { change(&$0.shopping) } }
}

/// The changes the service got, over the in-memory one; it can hold the answer to an addition, and refuse.
actor RecordedShopping: ShoppingGateway {
    private let real: FakeMenuGateway
    private(set) var added: [String] = []
    private(set) var changed: [(itemId: String, change: ShoppingChange)] = []
    private(set) var restored: [[String]] = []
    private(set) var prepared = 0
    private var refusals: [String: MenuError] = [:]
    private var holding = false
    private var held: [CheckedContinuation<Void, Never>] = []

    init(_ real: FakeMenuGateway) { self.real = real }

    /// Refuses `command` (`add`, `check`) from now on.
    func refuse(_ command: String, _ error: MenuError) { refusals[command] = error }
    /// Additions wait for `answer`.
    func hold() { holding = true }
    func answer() {
        holding = false
        held.forEach { $0.resume() }
        held = []
    }

    func context() async throws -> MenuContext? { try await real.context() }
    func shoppingList(familyId: String) async throws -> ShoppingList { try await real.shoppingList(familyId: familyId) }
    func prepareShoppingList(familyId: String) async throws {
        prepared += 1
        try await real.prepareShoppingList(familyId: familyId)
    }
    func addShoppingItems(familyId: String, texts: [String]) async throws -> [String] {
        if holding { await withCheckedContinuation { held.append($0) } }
        if let e = refusals["add"] { throw e }
        added += texts
        return try await real.addShoppingItems(familyId: familyId, texts: texts)
    }
    func updateShoppingItem(familyId: String, itemId: String, change: ShoppingChange) async throws {
        changed.append((itemId, change))
        try await real.updateShoppingItem(familyId: familyId, itemId: itemId, change: change)
    }
    func setShoppingItemsChecked(familyId: String, itemIds: [String], checked: Bool) async throws {
        if let e = refusals["check"] { throw e }
        try await real.setShoppingItemsChecked(familyId: familyId, itemIds: itemIds, checked: checked)
    }
    func removeShoppingItem(familyId: String, itemId: String) async throws { try await real.removeShoppingItem(familyId: familyId, itemId: itemId) }
    func clearCheckedShoppingItems(familyId: String) async throws -> [String] { try await real.clearCheckedShoppingItems(familyId: familyId) }
    func restoreShoppingItems(familyId: String, itemIds: [String]) async throws {
        restored.append(itemIds)
        try await real.restoreShoppingItems(familyId: familyId, itemIds: itemIds)
    }
}

extension ShoppingModel {
    /// "Cebola · 2 grandes", as the line reads.
    var lines: [String] { list.toBuy.map { [$0.name, $0.amount.map { MFmt.shoppingAmount($0) }].compactMap { $0 }.joined(separator: " · ") } }
    var bought: [String] { list.checked.map(\.name) }
    func item(_ name: String) -> ShoppingItem { (list.toBuy + list.checked).first { $0.name == name }! }

    /// Writes in the open field and presses "Concluído".
    func done(_ text: String) {
        self.text = text
        submit()
    }
}
