import Foundation
import MFPNetworking
import Observation

/// Messages of the shopping list; `undo` are the items "Desfazer" brings back.
public enum ShoppingNotice: Equatable, Sendable {
    case removed(name: String, undo: [String])
    case cleared(undo: [String])
    /// A change the service refused (problem+json `code`, or `network`), or the full list.
    case refused(String)

    public var undo: [String] {
        switch self {
        case .removed(_, let ids), .cleared(let ids): ids
        case .refused: []
        }
    }
}

/// The family's shopping list (prototype ListaDeCompras). Each change shows at once and goes to the service one after the
/// other; the list is read again when the last one is answered, so a read in the middle never undoes a later tap. A
/// refused change says why and leaves the screen. RF-ALI-COMPRAS-001 to -007, as the Android `ShoppingViewModel`.
@Observable @MainActor
public final class ShoppingModel {
    public struct State: Equatable, Sendable {
        public var list: ShoppingList
        /// When the list came from the service.
        public var savedAt: Date
    }

    /// The line being written: the new item at the end, or an item to buy (by its row).
    public enum Field: Hashable, Sendable { case new, item(String) }

    static let listFull = "shopping-list-full"
    private static let localPrefix = "local-"

    public private(set) var state: Load<State> = .loading
    public private(set) var field: Field?
    /// What is written in `field`.
    public var text = ""
    /// The row whose move actions are open (RF-ALI-COMPRAS-006 C02).
    public var moving: String?
    /// The bought items start folded on every open (RN-ALI-COMPRAS-012).
    public var showsChecked = false

    /// Where the messages go; the screen sets it.
    @ObservationIgnored var onNotice: (ShoppingNotice) -> Void = { _ in }

    @ObservationIgnored private let useCases: ShoppingUseCases
    private let connectivity: any ConnectivityMonitor
    @ObservationIgnored private var reconnection: ReconnectRegistration?
    /// The last list the service gave, with the changes it has accepted since.
    @ObservationIgnored private var answered: ShoppingSnapshot?
    /// The changes on screen that the service has not answered yet, in order.
    @ObservationIgnored private var pending: [(id: UUID, apply: (ShoppingList) -> ShoppingList)] = []
    @ObservationIgnored private var sending: Task<Void, Never>?
    @ObservationIgnored private var reading: Task<Void, Never>?
    @ObservationIgnored private var readings = 0
    /// Local id → the id the service gave, for the changes made before its answer.
    private var ids: [String: String] = [:]

    public init(useCases: ShoppingUseCases, connectivity: any ConnectivityMonitor) {
        self.useCases = useCases; self.connectivity = connectivity
        reconnection = connectivity.onReconnect { [weak self] in self?.read() }
    }

    public var isOnline: Bool { connectivity.isOnline }
    public var list: ShoppingList { state.value?.list ?? ShoppingList() }

    // MARK: Reading

    /// On every open and on coming back to the app (RN-ALI-COMPRAS-014).
    public func open() { read() }

    public func retry() {
        state = .loading
        read()
    }

    /// Pull to refresh: ends when the list is up to date, or says why it is not.
    public func refresh() async {
        guard isOnline, pending.isEmpty else { return }
        read(asked: true)
        await reading?.value
    }

    private func read(asked: Bool = false) {
        guard pending.isEmpty else { return }  // read when the last change is answered
        readings += 1
        let turn = readings
        reading = Task {
            if answered == nil, let stored = await useCases.stored(), turn == readings { show(stored) }
            guard turn == readings else { return }
            guard isOnline else {
                if answered == nil { state = .failed(MenuError(.network)) }
                return
            }
            do {
                let snapshot = try await useCases.read()
                if turn == readings { show(snapshot) }
            } catch {
                guard turn == readings else { return }
                let e = asMenuError(error)
                if e == .noFamily {
                    answered = nil  // the copy on the device is of a family the person has left
                    state = .failed(e)
                    await useCases.forget()
                } else if answered == nil {
                    state = .failed(e)
                } else if asked {
                    refused(e)
                }
            }
        }
    }

    private func show(_ snapshot: ShoppingSnapshot) {
        answered = snapshot
        state = .ready(State(list: pending.reduce(snapshot.list) { $1.apply($0) }, savedAt: snapshot.savedAt))
        // The item being written may have left: refused, or removed by someone else.
        if case .item(let row) = field, itemId(ofRow: row) == nil { field = nil }
        if let row = moving, itemId(ofRow: row) == nil { moving = nil }
    }

    private func refused(_ error: Error) { onNotice(.refused(ActionError(error).code)) }

    /// Until every change is answered and the list was read again (tests and captures).
    func settle() async {
        while true {
            let (s, r) = (sending, reading)
            await s?.value
            await r?.value
            if s == sending, r == reading { return }
        }
    }

    // MARK: Changing

    /// Shows the change and sends it after the ones before it. It goes on when the screen closes: what the person saw
    /// checked is checked. A change to an item (`itemId`) that was added here and refused has nothing to change: it is
    /// dropped, as the refusal already said why the item left.
    private func change<Answer: Sendable>(_ itemId: String? = nil, apply: @escaping (ShoppingList) -> ShoppingList,
                                send: @escaping @MainActor (_ familyId: String) async throws -> Answer, onDone: @escaping (Answer) -> Void = { _ in }) {
        guard let current = answered else { return }
        readings += 1  // a read under way would undo this change
        let id = UUID()
        pending.append((id, apply))
        show(current)
        let before = sending
        sending = Task {
            await before?.value
            if let itemId, idOf(itemId).hasPrefix(Self.localPrefix) {
                answer(id, accepted: nil)
            } else {
                do {
                    let result = try await send(current.familyId)
                    onDone(result)
                    answer(id, accepted: apply)
                } catch {
                    answer(id, accepted: nil)
                    refused(error)
                }
            }
            read()
        }
    }

