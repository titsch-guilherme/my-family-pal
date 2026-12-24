import Foundation
import Testing
import MFPContracts

/// SetMemberMacroTargets requires the three macros, null when blank (contract `targets.required`).
@Suite struct RfAliMacro001ContratoTests {
    @Test("[RF-ALI-MACRO-001] C02 Meta parcial: o macro vazio vai ao serviço como null")
    func blankMacroIsNull() throws {
        let dto = TargetsDTO(kcal: nil, proteinG: 120, carbsG: nil, fatG: 60, mode: "grams", percent: nil, origin: "manual")
        let json = try #require(JSONSerialization.jsonObject(with: JSONEncoder().encode(dto)) as? [String: Any])
        #expect(json["carbsG"] is NSNull)
        #expect(json["proteinG"] as? Double == 120)
        #expect(json["fatG"] as? Double == 60)
        #expect(json["kcal"] == nil)
        #expect(json["mode"] as? String == "grams")
    }
}
