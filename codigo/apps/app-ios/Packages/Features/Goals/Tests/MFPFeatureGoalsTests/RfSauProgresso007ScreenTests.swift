import SwiftUI
import Testing
import ViewInspector
@testable import MFPFeatureGoals
@testable import MFPFeatureGoalsFakes

// RF-SAU-PROGRESSO-007 and -008, mocked layer: the Nova avaliação screen over the in-memory gateway (DEC-291).
@MainActor @Suite(.serialized) struct RfSauProgresso007ScreenTests {
    init() { T.portuguese = true }

    private func assessment(_ w: World, member: String? = nil) async -> AssessmentModel {
        let session = GoalsSession()
        session.memberId = member
        let m = AssessmentModel(useCases: w.useCases, session: session)
        await m.refresh()
        return m
    }

    @Test("[RF-SAU-PROGRESSO-007] C04 Protocolo incompleto: a coxa é indicada como obrigatória e a avaliação livre é oferecida")
    func incomplete() async throws {
        let m = await assessment(World())
        m.choice = MeasureCatalog.jp3Male
        m.step = .values
        m.texts = ["skinfold-chest": "12,0", "skinfold-abdominal": "22,5"]
        let view = AssessmentView(model: m)
        #expect(try !screenTexts(view).contains(T.assessmentRequiredInProtocol))
        try screenButton(view, T.assessmentSave).tap()
        #expect(m.required == ["skinfold-thigh"] && m.step == .values && m.saved == nil)
        #expect(try screenTexts(view).filter { $0 == T.assessmentRequiredInProtocol }.count == 1)
        try screenButton(view, T.assessmentSaveAsFree).tap()
        #expect(m.choice == AssessmentModel.free && m.measureIds == ["skinfold-chest", "skinfold-abdominal"] && m.required.isEmpty)
        #expect(await m.save())
        #expect(m.saved?.protocolId == nil && m.saved?.estimatedBodyFat == nil && m.savedEntries.count == 2)
    }

    @Test("[RF-SAU-PROGRESSO-007] C04 Circunferências só com a cintura: as escondidas em Mais medidas também são indicadas")
    func incompleteCircumferences() async throws {
        let m = await assessment(World())
        m.choice = MeasureCatalog.circumferencesFull
        m.step = .values
        m.texts = ["circumference-waist": "90,5"]
        let view = AssessmentView(model: m)
        try screenButton(view, T.assessmentSave).tap()
        #expect(try screenTexts(view).filter { $0 == T.assessmentRequiredInProtocol }.count == 15)
        // Typing takes the marks and the offer away.
        m.texts["circumference-neck"] = "39,0"
        #expect(try !screenTexts(view).contains(T.assessmentSaveAsFree))
    }

    @Test("[RF-SAU-PROGRESSO-008] C04 Dependente: as dobras são oferecidas e salvas sem estimativa")
    func dependentSkinfolds() async throws {
        let w = World()
        let m = await assessment(w, member: FakeGoalsGateway.theo)
        let view = AssessmentView(model: m)
        #expect(try screenTexts(view).contains(T.assessmentProtocolSkinfold3))
        m.choice = MeasureCatalog.jp3Male
        await m.chooseProtocol()
        #expect(m.step == .values && !m.needsProfile)
        m.texts = ["skinfold-chest": "8,0", "skinfold-abdominal": "10,0", "skinfold-thigh": "12,0"]
        #expect(m.requestSave())
        #expect(await m.save())
        #expect(m.saved?.estimatedBodyFat == nil && m.savedEntries.count == 3)
    }
}
