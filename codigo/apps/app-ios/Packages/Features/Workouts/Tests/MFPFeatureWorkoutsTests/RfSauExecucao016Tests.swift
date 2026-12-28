import Foundation
import MFPNotifications
import MFPTesting
import Testing
@testable import MFPFeatureWorkouts
@testable import MFPFeatureWorkoutsFakes

// RF-SAU-EXECUCAO-016: the clock of a set done by time. The rules first, then the screen over the in-memory service, then
// what shows outside the app. Same cases as the web's.

private let run = 0, plank = 1, side = 2
private let start = FakeWorkoutsGateway.now
private func later(_ seconds: Double) -> Date { start.addingTimeInterval(seconds) }

@Suite struct RfSauExecucao016Tests {
    /// The session with the clock of `exercise` started at `start`.
    static func begin(_ exercise: Int) async throws -> WorkoutSession {
        var s = try await World().cardio(current: exercise)
        let target = s.exercises[exercise].sets[0].target.durationSeconds
        #expect(SetTimerRules.start(&s, targetSeconds: target, perSide: exercise == side, at: start))
        return s
    }

    private func read(_ s: WorkoutSession, _ seconds: Double) throws -> SetTimerReading { SetTimerRules.read(try #require(s.timer), at: later(seconds)) }
    private func cues(_ s: WorkoutSession, _ at: [Double]) throws -> [SetTimerCue?] {
        let t = try #require(s.timer)
        return at.map { SetTimerRules.cue(t, at: later($0)) }
    }

    @Test("[RF-SAU-EXECUCAO-016] C01 Iniciar a contagem regressiva")
    func countdown() async throws {
        var s = try await World().cardio(current: plank)
        s.rest = RestState(endsAt: later(40), totalSeconds: 60)
        SetTimerRules.start(&s, targetSeconds: 30, perSide: false, at: start)
        #expect(s.rest == nil)
        #expect(try read(s, 0).timer.phase == .prepare && read(s, 0).seconds == 5)
        #expect(try read(s, 4.9).seconds == 1)
        #expect(try read(s, 5).timer.phase == .run && read(s, 5).seconds == 30 && read(s, 5).fraction == 1)
        SetTimerRules.skipPrepare(&s, at: later(2))
        #expect(try read(s, 2).timer.phase == .run && read(s, 2).seconds == 30)
        // Without a target there is nothing to count down from.
        var none = try await World().cardio(current: plank)
        #expect(!SetTimerRules.start(&none, targetSeconds: nil, perSide: false, at: start) && none.timer == nil)
    }

    @Test("[RF-SAU-EXECUCAO-016] C02 Contagem chega ao fim")
    func end() async throws {
        let s = try await Self.begin(plank)
        #expect(try read(s, 34.9).seconds == 1 && read(s, 34.9).finished == nil)
        // The moment it ended, not the moment someone looked: the rest counts from there.
        #expect(try read(s, 300).finished == .init(seconds: 30, at: later(35)))
        #expect(try cues(s, [31.5, 32, 32.5, 33, 35, 36, 40]) == [nil, .lastSeconds(side: 1), .lastSeconds(side: 1), nil, .end, .end, nil])
        var logged = s
        SetTimerRules.log(&logged, seconds: 30, at: later(35))
        #expect(logged.timer == nil && logged.exercises[plank].sets.map(\.done) == [true, false, false])
        #expect(logged.rest?.endsAt == later(95))
    }

    @Test("[RF-SAU-EXECUCAO-016] C03 Parar antes do fim")
    func stop() async throws {
        let s = try await Self.begin(plank)
        #expect(try read(s, 27).seconds == 8 && read(s, 27).secondsToLog == 22)
        // The digits and what is logged agree inside a second, and a set has at least 1 s.
        #expect(try read(s, 27.6).seconds == 8 && read(s, 27.6).secondsToLog == 22)
        #expect(try read(s, 5.2).secondsToLog == 1)
    }

    @Test("[RF-SAU-EXECUCAO-016] C04 Um lado de cada vez")
    func sides() async throws {
        var s = try await Self.begin(side)
        #expect(try read(s, 10).timer.onFirstSide)
        #expect(try read(s, 35).timer.phase == .switchSides && read(s, 35).seconds == 5 && read(s, 35).finished == nil)
        #expect(try cues(s, [32, 35, 67, 70]) == [.lastSeconds(side: 1), .switchSides, .lastSeconds(side: 2), .end])
        #expect(try read(s, 40).seconds == 30 && !read(s, 40).timer.onFirstSide)
        #expect(try read(s, 70).finished == .init(seconds: 30, at: later(70)))
        // One side shorter than the other: the set takes the shorter one, whichever it is.
        SetTimerRules.endFirstSide(&s, at: later(25))
        #expect(try read(s, 25).timer.phase == .switchSides && cues(s, [25]) == [nil])
        #expect(try read(s, 60).finished?.seconds == 20)
        #expect(try read(s, 42).secondsToLog == 12)
    }

    @Test("[RF-SAU-EXECUCAO-016] C05 Registrar com o cronômetro")
    func stopwatch() async throws {
        let s = try await Self.begin(run)
        #expect(try read(s, 0).timer.phase == .run && read(s, 0).seconds == 0 && read(s, 0).fraction == 0)
        #expect(try read(s, 23 * 60 + 41).secondsToLog == 1421)
        // It stops at 6 h, the longest a set may be, and may have no target.
        #expect(try read(s, 7 * 3600).seconds == SetTimerRules.maxSeconds && read(s, 7 * 3600).finished == nil)
        var free = try await World().cardio(current: run)
        #expect(SetTimerRules.start(&free, targetSeconds: nil, perSide: false, at: start))
        #expect(try read(free, 90).seconds == 90 && !read(free, 90).targetReached)
    }

    @Test("[RF-SAU-EXECUCAO-016] C06 Cronômetro passa do alvo")
    func target() async throws {
        let s = try await Self.begin(run)
        #expect(try !read(s, 1199).targetReached)
        #expect(try read(s, 1300).targetReached && read(s, 1300).seconds == 1300 && read(s, 1300).fraction == 1 && read(s, 1300).finished == nil)
        #expect(try cues(s, [1199, 1200, 1201, 1203]) == [nil, .target, .target, nil])
    }

    @Test("[RF-SAU-EXECUCAO-016] C07 Pausar o relógio da série")
    func pause() async throws {
        var s = try await Self.begin(plank)
        SetTimerRules.toggle(&s, at: later(17))
        #expect(s.pausedAt == nil)
        #expect(try read(s, 77).seconds == 18 && cues(s, [77]) == [nil])
        // Paused by itself, it stays so when the workout stops and comes back.
        var both = s
        SessionPause.pause(&both, at: later(20)); SessionPause.resume(&both, at: later(30))
        #expect(both.timer?.isPaused == true)
        SetTimerRules.toggle(&s, at: later(77))
        #expect(try read(s, 78).seconds == 17)
        // The pause of the workout stops it too, and resuming either brings both back.
        var stopped = try await Self.begin(plank)
        SessionPause.pause(&stopped, at: later(17))
        #expect(try read(stopped, 600).seconds == 18)
        var resumed = stopped
        SessionPause.resume(&resumed, at: later(600))
        #expect(try read(resumed, 601).seconds == 17)
        SetTimerRules.toggle(&stopped, at: later(600))
        #expect(stopped.pausedAt == nil && stopped.timer?.isPaused == false)
    }

    @Test("[RF-SAU-EXECUCAO-016] C12 App fechado durante a contagem")
    func kept() async throws {
        let s = try await Self.begin(run)
        let back = try JSONDecoder().decode(WorkoutSession.self, from: JSONEncoder().encode(s))
        #expect(back.timer == s.timer)
        #expect(try read(back, 5 * 60).seconds == 300 && read(back, 7 * 60).seconds == 420)
    }

    @Test("[RF-SAU-EXECUCAO-016] C10 um relógio por vez, e o que ele contava leva o relógio junto")
    func oneAtATime() async throws {
        var running = try await Self.begin(run)
        running.currentIndex = plank
        #expect(!SetTimerRules.start(&running, targetSeconds: 30, perSide: false, at: later(1)) && running.timer?.exercise == run)
        let s = try await Self.begin(plank)
        func after(_ change: (inout WorkoutSession) -> Void) -> SetTimer? { var c = s; change(&c); return c.timer }
        #expect(after { SessionRules.skip(&$0) } == nil)
        #expect(after { _ = SessionRules.removeSet(&$0, exercise: plank, set: 0) } == nil)
        #expect(after { _ = SessionRules.removeSet(&$0, exercise: plank, set: 2) } == s.timer)
        #expect(after { SessionRules.swap(&$0, to: ex("running"), history: []) } == nil)
        #expect(after { SessionRules.logSet(&$0, exercise: plank, set: 0, at: later(9)) } == nil)
        // An exercise added before it moves it one place.
        #expect(after { $0.currentIndex = run; SessionRules.addExercise(&$0, ex("crunch"), id: "n", history: []) }?.exercise == plank + 1)
    }

    @Test("[RF-SAU-EXECUCAO-016] C09 o tempo aparece e se digita como na RN-SAU-EXECUCAO-017")
    @MainActor func timeText() {
        T.portuguese = true
        #expect([45, 60, 90, 3900].map(Fmt.setTime) == ["45 s", "1:00", "1:30", "1:05:00"])
        #expect([18, 766].map(Fmt.clockDigits) == ["0:18", "12:46"])
        #expect(["45", "45 s", "1:30", "1:05:00", "90:00", "6:00:00"].map(Fmt.parseSetTime) == [45, 45, 90, 3900, 5400, 21_600])
        for wrong in ["", "0", "abc", "1:75", "1:5", "1:75:00", "6:00:01", "-5", "1,5", ":30", "1:2:3:4"] { #expect(Fmt.parseSetTime(wrong) == nil, "\(wrong)") }
    }
}

/// The screen (mocked layer: SessionModel over the in-memory repositories).
@MainActor @Suite(.serialized) struct RfSauExecucao016ScreenTests {
    init() { T.portuguese = true }

    @MainActor final class Heard { var cues: [SetTimerCue] = []; var sound: [Bool] = []; var said: [String] = [] }

    private func screen(_ current: Int, elapsed: TimeInterval = 0) async throws -> (World, SessionModel, Heard) {
        let w = await World()
        let m = model(w, try await w.cardio(current: current, elapsed: elapsed))
        return (w, m.0, m.1)
    }

    private func model(_ w: World, _ s: WorkoutSession) -> (SessionModel, Heard) {
        let f = WorkoutsFlow(memberId: World.g), heard = Heard()
        f.stack = [.session]
        f.session = s
        let m = SessionModel(useCases: w.uc, flow: f)
        m.signal = { cue, on in heard.cues.append(cue); heard.sound.append(on) }
        m.announce = { heard.said.append($0) }
        m.syncFields()
        return (m, heard)
    }

    /// Time goes by with the screen on, a second at a time.
    private func pass(_ w: World, _ m: SessionModel, _ seconds: Int) {
        for _ in 0..<seconds { w.clock.advance(1); m.tick() }
    }

    private func panel(_ m: SessionModel) -> String? {
        guard let r = m.clock, let e = m.session?.current else { return nil }
        return SetClockText(r, exercise: e.exercise.name(.ptBR), sets: e.sets.count).spoken
    }
    private func action(_ m: SessionModel) -> String? { m.clock.map(SetClockText.action) }
    private func logged(_ m: SessionModel, _ e: Int) -> [Int?] { m.session?.exercises[e].sets.map { $0.done ? $0.value.durationSeconds : nil } ?? [] }

    @Test("[RF-SAU-EXECUCAO-016] C01 Iniciar a contagem regressiva")
    func countdown() async throws {
        let (w, m, _) = try await screen(plank)
        #expect(m.startClock() == .started)
        #expect(panel(m) == "Prancha, Prepare-se, 5" && action(m) == "Começar agora")
        #expect(m.clock.map { SetClockText($0, exercise: "Prancha", sets: 3).meta } == "Prancha · 30 s")
        pass(w, m, 5)
        #expect(panel(m) == "Prancha, Série 1 de 3, 0:30" && action(m) == "Parar e registrar")
        m.cancelClock()
        m.startClock()
        m.nextOfClock()
        #expect(panel(m) == "Prancha, Série 1 de 3, 0:30")
    }

    @Test("[RF-SAU-EXECUCAO-016] C02 Contagem chega ao fim, sem nenhum toque")
    func end() async throws {
        let (w, m, heard) = try await screen(plank)
        m.startClock()
        pass(w, m, 35)
        #expect(logged(m, plank) == [30, nil, nil] && m.clock == nil)
        #expect(m.session?.rest?.remaining(at: w.clock.now) == 60)
        #expect(heard.cues == [.lastSeconds(side: 1), .end])
        #expect(heard.said.last == "Tempo! Série 1 de Prancha registrada.")
    }

    /// Prancha (3 × 30 s) in a superset with the next exercise, with the clock of its first set running.
    private func supersetRunning() async throws -> (World, SessionModel) {
        let (w, m, _) = try await screen(plank)
        m.toggleSuperset()
        #expect(m.inSuperset)
        m.startClock()
        return (w, m)
    }

    @Test("[RF-SAU-EXECUCAO-006] C01 a nota vai para o exercício em que a folha abriu, mesmo que a contagem mude o atual")
    func noteStaysOnItsExercise() async throws {
        let (w, m) = try await supersetRunning()
        m.openNote()
        m.noteText = "cotovelo no tapete"
        pass(w, m, 36)
        let now = try #require(m.session)
        #expect(now.currentIndex == plank + 1 && now.exercises[plank].sets[0].done)
        // The sheet is still there, on the same exercise, with what was typed.
        #expect(m.sheet == .note && m.sheetExercise?.id == now.exercises[plank].id && m.noteText == "cotovelo no tapete")
        m.saveNote()
        #expect(m.session?.exercises[plank].note == "cotovelo no tapete")
        #expect(m.session?.exercises[plank + 1].note == now.exercises[plank + 1].note)
    }

    @Test("[RF-SAU-EXECUCAO-004] o descanso muda no exercício em que a folha abriu, mesmo que a contagem mude o atual")
    func restStaysOnItsExercise() async throws {
        let (w, m) = try await supersetRunning()
        m.openRest()
        let before = try #require(m.session).exercises.map(\.restSeconds)
        pass(w, m, 36)
        #expect(m.session?.currentIndex == plank + 1 && m.sheet == .rest)
        m.changeRest(by: 15)
        var expected = before
        expected[plank] += 15
        #expect(m.session?.exercises.map(\.restSeconds) == expected)
    }

    @Test("[RF-SAU-EXECUCAO-002] C07 a folha de correção segue no exercício da série, mesmo que a contagem mude o atual")
    func correctionStaysOnItsExercise() async throws {
        let (w, m) = try await supersetRunning()
        pass(w, m, 36)
        m.go(to: plank)
        m.startClock()
        m.openSet(0)
        pass(w, m, 36)
        #expect(m.session?.currentIndex == plank + 1 && m.sheet == .editSet)
        #expect(m.sheetExercise?.id == m.session?.exercises[plank].id)
        m.setEdit?.reps = "0:25"
        m.saveSet()
        #expect(logged(m, plank) == [25, 30, nil])
    }

    @Test("[RF-SAU-EXECUCAO-005] trocar pelo menu muda o exercício em que ele abriu, mesmo que a contagem mude o atual (DIV-2308)")
    func swapStaysOnItsExercise() async throws {
        let (w, m) = try await supersetRunning()
        let other = try #require(m.session).exercises[plank + 1]
        m.sheet = .menu
        pass(w, m, 36)
        #expect(m.session?.currentIndex == plank + 1)
        await m.openSwap()
        await m.swap(to: ex("push-up"))
        let s = try #require(m.session)
        // The plank has a set done: it stays, and the new exercise comes right after it.
        #expect(s.exercises.map(\.exercise.id) == ["running", "plank", "push-up", other.exercise.id])
        #expect(s.current?.exercise.id == "push-up" && s.current?.swappedFrom?.id == "plank")
    }

    @Test("[RF-SAU-EXECUCAO-005] adicionar e ligar em superset pelo menu valem para o exercício em que ele abriu (DIV-2308)")
    func addAndSupersetStayOnTheirExercise() async throws {
        let (w, m) = try await supersetRunning()
        m.sheet = .menu
        pass(w, m, 36)
        m.openAdd()
        await m.addAfterCurrent(ex("push-up"))
        #expect(m.session?.exercises.map(\.exercise.id) == ["running", "plank", "push-up", "side-bridge"])

        let (v, n) = try await supersetRunning()
        n.sheet = .menu
        pass(v, n, 36)
        #expect(n.inSuperset)
        n.toggleSuperset()
        #expect(n.sheet == nil && n.session?.exercises.allSatisfy { $0.supersetId == nil } == true)
    }

    @Test("[RF-SAU-EXECUCAO-005] C07 \"Fazer em superset com o próximo\" liga o exercício em que o menu abriu (DIV-2308)")
    func linkStaysOnItsExercise() async throws {
        let (w, m, _) = try await screen(plank)
        var s = try #require(m.session)
        for i in s.exercises[plank].sets.indices.dropLast() { s.exercises[plank].sets[i].done = true }
        m.flow.session = s
        m.startClock()
        m.sheet = .menu
        pass(w, m, 36)
        // The last set of the plank ended: the screen went on to the last exercise, which has no next one.
        #expect(m.session?.currentIndex == plank + 1)
        #expect(!m.inSuperset && m.canSupersetNext)
        m.toggleSuperset()
        let now = try #require(m.session)
        #expect(now.exercises[plank].supersetId != nil && now.exercises[plank].supersetId == now.exercises[plank + 1].supersetId)
    }

    @Test("[RF-SAU-EXERCICIO-005] o histórico aberto pelo menu é o do exercício em que ele abriu (DIV-2308)")
    func historyStaysOnItsExercise() async throws {
        let (w, m) = try await supersetRunning()
        m.sheet = .menu
        pass(w, m, 36)
        m.sheet = .history
        #expect(m.session?.current?.exercise.id == "side-bridge")
        #expect(m.sheetExercise?.exercise.id == "plank")
        // The next sheet opens on the exercise of the screen again.
        m.sheet = nil
        m.sheet = .menu
        #expect(m.sheetExercise?.exercise.id == "side-bridge")
    }

    @Test("[RF-SAU-EXECUCAO-002] C07 a contagem da última série do treino não perde a correção que está aberta")
    func correctionIsKeptWhenTheClockEndsTheWorkout() async throws {
        let (w, m, _) = try await screen(plank)
        var s = try #require(m.session)
        for e in s.exercises.indices { for i in s.exercises[e].sets.indices where (e, i) != (plank, 1) { s.exercises[e].sets[i].done = true } }
        m.flow.session = s
        m.startClock()
        m.openSet(0)
        m.setEdit?.reps = "0:25"
        pass(w, m, 36)
        #expect(m.flow.stack.last == .summary && m.sheet == nil && m.setEdit == nil)
        #expect(m.session?.exercises[plank].sets[0].value.durationSeconds == 25)
    }

    @Test("[RF-SAU-EXECUCAO-006] C01 a contagem da última série do treino não perde a nota que está sendo digitada")
    func noteIsKeptWhenTheClockEndsTheWorkout() async throws {
        let (w, m, _) = try await screen(plank)
        // Only the first set of the plank is left.
        var s = try #require(m.session)
        for e in s.exercises.indices { for i in s.exercises[e].sets.indices where (e, i) != (plank, 0) { s.exercises[e].sets[i].done = true } }
        m.flow.session = s
        m.startClock()
        m.openNote()
        m.noteText = "cotovelo no tapete"
        pass(w, m, 36)
        #expect(m.flow.stack.last == .summary && m.sheet == nil)
        #expect(m.session?.exercises[plank].note == "cotovelo no tapete")
    }

    @Test("[RF-SAU-EXECUCAO-004] C05 a pergunta da notificação não toma o lugar de uma folha em uso")
    func permissionWaitsForTheSheet() async throws {
        let w = await World(decided: false)
        let (m, _) = model(w, try await w.cardio(current: plank))
        m.openNote()
        await m.askPermissionIfNeeded()
        #expect(m.sheet == .note)
        m.saveNote()
        await m.askPermissionIfNeeded()
        #expect(m.sheet == .permission)
    }

    @Test("[RF-SAU-EXECUCAO-016] C02 o fim com outro exercício na tela não tira a pessoa de onde está")
    func endElsewhere() async throws {
        let (w, m, _) = try await screen(plank)
        m.startClock()
        m.goPrevious()
        #expect(m.clock == nil)
        w.clock.advance(37)
        m.tick()
        #expect(logged(m, plank) == [30, nil, nil] && m.session?.currentIndex == run)
        // The rest counts from the zero, 2 s ago.
        #expect(m.session?.rest?.remaining(at: w.clock.now) == 58)
    }

    @Test("[RF-SAU-EXECUCAO-016] C03 Parar antes do fim")
    func stop() async throws {
        let (w, m, _) = try await screen(plank)
        m.startClock()
        pass(w, m, 27)
        #expect(panel(m) == "Prancha, Série 1 de 3, 0:08")
        m.nextOfClock()
        #expect(logged(m, plank) == [22, nil, nil] && m.session?.timer == nil && m.session?.rest != nil)
    }

    @Test("[RF-SAU-EXECUCAO-016] C04 Um lado de cada vez")
    func sides() async throws {
        let (w, m, heard) = try await screen(side)
        m.startClock()
        m.nextOfClock()
        #expect(action(m) == "Trocar de lado")
        pass(w, m, 30)
        #expect(panel(m) == "Prancha lateral, Troque de lado, 5" && logged(m, side) == [nil, nil])
        #expect(m.clock.map { SetClockText($0, exercise: "Prancha lateral", sets: 2).meta } == "Prancha lateral · 2º lado · 30 s")
        pass(w, m, 5)
        #expect(panel(m) == "Prancha lateral, Série 1 de 2, 0:30" && action(m) == "Parar e registrar")
        pass(w, m, 30)
        #expect(logged(m, side) == [30, nil])
        #expect(heard.cues == [.lastSeconds(side: 1), .switchSides, .lastSeconds(side: 2), .end])
    }

    @Test("[RF-SAU-EXECUCAO-016] C05 Registrar com o cronômetro")
    func stopwatch() async throws {
        let (w, m, _) = try await screen(run)
        m.startClock()
        #expect(panel(m) == "Corrida, Série 1 de 1, 0:00")
        w.clock.advance(23 * 60 + 41)
        #expect(panel(m) == "Corrida, Série 1 de 1, 23:41" && action(m) == "Concluir série")
        m.nextOfClock()
        #expect(logged(m, run) == [1421])
    }

    @Test("[RF-SAU-EXECUCAO-016] C06 Cronômetro passa do alvo: avisa uma vez e continua")
    func target() async throws {
        let (w, m, heard) = try await screen(run)
        m.startClock()
        w.clock.advance(1198)
        pass(w, m, 62)
        #expect(m.clock.map { SetClockText($0, exercise: "Corrida", sets: 1).meta } == "Alvo de 20:00 alcançado")
        #expect(panel(m) == "Corrida, Série 1 de 1, 21:00" && heard.cues == [.target] && logged(m, run) == [nil])
    }

    @Test("[RF-SAU-EXECUCAO-016] C07 Pausar o relógio da série, com o do treino andando")
    func pause() async throws {
        let (w, m, _) = try await screen(plank)
        m.startClock()
        pass(w, m, 17)
        let elapsed = m.elapsedSeconds
        m.toggleClock()
        #expect(panel(m) == "Prancha, Série em pausa, 0:18")
        pass(w, m, 60)
        #expect(m.elapsedSeconds == elapsed + 60 && panel(m) == "Prancha, Série em pausa, 0:18")
        m.toggleClock()
        pass(w, m, 1)
        #expect(panel(m) == "Prancha, Série 1 de 3, 0:17")
    }

    @Test("[RF-SAU-EXECUCAO-016] C08 Cancelar sem registrar")
    func cancel() async throws {
        let (w, m, _) = try await screen(plank)
        m.startClock()
        pass(w, m, 12)
        m.cancelClock()
        #expect(m.clock == nil && logged(m, plank) == [nil, nil, nil] && m.repsText == "30 s" && m.session?.rest == nil)
    }

    @Test("[RF-SAU-EXECUCAO-016] C09 Digitar o tempo")
    func typed() async throws {
        let (_, m, _) = try await screen(plank)
        m.repsText = "1:75"
        #expect(!m.logTyped() && m.startClock() == .invalidTime && logged(m, plank) == [nil, nil, nil] && m.clock == nil)
        m.repsText = "45"
        #expect(m.logTyped() && logged(m, plank) == [45, nil, nil])
        // A time typed and not logged is the target of the clock.
        m.repsText = "20"
        #expect(m.startClock() == .started && m.session?.timer?.targetSeconds == 20)
    }

    @Test("[RF-SAU-EXECUCAO-016] C10 Um relógio de série por vez")
    func other() async throws {
        let (w, m, _) = try await screen(run)
        m.startClock()
        w.clock.advance(766)
        m.goNext()
        #expect(m.startClock() == .otherRunning(name: "Corrida", exercise: run))
        #expect(T.sessionOtherTimerRunning("Corrida") == "Corrida está contando.")
        m.go(to: run)
        #expect(panel(m) == "Corrida, Série 1 de 1, 12:46")
    }

    @Test("[RF-SAU-EXECUCAO-016] C12 App fechado durante a contagem")
    func reopened() async throws {
        let (w, m, _) = try await screen(run)
        m.startClock()
        w.clock.advance(300)
        await m.becameActive()
        await withCheckedContinuation { c in m.flow.write { c.resume() } }
        w.clock.advance(120)
        let kept = try #require(await w.store.load(memberId: World.g))
        let (again, _) = model(w, kept)
        #expect(panel(again) == "Corrida, Série 1 de 1, 7:00")
        pass(w, again, 1)
        #expect(panel(again) == "Corrida, Série 1 de 1, 7:01")
    }

    @Test("[RF-SAU-EXECUCAO-016] C13 Leitor de tela: início, metade, últimos 10 segundos e fim, e não cada segundo")
    func spoken() async throws {
        let (w, m, heard) = try await screen(plank)
        m.repsText = "1:00"
        m.startClock()
        pass(w, m, 65)
        #expect(heard.said == ["Prepare-se", "Contagem iniciada: 1:00", "Metade: faltam 30 s", "Faltam 10 segundos", "Tempo! Série 1 de Prancha registrada."])
    }

    @Test("[RF-SAU-EXECUCAO-016] C11 o botão fora do app só faz o que ele diz")
    func outsideAction() async throws {
        let (w, m, _) = try await screen(side)
        m.startClock()
        m.nextOfClockOutside()
        #expect(m.session?.timer?.phase == .prepare)
        // The first side ended with the app asleep: "Trocar de lado" was on the card, and must not log the set.
        w.clock.advance(45)
        m.nextOfClockOutside()
        #expect(logged(m, side) == [nil, nil] && m.session?.timer?.firstSide == 30)
        w.clock.advance(5)
        m.nextOfClockOutside()
        #expect(logged(m, side) == [10, nil])
    }

    @Test("[RF-SAU-EXECUCAO-016] O som segue a opção do som do descanso, e para quando a contagem é cortada (RN-SAU-EXECUCAO-017)")
    func sound() async throws {
        let cuts: [(String, @MainActor (SessionModel) -> Void)] = [
            ("pausar a série", { $0.toggleClock() }), ("cancelar", { $0.cancelClock() }), ("parar e registrar", { $0.nextOfClock() }),
            ("pausar o treino", { $0.togglePause() }), ("pular o exercício", { $0.skipExercise() }),
        ]
        for (name, cut) in cuts {
            let (w, m, heard) = try await screen(plank)
            var cancelled = 0
            m.flow.cancelRestSound = { cancelled += 1 }
            m.startClock()
            pass(w, m, 33)
            #expect(heard.cues == [.lastSeconds(side: 1)] && heard.sound == [true] && cancelled == 0)
            cut(m)
            #expect(cancelled == 1, "\(name)")
        }
        let (w, m, heard) = try await screen(plank)
        await m.toggleRestSound()
        var cancelled = 0
        m.flow.cancelRestSound = { cancelled += 1 }
        m.startClock()
        pass(w, m, 35)
        #expect(heard.sound == [false, false] && cancelled == 0)
    }

    /// The last set of the workout counting down, and the summary opened over it.
    private func summaryOver(_ gone: Int) async throws -> (World, SessionModel, SummaryModel, Heard) {
        let w = await World()
        var s = try await w.cardio(current: side)
        SessionRules.logSet(&s, exercise: side, set: 0, at: w.clock.now)
        s.rest = nil
        let (m, heard) = model(w, s)
        #expect(m.startClock() == .started)
        pass(w, m, gone)
        m.finish()
        let sum = SummaryModel(useCases: w.uc, flow: m.flow)
        sum.signal = { heard.cues.append(.end) }
        sum.announce = { heard.said.append($0) }
        return (w, m, sum, heard)
    }

    @Test("[RF-SAU-EXECUCAO-016] C02 A contagem chega ao fim com o resumo aberto: a série entra nos números e no que é salvo")
    func endInSummary() async throws {
        // Two sides of 30 s, with 5 s before each: 70 s.
        let (w, m, sum, heard) = try await summaryOver(60)
        let sets = try #require(sum.summary).sets
        w.clock.advance(9)
        sum.followClock()
        #expect(sum.clockRunning && sum.summary?.sets == sets)
        w.clock.advance(1)
        sum.followClock()
        #expect(!sum.clockRunning && sum.summary?.sets == sets + 1 && logged(m, side) == [30, 30])
        #expect(m.session?.rest == nil && m.session?.endedAt == w.clock.now && m.flow.stack == [.session, .summary])
        #expect(heard.cues.last == .end && heard.said.last == "Tempo! Série 2 de Prancha lateral registrada.")
        await m.flow.settled()
        #expect(await w.store.load(memberId: World.g)?.exercises[side].doneCount == 2)
    }

    @Test("[RF-SAU-EXECUCAO-016] C12 Salvar treino leva a série que terminou com o app fechado, com a hora do fim")
    func saveAfterEnd() async throws {
        let (w, m, sum, heard) = try await summaryOver(60)
        let end = w.clock.now.addingTimeInterval(10)
        w.clock.advance(120)
        await w.gateway.setOffline(true)
        #expect(!(await sum.requestSave()) && sum.dialog == nil && sum.savedOffline)
        #expect(logged(m, side) == [30, 30] && m.session?.endedAt == end && !heard.cues.contains(.end))
    }

    @Test("[RF-SAU-EXECUCAO-016] C11 Parar e registrar fora do app, com o resumo aberto, não abre outro resumo nem descanso")
    func outsideInSummary() async throws {
        let (_, m, sum, _) = try await summaryOver(60)
        m.nextOfClockOutside()
        #expect(logged(m, side) == [30, 20] && m.session?.rest == nil && m.flow.stack == [.session, .summary] && !sum.clockRunning)
    }

    /// The countdown of the plank, and another workout on screen.
    private func previewOver(_ w: World) async throws -> SessionModel {
        let (m, _) = model(w, try await w.cardio(current: plank))
        #expect(m.startClock() == .started)
        pass(w, m, 15)
        let other = try await World().start("w-pull1")
        m.flow.preview = WorkoutPreview(session: other, workout: Workout(id: "w-pull1", memberId: World.g, name: "Puxar 1", items: []),
                                        member: try await w.member(World.g), viewer: try await w.viewer())
        #expect(m.isPreview && m.session?.timer == nil)
        return m
    }
    private func plankSets(_ m: SessionModel) -> [Int?] { m.flow.session?.exercises[plank].sets.map { $0.done ? $0.value.durationSeconds : nil } ?? [] }

    @Test("[RF-SAU-EXECUCAO-016] C11 Com outro treino à mostra, os botões fora do app valem para o relógio em andamento")
    func outsideBehindPreview() async throws {
        let w = await World(), m = try await previewOver(w), shown = m.session
        m.toggleClock()
        #expect(m.flow.session?.timer?.isPaused == true)
        w.clock.advance(60)
        m.toggleClock()
        #expect(m.flow.session?.timer?.isPaused == false)
        w.clock.advance(2)
        m.nextOfClockOutside()
        #expect(plankSets(m) == [12, nil, nil] && m.flow.session?.timer == nil && m.flow.session?.rest != nil)
        #expect(m.isPreview && m.session == shown && m.sheet == nil)
    }

    @Test("[RF-SAU-EXECUCAO-016] C11 Com outro treino à mostra e a contagem já no zero, o botão registra a série na hora do fim")
    func endedBehindPreview() async throws {
        for press in [{ $0.toggleClock() }, { $0.nextOfClockOutside() }] as [@MainActor (SessionModel) -> Void] {
            let w = await World(), m = try await previewOver(w)
            w.clock.advance(25)
            press(m)
            // 40 s gone of 35: the rest of 60 s began 5 s ago.
            #expect(plankSets(m) == [30, nil, nil] && m.flow.session?.rest?.remaining(at: w.clock.now) == 55)
        }
    }

    @Test("[RF-SAU-EXECUCAO-016] C09 Corrigir o tempo no resumo: como aparece e até 6 h")
    func correctTime() async throws {
        let w = await World()
        var s = try await w.cardio(current: plank)
        s.exercises[run].sets[0].value.durationSeconds = 1421
        let (m, _) = model(w, s)
        m.finish()
        let sum = SummaryModel(useCases: w.uc, flow: m.flow), id = s.exercises[run].id
        sum.editSet(id, 0)
        #expect(sum.edit?.reps == "23:41" && sum.editedValue?.durationSeconds == 1421)
        for wrong in ["", "1:75", "6:00:01"] { sum.edit?.reps = wrong; #expect(sum.editedValue == nil, "\(wrong)") }
        sum.edit?.reps = "2:05:00"
        sum.finishEdit()
        #expect(sum.edit == nil && logged(m, run) == [7500])
    }

    @Test("[RF-SAU-EXECUCAO-016] C09 Trocar outro exercício só hoje: o relógio segue no que está correndo")
    func swapElsewhere() async throws {
        var s = try await RfSauExecucao016Tests.begin(side)
        #expect(plank < side)
        let running = s.exercises[side].id
        s.currentIndex = plank
        s.exercises[plank].sets[0].done = true
        let before = s.exercises[plank].exercise, other = s.exercises[run].exercise
        SessionRules.swap(&s, to: other, history: nil)
        #expect(s.timer.map { s.exercises[$0.exercise].id } == running)
        SessionRules.swap(&s, to: before, history: nil)
        #expect(s.timer?.exercise == side && s.exercises[side].id == running)
    }
}

/// Outside the app (C11): Live Activity and local alerts.
@MainActor @Suite struct RfSauExecucao016OutsideTests {
    private func publish(_ s: WorkoutSession, at now: Date = start) async -> (SessionGlance?, [LocalAlert]) {
        let notifier = RecordingNotifier(), presenter = RecordingActivityPresenter()
        await LiveActivityRestAlerts(notifier: notifier, presenter: presenter, now: { now }).sessionChanged(s, language: .ptBR)
        return (await presenter.shown.last, await notifier.scheduled)
    }

    @Test("[RF-SAU-EXECUCAO-016] C11 Fora do app: a contagem, o aviso do fim e o do descanso que vem depois")
    func countdown() async throws {
        let s = try await RfSauExecucao016Tests.begin(plank)
        let before = Date()
        let (glance, alerts) = await publish(s)
        let clock = try #require(glance?.clock)
        #expect(glance?.exerciseName == "Prancha" && glance?.setNumber == 1 && glance?.durationSeconds == 30 && !clock.stopwatch)
        #expect(abs(try #require(clock.endsAt).timeIntervalSince(before) - 35) < 2)
        let end = try #require(alerts.first { $0.id == LiveActivityRestAlerts.setTimerAlertId })
        #expect(end.body == "Tempo! Série 1 de Prancha registrada." && abs(end.fireAt.timeIntervalSince(before) - 35) < 2)
        let rest = try #require(alerts.first { $0.id == LiveActivityRestAlerts.restAlertId })
        #expect(rest.body == "Descanso acabou: série 2 de Prancha" && abs(rest.fireAt.timeIntervalSince(before) - 92) < 2)
    }

    @Test("[RF-SAU-EXECUCAO-016] C11 Fora do app: o cronômetro avisa no alvo; em pausa ou cancelado, nada avisa")
    func stopwatch() async throws {
        var s = try await RfSauExecucao016Tests.begin(run)
        let (glance, alerts) = await publish(s)
        #expect(glance?.clock?.stopwatch == true && glance?.clock?.endsAt == nil)
        #expect(alerts.map(\.body) == ["Corrida · Alvo de 20:00 alcançado"])
        SetTimerRules.toggle(&s, at: later(766))
        let (paused, none) = await publish(s, at: later(800))
        #expect(paused?.clock?.pausedSeconds == 766 && none.isEmpty)
        s.timer = nil
        let (free, still) = await publish(s, at: later(801))
        #expect(free?.clock == nil && still.isEmpty)
    }
}