    private func answer(_ id: UUID, accepted apply: ((ShoppingList) -> ShoppingList)?) {
        pending.removeAll { $0.id == id }
        guard var snapshot = answered else { return }
        if let apply { snapshot.list = apply(snapshot.list) }
        show(snapshot)
    }

    /// The id of the service for an item added here, or `itemId` itself.
    func idOf(_ itemId: String) -> String { ids[itemId] ?? itemId }

    /// What names a row on screen: the same before and after the service's id arrives, so an item opened right after it was
    /// added stays open.
    func rowOf(_ itemId: String) -> String { ids.first { $0.value == itemId }?.key ?? itemId }
    func itemId(ofRow row: String) -> String? { list.toBuy.first { rowOf($0.itemId) == row }?.itemId }

    /// False, with the reason on screen, when no other item fits (RN-ALI-COMPRAS-016).
    private func canAdd() -> Bool {
        let full = list.toBuy.count >= ShoppingList.maxToBuy
        if full { onNotice(.refused(Self.listFull)) }
        return !full
    }

    private func add(_ text: String) {
        guard canAdd() else { return }
        let itemId = Self.localPrefix + UUID().uuidString
        change(apply: { $0.adding([.written(itemId, text)]) }, send: { [useCases] in try await useCases.add($0, text) }) { [weak self] created in
            self?.ids[itemId] = created.first
        }
    }

    public func check(_ itemId: String, _ checked: Bool) {
        let at = useCases.instant()
        change(itemId, apply: { $0.settingChecked(itemId, checked, at: at) }, send: { [self] in try await useCases.check($0, idOf(itemId), checked) })
    }

    /// Before another item, or to the end of the list with nil.
    public func move(_ itemId: String, before: String?) {
        change(itemId, apply: { $0.moving(itemId, before: before) },
               send: { [self] in try await useCases.change($0, idOf(itemId), .place(before: before.map(idOf))) })
    }

    public func remove(_ item: ShoppingItem) {
        field = nil
        change(item.itemId, apply: { $0.removing(item.itemId) }, send: { [self] in try await useCases.remove($0, idOf(item.itemId)) }) { [self] in
            onNotice(.removed(name: item.name, undo: [idOf(item.itemId)]))
        }
    }

    public func clear() {
        change(apply: { $0.clearingChecked() }, send: { [useCases] in try await useCases.clear($0) }) { [weak self] cleared in
            if !cleared.isEmpty { self?.onNotice(.cleared(undo: cleared)) }
        }
    }

    /// "Desfazer": the service puts each item back in its place (RF-ALI-COMPRAS-004 C05, -007 C01).
    public func undo(_ itemIds: [String]) {
        change(apply: { $0 }, send: { [useCases] in try await useCases.restore($0, itemIds) })
    }

    // MARK: Writing (RN-ALI-COMPRAS-002)

    public func startAdding() {
        guard canAdd() else { return }
        write(.new, "")
    }

    public func startEditing(_ item: ShoppingItem) { write(.item(rowOf(item.itemId)), item.name) }

    private func write(_ next: Field, _ initial: String) {
        if let field { leave(field) }
        field = next
        text = initial
    }

    /// The keyboard's "Concluído": saves. The new item's field stays, empty, for the next one (RF-ALI-COMPRAS-004 C01);
    /// with nothing written it closes (C02).
    public func submit() {
        guard let field else { return }
        let more = field == .new && !trimmed.isEmpty
        save(field)
        text = ""
        if !more { self.field = nil }
    }

    /// Leaving a field saves it and closes it. Told twice, or of a field that already closed, it does nothing.
    public func leave(_ left: Field) {
        guard field == left else { return }
        save(left)
        text = ""
        field = nil
    }

    private var trimmed: String { text.trimmingCharacters(in: .whitespacesAndNewlines) }

    private func save(_ field: Field) {
        let text = trimmed
        guard !text.isEmpty else { return }
        switch field {
        case .new: add(text)
        case .item(let row):
            guard let item = list.toBuy.first(where: { rowOf($0.itemId) == row }), item.name != text else { return }
            let itemId = item.itemId
            change(itemId, apply: { $0.settingText(itemId, text) }, send: { [self] in try await useCases.change($0, idOf(itemId), .text(text)) })
        }
    }

    // MARK: Moving without dragging (RF-ALI-COMPRAS-006 C02)

    public struct Moving: Equatable { public let item: ShoppingItem; public let isFirst: Bool; public let isLast: Bool }

    public var movingItem: Moving? {
        guard let row = moving, let at = list.toBuy.firstIndex(where: { rowOf($0.itemId) == row }) else { return nil }
        return Moving(item: list.toBuy[at], isFirst: at == 0, isLast: at == list.toBuy.count - 1)
    }

    public func moveUp() { moveOpened { at, items in at > 0 ? .some(items[at - 1].itemId) : nil } }
    public func moveDown() { moveOpened { at, items in at < items.count - 1 ? .some(at + 2 < items.count ? items[at + 2].itemId : nil) : nil } }

    private func moveOpened(_ target: (Int, [ShoppingItem]) -> String??) {
        guard let row = moving, let at = list.toBuy.firstIndex(where: { rowOf($0.itemId) == row }) else { return }
        moving = nil
        if let before = target(at, list.toBuy) { move(list.toBuy[at].itemId, before: before) }
    }
}
