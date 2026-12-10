import MFPDesignSystem
import SwiftUI

/// Tela placeholder de `Treinos`.
public struct WorkoutsPlaceholderView: View {
    private let title: String
    public init(title: String) { self.title = title }

    public var body: some View {
        MfpCard {
            VStack(alignment: .leading, spacing: MfpSpace.s2) {
                Text(title).font(MfpFont.h2).foregroundStyle(MfpColor.textPrimary)
                Text(T.workoutsPlaceholderBody).font(MfpFont.body).foregroundStyle(MfpColor.textSecondary)
            }
        }
        .padding(MfpSpace.s4)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .top)
        .background(MfpColor.bgApp)
    }
}

