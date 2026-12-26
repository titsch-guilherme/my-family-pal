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

    private func start(_ w: World, _ option: String) async throws -> (AssessmentModel, AssessmentView) {
        let m = await assessment(w)
        let view = AssessmentView(model: m)
        try screenChoose(view, option)
        try screenButton(view, T.commonContinue).tap()
        await until { m.step == .values }
        return (m, view)
    }

    private func name(_ id: String) -> String { MeasureCatalog.bundled.measure(id)!.namePt }

    @Test("[RF-SAU-PROGRESSO-007] C01 Avaliação de 3 dobras: a tela pede as três com o como medir, e salva três registros de hoje")
    func skinfolds3() async throws {
        let w = World()
        let (m, view) = try await start(w, T.assessmentProtocolSkinfold3)
        let ids = ["skinfold-chest", "skinfold-abdominal", "skinfold-thigh"]
        let texts = try screenTexts(view)
        for id in ids {
            #expect(texts.contains(name(id)))
            #expect(texts.contains(try #require(MeasureCatalog.bundled.measure(id)?.howTo(portuguese: true))))
        }
        for (id, value) in zip(ids, ["12,0", "22,5", "15,0"]) { try screenType(view, name(id), value) }
        #expect(!m.requestSave() && m.step == .profile)  // an adult checks the health profile first (RF-SAU-PROGRESSO-008)
        try screenButton(view, T.assessmentCalcAndSave).tap()
        await until { m.step == .result }
        let entries = try await w.load().entries.filter { $0.assessmentId == m.saved?.assessmentId }
        #expect(entries.count == 3 && entries.allSatisfy { $0.date == World.today && ids.contains($0.measure.measureId ?? "") })
    }

    @Test("[RF-SAU-PROGRESSO-007] C02 Avaliação de 7 dobras: a tela pede as sete")
    func skinfolds7() async throws {
        let jp7 = try #require(MeasureCatalog.bundled.protocol(MeasureCatalog.jp7))
        let (_, view) = try await start(World(), jp7.name(portuguese: true))
        let texts = try screenTexts(view)
        #expect(jp7.measures.count == 7)
        for id in ["chest", "midaxillary", "triceps", "subscapular", "abdominal", "suprailiac", "thigh"] {
            #expect(texts.contains(name("skinfold-" + id)))
        }
    }

    @Test("[RF-SAU-PROGRESSO-007] C03 Circunferências: a tela pede as 16, dos dois lados")
    func circumferences() async throws {
        let full = try #require(MeasureCatalog.bundled.protocol(MeasureCatalog.circumferencesFull))
        let (m, view) = try await start(World(), full.name(portuguese: true))
        m.showMore = true
        let texts = try screenTexts(view)
        #expect(full.measures.count == 16)
        for id in full.measures { #expect(texts.contains(name(id)), "\(id)") }
        #expect(full.measures.filter { $0.hasSuffix("-right") }.count == full.measures.filter { $0.hasSuffix("-left") }.count)
    }

    @Test("[RF-SAU-PROGRESSO-007] C05 Medida fora do limite: 120 mm é recusado na tela, com a faixa das dobras")
    func outOfRange() async throws {
        let (_, view) = try await start(World(), T.assessmentProtocolSkinfold3)
        try screenType(view, name("skinfold-chest"), "120")
        #expect(try screenTexts(view).contains(T.assessmentRangeError(2, 80)))
        #expect(try screenButton(view, T.assessmentSave).isDisabled())
    }

    @Test("[RF-SAU-PROGRESSO-007] C06 Conta para os objetivos: a cintura da avaliação muda o andamento na tela do objetivo")
    func countsForGoals() async throws {
        let w = World()
        let m = await assessment(w)
        m.choice = AssessmentModel.free
        m.step = .values
        let view = AssessmentView(model: m)
        try screenButton(view, GFmt.longName(.catalog("circumference-waist"))).tap()
        try screenType(view, name("circumference-waist"), "92")
        #expect(m.requestSave())
        #expect(await m.save())
        let p = ProgressModel(useCases: w.useCases, session: GoalsSession(), subject: .goal(FakeGoalsGateway.waistGoal))
        await p.refresh()
        #expect(p.goal?.currentValue == 92)
        #expect(try screenTexts(ProgressDetailView(model: p, sectionNav: AnyView(EmptyView()))).contains { $0.hasPrefix("92,0") })
    }

    @Test("[RF-SAU-PROGRESSO-008] C01 Estimativa a partir de 3 dobras: 14,9% na tela do resultado, para um homem de 30 anos")
    func estimate() async throws {
        let (m, view) = try await start(World(), T.assessmentProtocolSkinfold3)
        m.texts = ["skinfold-chest": "12,0", "skinfold-abdominal": "22,5", "skinfold-thigh": "15,0"]
        #expect(!m.requestSave())
        m.sex = .male
        m.birthDate = Day(1996, 3, 14)
        try screenButton(view, T.assessmentCalcAndSave).tap()
        await until { m.step == .result }
        let texts = try screenTexts(view)
        #expect(texts.contains("14,9%"))
        // RF-SAU-PROGRESSO-008 C05: the row of the entry says it is estimated.
        #expect(texts.contains { $0.contains(T.progressEstimatedFromSkinfolds) })
    }

    @Test("[RF-SAU-PROGRESSO-008] C02 Falta sexo ou data de nascimento: a tela pergunta, explica, e sem resposta salva só as dobras")
    func askedProfile() async throws {
        let (m, view) = try await start(World(), T.assessmentProtocolSkinfold3)
        m.texts = ["skinfold-chest": "12,0", "skinfold-abdominal": "22,5", "skinfold-thigh": "15,0"]
        #expect(!m.requestSave())
        let texts = try screenTexts(view)
        #expect(texts.contains(T.assessmentProfileBanner) && texts.contains(T.assessmentSex) && texts.contains(T.assessmentBirthDate))
        #expect(m.sex == nil && m.birthDate == nil)
        try screenButton(view, T.assessmentCalcAndSave).tap()
        await until { m.step == .result }
        #expect(m.saved?.estimatedBodyFat == nil && m.savedEntries.count == 3)
    }

    @Test("[RF-SAU-PROGRESSO-008] C03 Perfil de saúde já preenchido: a tela mostra os dois, e a mudança fica no perfil")
    func filledProfile() async throws {
        let w = World()
        try await w.gateway.updateHealthProfile(FakeGoalsGateway.familyId, memberId: FakeGoalsGateway.guilherme,
                                                HealthProfileChange(sex: .some(.male), birthDate: .some(Day(1996, 3, 14))))
        let (m, view) = try await start(w, T.assessmentProtocolSkinfold3)
        m.texts = ["skinfold-chest": "12,0", "skinfold-abdominal": "22,5", "skinfold-thigh": "15,0"]
        #expect(!m.requestSave())
        #expect(m.sex == .male && m.birthDate == Day(1996, 3, 14))
        #expect(try view.inspect().findAll(ViewType.Text.self).contains { try $0.string().contains("1996") })
        m.birthDate = Day(1986, 3, 14)
        try screenButton(view, T.assessmentCalcAndSave).tap()
        await until { m.step == .result }
        #expect(try await w.useCases.healthProfile(try await w.load())?.birthDate == Day(1986, 3, 14))
    }

    @Test("[RF-SAU-PROGRESSO-008] C05 Sempre estimado: nas Medidas e no resultado, o valor vem com a palavra estimado")
    func alwaysEstimated() async throws {
        let m = MeasuresModel(useCases: World().useCases, session: GoalsSession())
        await m.refresh()
        let texts = try screenTexts(MeasuresView(model: m, sectionNav: AnyView(EmptyView())))
        #expect(texts.contains(T.progressEstimatedValue("14,9%")))
        #expect(!texts.contains("14,9%"))
        #expect(T.assessmentResultNote(3).contains("não um diagnóstico"))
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

    @Test("[RF-SAU-PROGRESSO-007] C04 Data futura depois da recusa: a avaliação livre deixa de ser oferecida, porque não daria para salvar")
    func futureDateAfterTheRefusal() async throws {
        let m = await assessment(World())
        m.choice = MeasureCatalog.jp3Male
        m.step = .values
        m.texts = ["skinfold-chest": "12,0", "skinfold-abdominal": "22,5"]
        let view = AssessmentView(model: m)
        #expect(!m.requestSave())
        #expect(try screenTexts(view).contains(T.assessmentSaveAsFree))
        m.date = World.today.adding(days: 1)
        #expect(try !screenTexts(view).contains(T.assessmentSaveAsFree))
        #expect(try screenButton(view, T.assessmentSave).isDisabled())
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
