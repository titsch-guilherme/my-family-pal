import Foundation
import MFPNavigation
import SwiftUI
import Testing
import ViewInspector
@testable import MFPFeatureFamily
import MFPFeatureFamilyFakes

// RF-SAU-TREINO-019, reading and changing the defaults: in Preferências (the adult's own) and in the dependent's profile
// (the guardian). What a new exercise takes from them is in the Workouts package, same file name.

private struct NoNavigation: Navigator {
    func go(to route: Route) {}
}

@MainActor private func texts(_ view: some View) throws -> [String] {
    try view.inspect().findAll(ViewType.Text.self).map { try $0.string().replacingOccurrences(of: "\u{00A0}", with: " ") }
}

@MainActor private func typed(_ model: TrainingDefaultsModel) -> [String] { TrainingField.allCases.map { model.draft?[$0] ?? "-" } }

@MainActor @Suite(.serialized) struct RfSauTreino019Tests {
    init() { T.portuguese = true }

    private let mine = TrainingDefaults(sets: 4, reps: 10, durationSeconds: 45, restSeconds: 120)
    private static let network = "Não foi possível concluir. Verifique a conexão e tente de novo."

    /// Preferências as the person opens it, after the reads.
    private func preferences(_ w: World) async -> (PreferencesModel, PreferencesView) {
        let model = PreferencesModel(useCases: w.useCases, env: nil)
        await model.load()
        return (model, PreferencesView(model: model, preferences: MemberPreferencesStore(), navigator: NoNavigation(), systemLanguage: .portuguese))
    }

    @Test("[RF-SAU-TREINO-019] C01 Mudar os padrões: os quatro valores são salvos juntos e a linha mostra o resumo")
    func change() async throws {
        let w = World()
        let (model, view) = await preferences(w)
        #expect(try texts(view).contains("3 × 12 · 3 × 60 s por tempo · descanso 1:30"))
        let training = try #require(model.training)
        training.open()
        let sheet = TrainingDefaultsSheet(model: training, onClose: {})
        #expect(try texts(sheet).contains("Valem para os exercícios que entrarem nos seus treinos daqui em diante. Os que já estão nos treinos não mudam."))
        #expect(typed(training) == ["3", "12", "60", "1:30"])
        for (field, value) in [(TrainingField.sets, "4"), (.reps, "10"), (.duration, "45"), (.rest, "2:00")] { training.type(field, value) }
        #expect(await training.save())
        #expect(await w.gateway.trainingDefaults == ["m-guilherme": mine])
        #expect(try texts(view).contains("4 × 10 · 4 × 45 s por tempo · descanso 2:00"))
    }

    @Test("[RF-SAU-TREINO-019] C01 o que foi digitado fica quando salvar falha, e a folha diz por quê")
    func saveFails() async throws {
        let w = World()
        let training = try #require(await preferences(w).0.training)
        training.open()
        training.type(.sets, "4")
        await w.gateway.setTrainingDown(true)
        #expect(await training.save() == false)
        #expect(try texts(TrainingDefaultsSheet(model: training, onClose: {})).contains(Self.network))
        #expect(typed(training).first == "4")
        #expect(training.meta == "3 × 12 · 3 × 60 s por tempo · descanso 1:30")
        await w.gateway.setTrainingDown(false)
        #expect(await training.save())
        #expect(await w.gateway.trainingDefaults["m-guilherme"]?.sets == 4)
    }

    @Test("[RF-SAU-TREINO-019] C01 a folha que não conseguiu ler os padrões não mostra valores: oferece tentar de novo")
    func loadFails() async throws {
        let w = World()
        await w.gateway.seedTrainingDefaults("m-guilherme", mine)
        await w.gateway.setTrainingDown(true)
        let training = try #require(await preferences(w).0.training)
        let drawn = try texts(TrainingDefaultsSheet(model: training, onClose: {}))
        #expect(drawn.contains(Self.network) && drawn.contains("Tentar de novo"))
        #expect(!drawn.contains("Séries") && !drawn.contains("Salvar"))
        await w.gateway.setTrainingDown(false)
        await training.load()
        #expect(typed(training) == ["4", "10", "45", "2:00"])
    }

