import Foundation
import Testing
@testable import MFPFeatureGoals
@testable import MFPFeatureGoalsFakes

// RF-SAU-PROGRESSO-008 scenarios on iOS, with the prototype family in the in-memory service ("today" = 8 Dec 2026).
// Health profile (RN-SAU-PROGRESSO-011, DEC-121): sex and date of birth checked or entered before calculating.

private let g = FakeGoalsGateway.self

private func skinfolds(_ member: String = FakeGoalsGateway.guilherme, sex: Sex? = nil, birthDate: Day? = nil) -> AssessmentDraft {
    AssessmentDraft(memberId: member, protocolId: MeasureCatalog.jp3Male, date: World.today,
                    values: ["skinfold-chest": 12, "skinfold-abdominal": 22.5, "skinfold-thigh": 15], sex: sex, birthDate: birthDate)
}

@Suite @MainActor struct RfSauProgresso008Tests {
    @Test("[RF-SAU-PROGRESSO-008] C01 Estimativa a partir de 3 dobras") func progresso008Estimate() {
        // Man, 30 years old, sum 49.5 mm: density 1.06466 → 14.9% (Siri).
        #expect(BodyFat.estimate(protocolId: MeasureCatalog.jp3Male, sex: .male, age: 30, sum: 49.5) == 14.9)
        let d = BodyFat.density(protocolId: MeasureCatalog.jp3Female, sex: .female, age: 30, sum: 60)!
        #expect(BodyFat.estimate(protocolId: MeasureCatalog.jp3Female, sex: .female, age: 30, sum: 60) == (BodyFat.siri(d) * 10).rounded() / 10)
    }

    @Test("[RF-SAU-PROGRESSO-008] C02 Missing sex or date of birth: asked before calculating and saved in the health profile")
    func missingInputs() async throws {
        let w = World()
        let data = try await w.load()
        // Guilherme's profile has neither: the step shows, with nothing filled in.
        let profile = try #require(try await w.useCases.healthProfile(data))
        #expect(profile.sex == nil && profile.birthDate == nil)
        #expect(AssessmentRules.asksHealthProfile(skinfolds(), member: data.member))
        #expect(AssessmentRules.estimate(skinfolds(), member: data.member, profile: profile, catalog: .bundled) == nil)
        // What the person enters goes as estimateInputs, is used in the formula and is saved in the profile.
        let a = try await w.useCases.recordAssessment(data, skinfolds(sex: .male, birthDate: Day(1996, 3, 14)), profile: profile)
        #expect(a.estimatedBodyFat == 14.9 && a.missingProfile.isEmpty)
        let saved = try #require(try await w.useCases.healthProfile(try await w.load()))
        #expect(saved.sex == .male && saved.birthDate == Day(1996, 3, 14))
    }

    @Test("[RF-SAU-PROGRESSO-008] C02 Nothing entered: the skinfolds are saved without the estimate")
    func missingInputsNotEntered() async throws {
        let w = World()
        let a = try await w.useCases.recordAssessment(try await w.load(), skinfolds())
        #expect(a.estimatedBodyFat == nil && a.entryIds.count == 3)
        #expect(a.missingProfile == ["sex", "birthDate"])
    }

    @Test("[RF-SAU-PROGRESSO-008] C02 Only the sex entered: it is saved in the profile, the estimate waits for the date")
    func missingInputsOnlySex() async throws {
        let w = World()
        let data = try await w.load()
        let a = try await w.useCases.recordAssessment(data, skinfolds(sex: .female), profile: try await w.useCases.healthProfile(data))
        #expect(a.estimatedBodyFat == nil && a.missingProfile == ["birthDate"])
        #expect(try await w.useCases.healthProfile(try await w.load())?.sex == .female)
    }

