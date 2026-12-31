import SwiftUI

// Grid of the Home panel (05-design/design-system/componentes/3-aprovado/Widget, RN-INI-PAINEL-001), the same as the
// web-app's CSS grid and Android's `MfpWidgetGrid`.

/// The three fixed formats of a widget.
public enum MfpWidgetFormat: Sendable {
    case rect, square, circle
    var span: Int { self == .rect ? 2 : 1 }
}

/// Columns of the widget grid by the width of its area, never by the window.
func widgetColumns(_ areaWidth: CGFloat) -> Int { areaWidth < 600 ? 2 : areaWidth < 900 ? 4 : 6 }

/// First cell of an item: `span` columns of row `row` from `column`.
struct WidgetCell: Equatable { let row: Int, column: Int, span: Int }

/// Cells of each item, in reading order, as CSS `grid-auto-flow: row dense`: every item takes the first free place from
/// the top, so two squares or two circles sit side by side. A span larger than the grid takes the whole row.
func placeWidgets(_ spans: [Int], columns: Int) -> [WidgetCell] {
    var taken: [[Bool]] = []
    return spans.map { wanted in
        let span = min(max(wanted, 1), columns)
        var row = 0
        while true {
            if row == taken.count { taken.append(Array(repeating: false, count: columns)) }
            if let column = (0...(columns - span)).first(where: { from in !taken[row][from..<(from + span)].contains(true) }) {
                for i in column..<(column + span) { taken[row][i] = true }
                return WidgetCell(row: row, column: column, span: span)
            }
            row += 1
        }
    }
}

private struct WidgetSlot: LayoutValueKey { static let defaultValue: MfpWidgetFormat? = nil }

extension View {
    /// Place of a child of `MfpWidgetGrid`; without it the child takes the whole row. `MfpWidget` does it by itself.
    func mfpWidgetSlot(_ format: MfpWidgetFormat?) -> some View { layoutValue(key: WidgetSlot.self, value: format) }
}

/// Grid of the panel: 2, 4 or 6 columns by the width of its own area, dense. It has the height of its content, so it goes
/// inside a screen that already scrolls. Squares keep 1:1 and only grow with a larger font.
public struct MfpWidgetGrid: Layout {
    static let minHeight: CGFloat = 168
    static let circleMax: CGFloat = 220

    public init() {}

    private struct Frames { var items: [CGRect] = []; var height: CGFloat = 0 }

    private func frames(_ width: CGFloat, _ subviews: Subviews) -> Frames {
        guard !subviews.isEmpty else { return Frames() }
        let columns = widgetColumns(width)
        let gap: CGFloat = columns == 2 ? 12 : 16
        let cell = (width - gap * CGFloat(columns - 1)) / CGFloat(columns)
        let formats = subviews.map { $0[WidgetSlot.self] }
        let cells = placeWidgets(formats.map { $0?.span ?? columns }, columns: columns)
        let sizes = zip(subviews.indices, cells).map { i, at -> CGSize in
            let w = cell * CGFloat(at.span) + gap * CGFloat(at.span - 1)
            func content() -> CGFloat { subviews[i].sizeThatFits(ProposedViewSize(width: w, height: nil)).height }
            return switch formats[i] {
            case nil: CGSize(width: w, height: content())
            case .rect: CGSize(width: w, height: max(content(), Self.minHeight))
            case .square: CGSize(width: w, height: max(content(), w))
            case .circle: CGSize(width: min(w, Self.circleMax), height: min(w, Self.circleMax))
            }
        }
        var rows = [CGFloat](repeating: 0, count: (cells.map(\.row).max() ?? 0) + 1)
        for (at, size) in zip(cells, sizes) { rows[at.row] = max(rows[at.row], size.height) }
        var tops: [CGFloat] = [0]
        for height in rows.dropLast() { tops.append(tops.last! + height + gap) }
        let items = cells.indices.map { i -> CGRect in
            let at = cells[i]
            let w = cell * CGFloat(at.span) + gap * CGFloat(at.span - 1)
            let x = CGFloat(at.column) * (cell + gap) + (w - sizes[i].width) / 2
            return CGRect(x: x, y: tops[at.row], width: sizes[i].width, height: formats[i] == .rect ? rows[at.row] : sizes[i].height)
        }
        return Frames(items: items, height: tops.last! + rows.last!)
    }

    public func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        let width = proposal.replacingUnspecifiedDimensions(by: CGSize(width: 358, height: 0)).width
        return CGSize(width: width, height: width.isFinite ? frames(width, subviews).height : 0)
    }

    public func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        for (view, frame) in zip(subviews, frames(bounds.width, subviews).items) {
            view.place(at: CGPoint(x: bounds.minX + frame.minX, y: bounds.minY + frame.minY), proposal: ProposedViewSize(frame.size))
        }
    }
}
