import Foundation
import SwiftUI
import Testing
@testable import MFPDesignSystem

/// The "four blocks" brand symbol and the app icon (ADR-0080).
@Suite("Brand symbol")
struct BrandSymbolTests {
    @Test("(ADR-0080) the symbol uses the light tones of the same ramps in the dark appearance")
    func coloursPerAppearance() {
        #expect(BrandBlocks.of(.light) == BrandBlocks(sage: 0x4A5539, rose: 0xC58680, fir: 0x437158, walnut: 0x8D6D52))
        #expect(BrandBlocks.of(.dark) == BrandBlocks(sage: 0x8B966C, rose: 0xD9A39B, fir: 0x7FA78F, walnut: 0xC0A084))
    }

    @Test("(ADR-0080) the app icon has the default, dark and tinted appearances")
    func iconAppearances() throws {
        let app = URL(filePath: #filePath).deletingLastPathComponent().appending(path: "../../../..").standardized
        let set = app.appending(path: "Resources/Assets.xcassets/AppIcon.appiconset")
        let json = try #require(JSONSerialization.jsonObject(with: Data(contentsOf: set.appending(path: "Contents.json"))) as? [String: Any])
        let images = try #require(json["images"] as? [[String: Any]])
        #expect(images.compactMap { ($0["appearances"] as? [[String: String]])?.first?["value"] } == ["dark", "tinted"])
        for image in images {
            let name = try #require(image["filename"] as? String)
            #expect(FileManager.default.fileExists(atPath: set.appending(path: name).path()))
        }
        let project = try String(contentsOf: app.appending(path: "project.yml"), encoding: .utf8)
        #expect(project.contains("ASSETCATALOG_COMPILER_APPICON_NAME: AppIcon"))
    }
}
