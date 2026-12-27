import Foundation
import Testing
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

    @Test("[RF-SAU-EXERCICIO-003] C05 Exercício por tempo: a escolha guarda o modo e decide as séries")
    func timedExercise() async throws {
        let w = await World()
        func create(_ name: String, _ c: LogChoice) async throws -> Exercise {
            try await w.uc.createCustomExercise(name: name, primary: [], equipment: .bodyweight, logType: c.logType,
                                                stopwatch: c.usesStopwatch, createdBy: World.g)
        }
        let countdown = try await create("Cadeirinha na parede", .countdown)
        #expect(countdown.logType == .duration && !countdown.usesStopwatch && LogChoice(countdown) == .countdown)
        #expect(TrainingDefaults.app.sets(of: countdown).map(\.durationSeconds) == [60, 60, 60])
        let stopwatch = try await create("Corrida na areia", .stopwatch)
        #expect(stopwatch.logType == .duration && stopwatch.usesStopwatch && LogChoice(stopwatch) == .stopwatch)
        #expect(TrainingDefaults.app.sets(of: stopwatch).map(\.durationSeconds) == [1_200])
        // A copy counts the same way.
        #expect(try await w.uc.duplicateAsFamily(stopwatch, language: .ptBR, createdBy: World.g).usesStopwatch)
        #expect(LogChoice.weightReps.usesStopwatch == nil && LogChoice.distance.usesStopwatch == true)
    }

    @Test("[RF-SAU-EXERCICIO-003] C05 Exercício por tempo: o modo vai no comando e volta nas leituras")
    func timerModeOnTheWire() throws {
        var e = Exercise(id: "x", names: .init("Cadeirinha"), primary: [], equipment: .bodyweight, logType: .duration, origin: .family, stopwatch: false)
        #expect(HTTPWorkoutsGateway.timerMode(e) == "countdown")
        e.stopwatch = true
        #expect(HTTPWorkoutsGateway.timerMode(e) == "stopwatch")
        e.logType = .reps
        #expect(HTTPWorkoutsGateway.timerMode(e) == nil)
        #expect(HTTPWorkoutsGateway.stopwatch("stopwatch") == true && HTTPWorkoutsGateway.stopwatch("countdown") == false)
        #expect(HTTPWorkoutsGateway.stopwatch(nil) == nil)
    }
}
