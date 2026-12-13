import MFPDesignSystem
import SwiftUI

public struct DiaryRootView: View {
    let useCases: FoodsUseCases
    let changes: FoodsChanges
    let sectionNav: AnyView?
    let onDepthChange: (Bool) -> Void
    public init(useCases: FoodsUseCases, changes: FoodsChanges, sectionNav: AnyView? = nil, onDepthChange: @escaping (Bool) -> Void = { _ in }) {
        self.useCases = useCases; self.changes = changes; self.sectionNav = sectionNav; self.onDepthChange = onDepthChange
    }
    public var body: some View { FoodsPage(title: T.navDiary, large: true, sectionNav: sectionNav) { FoodsLoading() } }
}
