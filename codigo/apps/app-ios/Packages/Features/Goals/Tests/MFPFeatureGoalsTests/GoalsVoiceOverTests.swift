#if canImport(UIKit)
import SwiftUI
import Testing
import UIKit
@testable import MFPFeatureGoals

// What VoiceOver finds on the simulator, in the accessibility tree UIKit gets from SwiftUI. ViewInspector does not see it.
@MainActor @Suite(.serialized) struct GoalsVoiceOverTests {
    init() {
        T.portuguese = true
        // SwiftUI only builds the tree when something reads the screen: turned on here as the UI tests do.
        if let lib = dlopen("/usr/lib/libAccessibility.dylib", RTLD_NOW), let f = dlsym(lib, "_AXSSetAutomationEnabled") {
            unsafeBitCast(f, to: (@convention(c) (Int32) -> Void).self)(1)
        }
    }

    private func elements(_ root: NSObject) -> [NSObject] {
        if root.isAccessibilityElement { return [root] }
        var children = (root.accessibilityElements ?? []).compactMap { $0 as? NSObject }
        if children.isEmpty, let view = root as? UIView { children = view.subviews }
        return children.flatMap(elements)
    }

    @Test("[RF-SAU-PROGRESSO-008] C02 Data de nascimento vazia: o VoiceOver acha o campo e o aciona (DIV-253)")
    func emptyBirthDate() async throws {
        let host = UIHostingController(rootView: DateFieldRow(label: T.assessmentBirthDate, day: .constant(nil), today: nil, showsIcon: false))
        let window = UIWindow(frame: CGRect(x: 0, y: 0, width: 390, height: 700))
        window.rootViewController = host
        window.isHidden = false
        window.layoutIfNeeded()
        try await Task.sleep(for: .milliseconds(200))
        let field = elements(host.view).first { $0.accessibilityLabel == T.assessmentBirthDate && $0.accessibilityTraits.contains(.button) }
        #expect(field != nil)
        #expect(field?.accessibilityFrame.isEmpty == false)
        #expect(field?.accessibilityActivate() == true)
    }
}
#endif
