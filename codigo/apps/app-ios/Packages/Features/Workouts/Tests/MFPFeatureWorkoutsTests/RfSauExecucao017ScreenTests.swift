import Foundation
import MFPContracts
import MFPNetworking
import SwiftUI
import Testing
import ViewInspector
@testable import MFPFeatureWorkouts
@testable import MFPFeatureWorkoutsFakes

// RF-SAU-EXECUCAO-017, mocked layer (DEC-261, DEC-291): the summary of a workout already saved, over the in-memory gateway,
// read and tapped with ViewInspector.
@MainActor @Suite(.serialized) struct RfSauExecucao017ScreenTests {
    init() { T.portuguese = true }

    private let swap = SavedChanges(swaps: [.init(from: "Remada curvada", to: "Remada sentada no cabo")], loadsDiffer: true)

    private func finished(_ w: World, _ workout: String? = "w-pull1", member: String = World.g) async throws -> WorkoutSession {
        var s = try await w.start(workout, member: member)
        if workout == nil { SessionRules.addExercise(&s, ex("incline-dumbbell-press"), id: "x1", history: []) }
        for i in s.exercises[0].sets.indices {
            _ = SessionRules.logSet(&s, exercise: 0, set: i, value: LoggedSet(loadKg: 20, reps: 10), at: w.clock.now)
        }
        s.endedAt = s.startedAt.addingTimeInterval(58 * 60)
        return s
    }

    private func open(_ w: World, _ saved: SavedSession) async -> SavedSummaryModel {
        await w.gateway.addSaved(saved)
        let flow = WorkoutsFlow(memberId: World.g)
        flow.freeWorkoutName = "Treino livre"
        let m = SavedSummaryModel(sessionId: saved.id, useCases: w.uc, flow: flow)
        await m.load()
        return m
    }

    private func view(_ m: SavedSummaryModel) -> SavedSummaryView { SavedSummaryView(model: m, onBack: {}) }

    private func texts(_ m: SavedSummaryModel) throws -> [String] {
        try view(m).inspect().findAll(ViewType.Text.self).compactMap { try? $0.string() }
    }

    private func button(_ m: SavedSummaryModel, _ label: String) throws -> InspectableView<ViewType.Button> {
        try view(m).inspect().find(ViewType.Button.self, where: { b in
            b.findAll(ViewType.Text.self).contains { (try? $0.string()) == label }
        })
    }

    private func until(_ done: () async -> Bool) async {
        for _ in 0..<400 where !(await done()) { try? await Task.sleep(for: .milliseconds(5)) }
    }

