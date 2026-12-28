import MFPDesignSystem
import SwiftUI

/// Ordem de uma lista mudada arrastando (RF-SAU-TREINO-012 C01), como no Android: pela alça, assim que o dedo anda, ou
/// pela linha, depois de tocar e segurar. O item segue o dedo e, ao soltar, vai para o lugar do item sob o centro dele.
/// Os lugares são os da lista quando o arrasto começou, para a lista que já mostra a ordem nova (`preview`) não mudar o
/// alvo sob o dedo (TreinosPlano · arrastar, DEC-642).
@Observable @MainActor
final class DragOrder {
    static let space = "mfp-drag-order"

    private var places: [Int: (top: CGFloat, height: CGFloat)] = [:]
    private var frozen: [Int: (top: CGFloat, height: CGFloat)] = [:]
    private(set) var dragging: Int?
    private(set) var offset: CGFloat = 0
    /// Where the tappable part of each row is, by the id of its item: a superset is one place with several rows.
    private var rows: [String: CGRect] = [:]
    private var frozenRows: [String: CGRect] = [:]
    /// The farthest the finger got from where it touched, even if it came back.
    private var farthest: CGFloat = 0
    /// How far the finger may slide and still be a touch.
    static let slop: CGFloat = 10
    /// Alvo fixo de uma pose (capturas): o arrasto parado sobre um lugar, sem dedo.
    private var posed: Int?

    func place(_ index: Int, top: CGFloat, height: CGFloat) { if dragging == nil { places[index] = (top, height) } }

    /// Always the latest, also during a drag, which looks only at `frozenRows`: a row whose item changed under the finger
    /// may not say it again later.
    func row(_ id: String, frame: CGRect) { rows[id] = frame }

    func start(_ index: Int) { frozen = places; frozenRows = rows; dragging = index; offset = 0; farthest = 0 }
    func by(_ translation: CGSize) {
        offset = translation.height
        farthest = max(farthest, hypot(translation.width, translation.height))
    }
    func cancel() { dragging = nil; offset = 0; posed = nil }

    /// Mostra o arrasto parado: o item `from` solto da lista sobre o lugar `to` (estado `arrastar` do protótipo).
    func pose(_ from: Int, over to: Int) { dragging = from; posed = to; offset = 0 }

    /// Onde o item arrastado iria se fosse solto agora (o item sob o centro dele).
    func target(_ count: Int) -> Int? {
        if dragging != nil, let posed { return posed }
        guard let from = dragging, let f = frozen[from] else { return nil }
        let centre = f.top + offset + f.height / 2
        return (0..<count).filter { frozen[$0] != nil }.last { frozen[$0]!.top <= centre } ?? 0
    }

    /// A ordem que a lista mostra durante o arrasto: o item arrastado já no lugar novo.
    func preview(_ count: Int) -> [Int] {
        guard let from = dragging, let to = target(count) else { return Array(0..<count) }
        var out = (0..<count).filter { $0 != from }
        out.insert(from, at: min(max(to, 0), out.count))
        return out
    }

    /// Termina o arrasto e devolve para onde o item vai, ou nada quando fica.
    func drop(_ count: Int) -> Int? {
        let from = dragging, to = target(count)
        cancel()
        guard let from, let to, to != from else { return nil }
        return to
    }

    /// What releasing the finger after touch and hold does.
    enum Release: Equatable { case moves(to: Int), opens(String), stays }

    /// Ends a drag made by the row. Without sliding, the hold was a slow touch: it opens the row under the finger, as on
    /// Android (DIV-2335). On the handle or on the empty part of the row nothing happens, nor after sliding and coming back.
    /// `ids`: the items on screen, because the rows of a removed item and of another day are still known here.
    func release(_ count: Int, ids: [String], at point: CGPoint?) -> Release {
        if let to = drop(count) { return .moves(to: to) }
        guard let point, farthest <= Self.slop, let row = ids.first(where: { frozenRows[$0]?.contains(point) == true }) else { return .stays }
        return .opens(row)
    }

    func isDragging(_ index: Int) -> Bool { dragging == index }
}

extension View {
    /// Uma linha da lista: diz onde está e começa o arrasto depois de tocar e segurar.
    /// `onHold`: o dedo segurou a linha de um dos itens `ids` e soltou sem arrastar.
    func dragItem(_ order: DragOrder, index: Int, count: Int, ids: [String] = [], onMove: @escaping (Int, Int) -> Void,
                  onHold: @escaping (String) -> Void = { _ in }) -> some View {
        background(GeometryReader { g in
            Color.clear.onChange(of: g.frame(in: .named(DragOrder.space)), initial: true) { _, f in
                order.place(index, top: f.minY, height: f.height)
            }
        })
        .holdAndDrag(
            onChanged: { translation in
                if !order.isDragging(index) { order.start(index) }
                order.by(translation)
            },
            onEnded: { point in
                switch order.release(count, ids: ids, at: point) {
                case .moves(let to): onMove(index, to)
                case .opens(let id): onHold(id)
                case .stays: break
                }
            },
            onCancelled: { order.cancel() })
    }

