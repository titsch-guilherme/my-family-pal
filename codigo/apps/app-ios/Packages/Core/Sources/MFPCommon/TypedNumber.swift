import Foundation

/// A number as the person typed it in a field. Comma and point both separate decimals, except the thousands separator of the
/// app's language, point in Portuguese and comma in English, when exactly three digits follow it (DEC-2011): in Portuguese
/// "1.500" is 1500 and "1.500,5" is 1500.5, while "1.5", "1,500" and "0.500" keep the decimals.
public enum TypedNumber {
    /// The text ready for `Double(_:)`: trimmed, no thousands separator, point for the decimals.
    public static func normalized(_ text: String, portuguese: Bool) -> String {
        var t = text.trimmingCharacters(in: .whitespaces)
        let grouped = portuguese ? t.wholeMatch(of: /[1-9][0-9]{0,2}(\.[0-9]{3})+(,[0-9]*)?/) != nil
            : t.wholeMatch(of: /[1-9][0-9]{0,2}(,[0-9]{3})+(\.[0-9]*)?/) != nil
        if grouped { t = t.replacingOccurrences(of: portuguese ? "." : ",", with: "") }
        return t.replacingOccurrences(of: ",", with: ".")
    }
}
