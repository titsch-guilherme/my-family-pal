import Foundation

/// Versions of each legal text inside the accepted version (`terms-0.1+privacy-0.1`, `acceptanceVersion` of
/// `contratos/legal/legal-versions.json`).
public struct LegalVersions: Equatable, Sendable {
    public let terms: String, privacy: String
    public init(terms: String, privacy: String) { self.terms = terms; self.privacy = privacy }

    /// `terms-0.1+privacy-0.1` → 0.1 and 0.1; anything else → nil.
    public init?(_ accepted: String?) {
        guard let accepted, accepted.hasPrefix("terms-"), let plus = accepted.range(of: "+privacy-") else { return nil }
        let terms = accepted[accepted.index(accepted.startIndex, offsetBy: 6)..<plus.lowerBound]
        let privacy = accepted[plus.upperBound...]
        guard !terms.isEmpty, !privacy.isEmpty, !terms.contains("+") else { return nil }
        self.init(terms: String(terms), privacy: String(privacy))
    }
}
