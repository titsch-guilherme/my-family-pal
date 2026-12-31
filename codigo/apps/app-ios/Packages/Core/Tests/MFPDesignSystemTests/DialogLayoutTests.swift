#if canImport(UIKit)
import SwiftUI
import Testing
import UIKit
@testable import MFPDesignSystem

/// `MfpDialog` with a large font on a small phone (RNF-USAB-005, DIV-2476): what does not fit scrolls, and the actions stay
/// whole on the screen.
@MainActor @Suite(.serialized) struct DialogLayoutTests {
    /// The part that scrolls, in a window of `size`, `keyboard` of it under the keyboard.
    private func scroll(_ size: CGSize, _ type: DynamicTypeSize, keyboard: CGFloat = 0, body: String, field: Bool = false) throws -> (frame: CGRect, content: CGFloat) {
        let window = UIWindow(frame: CGRect(origin: .zero, size: size))
        let dialog = MfpDialog("Atenção a 3 itens", actions: [MfpDialogAction("Cancelar") {}, MfpDialogAction("Registrar", variant: .primary) {}]) {
            // `MfpDialogBody` follows the size set on the device, which a test cannot change; `MfpConsequences`, the one set here.
            MfpConsequences([body])
            if field { TextField("Nome", text: .constant("Família")).frame(minHeight: 48) }
        }
        // The space the keyboard takes, without the margins of the device the tests run on (its notch, also on its side).
        let host = UIHostingController(rootView: dialog.padding(.bottom, keyboard).dynamicTypeSize(type))
        host.safeAreaRegions = []
        window.rootViewController = host
        window.isHidden = false
        window.layoutIfNeeded()
        func scrolls(_ v: UIView) -> [UIScrollView] { (v as? UIScrollView).map { [$0] } ?? v.subviews.flatMap(scrolls) }
        let found = try #require(scrolls(window).first)
        return (found.convert(found.bounds, to: window), found.contentSize.height)
    }

    /// Under the text: the gap, one button and the card's padding.
    private let under = MfpSpace.s4 + 44 + MfpSpace.s6
    private let long = Array(repeating: "Frango ao curry com arroz: contém leite, atenção à intolerância à lactose.", count: 6).joined(separator: " ")

    @Test("[RNF-USAB-005] texto longo em letra grande rola, e os botões ficam à vista", arguments: [CGSize(width: 375, height: 667), CGSize(width: 667, height: 375)])
    func long(_ size: CGSize) throws {
        let s = try scroll(size, .accessibility3, body: long)
        #expect(s.content > s.frame.height)
        // The card is in the middle of the screen: as far from the top as from the bottom.
        let bottom = size.height - (s.frame.minY - MfpSpace.s6)
        #expect(s.frame.minY >= MfpSpace.s4 + MfpSpace.s6 - 0.5 && s.frame.maxY + under <= bottom + 0.5)
        // Something of the text shows.
        #expect(s.frame.height >= 60)
    }

    private func keyboard(top: CGFloat?, in size: CGSize) {
        let frame = CGRect(x: 0, y: top ?? size.height, width: size.width, height: size.height - (top ?? size.height))
        NotificationCenter.default.post(name: UIResponder.keyboardWillChangeFrameNotification, object: nil, userInfo: [UIResponder.keyboardFrameEndUserInfoKey: NSValue(cgRect: frame)])
    }

    @Test("[RNF-USAB-005] campo e teclado num celular pequeno em pé - o campo rola, e os botões ficam sobre o teclado")
    func fieldAndKeyboard() throws {
        let size = CGSize(width: 375, height: 667), covered: CGFloat = 260
        keyboard(top: size.height - covered, in: size)
        defer { keyboard(top: nil, in: size) }
        let s = try scroll(size, .large, keyboard: covered, body: long, field: true)
        #expect(s.content > s.frame.height && s.frame.height >= 100)
        #expect(s.frame.minY >= MfpSpace.s6 && s.frame.maxY + under <= size.height - covered)
    }

    @Test("[RNF-USAB-005] campo e teclado com o celular deitado - os botões rolam com o campo, que fica com o espaço todo")
    func fieldAndKeyboardOnItsSide() throws {
        let size = CGSize(width: 667, height: 375), covered: CGFloat = 200
        keyboard(top: size.height - covered, in: size)
        defer { keyboard(top: nil, in: size) }
        let s = try scroll(size, .large, keyboard: covered, body: long, field: true)
        // A field is 48 high.
        #expect(s.frame.height >= 60 && s.content > s.frame.height)
        #expect(s.frame.minY >= MfpSpace.s6 && s.frame.maxY + MfpSpace.s6 <= size.height - covered)
    }

    @Test("[RNF-USAB-005] texto curto aparece inteiro, sem rolar")
    func short() throws {
        let s = try scroll(CGSize(width: 393, height: 852), .large, body: "Registrar mesmo assim?")
        #expect(abs(s.content - s.frame.height) < 1)
    }
}
#endif