    @Test("[RF-SAU-EXECUCAO-017] C01 Abrir o resumo do treino salvo")
    func opens() async throws {
        let w = await World()
        let m = await open(w, savedSession(of: try await finished(w), workoutName: "Puxar 1", changes: swap))
        let all = try texts(m)
        for label in [T.summaryDuration, T.summaryVolume, T.summarySets, T.summaryRecords, "58 min"] { #expect(all.contains(label), "\(label)") }
        let first = try #require(m.state.value?.saved.summary.exercises.first)
        #expect(all.contains { $0.contains(first.exercise.exercise.name(.ptBR)) })
        // Read only: nothing to save, discard or correct.
        #expect(!all.contains(T.summarySave))
        #expect(throws: (any Error).self) { try button(m, "20 kg × 10") }
        #expect(try view(m).inspect().findAll(ViewType.Button.self).allSatisfy { (try? $0.accessibilityLabel().string()) != T.summaryDiscardWorkout })
    }

    @Test("[RF-SAU-EXECUCAO-017][RF-SAU-EXECUCAO-006] 017 C01 e 006 C02: a nota do treino, só para leitura; sem nota, nada no lugar")
    func note() async throws {
        let w = await World()
        let written = "Dormi mal, o ombro incomodou na remada."
        let session = try await finished(w)
        let m = await open(w, savedSession(of: session, workoutName: "Puxar 1", changes: swap, note: written))
        let all = try texts(m)
        #expect(all.contains(T.summaryNoteLabel) && all.contains(written))
        #expect(try view(m).inspect().findAll(ViewType.TextField.self).isEmpty)
        // It stays after the changes go to the workout.
        m.updateWorkout = true
        await m.take()
        #expect(try texts(m).contains(written))
        let without = await open(w, savedSession(of: session, id: "s-plain", workoutName: "Puxar 1", changes: swap))
        #expect(!(try texts(without)).contains(T.summaryNoteLabel))
    }

    @Test("[RF-SAU-EXECUCAO-017] C01 a nota vem do serviço; em branco ou ausente, não há nota",
          arguments: [(#","note":"Dormi mal""#, "Dormi mal"), (#","note":"  ""#, nil), ("", nil)] as [(String, String?)])
    func noteFromService(extra: String, note: String?) throws {
        let body = #"{"sessionId":"s-9","memberId":"m-1","performedAt":"2026-12-08T12:50:00Z","durationMinutes":40,"setCount":0,"volumeKg":0,"musclesPrimary":[],"musclesSecondary":[],"records":[],"exercises":[]\#(extra)}"#
        let d = try JSONDecoder().decode(WorkoutSessionSummaryResponse.self, from: Data(body.utf8))
        #expect(try HTTPWorkoutsGateway.savedSession(d, library: []).note == note)
    }

    @Test("[RF-SAU-EXECUCAO-017] C02 Levar as mudanças para o treino")
    func takesChanges() async throws {
        let w = await World()
        let m = await open(w, savedSession(of: try await finished(w), workoutName: "Puxar 1", changes: swap))
        #expect(try texts(m).contains(T.summaryUpdateWorkoutHelp("Remada curvada", "Remada sentada no cabo", "Puxar 1")))
        m.updateWorkout = true
        try button(m, T.summaryUpdateAction).tap()
        await until { m.settled }
        #expect(await w.gateway.taken["s-saved"] == SaveOptions(updateWorkout: true))
        #expect(m.notice == .updated)
        let after = try texts(m)
        #expect(after.contains(T.summaryWorkoutUpdated))
        #expect(!after.contains(T.summaryBringToWorkout) && !after.contains(T.summaryUpdateAction))
    }

    @Test("[RF-SAU-EXECUCAO-017] C03 Usar as cargas de hoje")
    func takesLoads() async throws {
        let w = await World()
        let m = await open(w, savedSession(of: try await finished(w), workoutName: "Puxar 1", changes: swap))
        m.useTodayLoads = true
        try button(m, T.summaryUpdateAction).tap()
        await until { m.settled }
        #expect(await w.gateway.taken["s-saved"] == SaveOptions(useTodayLoads: true))
    }

    @Test("[RF-SAU-EXECUCAO-017] C04 Nenhuma opção marcada")
    func nothingChecked() async throws {
        let w = await World()
        let m = await open(w, savedSession(of: try await finished(w), workoutName: "Puxar 1", changes: swap))
        #expect(!m.updateWorkout && !m.useTodayLoads)
        let all = try texts(m)
        #expect(all.contains(T.summaryUpdateWorkout) && all.contains(T.summaryUseTodayWeights))
        #expect(!m.canTake)
        #expect(try button(m, T.summaryUpdateAction).isDisabled())
        await m.take()
        #expect(await w.gateway.taken.isEmpty)
        m.useTodayLoads = true
        #expect(m.canTake)
    }

    @Test("[RF-SAU-EXECUCAO-017] C05 Nada a levar")
    func nothingToTake() async throws {
        let w = await World()
        let m = await open(w, savedSession(of: try await finished(w), workoutName: "Puxar 1"))
        #expect(!m.offered)
        let all = try texts(m)
        #expect(!all.contains(T.summaryBringToWorkout) && !all.contains(T.summaryUpdateAction))
    }

    @Test("[RF-SAU-EXECUCAO-017] C06 O treino mudou depois que a sessão começou")
    func changedLater() async throws {
        let w = await World()
        let saved = savedSession(of: try await finished(w), workoutName: "Puxar 1", changes: swap)
        // The edit arrives with the summary already open.
        let m = await open(w, saved)
        m.updateWorkout = true
        await w.gateway.editWorkoutAfter(sessionId: saved.id)
        try button(m, T.summaryUpdateAction).tap()
        await until { m.settled }
        #expect(await w.gateway.taken.isEmpty)
        #expect(m.notice == .workoutChanged)
        #expect(try texts(m).contains(T.summaryWorkoutChanged))
        // Opened after the edit: no options.
        let later = SavedSummaryModel(sessionId: saved.id, useCases: w.uc, flow: WorkoutsFlow())
        await later.load()
        #expect(!later.offered)
    }

    @Test("[RF-SAU-EXECUCAO-017] C02 O plano relê até mostrar o que foi levado, com a leitura do serviço atrasada (DIV-2302)")
    func planCatchesUp() async throws {
        let w = await World()
        let m = await open(w, savedSession(of: try await finished(w), workoutName: "Puxar 1", changes: SavedChanges(other: true)))
        let training = TrainingModel(useCases: w.uc, flow: m.flow)
        m.flow.memberId = World.g
        await training.refresh()
        m.updateWorkout = true
        await m.take()
        #expect(m.notice == .updated)
        // O serviço já mudou o treino, e a próxima leitura ainda traz o antigo.
        await w.gateway.lagReads(1)
        var changed = await w.workout("w-pull1")
        changed.items.removeLast()
        _ = try await w.gateway.saveWorkout(changed)
        await training.refresh()
        let shown = { training.data?.workouts.first { $0.id == "w-pull1" }?.items.count }
        await until { shown() == changed.items.count }
        #expect(shown() == changed.items.count)
    }

    @Test("[RF-SAU-EXECUCAO-017] C07 Treino livre: o pedido repetido leva a mesma chave")
    func freeWorkout() async throws {
        let w = await World()
        let m = await open(w, savedSession(of: try await finished(w, nil), workoutName: nil, canSaveAsWorkout: true))
        #expect(m.newWorkoutName == "Treino livre" && !m.canTake)
        m.saveAsNew = true
        m.newWorkoutName = "  "
        #expect(!m.canTake)
        m.newWorkoutName = "Peito rápido"
        await w.gateway.setOffline(true)
        await m.take()
        #expect(m.notice == .failed && m.offered)
        await w.gateway.setOffline(false)
        try button(m, T.summarySaveNewAction).tap()
        await until { m.settled }
        #expect(await w.gateway.taken["s-saved"] == SaveOptions(newWorkoutName: "Peito rápido"))
        let keys = await w.gateway.takeKeys
        #expect(keys.count == 2 && Set(keys).count == 1)
    }

    @Test("[RF-SAU-EXECUCAO-017] C08 Resumo de um dependente")
    func dependent() async throws {
        let w = await World()
        let m = await open(w, savedSession(of: try await finished(w, nil, member: World.t), id: "s-theo", workoutName: "Treino do Theo", changes: swap))
        #expect(m.state.value?.saved.memberId == World.t)
        m.useTodayLoads = true
        await m.take()
        #expect(await w.gateway.taken["s-theo"] == SaveOptions(useTodayLoads: true))
    }

    @Test("[RF-SAU-EXECUCAO-017] Sem rede ao abrir: erro com Tentar de novo")
    func offline() async throws {
        let w = await World()
        await w.gateway.addSaved(savedSession(of: try await finished(w), workoutName: "Puxar 1"))
        await w.gateway.setOffline(true)
        let m = SavedSummaryModel(sessionId: "s-saved", useCases: w.uc, flow: WorkoutsFlow())
        await m.load()
        await w.gateway.setOffline(false)
        try button(m, T.commonRetry).tap()
        await until { m.state.value != nil }
        #expect(m.state.value != nil)
    }

    // MARK: HTTP

    private static let body = """
    {"sessionId":"s-1","memberId":"m-guilherme","workoutName":"Puxar 1","performedAt":"2026-12-08T10:00:00Z","durationMinutes":58,"setCount":2,"volumeKg":1000,
     "musclesPrimary":["back"],"musclesSecondary":["biceps"],"records":[{"exerciseId":"gone","exerciseName":"Remada nova","kind":"max_load","value":50,"unit":"kg"}],
     "exercises":[{"exerciseId":"gone","exerciseName":"Remada nova","sets":[
       {"setIndex":1,"reps":8,"loadKg":50,"completedAt":"2026-12-08T10:10:00Z"},{"setIndex":0,"reps":10,"loadKg":45,"completedAt":"2026-12-08T10:05:00Z"},{"setIndex":2,"reps":8,"loadKg":60}]}],
     "note":null,"workoutChanges":{"swaps":[{"from":"Remada velha","to":"Remada nova"}],"rests":[],"supersets":[],"other":false,"loadsDiffer":true}}
    """

    @Test("[RF-SAU-EXECUCAO-017] C01 a resposta do serviço vira o resumo, com a marca de recorde na série certa")
    func decodes() async throws {
        let t = HTTPWorkoutsGatewayContractTests.RoutedTransport(HTTPWorkoutsGatewayContractTests.routes().merging(["/GetWorkoutSessionSummary": Self.body]) { $1 })
        let gw = HTTPWorkoutsGateway(client: APIClient(baseURL: URL(string: "https://api.example.test")!, transport: t))
        let s = try await gw.savedSession(id: "s-1")
        #expect(s.workoutName == "Puxar 1" && s.summary.durationMinutes == 58 && s.summary.volumeKg == 1000 && s.summary.records == 1)
        let row = try #require(s.summary.exercises.first)
        #expect(row.exercise.exercise.name(.ptBR) == "Remada nova")
        #expect(row.exercise.sets.map(\.record) == [false, true, false])
        #expect(row.exercise.swappedFrom?.name(.ptBR) == "Remada velha")
        #expect(s.changes?.loadsDiffer == true && !s.canSaveAsWorkout)
        #expect(s.changes?.added == [] && s.changes?.sets == [] && s.changes?.undone == [] && s.changes?.reordered == false,
                "a resposta anterior aos campos novos continua valendo")
    }

    @Test("[RF-SAU-EXECUCAO-017] C09 O treino já salvo diz cada mudança: acrescentado, séries, superset desfeito e ordem (SAU-P-44)")
    func everyChange() async throws {
        let body = Self.body.replacingOccurrences(of: #""supersets":[],"other":false"#, with: #"""
        "supersets":[["Rosca direta","Tríceps na corda"]],"added":["Barra fixa"],"setCounts":[{"exerciseName":"Remada nova","setCount":4}],
        "supersetsUndone":[["Pullover com halter","Remada curvada com barra"]],"reordered":true,"other":true
        """#)
        let t = HTTPWorkoutsGatewayContractTests.RoutedTransport(HTTPWorkoutsGatewayContractTests.routes().merging(["/GetWorkoutSessionSummary": body]) { $1 })
        let gw = HTTPWorkoutsGateway(client: APIClient(baseURL: URL(string: "https://api.example.test")!, transport: t))
        let c = try #require(try await gw.savedSession(id: "s-1").changes)
        #expect(c == SavedChanges(swaps: [.init(from: "Remada velha", to: "Remada nova")], added: ["Barra fixa"], sets: [.init(exercise: "Remada nova", count: 4)],
                                  supersets: [["Rosca direta", "Tríceps na corda"]], undone: [["Pullover com halter", "Remada curvada com barra"]],
                                  reordered: true, other: true, loadsDiffer: true))
        let lines = try #require(SavedSummaryView.lines(c, workoutName: "Puxar 1")).split(separator: "\n").map(String.init)
        #expect(lines.count == 6)
        #expect(lines.contains(T.summaryChangeAdded("Barra fixa", "Puxar 1")) && lines.contains(T.summaryChangeOrder))
        #expect(lines.contains(T.summaryChangeSupersetUndone(Fmt.list(["Pullover com halter", "Remada curvada com barra"]))))
    }
}