    /// The part of a row that opens its item, for a slow touch to find it (`DragOrder.release`).
    func dragRow(_ order: DragOrder, id: String?) -> some View {
        background(GeometryReader { g in
            // The id too: in a reordered list the same row gets another item without leaving its place.
            Color.clear.onChange(of: DragRowPlace(id: id, frame: g.frame(in: .named(DragOrder.space))), initial: true) { _, row in
                if let id = row.id { order.row(id, frame: row.frame) }
            }
        })
    }

    /// Os seis pontos: o arrasto começa assim que o dedo anda, antes da rolagem da página.
    func dragHandle(_ order: DragOrder, index: Int, count: Int, onMove: @escaping (Int, Int) -> Void) -> some View {
        highPriorityGesture(
            DragGesture(minimumDistance: 2, coordinateSpace: .named(DragOrder.space))
                .onChanged { value in
                    if !order.isDragging(index) { order.start(index) }
                    order.by(value.translation)
                }
                .onEnded { _ in if let to = order.drop(count) { onMove(index, to) } }
        )
    }

    /// `tp-drop`: o lugar tracejado onde o exercício vai ficar.
    func dropSlot() -> some View {
        background(
            RoundedRectangle(cornerRadius: MfpRadius.md)
                .fill(MfpColor.bgSubtle)
                .overlay(RoundedRectangle(cornerRadius: MfpRadius.md)
                    .strokeBorder(MfpColor.actionPrimaryBg, style: StrokeStyle(lineWidth: 1.5, dash: [4, 3])))
        )
    }

    /// `tp-ex__item--lifted`: a linha solta, com borda verde e sombra, 6 pt para dentro e para baixo do tracejado.
    func liftedRow() -> some View {
        padding(.leading, 4).padding(.trailing, 8)
            .background(RoundedRectangle(cornerRadius: MfpRadius.md).fill(MfpColor.bgSurface))
            .overlay(RoundedRectangle(cornerRadius: MfpRadius.md).strokeBorder(MfpColor.actionPrimaryBg, lineWidth: 1.5))
            .shadow(color: .black.opacity(0.12), radius: 6, y: 4)
            .offset(x: 6, y: 6)
    }
}

private struct DragRowPlace: Equatable {
    let id: String?
    let frame: CGRect
}

private extension View {
    /// Tocar e segurar 0,4 s e arrastar. No iPhone o gesto é o do UIKit: o do SwiftUI (`LongPressGesture` seguido de
    /// `DragGesture`) segura o toque desde o começo, e a página não rolava com o dedo sobre a linha (DIV-2307).
    @ViewBuilder func holdAndDrag(onChanged: @escaping (CGSize) -> Void, onEnded: @escaping (CGPoint?) -> Void,
                                  onCancelled: @escaping () -> Void) -> some View {
        #if os(iOS)
        gesture(HoldAndDrag(onChanged: onChanged, onEnded: onEnded, onCancelled: onCancelled))
        #else
        gesture(
            LongPressGesture(minimumDuration: 0.4)
                .sequenced(before: DragGesture(minimumDistance: 0, coordinateSpace: .named(DragOrder.space)))
                .onChanged { value in if case .second(true, let drag) = value { onChanged(drag?.translation ?? .zero) } }
                .onEnded { value in
                    var drag: DragGesture.Value?
                    if case .second(_, let d) = value { drag = d }
                    onEnded(drag?.startLocation)
                }
        )
        #endif
    }
}

#if os(iOS)
private struct HoldAndDrag: UIGestureRecognizerRepresentable {
    let onChanged: (CGSize) -> Void
    /// Where the finger touched.
    let onEnded: (CGPoint?) -> Void
    let onCancelled: () -> Void

    @MainActor final class Coordinator { var start = CGPoint.zero }

    func makeCoordinator(converter: CoordinateSpaceConverter) -> Coordinator { Coordinator() }

    func makeUIGestureRecognizer(context: Context) -> UILongPressGestureRecognizer {
        let recognizer = UILongPressGestureRecognizer()
        recognizer.minimumPressDuration = 0.4
        return recognizer
    }

    func handleUIGestureRecognizerAction(_ recognizer: UILongPressGestureRecognizer, context: Context) {
        let point = context.converter.location(in: .named(DragOrder.space)), start = context.coordinator.start
        switch recognizer.state {
        case .began: context.coordinator.start = point; onChanged(.zero)
        case .changed: onChanged(CGSize(width: point.x - start.x, height: point.y - start.y))
        case .ended: onEnded(start)
        case .cancelled: onCancelled()
        default: break
        }
    }
}
#endif
