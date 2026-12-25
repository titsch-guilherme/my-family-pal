import Foundation

/// A number as the person typed it in a field. Comma and point both separate decimals, except that in Portuguese a point
/// followed by exactly three digits separates thousands (DEC-2011): "1.500" is 1500 and "1.500,5" is 1500.5, while "1.5" and
/// "0.500", which no thousands separator writes, keep the decimals.
public enum TypedNumber {
    /// The text ready for `Double(_:)`: trimmed, no thousands separator, point for the decimals.
    public static func normalized(_ text: String, portuguese: Bool) -> String {
        var t = text.trimmingCharacters(in: .whitespaces)
        if portuguese, t.wholeMatch(of: /[1-9][0-9]{0,2}(\.[0-9]{3})+(,[0-9]*)?/) != nil { t = t.replacingOccurrences(of: ".", with: "") }
        return t.replacingOccurrences(of: ",", with: ".")
    }
}
