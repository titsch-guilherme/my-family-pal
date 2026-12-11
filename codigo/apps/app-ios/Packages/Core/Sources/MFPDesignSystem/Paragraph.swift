import SwiftUI
#if canImport(UIKit)
import UIKit

/// Parágrafo que quebra as linhas como o navegador: o `Text` do SwiftUI evita deixar uma palavra sozinha na última
/// linha (empurra a anterior para baixo), o que muda a quebra dos títulos e textos centrados em relação ao protótipo;
/// não há modificador para desligar isso. Aqui um `UILabel` sem essa estratégia (`lineBreakStrategy = []`), com a
/// altura de linha do CSS (meia entrelinha em cima e embaixo) e o tamanho acompanhando o Dynamic Type.
public struct MfpParagraph: UIViewRepresentable {
    public enum Family: Sendable { case sans(Font.Weight), serif }
    let text: String
    let family: Family
    let size: CGFloat
    let style: Font.TextStyle
    let lineHeight: CGFloat
    let color: Color
    let alignment: NSTextAlignment

    /// - Parameters:
    ///   - lineHeight: `line-height` do CSS, em múltiplos do tamanho (1.25, 1.5…).
    public init(_ text: String, _ family: Family = .sans(.regular), size: CGFloat, style: Font.TextStyle = .body,
                lineHeight: CGFloat, color: Color = MfpColor.textPrimary, alignment: TextAlignment = .leading) {
        self.text = text; self.family = family; self.size = size; self.style = style; self.lineHeight = lineHeight
        self.color = color
        self.alignment = switch alignment { case .center: .center; case .trailing: .right; default: .left }
    }

    private var font: UIFont {
        _ = MfpFont.registered
        let name = switch family {
        case .serif: "Fraunces-SemiBold"
        case .sans(let w): w == .regular ? "DMSans-Regular" : w == .medium ? "DMSans-Medium" : "DMSans-Bold"
        }
        let base = UIFont(name: name, size: size) ?? .systemFont(ofSize: size)
        let ui: UIFont.TextStyle = switch style {
        case .largeTitle: .largeTitle
        case .title: .title1
        case .title2: .title2
        case .title3: .title3
        case .headline: .headline
        case .subheadline: .subheadline
        case .footnote: .footnote
        case .caption: .caption1
        case .caption2: .caption2
        case .callout: .callout
        default: .body
        }
        return UIFontMetrics(forTextStyle: ui).scaledFont(for: base)
    }

    public func makeUIView(context: Context) -> UILabel {
        let label = UILabel()
        label.numberOfLines = 0
        label.lineBreakMode = .byWordWrapping
        label.adjustsFontForContentSizeCategory = false
        label.setContentCompressionResistancePriority(.defaultLow, for: .horizontal)
        label.setContentHuggingPriority(.required, for: .vertical)
        return label
    }

    public func updateUIView(_ label: UILabel, context: Context) {
        let font = self.font
        // Altura de linha fracionária, como o navegador (30 × 1,15 = 34,5, sem arredondar).
        let line = font.pointSize * lineHeight
        let paragraph = NSMutableParagraphStyle()
        paragraph.lineBreakStrategy = []
        paragraph.lineBreakMode = .byWordWrapping
        paragraph.alignment = alignment
        paragraph.minimumLineHeight = line
        paragraph.maximumLineHeight = line
        let resolved = UIColor(cgColor: color.resolve(in: context.environment).cgColor)
        // Com a altura fixa, o UIKit põe a sobra toda em cima do texto; o deslocamento da linha de base devolve metade
        // para baixo, como a meia entrelinha do CSS.
        label.attributedText = NSAttributedString(string: text, attributes: [
            .font: font, .foregroundColor: resolved, .paragraphStyle: paragraph,
            .baselineOffset: (line - font.lineHeight) / 2,
        ])
    }

    public func sizeThatFits(_ proposal: ProposedViewSize, uiView: UILabel, context: Context) -> CGSize? {
        let width = proposal.width ?? .greatestFiniteMagnitude
        let fit = uiView.sizeThatFits(CGSize(width: width, height: .greatestFiniteMagnitude))
        // A altura é linhas × altura de linha exata: o UILabel arredonda para cima, o CSS não.
        let line = font.pointSize * lineHeight
        let lines = max(1, (fit.height / line).rounded())
        return CGSize(width: proposal.width ?? ceil(fit.width), height: lines * line)
    }
}
#else
/// Fora do UIKit (testes no macOS): o mesmo parágrafo com `Text`.
public struct MfpParagraph: View {
    public enum Family: Sendable { case sans(Font.Weight), serif }
    let text: String
    let font: Font
    let extra: CGFloat
    let color: Color
    let alignment: TextAlignment
    public init(_ text: String, _ family: Family = .sans(.regular), size: CGFloat, style: Font.TextStyle = .body,
                lineHeight: CGFloat, color: Color = MfpColor.textPrimary, alignment: TextAlignment = .leading) {
        self.text = text; self.color = color; self.alignment = alignment
        switch family {
        case .serif: font = MfpFont.serif(size, style); extra = size * (lineHeight - MfpFont.serifNaturalLineHeight)
        case .sans(let w): font = MfpFont.sans(size, style, w); extra = size * (lineHeight - MfpFont.sansNaturalLineHeight)
        }
    }
    public var body: some View {
        Text(text).font(font).foregroundStyle(color).multilineTextAlignment(alignment)
            .lineSpacing(max(0, extra)).padding(.vertical, extra / 2)
    }
}
#endif