    @Test("[RF-SAU-TREINO-019] C05 Responsável define os do dependente, e os dele não mudam")
    func dependent() async throws {
        let w = World()
        let member = await w.loaded("m-lia1")
        let drawn = try texts(MemberView(model: member, navigator: NoNavigation()))
        let workouts = try #require(drawn.firstIndex(of: "Treinos"))
        #expect(drawn.firstIndex(of: "Padrões de treino") == workouts + 1)
        let training = try #require(member.trainingDefaults())
        await training.load()
        #expect(try texts(TrainingDefaultsSheet(model: training, onClose: {}))
            .contains("Valem para os exercícios que entrarem nos treinos de Lia daqui em diante. Os que já estão nos treinos não mudam."))
        training.type(.sets, "2")
        #expect(await training.save())
        #expect(await w.gateway.trainingDefaults == ["m-lia1": TrainingDefaults(sets: 2, reps: 12, durationSeconds: 60, restSeconds: 90)])
    }

    @Test("[RF-SAU-TREINO-019] C05 o dependente com conta vinculada também é com o responsável")
    func linkedDependent() async throws {
        let w = World()
        await w.gateway.linkAccount(memberId: "m-lia1", userId: "u-pedro")
        #expect(try texts(MemberView(model: await w.loaded("m-lia1"), navigator: NoNavigation())).contains("Padrões de treino"))
    }

    @Test("[RF-SAU-TREINO-019] C06 Valor fora do limite: o campo diz o limite e nenhum padrão muda")
    func outOfLimit() async throws {
        let w = World()
        let training = try #require(await preferences(w).0.training)
        let sheet = TrainingDefaultsSheet(model: training, onClose: {})
        training.type(.sets, "25")
        training.type(.reps, "10")
        #expect(try !texts(sheet).contains("Use de 1 a 20 séries."))
        #expect(await training.save() == false)
        let drawn = try texts(sheet)
        #expect(drawn.contains("Use de 1 a 20 séries.") && !drawn.contains("Use de 1 a 200 repetições."))
        #expect(await w.gateway.trainingDefaults.isEmpty)
        training.type(.sets, "20")
        #expect(try !texts(sheet).contains("Use de 1 a 20 séries."))
    }

    @Test("[RF-SAU-TREINO-019] C06 os limites dos quatro valores")
    func limits() {
        let valid: [(TrainingField, [String])] = [(.sets, ["1", "20"]), (.reps, ["1", "200"]), (.duration, ["5", "7200"]),
                                                  (.rest, ["0:00", "10:00", "0", "1,5", "1.5"])]
        let invalid: [(TrainingField, [String])] = [(.sets, ["0", "21", "", "2,5", "x", "99999999999999999999"]), (.reps, ["0", "201"]),
                                                    (.duration, ["4", "7201"]), (.rest, ["10:01", "1:75", "90", "-1", "", ":30", "1:2:3"])]
        for (field, texts) in valid { for text in texts { #expect(field.value(of: text) != nil, "\(field) \"\(text)\"") } }
        for (field, texts) in invalid { for text in texts { #expect(field.value(of: text) == nil, "\(field) \"\(text)\"") } }
        #expect(TrainingField.rest.value(of: "1,5") == 90)
        #expect(TrainingDraft(sets: "4", reps: "10", duration: "45", rest: "11:00").defaults == nil)
        #expect(TrainingDraft(sets: "4", reps: "10", duration: "45", rest: "2:00").defaults == mine)
    }

    @Test("[RF-SAU-TREINO-019] C07 Outro adulto não muda os padrões: não há \"Padrões de treino\" no perfil dele")
    func otherAdult() async throws {
        let w = World()
        let marina = await w.loaded("m-marina1")
        #expect(try !texts(MemberView(model: marina, navigator: NoNavigation())).contains("Padrões de treino"))
        #expect(marina.trainingDefaults() == nil)
        await #expect(throws: FamilyError(.forbidden, "own-training-defaults-only")) {
            try await w.gateway.setTrainingDefaults("f-1", memberId: "m-marina1", mine)
        }
        #expect(await w.gateway.trainingDefaults.isEmpty)
    }

    @Test("[RF-SAU-TREINO-019] C07 o dependente com conta não vê os padrões: quem muda é o responsável")
    func dependentPreferences() async throws {
        let (model, view) = await preferences(World(FakeFamilyGateway.personaDependente))
        #expect(model.dependent && model.training == nil)
        #expect(try !texts(view).contains("Padrões de treino"))
    }
}
