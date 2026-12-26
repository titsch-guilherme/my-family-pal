import MFPDesignSystem
import SwiftUI
import ViewInspector
@testable import MFPFeatureGoals

/// What the screen tests read and tap with ViewInspector (DEC-291).
@MainActor func screenTexts(_ view: some View) throws -> [String] {
    try view.inspect().findAll(ViewType.Text.self).compactMap { try? $0.string() }
}

/// The button with this text, as the person finds it.
@MainActor func screenButton(_ view: some View, _ title: String) throws -> InspectableView<ViewType.Button> {
    try view.inspect().find(ViewType.Button.self, where: { b in
        b.findAll(ViewType.Text.self).contains { (try? $0.string()) == title }
    })
}

/// Marks the option or checkbox with this title.
@MainActor func screenChoose(_ view: some View, _ title: String) throws {
    try view.inspect().find(ViewType.Toggle.self, where: { t in
        t.findAll(ViewType.Text.self).contains { (try? $0.string()) == title }
    }).tap()
}

/// Types in the field with this label.
@MainActor func screenType(_ view: some View, _ label: String, _ text: String) throws {
    try view.inspect().find(MfpField.self, where: { f in
        f.findAll(ViewType.Text.self).contains { (try? $0.string()) == label }
    }).find(ViewType.TextField.self).setInput(text)
}

/// Waits for what a tap started.
@MainActor func until(_ done: () async -> Bool) async {
    for _ in 0..<400 where !(await done()) { try? await Task.sleep(for: .milliseconds(5)) }
}
