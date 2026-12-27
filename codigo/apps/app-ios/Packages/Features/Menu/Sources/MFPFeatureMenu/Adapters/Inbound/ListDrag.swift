import CoreGraphics
import Observation

/// Dragging a row of a list by its grip (RF-ALI-COMPRAS-006 C01): the row follows the finger and the others make room; the
/// new place is told once, on release. The rows do not change place in the layout while dragging. As the web's
/// `use-list-drag.ts` and the Android `ListDrag`.
@Observable @MainActor
final class ListDrag {
    private struct Dragging: Equatable { let id: String, from: Int; var to: Int, by: CGFloat }

    @ObservationIgnored private var heights: [String: CGFloat] = [:]
    /// The rows in order and the middle of each, as they were when the drag started.
    @ObservationIgnored private var ids: [String] = []
    @ObservationIgnored private var middles: [CGFloat] = []
    private var drag: Dragging?

    func placed(_ id: String, height: CGFloat) { heights[id] = height }
    func isLifted(_ id: String) -> Bool { drag?.id == id }

    /// The finger is `by` points from where it touched the grip of `id`, in a list whose rows are `rows`.
    func move(_ id: String, by: CGFloat, rows: [String]) {
        if drag?.id != id {
            guard let from = rows.firstIndex(of: id) else { return }
            ids = rows
            var top: CGFloat = 0
            middles = rows.map { row in
                let height = heights[row] ?? 0
                defer { top += height }
                return top + height / 2
            }
            drag = Dragging(id: id, from: from, to: from, by: 0)
        }
        guard var d = drag else { return }
        // A row is passed when the edge of the dragged one crosses its middle.
        let edge = middles[d.from] + by + (by < 0 ? -1 : 1) * height(d.id) / 2
        d.by = by
        d.to = by > 0
            ? d.from + middles.indices.count { $0 > d.from && middles[$0] < edge }
            : d.from - middles.indices.count { $0 < d.from && middles[$0] > edge }
        drag = d
    }

    /// The new place: the row and the one it goes before (nil: the end); nothing when it stays where it was.
    func end() -> (id: String, before: String?)? {
        guard let d = drag else { return nil }
        drag = nil
        guard d.to != d.from else { return nil }
        let next = d.to > d.from ? d.to + 1 : d.to
        return (d.id, next < ids.count ? ids[next] : nil)
    }

    func cancel() { drag = nil }

    /// How far the row is drawn from its place.
    func shift(_ id: String) -> CGFloat {
        guard let d = drag, let index = ids.firstIndex(of: id) else { return 0 }
        if index == d.from { return d.by }
        if index > d.from, index <= d.to { return -height(d.id) }
        if index >= d.to, index < d.from { return height(d.id) }
        return 0
    }

    private func height(_ id: String) -> CGFloat { heights[id] ?? 0 }
}
