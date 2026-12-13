import Foundation
import MFPDesignSystem

/// License list of this build (RF-IDF-SOBRE-004, ADR-0068 item 4): `licenses.json`, written into the app bundle by
/// `scripts/generate-licenses.sh` from the SwiftPM packages the target links, plus the fonts and icons of the design
/// system. Everything is in the app: the screen opens offline.
public struct BundleLicenseSource: LicenseSource {
    private let packages: @Sendable () throws -> Data?
    private let bundled: @Sendable () throws -> [LicenseEntry]

    public init(bundle: Bundle = .main) {
        let url = bundle.url(forResource: "licenses", withExtension: "json")
        self.init(packages: { try url.map { try Data(contentsOf: $0) } })
    }

    /// `packages`: the generated JSON (nil: a build without the script, such as the package tests).
    public init(packages: @escaping @Sendable () throws -> Data?,
                bundled: @escaping @Sendable () throws -> [LicenseEntry] = BundleLicenseSource.designSystemAssets) {
        self.packages = packages; self.bundled = bundled
    }

    public func list() async throws -> [LicenseEntry] {
        let generated = try packages().map { try JSONDecoder().decode([LicenseEntry].self, from: $0) } ?? []
        return AboutRules.merge(generated, try bundled())
    }

    /// Fonts and icons of `MFPDesignSystem` (RN-IDF-SOBRE-005).
    @Sendable public static func designSystemAssets() throws -> [LicenseEntry] {
        try MfpBundledLicenses.all().map { LicenseEntry(name: $0.name, version: $0.version, spdx: $0.spdx, text: $0.text, website: $0.website) }
    }
}
