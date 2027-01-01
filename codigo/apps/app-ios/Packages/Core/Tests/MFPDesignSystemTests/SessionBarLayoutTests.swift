// iOS only: macOS does not scale the text with Dynamic Type.
#if canImport(UIKit)
import SwiftUI
import Testing
import UIKit
@testable import MFPDesignSystem

/// The card of the workout in progress and the low strip of the rest with a large text (SAU-P-55, SAU-P-57).
@MainActor struct SessionBarLayoutTests {
    private func height(_ view: some View, width: CGFloat, _ size: DynamicTypeSize) -> CGFloat {
        UIHostingController(rootView: view.dynamicTypeSize(size)).sizeThatFits(in: CGSize(width: width, height: .greatestFiniteMagnitude)).height
    }

    private func bar(_ meta: String) -> some View {
        MfpSessionBar(title: "Puxar 1", time: "Descanso 0:45", meta: meta, actionTitle: "Continuar", label: "Treino em andamento", style: .rest) {}
            .environment(\.horizontalSizeClass, .compact)
    }

    @Test("[RF-SAU-EXECUCAO-015] C09 Letra de sempre: a linha de apoio fica numa linha só")
    func usualSize() {
        #expect(height(bar("Exercício 3 de 7"), width: 390, .large) == height(bar(""), width: 390, .large))
    }

    @Test("[RF-SAU-EXECUCAO-015] C09 Letra em 200%: a linha de apoio usa as linhas de que precisa")
    func largeText() {
        #expect(height(bar("Exercício 3 de 7, com um nome bem comprido"), width: 390, .accessibility3) > height(bar(""), width: 390, .accessibility3) + 20)
    }

    @Test("[RF-SAU-EXECUCAO-015] C09 Onde a linha de apoio cabe ao lado do botão, nada muda")
    func largeTextWithRoom() {
        #expect(height(bar("Exercício 3 de 7"), width: 1024, .accessibility3) == height(bar(""), width: 1024, .accessibility3))
    }
}
#endif
