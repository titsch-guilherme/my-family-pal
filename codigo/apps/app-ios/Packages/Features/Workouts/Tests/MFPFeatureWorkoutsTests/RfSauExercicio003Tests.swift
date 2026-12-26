import Foundation
import SwiftUI
import Testing
import ViewInspector
@testable import MFPFeatureWorkouts

@Suite struct RfSauExercicio003Tests {
    @Test("[RF-SAU-EXERCICIO-003] C01 Criar")
    func exercicio003Create() async throws {
        let w = await World()
        let e = try await w.uc.createCustomExercise(name: "Subida no caixote com mochila", primary: [.quadriceps], equipment: .other,
                                                    logType: .weightReps, createdBy: World.g)
        #expect(e.isFamily)
        let found = try await w.uc.search("caixote", filter: .init(), language: .ptBR, memberId: World.g)
        #expect(found.map(\.id) == [e.id])
        // Vale para a família toda: Marina também encontra.
        await w.gateway.setViewer(World.m)
        #expect(try await w.uc.search("caixote", filter: .init(), language: .enUS, memberId: World.m).map(\.id) == [e.id])
    }

    @Test("[RF-SAU-EXERCICIO-003] C02 Campos mínimos")
    func minimumFields() async throws {
        let w = await World()
        let before = try await w.gateway.exercises().count
        await #expect(throws: WorkoutsError.self) {
            _ = try await w.uc.createCustomExercise(name: "  ", primary: [], equipment: .other, logType: .reps, createdBy: World.g)
        }
        await #expect(throws: WorkoutsError.self) {
            _ = try await w.uc.createCustomExercise(name: "Subida", primary: [], equipment: .other, logType: nil, createdBy: World.g)
        }
        #expect(ExerciseRules.validate(name: "", logType: nil, primary: [], secondary: []) == [.nameRequired, .logTypeRequired])
        #expect(try await w.gateway.exercises().count == before)
    }

    @Test("[RF-SAU-EXERCICIO-003] C03 Sem grupo muscular")
    func withoutMuscles() async throws {
        let w = await World()
        let e = try await w.uc.createCustomExercise(name: "Corrida na areia", primary: [], equipment: .other, logType: .duration, createdBy: World.g)
        #expect(!e.hasMuscles)
        // Fica fora do mapa muscular do resumo.
        var s = try await w.start(nil)
        SessionRules.addExercise(&s, e, id: "x", history: [])
        SessionRules.logCurrentSet(&s, value: LoggedSet(durationSeconds: 60), at: w.clock.now)
        let summary = SessionSummary(s, endedAt: w.clock.now)
        #expect(summary.primary.isEmpty && summary.secondary.isEmpty)
    }

    @Test("[RF-SAU-EXERCICIO-003] C05 Exercício por tempo: a escolha diz como o tempo conta e vai com o exercício")
    func timed() async throws {
        let w = await World()
        let down = try await w.uc.createCustomExercise(name: "Cadeirinha na parede", primary: [.quadriceps], equipment: .other,
                                                       logType: RecordChoice.countdown.logType, stopwatch: RecordChoice.countdown.countsUp, createdBy: World.g)
        #expect(down.logType == .duration && !down.usesStopwatch)
        let up = try await w.uc.createCustomExercise(name: "Corrida na areia", primary: [], equipment: .other,
                                                     logType: RecordChoice.stopwatch.logType, stopwatch: RecordChoice.stopwatch.countsUp, createdBy: World.g)
        #expect(up.logType == .duration && up.usesStopwatch)
        #expect(WorkoutRules.newItem(id: "a", exercise: down).sets.count == 3)
        #expect(WorkoutRules.newItem(id: "b", exercise: up).sets == [SetTarget(durationSeconds: 1200)])
        // Each choice reads back from the exercise it makes, and one kept without the mode counts down (RN-SAU-EXERCICIO-010).
        for c in RecordChoice.allCases {
            #expect(RecordChoice(Exercise(id: "x", names: .init("X"), primary: [], equipment: .other, logType: c.logType, origin: .family, stopwatch: c.countsUp)) == c)
        }
        #expect(RecordChoice(Exercise(id: "x", names: .init("X"), primary: [], equipment: .other, logType: .duration, origin: .family)) == .countdown)
        #expect(RecordChoice(Exercise(id: "x", names: .init("X"), primary: [], equipment: .other, logType: .distanceDuration, origin: .family)) == .distanceDuration)
    }

    @Test("[RF-SAU-EXERCICIO-004] C01 trocar a contagem pelo cronômetro muda o exercício")
    func changesTheMode() async throws {
        let w = await World()
        let e = try await w.uc.createCustomExercise(name: "Cadeirinha", primary: [], equipment: .other, logType: .duration, stopwatch: false, createdBy: World.g)
        var draft = ExerciseDraft(e, language: .ptBR)
        #expect(draft.record == .countdown)
        draft.record = .stopwatch
        let changed = try await w.uc.updateCustomExercise(e, with: draft, viewer: w.viewer())
        #expect(changed.usesStopwatch && changed.logType == .duration)
        draft.record = .reps
        #expect(try await w.uc.updateCustomExercise(changed, with: draft, viewer: w.viewer()).stopwatch == nil)
    }

    @Test("[RF-SAU-EXERCICIO-003] C05 na tela: os cinco registros e a explicação de cada relógio")
    @MainActor func timedOnTheForm() throws {
        T.portuguese = true
        func texts(_ c: RecordChoice) throws -> [String] {
            try ExerciseForm(draft: .constant(ExerciseDraft(name: "Cadeirinha", record: c))).inspect().findAll(ViewType.Text.self).compactMap { try? $0.string() }
        }
        let countdown = try texts(.countdown)
        for name in ["Tempo com contagem regressiva", "Tempo com cronômetro", "Distância e tempo (cronômetro)", "Carga e repetições", "Só repetições"] {
            #expect(countdown.contains(name), "\(name)")
        }
        #expect(countdown.contains("O tempo é a meta: conta para baixo e avisa no fim, como a prancha."))
        #expect(try texts(.stopwatch).contains("O tempo é o resultado: conta para cima até você parar, como a corrida."))
        #expect(try !texts(.weightReps).contains { $0.hasPrefix("O tempo é") })
    }
}
