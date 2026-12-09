import MFPDesignSystem
import SwiftUI

/// Tela placeholder de `Assistente`.
public struct AssistantPlaceholderView: View {
    private let title: String
    public init(title: String) { self.title = title }

    public var body: some View {
        MfpCard {
            VStack(alignment: .leading, spacing: MfpSpace.s2) {
                Text(title).font(MfpFont.h2).foregroundStyle(MfpColor.textPrimary)
                Text(pick("Chat com o assistente e confirmações.", "Chat with the assistant and confirmations.")).font(MfpFont.body).foregroundStyle(MfpColor.textSecondary)
            }
        }
        .padding(MfpSpace.s4)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .top)
        .background(MfpColor.bgApp)
    }
}

/// en-US (primário) ou pt-BR, pelo idioma do aparelho (RNF-I18N-001).
func pick(_ pt: String, _ en: String) -> String {
    (Locale.preferredLanguages.first?.hasPrefix("pt") ?? false) ? pt : en
}
