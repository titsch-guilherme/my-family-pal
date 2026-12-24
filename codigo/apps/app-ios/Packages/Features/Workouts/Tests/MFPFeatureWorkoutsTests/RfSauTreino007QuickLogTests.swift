import Foundation
import MFPDesignSystem
import SwiftUI
import Testing
import ViewInspector
@testable import MFPFeatureWorkouts
@testable import MFPFeatureWorkoutsFakes

/// RF-SAU-TREINO-007 C04 to C06: "Registrar como feito", without the guided session (TRE-02). Now is 8 December 2026, 8:14.
@MainActor @Suite(.serialized) struct RfSauTreino007QuickLogTests {
    init() {
        T.portuguese = true
        Fmt.timeZone = FakeWorkoutsGateway.calendar.timeZone
    }

    private func day(_ w: World, _ position: Int = 2, member: String = World.g) async -> TrainingModel {
        let m = TrainingModel(useCases: w.uc, flow: WorkoutsFlow(memberId: member))
        await m.refresh()
        m.tab = .day(position)
        return m
    }

    private func view(_ m: TrainingModel) -> TrainingView { TrainingView(model: m, sectionNav: AnyView(EmptyView())) }
    private func texts(_ v: TrainingView) throws -> [String] {
        try v.inspect().findAll(ViewType.Text.self).compactMap { try? $0.string() }
    }
    private func tap(_ v: TrainingView, _ label: String) throws {
        try v.inspect().find(ViewType.Button.self, where: { b in
            b.findAll(ViewType.Text.self).contains { (try? $0.string()) == label }
        }).tap()
    }
    private func until(_ done: () async -> Bool) async {
        for _ in 0..<400 where !(await done()) { try? await Task.sleep(for: .milliseconds(5)) }
    }

    @Test("[RF-SAU-TREINO-007] C04 Registro rápido sem a execução")
    func quickLog() async throws {
        let w = await World()
        let m = await day(w)
        m.sheet = .workoutActions
        m.openLogDone()
        let form = try #require(m.logDone)
        #expect(m.sheet == .logDone && form.time == "08:14" && form.minutes == "62" && !form.changed)
        await m.saveLogDone()
        let log = try #require(await w.gateway.quickLogs.first)
        #expect(log == QuickLog(sessionId: form.sessionId, memberId: World.g, workoutId: "w-legs1", performedAt: at(12, 8, 8, 14), durationMinutes: 62))
        #expect(m.sheet == nil)
        // Dia 4 is a rest day, so the plan goes on to Dia 5.
        #expect(m.flow.flash == .logged(name: "Pernas 1", at: at(12, 8, 8, 14), nextDay: 5))
        #expect(m.selectedDay?.workout?.lastSessionAt == at(12, 8, 8, 14))
        #expect(m.data?.next?.position == 4)
    }

    @Test("[RF-SAU-TREINO-007] C04 Recusado, a folha fica com o que foi digitado e o envio repetido usa o mesmo id")
    func refused() async throws {
        let w = await World()
        let m = await day(w)
        m.openLogDone()
        m.logDone?.minutes = "40"
        await w.gateway.setOffline(true)
        await m.saveLogDone()
        await m.saveLogDone()
        #expect(m.sheet == .logDone)
        #expect(m.logDone?.failed == true && m.logDone?.saving == false && m.logDone?.minutes == "40")
        let tries = await w.gateway.quickLogTries
        #expect(tries.count == 2 && Set(tries.map(\.sessionId)).count == 1)
        #expect(try texts(view(m)).contains("Não foi possível registrar o treino. Tente de novo."))
    }

    @Test("[RF-SAU-TREINO-007] C05 Registro rápido de um dia anterior")
    func earlierDay() async throws {
        let w = await World()
        let m = await day(w)
        m.openLogDone()
        m.logDone?.day = at(12, 7)
        m.logDone?.time = "18:00"
        #expect(m.logDone?.changed == true)
        #expect(try texts(view(m)).contains { $0.hasPrefix("Ontem · ") })
        await m.saveLogDone()
        #expect(await w.gateway.quickLogs.map(\.performedAt) == [at(12, 7, 18, 0)])
        #expect(Fmt.lastDone(m.selectedDay?.workout?.lastSessionAt, now: w.clock.now) == "ontem")
    }

