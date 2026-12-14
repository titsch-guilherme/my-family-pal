import Foundation

/// QRY-LookupFoodByBarcode: the food with the code (family first, then base), or whether the user may register it.
public struct BarcodeLookup: Equatable, Sendable {
    public let foodId: String?, canCreate: Bool
    public init(foodId: String?, canCreate: Bool) { self.foodId = foodId; self.canCreate = canCreate }
}

/// Formats the camera reads (ADR-0048 item 1).
public enum BarcodeFormat: Sendable, Equatable { case ean13, ean8, upcA, upcE }

/// Codes of the barcode reader (RF-ALI-DIARIO-004, RF-ALI-ALIMENTO-002; RN-ALI-ALIMENTO-006; ADR-0048 item 6).
/// A typed code follows the same rule as the form, the web and the service (8 to 14 digits). A code read by the camera
/// also has its check digit confirmed and UPC (A and E) becomes EAN-13 before the search.
public enum Barcodes {
    private static func digits(_ s: String) -> Bool { !s.isEmpty && s.allSatisfy { $0.isASCII && $0.isNumber } }

    /// The typed code without spaces, or nil when it has letters or is not 8 to 14 digits (RF-ALI-ALIMENTO-002 C04).
    public static func typed(_ raw: String) -> String? {
        let code = raw.filter { !$0.isWhitespace }
        return digits(code) && (8...14).contains(code.count) ? code : nil
    }

    /// The code to search for a camera read, or nil when the read is not a valid code (wrong check digit, misread).
    public static func scanned(_ raw: String, format: BarcodeFormat) -> String? {
        let code = raw.trimmingCharacters(in: .whitespaces)
        guard digits(code) else { return nil }
        switch format {
        case .ean13: return code.count == 13 && checkDigitOk(code) ? code : nil
        case .ean8: return code.count == 8 && checkDigitOk(code) ? code : nil
        case .upcA: return code.count == 12 && checkDigitOk(code) ? "0" + code : nil
        case .upcE: return expandUpcE(code).flatMap { checkDigitOk($0) ? "0" + $0 : nil }
        }
    }

    /// GS1 check digit: weights 3 and 1 from the right, without the last digit.
    public static func checkDigitOk(_ code: String) -> Bool {
        guard code.count >= 8, digits(code) else { return false }
        let n = code.compactMap(\.wholeNumberValue)
        let body = n.dropLast().reversed()
        let sum = body.enumerated().reduce(0) { $0 + $1.element * ($1.offset % 2 == 0 ? 3 : 1) }
        return (10 - sum % 10) % 10 == n.last!
    }

    /// UPC-E (8 digits: number system, 6 digits, check digit) to UPC-A (12 digits).
    public static func expandUpcE(_ code: String) -> String? {
        let c = Array(code)
        guard c.count == 8, digits(code), c[0] == "0" || c[0] == "1" else { return nil }
        let d = Array(c[1...6])
        let body: String = switch d[5] {
        case "0", "1", "2": "\(d[0])\(d[1])\(d[5])0000\(d[2])\(d[3])\(d[4])"
        case "3": "\(d[0])\(d[1])\(d[2])00000\(d[3])\(d[4])"
        case "4": "\(d[0])\(d[1])\(d[2])\(d[3])00000\(d[4])"
        default: "\(d[0])\(d[1])\(d[2])\(d[3])\(d[4])0000\(d[5])"
        }
        return "\(c[0])\(body)\(c[7])"
    }
}
