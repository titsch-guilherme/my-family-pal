import Foundation

/// Fonts and icons the design system bundles, with their license text (RN-IDF-SOBRE-005, ADR-0066 item 2): the
/// "Sobre o app" list adds them to the third-party packages of the build.
public struct MfpBundledLicense: Equatable, Sendable {
    public let name: String, version: String, spdx: String, text: String
    public let website: String?
}

public enum MfpBundledLicenses {
    private struct List: Decodable { let assets: [Asset] }
    private struct Asset: Decodable { let name: String, version: String, spdx: String, textFile: String, website: String? }

    public struct MissingText: Error, CustomStringConvertible {
        public let file: String
        public var description: String { "License text missing in MFPDesignSystem: \(file)" }
    }

    /// `Licenses/bundled-assets.json` with each `textFile` read; a missing text is an error, never an empty entry.
    public static func all() throws -> [MfpBundledLicense] {
        guard let url = Bundle.module.url(forResource: "bundled-assets", withExtension: "json", subdirectory: "Licenses") else {
            throw MissingText(file: "Licenses/bundled-assets.json")
        }
        let list = try JSONDecoder().decode(List.self, from: Data(contentsOf: url))
        return try list.assets.map { asset in
            let file = asset.textFile as NSString
            guard let textURL = Bundle.module.url(forResource: (file.lastPathComponent as NSString).deletingPathExtension,
                                                  withExtension: file.pathExtension, subdirectory: file.deletingLastPathComponent),
                  let text = try? String(contentsOf: textURL, encoding: .utf8) else { throw MissingText(file: asset.textFile) }
            return MfpBundledLicense(name: asset.name, version: asset.version, spdx: asset.spdx,
                                     text: text.trimmingCharacters(in: .whitespacesAndNewlines), website: asset.website)
        }
    }
}
