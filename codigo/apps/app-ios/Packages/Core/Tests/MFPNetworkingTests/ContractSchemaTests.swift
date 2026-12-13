import Foundation
import Testing
import MFPTesting

/// The test-side validator refuses what the contracts refuse (it backs the gateway contract tests).
@Suite struct ContractSchemaTests {
    private let schema: [String: Any] = [
        "type": "object", "additionalProperties": false, "required": ["id", "kind"],
        "properties": [
            "id": ["type": "string", "minLength": 1],
            "kind": ["type": ["string", "null"], "enum": ["a", "b", NSNull()]],
            "age": ["type": "integer", "minimum": 18],
            "date": ["type": "string", "format": "date"],
            "items": ["type": "array", "maxItems": 1, "items": ["type": "number", "multipleOf": 0.01]],
        ],
    ]

    private func check(_ json: String) -> [String] { ContractSchema.violations(of: Data(json.utf8), against: schema) }

    @Test func conformingBodyHasNoViolations() {
        #expect(check(#"{"id":"x","kind":null,"age":30,"date":"1996-03-14","items":[1.25]}"#).isEmpty)
    }

    @Test func refusesExtraFieldsMissingRequiredAndBadEnums() {
        #expect(check(#"{"id":"x","kind":"custom"}"#) == ["$.kind: \"custom\" is not one of the enum values"])
        #expect(check(#"{"kind":"a","ageYears":30}"#) == ["$: missing required id", "$: unexpected property ageYears"])
        #expect(check(#"{"id":"x","kind":"a","age":35.5}"#).count == 1)
        #expect(check(#"{"id":"x","kind":"a","age":17}"#) == ["$.age: below 18.0"])
        #expect(check(#"{"id":"x","kind":"a","date":"1996-02-30"}"#) == ["$.date: not a YYYY-MM-DD date"])
        #expect(check(#"{"id":"x","kind":"a","items":[1.234]}"#) == ["$.items[0]: not a multiple of 0.01"])
        #expect(check(#"{"id":true,"kind":"a"}"#) == ["$.id: expected string, got true"])
    }

    @Test func findsTheRepositoryContracts() throws {
        #expect(ContractSchema.exists("health", "commands", "RecordProgress"))
        let s = try ContractSchema.load("health", "commands", "RecordProgress")
        #expect(s["additionalProperties"] as? Bool == false)
    }
}
