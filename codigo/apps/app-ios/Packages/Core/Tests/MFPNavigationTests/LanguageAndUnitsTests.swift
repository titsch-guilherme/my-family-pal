import Foundation
import Testing
@testable import MFPNavigation

/// Language and units of the account on iOS (RF-IDF-MEMBRO-011 and -012, ADR-0082): the two fields ride the member
/// preferences like the navigation order, and the units convert only on screen (RN-IDF-MEMBRO-019).
@MainActor @Suite struct LanguageAndUnitsTests {
    private static let at = Date(timeIntervalSince1970: 1_796_731_200) // 2026-12-08 12:00 UTC

    private actor Backend: PreferencesBackend {
        var remote: MemberPreferences
        var saved: [PreferencesUpdate] = []
        init(remote: MemberPreferences = MemberPreferences()) { self.remote = remote }
        func load() async throws -> MemberPreferences { remote }
        func save(_ update: PreferencesUpdate) async throws { saved.append(update) }
    }

    private func store() -> MemberPreferencesStore { MemberPreferencesStore(now: { Self.at }) }

    @Test("[RF-IDF-MEMBRO-011] C01 Padrão é o idioma do sistema: pt* is pt-BR, any other language en-US")
    func systemLanguage() {
        #expect(AppLanguage.of(preferredLanguages: ["pt-BR"]) == .portuguese)
        #expect(AppLanguage.of(preferredLanguages: ["pt-PT", "en-US"]) == .portuguese)
        #expect(AppLanguage.of(preferredLanguages: ["en-GB"]) == .english)
        #expect(AppLanguage.of(preferredLanguages: ["es-MX"]) == .english)
        #expect(AppLanguage.of(preferredLanguages: []) == .english)
    }

    @Test("[RF-IDF-MEMBRO-011] C03 Escolher o idioma no iPhone: the language in use goes to the account, once")
    func reportsTheSystemLanguage() async {
        let backend = Backend(remote: MemberPreferences(language: Timed(.english, at: "2026-12-01T00:00:00.000Z")))
        let s = store()
        #expect(s.reportSystemLanguage(.portuguese) == nil, "nothing is sent before the service answered")
        await s.configure(backend, member: "u-1").value
        await s.reportSystemLanguage(.portuguese)?.value
        #expect(s.preferences.language?.value == .portuguese)
        let sent = await backend.saved.last?.language
        #expect(sent?.value == .portuguese)
        #expect(sent?.updatedAt == "2026-12-08T12:00:00.000Z")
        // Same language as the account: nothing more is sent.
        #expect(s.reportSystemLanguage(.portuguese) == nil)
    }

    @Test("[RF-IDF-MEMBRO-012] C01 Padrão segue o idioma: Imperial in en-US, International in pt-BR")
    func defaultFollowsTheLanguage() {
        #expect(UnitChoice.effective(nil, language: .english) == .imperial)
        #expect(UnitChoice.effective(nil, language: .portuguese) == .international)
        let mixed = UnitChoice(bodyWeight: .kg, bodyMeasures: .cm, trainingLoad: .lb, food: .metric)
        #expect(UnitChoice.effective(mixed, language: .english) == mixed)
    }

    @Test("[RF-IDF-MEMBRO-012] C02 Modo simples: a system overwrites the four groups and is sent with its time")
    func simpleMode() async {
        let backend = Backend()
        let s = store()
        await s.configure(backend, member: "u-1").value
        await s.update(units: .set(.imperial)).value
        #expect(s.preferences.units?.value == .imperial)
        #expect(UnitChoice.imperial.system == .imperial)
        #expect(UnitChoice.international.system == .international)
        let sent = await backend.saved.last?.units
        #expect(sent?.value == .imperial)
        // The body sent to CMD-UpdateMyPreferences: the contract's names and enums.
        let json = String(decoding: try! JSONEncoder().encode(sent), as: UTF8.self)
        #expect(json.contains("\"bodyWeight\":\"lb\""))
        #expect(json.contains("\"bodyMeasures\":\"in\""))
        #expect(json.contains("\"food\":\"us\""))
    }

    @Test("[RF-IDF-MEMBRO-012] C03 Modo granular: one unit per group, and the mix is no simple system")
    func granularMode() async {
        let s = store()
        await s.configure(Backend(), member: "u-1").value
        let mixed = UnitChoice(bodyWeight: .kg, bodyMeasures: .cm, trainingLoad: .lb, food: .metric)
        await s.update(units: .set(mixed)).value
        #expect(s.preferences.units?.value == mixed)
        #expect(mixed.system == nil)
        // Back to "the language's default" is an explicit null.
        await s.update(units: .set(nil)).value
        #expect(s.preferences.units != nil)
        #expect(s.preferences.units?.value == nil)
    }

    @Test("[RF-IDF-MEMBRO-012] C04 Mudar a unidade não muda o valor guardado: only the shown value changes")
    func storedValueStays() {
        // 20 kg kept show as 44,1 lb (one decimal in lb, RN-IDF-MEMBRO-019).
        #expect(UnitConversion.shown(20, .lb) == 44.1)
        let stored = 80.0 // kg, as the services keep it
        #expect(UnitConversion.fromSi(stored, .kg) == 80)
        #expect(UnitConversion.fromSi(stored, .lb) == 176.37)
        #expect(stored == 80)
    }

    @Test("[RF-IDF-MEMBRO-012] C05 Ida e volta sem perda: typed in lb, stored in SI, shown again as typed")
    func roundTrip() {
        for typed in [176.37, 45, 12.5, 220] {
            #expect(UnitConversion.fromSi(UnitConversion.toSi(typed, .lb), .lb) == typed)
        }
        #expect(UnitConversion.toSi(10, .in) == 25.4)
        #expect(UnitConversion.toSi(1, .oz) == 28.35)
        #expect(UnitConversion.toSi(1, .floz) == 29.57)
    }

    @Test("[RF-IDF-MEMBRO-012] C06 Unidade vale para os dados de outros membros: the same choice converts any member's value")
    func otherMembers() {
        let units = UnitChoice.imperial
        let marina = 62.0, guilherme = 84.5 // kg, from the family
        let shown = [marina, guilherme].map { UnitConversion.fromSi($0, units.bodyWeight == .lb ? .lb : .kg) }
        #expect(shown == [136.69, 186.29])
    }

    @Test("[RF-IDF-MEMBRO-011] the language and the units survive the service: latest per field")
    func latestPerField() {
        let old = MemberPreferences(language: Timed(.english, at: "2026-12-01T00:00:00.000Z"),
                                    units: Timed(.imperial, at: "2026-12-05T00:00:00.000Z"))
        let merged = old.applying(PreferencesUpdate(language: Timed(.portuguese, at: "2026-12-02T00:00:00.000Z"),
                                                    units: Timed(.international, at: "2026-12-04T00:00:00.000Z")))
        #expect(merged.language?.value == .portuguese)
        #expect(merged.units?.value == .imperial, "an older units change loses")
        let decoded = try! JSONDecoder().decode(MemberPreferences.self, from: Data("""
        {"language":{"value":null,"updatedAt":"2026-12-01T00:00:00Z"},"units":{"value":{"bodyWeight":"kg","bodyMeasures":"in","trainingLoad":"lb","food":"metric"},"updatedAt":"2026-12-01T00:00:00Z"},"dismissedNotices":[]}
        """.utf8))
        #expect(decoded.language != nil && decoded.language?.value == nil)
        #expect(decoded.units?.value == UnitChoice(bodyWeight: .kg, bodyMeasures: .in, trainingLoad: .lb, food: .metric))
    }
}