    @Test("[RF-SAU-PROGRESSO-008] C02 B10 a date of birth under 18 on the assessment date is refused on the screen")
    func underageRefused() async throws {
        let model = AssessmentModel(useCases: World().useCases, session: GoalsSession())
        await model.refresh()
        model.choice = MeasureCatalog.jp3Male
        await model.chooseProtocol()
        model.texts = ["skinfold-chest": "12,0", "skinfold-abdominal": "22,5", "skinfold-thigh": "15,0"]
        #expect(!model.proceed() && model.step == .profile)
        model.sex = .male
        model.birthDate = Day(2008, 12, 9)  // 17 on 8 Dec 2026
        #expect(model.profileIssue == .underage && !model.profileValid)
        model.birthDate = Day(2008, 12, 8)  // 18 that very day
        #expect(model.profileIssue == nil && model.profileValid)
        model.birthDate = Day(2026, 12, 9)
        #expect(model.profileIssue == .futureBirthDate)
        // The use case refuses it too, before calling the service.
        let w = World()
        await #expect(throws: GoalsError.estimateAdultOnly) {
            try await w.useCases.recordAssessment(try await w.load(), skinfolds(sex: .male, birthDate: Day(2010, 1, 1)))
        }
        await #expect(throws: GoalsError.estimateAdultOnly) {
            try await w.gateway.recordAssessment(g.familyId, skinfolds(sex: .male, birthDate: Day(2010, 1, 1)))
        }
        #expect(T.assessmentErrorUnder18.contains("18"))
    }

    @Test("[RF-SAU-PROGRESSO-008] C03 Health profile already filled: shown to check or change, and a change is saved")
    func profileFilled() async throws {
        let w = World()
        try await w.gateway.updateHealthProfile(g.familyId, memberId: g.guilherme,
                                                HealthProfileChange(sex: .some(.male), birthDate: .some(Day(1996, 3, 14))))
        let model = AssessmentModel(useCases: w.useCases, session: GoalsSession())
        await model.refresh()
        model.choice = MeasureCatalog.jp3Male
        await model.chooseProtocol()
        // The step shows both filled in.
        #expect(model.sex == .male && model.birthDate == Day(1996, 3, 14))
        model.texts = ["skinfold-chest": "12,0", "skinfold-abdominal": "22,5", "skinfold-thigh": "15,0"]
        #expect(!model.proceed() && model.step == .profile && model.profileValid)
        // A change made there is saved in the profile (and used: 40 years old instead of 30).
        model.birthDate = Day(1986, 3, 14)
        #expect(await model.save())
        #expect(model.saved?.estimatedBodyFat == BodyFat.estimate(protocolId: MeasureCatalog.jp3Male, sex: .male, age: 40, sum: 49.5))
        #expect(try await w.useCases.healthProfile(try await w.load())?.birthDate == Day(1986, 3, 14))
    }

    @Test("[RF-SAU-PROGRESSO-008] C04 Dependente") func dependent() async throws {
        let w = World()
        let data = try await w.load(g.theo)
        let draft = AssessmentDraft(memberId: g.theo, protocolId: MeasureCatalog.jp3Male, date: World.today,
                                    values: ["skinfold-chest": 6, "skinfold-abdominal": 8, "skinfold-thigh": 9])
        // No "Before calculating" step and no profile call for a dependent; the service refuses a dependent's profile.
        #expect(!AssessmentRules.asksHealthProfile(draft, member: data.member))
        #expect(try await w.useCases.healthProfile(data) == nil)
        await #expect(throws: GoalsError.dependentNoHealthProfile) { try await w.gateway.healthProfile(g.familyId, memberId: g.theo) }
        let a = try await w.useCases.recordAssessment(data, draft)
        #expect(a.estimatedBodyFat == nil && a.entryIds.count == 3 && a.missingProfile.isEmpty)
    }

    @Test("[RF-SAU-PROGRESSO-008] C05 Sempre estimado") func alwaysEstimated() async throws {
        let data = try await World().load()
        let fat = try #require(data.entries.first { $0.measure == .bodyFat })
        #expect(fat.source == .estimatedFromSkinfolds && fat.value == 14.9)
    }
}
