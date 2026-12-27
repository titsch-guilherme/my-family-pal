#if canImport(UIKit)
import MFPDesignSystem
import SwiftUI
import Testing
import UIKit
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

/// "Alterar meta" draws its fields once the member is loaded, with or without a target (DIV-1303).
@MainActor @Suite struct TargetsFormAppearsTests {
    private func drawsFields(_ w: FoodsWorld) async throws -> Bool {
        let window = UIWindow(frame: CGRect(x: 0, y: 0, width: 393, height: 852))
        window.rootViewController = UIHostingController(
            rootView: TargetsEditView(model: TargetsModel(useCases: w.useCases, changes: w.changes), onBack: {}))
        window.isHidden = false
        window.layoutIfNeeded()
        func field(_ v: UIView) -> Bool { v is UITextField || v.subviews.contains(where: field) }
        for _ in 0..<40 where !field(window) { try await Task.sleep(for: .milliseconds(50)) }
        return field(window)
    }

    @Test("[RF-ALI-MACRO-001] C01 Meta completa: quem ainda não tem meta vê os campos")
    func withoutTarget() async throws { #expect(try await drawsFields(FoodsWorld(edit: noTarget))) }

    @Test("[RF-ALI-MACRO-004] C01 Alterar a meta: quem já tem meta vê os campos")
    func withTarget() async throws { #expect(try await drawsFields(FoodsWorld())) }
}
#endif
