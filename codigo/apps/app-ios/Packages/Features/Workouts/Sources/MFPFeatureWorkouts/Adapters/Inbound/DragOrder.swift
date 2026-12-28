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
    /// Alvo fixo de uma pose (capturas): o arrasto parado sobre um lugar, sem dedo.
    private var posed: Int?

    func place(_ index: Int, top: CGFloat, height: CGFloat) { if dragging == nil { places[index] = (top, height) } }

    func start(_ index: Int) { frozen = places; dragging = index; offset = 0 }
    func by(_ translation: CGFloat) { offset = translation }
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

    func isDragging(_ index: Int) -> Bool { dragging == index }
}

extension View {
    /// Uma linha da lista: diz onde está e começa o arrasto depois de tocar e segurar.
    func dragItem(_ order: DragOrder, index: Int, count: Int, onMove: @escaping (Int, Int) -> Void) -> some View {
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
            onEnded: { if let to = order.drop(count) { onMove(index, to) } },
            onCancelled: { order.cancel() })
    }

    /// Os seis pontos: o arrasto começa assim que o dedo anda, antes da rolagem da página.
    func dragHandle(_ order: DragOrder, index: Int, count: Int, onMove: @escaping (Int, Int) -> Void) -> some View {
        highPriorityGesture(
            DragGesture(minimumDistance: 2, coordinateSpace: .named(DragOrder.space))
                .onChanged { value in
                    if !order.isDragging(index) { order.start(index) }
                    order.by(value.translation.height)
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

private extension View {
    /// Tocar e segurar 0,4 s e arrastar. No iPhone o gesto é o do UIKit: o do SwiftUI (`LongPressGesture` seguido de
    /// `DragGesture`) segura o toque desde o começo, e a página não rolava com o dedo sobre a linha (DIV-2307).
    @ViewBuilder func holdAndDrag(onChanged: @escaping (CGFloat) -> Void, onEnded: @escaping () -> Void,
                                  onCancelled: @escaping () -> Void) -> some View {
        #if os(iOS)
        gesture(HoldAndDrag(onChanged: onChanged, onEnded: onEnded, onCancelled: onCancelled))
        #else
        gesture(
            LongPressGesture(minimumDuration: 0.4)
                .sequenced(before: DragGesture(minimumDistance: 0, coordinateSpace: .named(DragOrder.space)))
                .onChanged { value in if case .second(true, let drag) = value { onChanged(drag?.translation.height ?? 0) } }
                .onEnded { _ in onEnded() }
        )
        #endif
    }
}

#if os(iOS)
private struct HoldAndDrag: UIGestureRecognizerRepresentable {
    let onChanged: (CGFloat) -> Void
    let onEnded: () -> Void
    let onCancelled: () -> Void

    @MainActor final class Coordinator { var start: CGFloat = 0 }

    func makeCoordinator(converter: CoordinateSpaceConverter) -> Coordinator { Coordinator() }

    func makeUIGestureRecognizer(context: Context) -> UILongPressGestureRecognizer {
        let recognizer = UILongPressGestureRecognizer()
        recognizer.minimumPressDuration = 0.4
        return recognizer
    }

    func handleUIGestureRecognizerAction(_ recognizer: UILongPressGestureRecognizer, context: Context) {
        let y = context.converter.location(in: .named(DragOrder.space)).y
        switch recognizer.state {
        case .began: context.coordinator.start = y; onChanged(0)
        case .changed: onChanged(y - context.coordinator.start)
        case .ended: onEnded()
        case .cancelled: onCancelled()
        default: break
        }
    }
}
#endif
