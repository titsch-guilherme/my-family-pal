import MFPDesignSystem
import SwiftUI

/// Tela placeholder de `Receitas`.
public struct RecipesPlaceholderView: View {
    private let title: String
    public init(title: String) { self.title = title }

    public var body: some View {
        MfpCard {
            VStack(alignment: .leading, spacing: MfpSpace.s2) {
                Text(title).font(MfpFont.h2).foregroundStyle(MfpColor.textPrimary)
                Text(T.recipesPlaceholderBody).font(MfpFont.body).foregroundStyle(MfpColor.textSecondary)
            }
        }
        .padding(MfpSpace.s4)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .top)
        .background(MfpColor.bgApp)
    }
}
