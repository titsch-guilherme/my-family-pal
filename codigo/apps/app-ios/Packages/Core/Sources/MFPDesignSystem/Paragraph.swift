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
    /// `.ex-name a`: sublinhado fino em `border-strong`, como um link (o nome do exercício abre o detalhe).
    let underline: Bool
    let bleed: CGFloat

    /// - Parameters:
    ///   - lineHeight: `line-height` do CSS, em múltiplos do tamanho (1.25, 1.5…).
    ///   - bleed: room above and below for what the letters draw outside a tight line (the tail of a "g"), which the label
    ///     would cut. It counts in the height: the caller takes it back with `.padding(.vertical, -bleed)`.
    public init(_ text: String, _ family: Family = .sans(.regular), size: CGFloat, style: Font.TextStyle = .body,
                lineHeight: CGFloat, color: Color = MfpColor.textPrimary, alignment: TextAlignment = .leading, underline: Bool = false, bleed: CGFloat = 0) {
        self.text = text; self.family = family; self.size = size; self.style = style; self.lineHeight = lineHeight
        self.color = color; self.underline = underline; self.bleed = bleed
        self.alignment = switch alignment { case .center: .center; case .trailing: .right; default: .left }
    }

    /// The text size comes from the environment, as in `Text`: a screen drawn at another size (a capture, a preview) scales.
    private func font(_ size: DynamicTypeSize) -> UIFont {
        _ = MfpFont.registered
        let name = switch family {
        case .serif: "Fraunces-SemiBold"
        case .sans(let w): w == .regular ? "DMSans-Regular" : w == .medium ? "DMSans-Medium" : "DMSans-Bold"
        }
        let base = UIFont(name: name, size: self.size) ?? .systemFont(ofSize: self.size)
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
        return UIFontMetrics(forTextStyle: ui).scaledFont(for: base, compatibleWith: UITraitCollection(preferredContentSizeCategory: UIContentSizeCategory(size)))
    }

    /// Rótulo com folga vertical no desenho: o quadro chega arredondado ao pixel (2 × 27,6 = 55,2 vira 55,0) e o
    /// `UILabel` comum descarta a última linha que não cabe inteira. A folga é igual em cima e embaixo, então o texto
    /// continua centrado onde o `UILabel` o poria.
    public final class Label: UILabel {
        public override func drawText(in rect: CGRect) {
            super.drawText(in: rect.insetBy(dx: 0, dy: -1))
        }
    }

    public func makeUIView(context: Context) -> Label {
        let label = Label()
        label.numberOfLines = 0
        label.lineBreakMode = .byWordWrapping
        label.adjustsFontForContentSizeCategory = false
        label.setContentCompressionResistancePriority(.defaultLow, for: .horizontal)
        label.setContentHuggingPriority(.required, for: .vertical)
        return label
    }

    public func updateUIView(_ label: Label, context: Context) {
        label.attributedText = attributed(font(context.environment.dynamicTypeSize), color: UIColor(cgColor: color.resolve(in: context.environment).cgColor),
                                          underline: UIColor(cgColor: MfpColor.borderStrong.resolve(in: context.environment).cgColor))
    }

    private func attributed(_ font: UIFont, color resolved: UIColor, underline lineColor: UIColor? = nil) -> NSAttributedString {
        // Altura de linha fracionária, como o navegador (30 × 1,15 = 34,5, sem arredondar).
        let line = font.pointSize * lineHeight
        let paragraph = NSMutableParagraphStyle()
        paragraph.lineBreakStrategy = []
        paragraph.lineBreakMode = .byWordWrapping
        paragraph.alignment = alignment
        paragraph.minimumLineHeight = line
        paragraph.maximumLineHeight = line
        // Com a altura fixa, o UIKit põe a sobra toda em cima do texto; o deslocamento da linha de base devolve metade
        // para baixo, como a meia entrelinha do CSS.
        var attributes: [NSAttributedString.Key: Any] = [
            .font: font, .foregroundColor: resolved, .paragraphStyle: paragraph,
            .baselineOffset: (line - font.lineHeight) / 2,
        ]
        if underline, let underlineColor = lineColor {
            attributes[.underlineStyle] = NSUnderlineStyle.single.rawValue
            attributes[.underlineColor] = underlineColor
        }
        return NSAttributedString(string: text, attributes: attributes)
    }

    public func sizeThatFits(_ proposal: ProposedViewSize, uiView: Label, context: Context) -> CGSize? {
        // Mede o texto atribuído na largura proposta pela coluna, a mesma medida com que o rótulo desenha.
        // Largura 0 no boundingRect quer dizer "sem limite"; a sonda de largura mínima do SwiftUI (0) tem de receber
        // o texto quebrado palavra a palavra, como o Text responde, e não uma linha só.
        let font = font(context.environment.dynamicTypeSize)
        let width = max(1, proposal.width ?? .greatestFiniteMagnitude)
        let fit = attributed(font, color: .label).boundingRect(
            with: CGSize(width: width, height: .greatestFiniteMagnitude),
            options: [.usesLineFragmentOrigin, .usesFontLeading], context: nil)
        // A altura é linhas × altura de linha exata: o UILabel arredonda para cima, o CSS não.
        let line = font.pointSize * lineHeight
        let lines = max(1, (fit.height / line).rounded())
        return CGSize(width: proposal.width ?? ceil(fit.width), height: lines * line + 2 * bleed)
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
    let underline: Bool
    let bleed: CGFloat
    public init(_ text: String, _ family: Family = .sans(.regular), size: CGFloat, style: Font.TextStyle = .body,
                lineHeight: CGFloat, color: Color = MfpColor.textPrimary, alignment: TextAlignment = .leading, underline: Bool = false, bleed: CGFloat = 0) {
        self.text = text; self.color = color; self.alignment = alignment; self.underline = underline; self.bleed = bleed
        switch family {
        case .serif: font = MfpFont.serif(size, style); extra = size * (lineHeight - MfpFont.serifNaturalLineHeight)
        case .sans(let w): font = MfpFont.sans(size, style, w); extra = size * (lineHeight - MfpFont.sansNaturalLineHeight)
        }
    }
    public var body: some View {
        Text(text).font(font).foregroundStyle(color).multilineTextAlignment(alignment)
            .underline(underline, color: MfpColor.borderStrong)
            .lineSpacing(max(0, extra)).padding(.vertical, extra / 2 + bleed)
    }
}
#endif