    @Test("[RF-SAU-TREINO-007] C05 A data não aceita o futuro nem mais de 30 dias atrás")
    func limits() async throws {
        let w = await World()
        let m = await day(w)
        // Each one alone keeps the sheet open and sends nothing.
        let wrong: [(inout LogDoneForm) -> Void] = [
            { $0.day = at(12, 9) }, { $0.day = at(11, 7) }, { $0.time = "08:15" }, { $0.time = "25:00" }, { $0.time = "" },
            { $0.minutes = "0" }, { $0.minutes = "601" },
        ]
        for change in wrong {
            m.openLogDone()
            var form = try #require(m.logDone)
            change(&form)
            m.logDone = form
            await m.saveLogDone()
            #expect(m.sheet == .logDone && m.logDone?.tried == true)
        }
        #expect(await w.gateway.quickLogTries.isEmpty)
        // The use case holds the same limits: 30 days back is the last one taken.
        let workout = await w.workout("w-legs1"), g = try await w.member(World.g), viewer = try await w.viewer()
        for moment in [at(11, 7, 23, 59), at(12, 8, 8, 15)] {
            await #expect(throws: WorkoutsError.self) {
                try await w.uc.logDone(workout, sessionId: "s-x", at: moment, minutes: 10, member: g, viewer: viewer, calendar: Fmt.calendar)
            }
        }
        try await w.uc.logDone(workout, sessionId: "s-ok", at: at(11, 8, 0, 0), minutes: nil, member: g, viewer: viewer, calendar: Fmt.calendar)
        #expect(await w.gateway.quickLogs.map(\.sessionId) == ["s-ok"])
    }

    @Test("[RF-SAU-TREINO-007] C03 O dependente com conta registra o próprio treino")
    func dependent() async throws {
        let w = await World(withLia: true)
        await w.gateway.setViewer(World.lia)
        let lia = try await w.member(World.lia), viewer = try await w.viewer()
        let own = try await w.uc.createWorkout(name: "Meu treino", items: [WorkoutRules.newItem(id: "a", exercise: ex("push-up"))], for: lia, viewer: viewer)
        try await w.uc.logDone(own, sessionId: "s-lia", at: at(12, 8, 8, 0), minutes: 30, member: lia, viewer: viewer, calendar: Fmt.calendar)
        #expect(await w.gateway.quickLogs.map(\.memberId) == [World.lia])
        let g = try await w.member(World.g), other = await w.workout("w-legs1")
        await #expect(throws: WorkoutsError(.forbidden)) {
            try await w.uc.logDone(other, sessionId: "s-x", at: at(12, 8, 8, 0), minutes: 30, member: g, viewer: viewer, calendar: Fmt.calendar)
        }
    }

    @Test("[RF-SAU-TREINO-007] C04 Registro rápido na tela")
    func onScreen() async throws {
        let w = await World()
        let m = await day(w)
        m.sheet = .workoutActions
        let v = view(m)
        #expect(try texts(v).contains("Sem passar pela execução"))
        try tap(v, "Registrar como feito")
        let shown = try texts(v)
        #expect(shown.contains("Pernas 1 · sem as séries. O Dia 3 conta como feito, e o próximo passa a ser o Dia 5."))
        #expect(shown.contains("Hoje · 8 dez 2026"))
        try tap(v, "Registrar")
        await until { m.sheet == nil }
        #expect(await w.gateway.quickLogs.map(\.workoutId) == ["w-legs1"])
        // The notice, on the screen it comes back to.
        #expect(try texts(view(m)).contains("Pernas 1 registrado hoje. O próximo é o Dia 5."))
    }

    @Test("[RF-SAU-TREINO-007] C05 Uma hora depois de agora é recusada na tela")
    func laterTime() async throws {
        let w = await World()
        let m = await day(w)
        m.openLogDone()
        m.logDone?.time = "10:00"
        let v = view(m)
        #expect(try !texts(v).contains("Informe uma hora até agora."))
        try tap(v, "Registrar")
        await until { m.logDone?.tried == true }
        #expect(try texts(v).contains("Informe uma hora até agora."))
        #expect(await w.gateway.quickLogTries.isEmpty)
    }

    @Test("[RF-SAU-TREINO-007] C06 Treino em andamento")
    func ongoing() async throws {
        let w = await World()
        _ = try await w.start("w-legs1")
        let m = await day(w)
        #expect(m.ongoingHere)
        let v = view(m)
        #expect(try texts(v).contains("Continuar treino"))
        m.sheet = .workoutActions
        let sheet = try texts(v)
        #expect(sheet.contains("Editar treino") && !sheet.contains("Registrar como feito"))
        m.openLogDone()
        #expect(m.sheet == .workoutActions, "no quick log for the workout in progress")
        // Another workout can still be logged.
        m.tab = .day(1)
        m.openLogDone()
        #expect(m.sheet == .logDone)
    }
}
