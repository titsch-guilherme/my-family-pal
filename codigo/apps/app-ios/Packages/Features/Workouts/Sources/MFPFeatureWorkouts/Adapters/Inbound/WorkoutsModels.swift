import Accessibility
import Foundation
import MFPNavigation
import Observation

// Estado de tela (UDF) de Treinos: plano e dia (TreinosPlano), biblioteca (BibliotecaExercicios), execução guiada
// (ExecucaoTreino) e resumo (ResumoTreino). Os modelos não têm texto: a tela monta as frases do catálogo (`T`).

public enum Load<Value: Equatable & Sendable>: Equatable, Sendable {
    case loading
    case ready(Value)
    case failed(WorkoutsError)
    public var value: Value? { if case .ready(let v) = self { v } else { nil } }
}

func asWorkoutsError(_ error: Error) -> WorkoutsError { error as? WorkoutsError ?? WorkoutsError(.network) }

/// Aviso rápido depois de uma ação (Snackbar).
public enum WorkoutsFlash: Equatable, Sendable {
    /// "Mesa flexora removida do Dia 3." com "Desfazer".
    case removed(exercise: String, day: Int)
    /// "Plano copiado para Marina. …"
    case copied(member: String)
    /// "Escolha ao menos um exercício.": the last exercise does not leave the workout (RN-SAU-TREINO-004).
    case needsExercise
    /// "Treino salvo. Próximo: Dia 3, Pernas 1."
    case saved(nextDay: Int?, nextName: String?)
    /// "Treino salvo. O treino mudou depois que esta sessão começou. Nada foi atualizado."
    case savedWorkoutChanged
    /// Série removida na execução, com "Desfazer".
    case setRemoved
    /// "Pernas 1 registrado hoje. O próximo é o Dia 5."; no `nextDay` outside a plan by structure.
    case logged(name: String, at: Date, nextDay: Int?)
    /// "Pernas 1 saiu do plano e está em Treinos livres."
    case removedFromPlan(workout: String)
    /// "Empurrar, puxar e pernas foi guardado. …"
    case archived(plan: String)
    /// A change of the plan that the service did not take.
    case notSaved
    /// A command on a workout, or a copy, that the service refused or did not answer (DIV-2181).
    case failed
}

/// "Registrar treino feito" (RF-SAU-TREINO-007 C04, C05): date, time and minutes as typed. `tried` shows what is wrong after
/// the first "Registrar"; `saving` while it is sent, and `failed` when the service did not take it.
public struct LogDoneForm: Equatable, Sendable {
    public let workout: Workout
    public let sessionId: String
    /// When the sheet opened, to the minute.
    public let now: Date
    public var day: Date
    public var time: String
    public var minutes: String
    public var tried = false
    public var saving = false
    public var failed = false
    private let start: [String]

    init(workout: Workout, sessionId: String, now: Date) {
        let cal = Fmt.calendar
        let c = cal.dateComponents([.hour, .minute], from: now)
        self.workout = workout; self.sessionId = sessionId
        self.now = cal.dateInterval(of: .minute, for: now)?.start ?? now
        day = self.now
        time = String(format: "%02d:%02d", c.hour ?? 0, c.minute ?? 0)
        minutes = String(workout.estimatedMinutes)
        start = [time, minutes]
    }

    public var at: Date? { QuickLogRules.moment(day, time: time, calendar: Fmt.calendar) }
    public var dayOk: Bool { QuickLogRules.validDay(day, now: now, calendar: Fmt.calendar) }
    /// Only one of the two is shown as wrong: the time of a day already refused does not matter.
    public var timeOk: Bool { at.map { !dayOk || $0 <= now } ?? false }
    public var minutesOk: Bool { QuickLogRules.validMinutes(minutes) }
    public var changed: Bool { !Fmt.calendar.isDate(day, inSameDayAs: now) || [time, minutes] != start }
}

/// Onde o usuário está dentro de Treinos.
public enum WorkoutsScreen: Equatable, Sendable {
    case plan
    case library(LibraryPurpose)
    case exercise(String)
    case history(String)
    case session
    case summary
    /// Resumo de um treino já salvo, pelo id da sessão (RF-SAU-EXECUCAO-017).
    case savedSummary(String)
    /// "Editar treino" do treino `id` (RF-SAU-TREINO-004).
    case editWorkout(String)
    /// "Planos de treino" (RF-SAU-TREINO-018).
    case plans
}

/// A plan being created without any workout: its first workout is made before it is saved (RF-SAU-TREINO-010 C09).
public struct NewPlan: Equatable, Sendable {
    public let name: String
    public let weekly: Bool
    public init(name: String, weekly: Bool) { self.name = name; self.weekly = weekly }
}

/// A new workout waiting for its exercises: the name and the place chosen in "Novo treino" (RF-SAU-TREINO-003).
public struct NewWorkoutDraft: Equatable, Sendable {
    public let name: String
    /// `nil`: a free workout.
    public let placement: PlanPlacement?
    /// Name of the plan it is the first workout of.
    public let newPlan: String?
    public init(name: String, placement: PlanPlacement? = nil, newPlan: String? = nil) {
        self.name = name; self.placement = placement; self.newPlan = newPlan
    }
}

/// What is typed in the "Novo treino" sheet (TreinosPlano · novoTreino, novoTreinoSemanal and novoTreinoSemPlano).
public struct NewWorkoutForm: Equatable, Sendable {
    public enum Place: Equatable, Sendable { case none, cycle(days: Int), week }
    public var name: String
    public let suggested: String
    /// How the active plan (or the one being created) is organized.
    public let place: Place
    public var weekday: Weekday
    /// "Treino livre": out of the plan.
    public var free = false
    public let newPlan: NewPlan?
    /// "Usar um treino que já existe" is offered.
    public let existing: Bool
    /// "Escolher exercícios" was tapped with a name that is not valid.
    public var tried = false

    public var full: Bool { if case .cycle(let days) = place { days >= PlanRules.maxPositions } else { false } }
    public var valid: Bool { NewWorkouts.validName(name) }
    public var draft: NewWorkoutDraft {
        let placement: PlanPlacement? = switch place {
        case .none: nil
        case .cycle: free || full ? nil : .cycleEnd
        case .week: free ? nil : .weekday(weekday)
        }
        return NewWorkoutDraft(name: name.trimmingCharacters(in: .whitespacesAndNewlines), placement: placement, newPlan: newPlan?.name)
    }
}

/// What is chosen in "Por dia da semana": the workout and the time of each day (RF-SAU-TREINO-006 C01, -010 C08).
public struct WeekForm: Equatable, Sendable {
    public var workouts: [Weekday: String] = [:]
    public var times: [Weekday: String] = [:]
    /// Name of the plan being created; `nil` changes the active one.
    public let newPlan: String?
    public init(newPlan: String) { self.newPlan = newPlan }
    public init(plan: WorkoutPlan) {
        newPlan = nil
        let week = PlanRules.week(of: plan)
        workouts = week.compactMapValues(\.workoutId)
        times = week.compactMapValues { $0.workoutId == nil ? nil : $0.time }
    }

    private func typedTime(_ day: Weekday) -> String { (times[day] ?? "").trimmingCharacters(in: .whitespaces) }
    /// At least one workout, and each time is empty or a time of the day.
    public var valid: Bool {
        !workouts.isEmpty && workouts.keys.allSatisfy { typedTime($0).isEmpty || PlanRules.time(typedTime($0)) != nil }
    }
    public var model: PlanModel {
        .weekly(PlanRules.weekly(workouts, times: Dictionary(uniqueKeysWithValues: workouts.keys.compactMap { d in
            PlanRules.time(typedTime(d)).map { (d, $0) }
        })))
    }
}

/// Para que a biblioteca foi aberta.
public enum LibraryPurpose: Equatable, Sendable {
    /// Escolher vários para o dia `position` do plano ("Adicionar 2 ao Dia 3").
    case addToDay(position: Int)
    /// Adicionar na sessão em andamento ("Adicionar exercício depois deste" / treino livre).
    case addToSession
    /// Trocar o exercício `itemId` do dia `position` por outro (mesmos músculos primeiro, RF-SAU-TREINO-014).
    /// `inWorkout`: exercícios que o treino já tem (fora das sugestões; um nome digitado os mostra sem poder escolher, RN-SAU-TREINO-014).
    case swap(position: Int, itemId: String, exerciseId: String, inWorkout: [String] = [])
    /// "Novo treino": os escolhidos viram um treino novo, no lugar escolhido ("Adicionar 2", RF-SAU-TREINO-003).
    case newWorkout(NewWorkoutDraft)
    /// Navegar.
    case browse
}

/// Estado compartilhado do módulo: membro escolhido, tela, sessão em andamento e aviso rápido.
@Observable @MainActor
public final class WorkoutsFlow {
    public var memberId: String?
    public var stack: [WorkoutsScreen] = []
    public var session: WorkoutSession? {
        didSet {
            if session?.id != oldValue?.id { closing = false }
            if RestCues.cancels(from: oldValue?.rest, to: session?.rest)
                || !clockTicking && SetTimerRules.interrupts(from: oldValue?.timer, to: session?.timer) { cancelRestSound() }
        }
    }
    /// The clock of the set moves by itself, by the time gone: its sound goes on to the end.
    @ObservationIgnored var clockTicking = false
    /// Os testes trocam para saber quando o som para.
    @ObservationIgnored var cancelRestSound: @MainActor () -> Void = { RestSoundPlayer.cancel() }
    /// A sessão está sendo salva ou descartada: nada mais a muda.
    private(set) var closing = false
    /// Gravações no aparelho, uma de cada vez e na ordem em que aconteceram.
    @ObservationIgnored private var writing: Task<Void, Never>?
    /// Treino de onde a sessão veio (para "Atualizar o treino com essas mudanças").
    public var sessionWorkout: Workout?
    /// What the session just saved took to its workout, for the plan to show before the reading side does (DIV-2301).
    var taken: (session: WorkoutSession, options: SaveOptions, workout: Workout?)?
    /// When the service last changed the list of workouts in a way this device cannot work out: a workout created from a free
    /// session, or one changed from the summary of a saved session. The plan reads again for a while (DIV-2302).
    var changedByService: Date?
    /// O treino mostrado sem começar (RF-SAU-EXECUCAO-001 C05). Enquanto existe, a execução mostra ele, e não a sessão em
    /// andamento, e nada é guardado.
    public var preview: WorkoutPreview?
    public var flash: WorkoutsFlash?
    public var language: AppLanguage = .ptBR
    /// Nome da sessão livre ("Treino livre"), do catálogo de textos.
    public var freeWorkoutName = ""
    /// Onde a escolha do membro é dividida com as outras seções de Saúde (RN-APP-NAV-008); `nil` fora delas.
    public let destination: DestinationMember?
    public init(memberId: String? = nil, destination: DestinationMember? = nil) {
        self.memberId = memberId; self.destination = destination
    }

    public var screen: WorkoutsScreen { stack.last ?? .plan }
    public func push(_ s: WorkoutsScreen) { stack.append(s) }
    public func pop() { _ = stack.popLast() }
    public func reset(to s: WorkoutsScreen? = nil) { stack = s.map { [$0] } ?? []; preview = nil }

    /// Opens the execution of the session kept on the device. The one already open here is the same or newer: it stays.
    func goOn(with s: WorkoutSession) {
        if session?.id != s.id { session = s; sessionWorkout = nil }
        reset(to: .session)
    }

    /// The chosen member is not in the family any more. A workout under way stays open: it is already on this device.
    func memberLeft() {
        memberId = nil
        destination?.memberId = nil
        if !stack.contains(.session), !stack.contains(.summary), !stack.isEmpty { reset() }
    }

    func write(_ job: @escaping @Sendable () async -> Void) {
        let previous = writing
        writing = Task { await previous?.value; await job() }
    }

    /// Espera as gravações a caminho: quem lê a sessão do aparelho não pega a de antes da última série.
    func settled() async { await writing?.value }

    /// Salva ou descarta depois das gravações que já estavam a caminho; se falhar, a sessão continua aberta.
    func close<R: Sendable>(_ job: () async throws -> R) async throws -> R {
        closing = true
        await writing?.value
        do { return try await job() } catch { closing = false; throw error }
    }
}

/// Um treino aberto sem iniciar: a sessão parada, só para mostrar, e o que "Iniciar treino" precisa para começar.
public struct WorkoutPreview: Sendable {
    public var session: WorkoutSession
    let workout: Workout
    let member: HealthMember
    let viewer: Viewer
}

// MARK: - TreinosPlano

@Observable @MainActor
public final class TrainingModel {
    public enum Tab: Equatable, Sendable { case overview, day(Int) }
    /// O último dia aberto: a aba "Dia 3 · Pernas 1" (e o painel do dia no tablet) volta nele; sem nenhum, o próximo.
    public var openedDay: Int?
    public enum Sheet: Equatable, Sendable {
        case actions(itemId: String)
        case sets(itemId: String)
        case swap(itemId: String, suggestions: [Exercise])
        case copy
        case conflict(WorkoutSession, pending: Workout?)
        /// Ações do treino do dia: editar, copiar para…, excluir.
        case workoutActions
        /// "Registrar treino feito" do treino do dia; o que foi digitado fica em `logDone`.
        case logDone
        /// "Copiar para…" do treino do dia.
        case copyWorkout
        /// Confirmação de "Excluir treino".
        case deleteWorkout
        /// "Criar plano de treino": nome e modelo.
        case createPlan
        /// "Novo treino": name and place (`newWorkout`).
        case newWorkout
        /// "Usar um treino que já existe": the workouts to put at the end of the cycle.
        case addToPlan
        /// "Ações do plano de treino".
        case planActions
        /// "Por dia da semana" (`week`).
        case week
        /// Confirmation of "Tirar do plano" for a day.
        case removeFromPlan(position: Int)
        /// The last workout of the plan does not leave it (RF-SAU-TREINO-017 C03).
        case planNeedsWorkout
        /// Confirmation of "Arquivar plano de treino".
        case archivePlan
        /// "Copiar de alguém da família": os planos dos outros.
        case copyFrom([PlanSource])
    }

    /// Plano de outro membro que dá para copiar.
    public struct PlanSource: Equatable, Sendable, Identifiable {
        public let plan: WorkoutPlan
        public let member: HealthMember
        public var id: String { plan.id }
    }

    public private(set) var state: Load<TrainingOverview> = .loading
    /// Sem rede para ler o plano, a sessão em andamento neste aparelho ainda pode continuar.
    public private(set) var offlineSession: WorkoutSession?
    public var tab: Tab = .overview { didSet { if case .day(let p) = tab { openedDay = p } } }
    public var sheet: Sheet?
    /// What is typed in "Registrar treino feito"; it counts only while `sheet` is `.logDone`.
    public var logDone: LogDoneForm?
    /// The form of `Sheet.newWorkout`.
    public var newWorkout: NewWorkoutForm?
    /// The form of `Sheet.week`.
    public var week: WeekForm?
    public private(set) var busy = false
    public var actionError: WorkoutsError?
    /// Para "Desfazer" a remoção.
    private var undo: (item: WorkoutItem, index: Int, workoutId: String)?
    public let useCases: WorkoutsUseCases
    public let flow: WorkoutsFlow

    public init(useCases: WorkoutsUseCases, flow: WorkoutsFlow) { self.useCases = useCases; self.flow = flow }

    public var data: TrainingOverview? { state.value }

    /// Treinos que este aparelho acabou de salvar. O lado de leitura do serviço atrasa o comando: por alguns segundos, a
    /// leitura pode devolver a versão anterior, e a tela voltaria sem os exercícios recém-adicionados (DIV-219). Enquanto a
    /// leitura não alcança, a tela mostra o que foi salvo e relê em 1, 2 e 4 s (o recuo por tempo do ADR-0078, item 5).
    /// `before`: the workout as it was, when the service is the one that changes it. Any other answer already is the change,
    /// even if it is not the one this device expected.
    private var written: [String: (workout: Workout, before: Workout?, at: Date)] = [:]
    private static let writtenWindow: TimeInterval = 15
    /// The last of `written` that the service took: what stays when it refuses an order shown before it answered.
    @ObservationIgnored private var taken: [String: (workout: Workout, before: Workout?, at: Date)] = [:]
    /// The same for the order of the days: `plan` is shown while the reading side still answers one of the orders `before` it.
    /// Two days moved in a row leave two of them.
    private var writtenPlan: (before: [WorkoutPlan], plan: WorkoutPlan, at: Date)?
    private var catchingUp = false
    /// A read that started before a change and answers after it shows the workouts of before: it is made again (DIV-2292).
    @ObservationIgnored private var changes = 0
    /// Two reads on their way: the one that started later stays on the screen, whichever answers last.
    @ObservationIgnored private var reads = 0
    @ObservationIgnored private var shownRead = 0

    /// Guarda o treino salvo para ele valer sobre uma leitura atrasada.
    public func remember(_ w: Workout, over before: Workout? = nil) {
        show(w, over: before)
        taken[w.id] = written[w.id]
    }

    private func show(_ w: Workout, over before: Workout? = nil) {
        written[w.id] = (w, before, useCases.now)
        changes += 1
    }

    /// The service has no id for an item: each read names them by place, so what counts is what the person sees.
    private static func same(_ a: Workout, _ b: Workout) -> Bool {
        func supersets(_ w: Workout) -> [Int?] {
            w.items.map { item in item.supersetId.flatMap { id in w.items.firstIndex { $0.supersetId == id } } }
        }
        return a.name == b.name && a.manualMinutes == b.manualMinutes && a.items.count == b.items.count
            && zip(a.items, b.items).allSatisfy { $0.exercise.id == $1.exercise.id && $0.sets == $1.sets && $0.restSeconds == $1.restSeconds }
            && supersets(a) == supersets(b)
    }

    /// "Atualizar o treino com essas mudanças" and "Usar as cargas de hoje como alvo": the service changes the workout with
    /// the session, and the plan shows the change at once (RF-SAU-EXECUCAO-008 C02 and C03, DIV-2301).
    private func rememberTaken() {
        guard let taken = flow.taken else { return }
        flow.taken = nil
        guard let id = taken.session.workoutId,
              let before = data?.workouts.first(where: { $0.id == id }) ?? taken.workout, before.id == id else { return }
        var w = SessionRules.updatedWorkout(before, from: taken.session, applyChanges: taken.options.updateWorkout, useLoads: taken.options.useTodayLoads)
        guard !w.items.isEmpty else { return }
        w.lastSessionAt = taken.session.endedAt ?? taken.session.lastActivityAt
        // The service makes this content: its version comes with the next read (DIV-2349).
        w.version = nil
        remember(w, over: before)
    }

    /// The workouts read, with the exercises named as in the ones `shown` (DIV-2293).
    private static func keepingIds(_ fetched: TrainingOverview, of shown: (String) -> Workout?) -> TrainingOverview {
        var d = fetched
        for read in fetched.workouts {
            guard let known = shown(read.id) else { continue }
            var same = read
            same.items = WorkoutRules.keepingIds(read.items, of: known.items)
            if same.items != read.items { d = d.replacing(same) }
        }
        return d
    }

    /// Aplica os treinos salvos que a leitura ainda não mostra; devolve se algum ainda estava atrás.
    private func applyWritten(_ fetched: TrainingOverview) -> (TrainingOverview, behind: Bool) {
        var d = Self.keepingIds(fetched) { id in written[id]?.workout ?? state.value?.workouts.first { $0.id == id } }
        var behind = false
        for (id, entry) in written {
            if useCases.now.timeIntervalSince(entry.at) > Self.writtenWindow { written[id] = nil; continue }
            guard let read = d.workouts.first(where: { $0.id == id }) else { written[id] = nil; continue }
            // By version when both are known: a change taken back looks the same as the workout of before it.
            let caughtUp = if let now = read.version, let saved = entry.workout.version { now >= saved } else {
                Self.same(read, entry.workout) || entry.before.map { !Self.same(read, $0) } == true
            }
            if caughtUp { written[id] = nil; taken[id] = nil } else { d = d.replacing(entry.workout); behind = true }
        }
        if let w = writtenPlan {
            // By the days alone: the last done position is a guess of this device until the service answers.
            let old = fetched.plan.map { read in
                read.id == w.plan.id && read.model != w.plan.model && w.before.contains { $0.model == read.model }
            } ?? false
            if old, useCases.now.timeIntervalSince(w.at) <= Self.writtenWindow {
                d = d.reordered(w.plan)
                behind = true
            } else { writtenPlan = nil }
        }
        return (d, behind || rereads)
    }

    /// The reads of `catchUp` fit in this window: 7 s of waiting plus the time each one takes.
    private var rereads: Bool { flow.changedByService.map { useCases.now.timeIntervalSince($0) <= Self.writtenWindow } ?? false }

    private func catchUp() {
        guard !catchingUp else { return }
        catchingUp = true
        Task { [weak self] in
            for wait in [1_000, 2_000, 4_000] {
                try? await Task.sleep(for: .milliseconds(wait))
                guard let self, !self.written.isEmpty || self.writtenPlan != nil || self.rereads else { break }
                await self.refresh(catchingUp: true)
            }
            self?.catchingUp = false
        }
    }

    public func refresh() async { await refresh(catchingUp: false) }

    /// With Treinos on screen: a session that went up after being saved without network, whose workout was not updated
    /// (RF-SAU-EXECUCAO-008 C07).
    public func followNotUpdatedNotices() async {
        let changes = useCases.sessionChanges.stream()
        await tellNotUpdated()
        for await _ in changes { await tellNotUpdated() }
    }
    /// "Treino em andamento" follows the session of this device, even under the screen of the session: whoever comes back finds
    /// it in place. Waiting for the service to answer, it came in after the list and pushed it down (DIV-2910).
    public func followOngoing() async {
        let changes = useCases.sessionChanges.stream()
        await showOngoing()
        for await _ in changes { await showOngoing() }
    }
    func showOngoing() async {
        guard let id = data?.member.id else { return }
        let session = await useCases.ongoing(memberId: id)
        if let d = data, d.member.id == id, d.ongoing != session { state = .ready(d.with(ongoing: session)) }
    }
    func tellNotUpdated() async { if await useCases.takeNotUpdatedNotice() { flow.flash = .savedWorkoutChanged } }

    private func refresh(catchingUp: Bool) async {
        rememberTaken()
        reads += 1
        let read = reads, before = changes
        // O membro escolhido em outra seção de Saúde vale aqui também (RN-APP-NAV-008).
        let chosen = flow.destination?.memberId ?? flow.memberId
        do {
            let fetched = try await useCases.overview(memberId: chosen, calendar: Fmt.calendar)
            guard read > shownRead else { return }
            guard before == changes else { return await refresh(catchingUp: catchingUp) }
            shownRead = read
            show(fetched, catchingUp: catchingUp)
            readLibrary()
        } catch {
            if let chosen, asWorkoutsError(error).kind == .forbidden, let own = try? await useCases.overview(memberId: nil, calendar: Fmt.calendar),
               !own.members.contains(where: { $0.id == chosen }) {
                guard read > shownRead else { return }
                shownRead = read
                // The chosen member is not in the family any more: back to "Você", with nothing open that was theirs (DIV-2116).
                sheet = nil
                undo = nil
                openedDay = nil
                tab = .overview
                flow.memberLeft()
                show(own, catchingUp: catchingUp)
            } else if state.value == nil {
                offlineSession = await useCases.ongoingOnDevice()
                state = .failed(asWorkoutsError(error))
            }
        }
    }

    @ObservationIgnored private var libraryRead = false

    /// The library is for the search (ADR-0076): it comes after the plan is on screen, once, and whoever opens it meanwhile waits for
    /// the same download (DIV-2931). Asked with the member, as the search asks: that list also answers whoever does not name one.
    private func readLibrary() {
        guard !libraryRead, let member = data?.member.id else { return }
        libraryRead = true
        Task { [gateway = useCases.gateway] in
            guard (try? await gateway.recentExerciseIds(memberId: member)) != nil else { return }
            _ = try? await gateway.exercises()
        }
    }

    private func show(_ fetched: TrainingOverview, catchingUp: Bool) {
        let (d, behind) = applyWritten(fetched)
        flow.memberId = d.member.id
        state = .ready(d)
        if behind && !catchingUp { catchUp() }
    }

    /// "Tentar de novo" no erro.
    public func retry() async {
        state = .loading
        await refresh()
    }

    public func select(member: String) async {
        guard member != flow.memberId else { return }
        flow.memberId = member
        flow.destination?.memberId = member
        tab = .overview
        changes += 1
        await refresh()
    }

    /// O dia mostrado no detalhe (aba "Dia 3 · Pernas 1"); sem plano, o próximo.
    public var selectedDay: PlanDay? {
        guard let d = data else { return nil }
        switch tab {
        case .day(let p): return d.day(at: p)
        case .overview: return openedDay.flatMap { p in d.day(at: p).flatMap { $0.workout != nil ? $0 : nil } } ?? d.next
        }
    }

    /// The guided session of the workout shown is open: it goes on from there, with no quick log (RF-SAU-TREINO-007 C06).
    public var ongoingHere: Bool {
        guard let id = selectedDay?.workout?.id else { return false }
        return data?.ongoing?.workoutId == id
    }

    /// "Registrar como feito": the sheet starts with now and the estimate of the workout (RF-SAU-TREINO-007 C04).
    public func openLogDone() {
        guard let w = selectedDay?.workout, !ongoingHere else { return }
        logDone = LogDoneForm(workout: w, sessionId: useCases.ids.uuid(), now: useCases.now)
        sheet = .logDone
    }

    /// "Registrar": the day shows "feito hoje" and the plan moves on; refused, the sheet stays with what was typed.
    public func saveLogDone() async {
        guard sheet == .logDone, let d = data, var form = logDone, !form.saving else { return }
        form.tried = true; form.failed = false
        guard let at = form.at, form.dayOk, form.timeOk, form.minutesOk else { logDone = form; return }
        form.saving = true
        logDone = form
        let next = PlanRules.positionDone(d.plan, workoutId: form.workout.id)
            .flatMap { PlanRules.next(d.plan?.cycle ?? [], lastDone: $0)?.position }
        do {
            try await useCases.logDone(form.workout, sessionId: form.sessionId, at: at, minutes: Int(form.minutes.trimmingCharacters(in: .whitespaces)),
                                       member: d.member, viewer: d.viewer, calendar: Fmt.calendar)
            changes += 1
            sheet = nil
            logDone = nil
            flow.flash = .logged(name: form.workout.name, at: at, nextDay: next.map { $0 + 1 })
            await refresh()
        } catch {
            logDone?.saving = false
            logDone?.failed = true
        }
    }

    public func item(_ id: String) -> WorkoutItem? { selectedDay?.workout?.items.first { $0.id == id } }

    @ObservationIgnored private var waiting: [CheckedContinuation<Void, Never>] = []

    /// The commands go one at a time, in the order they were made: one made while another is on its way waits for it, and
    /// starts from what it left, instead of being lost (DIV-2105, DIV-2151).
    private func takeTurn() async {
        if busy { await withCheckedContinuation { waiting.append($0) } } else { busy = true }
    }

    private func endTurn() {
        if waiting.isEmpty { busy = false } else { waiting.removeFirst().resume() }
    }

    /// What a command made over `asked` starts from when its turn comes: always the same member, even with another one
    /// chosen meanwhile.
    private func latest(_ asked: TrainingOverview) async -> TrainingOverview {
        if let d = data, d.member.id == asked.member.id { return d }
        guard let read = try? await useCases.overview(memberId: asked.member.id, calendar: Fmt.calendar) else { return asked }
        // The command names the exercises as the screen it was made on did (DIV-2293).
        return Self.keepingIds(read) { id in asked.workouts.first { $0.id == id } }
    }

    @ObservationIgnored private var running: Set<String> = []

    /// What a sheet or a dialog asks for goes once: a second tap while it closes does nothing (DIV-2183).
    private func once(_ name: String, _ block: () async -> Bool) async -> Bool {
        guard running.insert(name).inserted else { return false }
        defer { running.remove(name) }
        return await block()
    }

    private func act(_ block: () async throws -> Void) async -> Bool {
        await takeTurn()
        actionError = nil
        defer { endTurn() }
        do { try await block() } catch {
            let e = asWorkoutsError(error)
            actionError = e
            flow.flash = e.code == WorkoutsUseCases.noExercises ? .needsExercise : .failed
            return false
        }
        changes += 1
        await refresh()
        return true
    }

    /// Reads again until `done` says the reading side of the service caught up with a command (DIV-219).
    func settle(until done: (TrainingOverview) -> Bool) async {
        for wait in [0, 300, 700, 1_000, 2_000, 3_000, 3_000] {
            if wait > 0 { try? await Task.sleep(for: .milliseconds(wait)) }
            await refresh()
            if let d = data, done(d) { return }
        }
    }

    /// Reads until the plan is no longer `before`, and goes back to the overview: the days may have moved.
    func planChanged(from before: WorkoutPlan?, member: String) async {
        await settle { $0.member.id != member || $0.plan != before }
        guard data?.member.id == member else { return }
        openedDay = nil
        tab = .overview
    }

    /// A command that changes the active plan: closes what is open and says when it was not saved.
    @discardableResult
    private func changePlan(_ block: (TrainingOverview) async throws -> Void) async -> Bool {
        guard let asked = data else { return false }
        sheet = nil
        await takeTurn()
        actionError = nil
        defer { endTurn() }
        let d = await latest(asked)
        do { try await block(d) } catch {
            let e = asWorkoutsError(error)
            actionError = e
            if e.code == WorkoutsUseCases.planNeedsAWorkout { sheet = .planNeedsWorkout } else { flow.flash = .notSaved }
            return false
        }
        changes += 1
        await planChanged(from: d.plan, member: d.member.id)
        return true
    }

    private func update(_ change: (inout Workout) -> Void) async -> Bool {
        guard let id = selectedDay?.workout?.id else { return false }
        return await update(id, change)
    }

    private func update(_ workoutId: String, _ change: (inout Workout) -> Void) async -> Bool {
        guard let asked = data else { return false }
        return await act {
            guard var w = await latest(asked).workouts.first(where: { $0.id == workoutId }) else { throw WorkoutsError(.notFound) }
            change(&w)
            w.version = try await useCases.updateWorkout(w, member: asked.member, viewer: asked.viewer)
            remember(w)
            // Shown even when the read after it fails: the next change starts from here and would undo this one.
            if let d = data, d.member.id == asked.member.id { state = .ready(d.replacing(w)) }
        }
    }

    /// A change of a workout asked from another screen, which shows the error itself: it waits its turn and starts from the
    /// latest workout, like the others (DIV-2188). `block` gives the workout to save, or `nil` when there is nothing to do.
    func change(_ workoutId: String, _ block: (Workout, TrainingOverview) async throws -> Workout?) async throws {
        guard let asked = data else { throw WorkoutsError(.notFound) }
        await takeTurn()
        defer { endTurn() }
        let d = await latest(asked)
        guard let w = d.workouts.first(where: { $0.id == workoutId }) else { throw WorkoutsError(.notFound) }
        guard var updated = try await block(w, d) else { return }
        updated.version = try await useCases.updateWorkout(updated, member: asked.member, viewer: asked.viewer)
        // Sem isto, a leitura atrasada voltava ao treino só com o supino (DIV-219).
        remember(updated)
        if let d = data, d.member.id == asked.member.id { state = .ready(d.replacing(updated)) }
        await refresh()
    }

    public func remove(itemId: String) async {
        guard let day = selectedDay, let w = day.workout, let i = w.items.firstIndex(where: { $0.id == itemId }) else { return }
        let it = w.items[i]
        sheet = nil
        if await update({ $0.items.removeAll { $0.id == itemId } }) {
            undo = (it, i, w.id)
            flow.flash = .removed(exercise: it.exercise.name(flow.language), day: day.position + 1)
        }
    }

    public func undoRemove() async {
        guard let u = undo else { return }
        undo = nil
        flow.flash = nil
        // Only the exercise comes back: what was changed after it left stays.
        let fresh = useCases.ids.uuid()
        _ = await update(u.workoutId) { w in
            var item = u.item
            if w.items.contains(where: { $0.id == item.id }) { item.id = fresh }
            w.items.insert(item, at: min(u.index, w.items.count))
        }
    }

    public func move(itemId: String, by delta: Int) async {
        sheet = nil
        _ = await update { $0.items = WorkoutRules.move($0.items, itemId: itemId, by: delta) }
    }

    /// Arrastado pela alça ou depois de tocar e segurar: a lista muda na hora e o serviço guarda (RF-SAU-TREINO-012 C01).
    public func moveBlock(from: Int, to: Int) async {
        guard let d = data, var w = selectedDay?.workout else { return }
        let items = WorkoutRules.moveBlock(w.items, from: from, to: to)
        guard items != w.items else { return }
        w.items = items
        // Of the order before: the answer brings the one of this (DIV-2349).
        w.version = nil
        // On the screen already: a read that answers before the service has the new order does not take it back (DIV-2292).
        show(w)
        state = .ready(d.replacing(w))
        // Only the order: what another change did to the items stays.
        let order = Dictionary(items.enumerated().map { ($1.id, $0) }, uniquingKeysWith: { a, _ in a })
        if !(await update { w in w.items.sort { (order[$0.id] ?? items.count) < (order[$1.id] ?? items.count) } }) {
            if let kept = written[w.id], Self.same(kept.workout, w) { written[w.id] = taken[w.id] }
            await refresh()
        }
    }

    public func move(itemId: String, before targetId: String) async {
        _ = await update { $0.items = WorkoutRules.move($0.items, itemId: itemId, before: targetId) }
    }

    /// "Fazer superset com…": com o de baixo; no último, com o de cima.
    public func superset(itemId: String) async {
        sheet = nil
        guard let items = selectedDay?.workout?.items, let i = items.firstIndex(where: { $0.id == itemId }) else { return }
        let other = i + 1 < items.count ? items[i + 1].id : (i > 0 ? items[i - 1].id : nil)
        let group = useCases.ids.uuid()
        guard let other, WorkoutRules.makeSuperset(items, itemId, with: other, groupId: group) != nil else { return }
        // Over what the change before it left: the items on the screen may still have an exercise that is on its way out.
        _ = await update { $0.items = WorkoutRules.makeSuperset($0.items, itemId, with: other, groupId: group) ?? $0.items }
    }

    public func ungroup(_ supersetId: String) async {
        _ = await update { $0.items = WorkoutRules.ungroup($0.items, supersetId: supersetId) }
    }

    public func saveSets(itemId: String, sets: [SetTarget], rest: Int) async {
        sheet = nil
        _ = await update { w in
            guard let i = w.items.firstIndex(where: { $0.id == itemId }) else { return }
            w.items[i].sets = sets
            w.items[i].restSeconds = rest
        }
    }

    public func openSwap(itemId: String) async {
        guard let it = item(itemId) else { return }
        // Os que já estão no dia não entram nas sugestões (trocar por um deles repetiria o exercício no treino).
        let inDay = Set(selectedDay?.workout?.items.map(\.exercise.id) ?? [])
        let list = (try? await useCases.swapSuggestions(for: it.exercise, excluding: inDay, language: flow.language)) ?? []
        sheet = .swap(itemId: itemId, suggestions: list)
    }

    public func swap(itemId: String, to exercise: Exercise) async {
        sheet = nil
        _ = await update { w in
            guard let i = w.items.firstIndex(where: { $0.id == itemId }) else { return }
            w.items[i] = WorkoutRules.swap(w.items[i], to: exercise)
        }
    }

    public var copyTargets: [HealthMember] {
        guard let d = data else { return [] }
        return WorkoutAccess.copyTargets(d.members, viewer: d.viewer, source: d.member.id)
    }

    public func copyPlan(to target: HealthMember) async {
        guard let d = data, let plan = d.plan else { return }
        sheet = nil
        if await once("copy plan \(target.id)", { await act { try await useCases.copyPlan(plan, to: target, viewer: d.viewer, members: d.members) } }) {
            flow.flash = .copied(member: target.name)
        }
    }

    public func copyWorkout(to target: HealthMember) async {
        guard let d = data, let w = selectedDay?.workout else { return }
        sheet = nil
        _ = await once("copy workout \(target.id)") { await act { try await useCases.copyWorkout(w, to: target, viewer: d.viewer, members: d.members) } }
    }

    /// Treino aberto em "Editar treino".
    public func workout(_ id: String) -> Workout? { data?.workouts.first { $0.id == id } }

    /// "Salvar" de "Editar treino": o nome novo (os exercícios e as séries já são salvos ao mudar).
    @discardableResult
    public func rename(workoutId: String, to name: String) async -> Bool {
        let trimmed = name.trimmingCharacters(in: .whitespacesAndNewlines)
        guard workout(workoutId) != nil, !trimmed.isEmpty else { return false }
        // A second tap would close the screen that comes after this one, too.
        return await once("rename \(workoutId)") { await update(workoutId) { $0.name = trimmed } }
    }

    /// "Excluir treino" confirmado: sai do plano; as sessões registradas ficam (RF-SAU-TREINO-005).
    @discardableResult
    public func deleteWorkout(_ id: String) async -> Bool {
        guard let d = data, let w = workout(id) else { return false }
        sheet = nil
        let ok = await once("delete \(id)") { await act { try await useCases.deleteWorkout(w, member: d.member, viewer: d.viewer) } }
        if ok { tab = .overview }
        return ok
    }

    /// "Criar plano de treino" (RF-SAU-TREINO-006, -010 C09). A plan needs a workout: without any, the first one is made
    /// now and the plan is saved with it. With workouts, the cycle takes them all and the week asks the day of each one.
    public func createPlan(name: String, weekly: Bool) async {
        guard let d = data, NewWorkouts.validName(name) else { return }
        let trimmed = name.trimmingCharacters(in: .whitespacesAndNewlines)
        if d.workouts.isEmpty { return openNewWorkout(newPlan: NewPlan(name: trimmed, weekly: weekly)) }
        if weekly {
            week = WeekForm(newPlan: trimmed)
            sheet = .week
            return
        }
        _ = await once("create plan") { await changePlan {
            let cycle = $0.workouts.prefix(PlanRules.maxPositions).map { CycleSlot.workout($0.id) }
            try await useCases.createPlan(name: trimmed, model: .cycle(cycle), member: $0.member, viewer: $0.viewer)
        } }
    }

    // MARK: Novo treino (RF-SAU-TREINO-003 C05 a C09)

    public func openNewWorkout(newPlan: NewPlan? = nil) {
        guard let d = data else { return }
        let suggested = NewWorkouts.nextLetter(d.workouts.map(\.name), word: T.workoutsWorkoutWord).map { "\(T.workoutsWorkoutWord) \($0)" } ?? ""
        let place: NewWorkoutForm.Place = if let newPlan { newPlan.weekly ? .week : .cycle(days: 0) } else {
            switch d.plan?.model { case nil: .none; case .weekly?: .week; case .cycle(let slots)?: .cycle(days: slots.count) }
        }
        let busyDays = newPlan == nil ? d.plan.map(PlanRules.week(of:)) ?? [:] : [:]
        let today = Weekday(calendarWeekday: Fmt.calendar.component(.weekday, from: useCases.now))
        newWorkout = NewWorkoutForm(name: suggested, suggested: suggested, place: place, weekday: NewWorkouts.firstRestDay(busyDays, today: today),
                                    newPlan: newPlan, existing: newPlan == nil && d.plan != nil && !d.workouts.isEmpty)
        sheet = .newWorkout
    }

    /// "Escolher exercícios": the draft to take to the library; `nil` while the name is not valid.
    public func chooseExercises() -> NewWorkoutDraft? {
        guard let form = newWorkout else { return nil }
        guard form.valid else { newWorkout?.tried = true; return nil }
        sheet = nil
        return form.draft
    }

    /// "Usar um treino que já existe": the week to fill, or the workouts to put at the end of the cycle.
    public func useExisting() {
        if case .weekly? = data?.plan?.model { openWeek() } else { sheet = .addToPlan }
    }

    public func addToPlan(_ workoutId: String) async { _ = await once("add \(workoutId)") { await append(.workout(workoutId)); return true } }
    /// A day of the cycle dragged, or moved by its accessibility actions, to another position (RF-SAU-TREINO-010 C07). The list
    /// changes at once, and the day that was open goes with its workout.
    /// Another day can be moved before the last one is saved.
    public func moveDay(from: Int, to: Int) async {
        guard let d = data, let plan = d.plan, plan.isCycle else { return }
        let moved = PlanRules.movingDay(from, to: to, in: plan)
        guard moved != plan else { return }
        if savedOrder == nil { savedOrder = (plan, openedDay) }
        let opened = openedDay.map { $0 < d.days.count ? PlanRules.position($0, movingDay: from, to: to) : $0 }
        openedDay = opened
        // Written before it is saved: a read in the middle does not bring back the order from before.
        let earlier = writtenPlan.flatMap { $0.plan.id == plan.id ? $0.before : nil } ?? []
        writtenPlan = (earlier + [plan], moved, useCases.now)
        state = .ready(d.reordered(moved))
        moves += 1
        let mine = moves
        let ok = await act {
            guard let now = await latest(d).plan, now.id == plan.id, now.isCycle else { throw WorkoutsError(.conflict) }
            let order = PlanRules.ordering(now, like: moved)
            try await useCases.savePlan(order, member: d.member, viewer: d.viewer)
            savedOrder = (order, opened)
            // A later move shows its own order, which has this one.
            if mine == moves { writtenPlan = ((writtenPlan?.before ?? earlier + [plan]) + (now.model == order.model ? [] : [now]), order, useCases.now) }
        }
        guard mine == moves else { return }
        let last = savedOrder
        savedOrder = nil
        if !ok {
            writtenPlan = nil
            if let last, let shown = data, shown.plan?.id == plan.id {
                openedDay = last.opened
                state = .ready(shown.reordered(last.plan))
            }
            flow.flash = .notSaved
            await refresh()
        }
    }

    @ObservationIgnored private var moves = 0
    /// The last order the service took while days are being moved, and the day open in it: what comes back if a move fails.
    @ObservationIgnored private var savedOrder: (plan: WorkoutPlan, opened: Int?)?

    /// "Adicionar folga" no fim do ciclo.
    public func addRest() async { await append(.rest) }
    /// Tried again after a lost answer, it sends the same list again, so the day enters once. Read again since, the person sees
    /// that day, and one more is a new wish.
    private func append(_ slot: CycleSlot) async {
        await changePlan { d in
            guard let plan = d.plan else { return }
            try await useCases.append(slot, to: plan, member: d.member, viewer: d.viewer)
        }
    }

    // MARK: Modelo do plano (RF-SAU-TREINO-006 C01, -010 C08)

    public func openWeek() {
        guard let plan = data?.plan else { return }
        week = WeekForm(plan: plan)
        sheet = .week
    }

    public func saveWeek() async {
        guard let form = week, form.valid else { return }
        if form.newPlan == nil, data?.plan?.model == form.model { sheet = nil; return }
        _ = await once("save week") { await changePlan { d in
            if let name = form.newPlan {
                try await useCases.createPlan(name: name, model: form.model, member: d.member, viewer: d.viewer)
            } else if var plan = d.plan {
                plan.model = form.model
                plan.lastDonePosition = nil
                try await useCases.savePlan(plan, member: d.member, viewer: d.viewer)
            }
        } }
    }

    /// "Por estrutura", from a weekly plan.
    public func useStructure() async {
        await changePlan { d in
            // A second tap, or asked again after a lost answer: the plan is already as asked.
            guard let plan = d.plan, !plan.isCycle else { return }
            try await useCases.savePlan(PlanRules.byStructure(plan), member: d.member, viewer: d.viewer)
        }
    }

    // MARK: Tirar do plano e arquivar (RF-SAU-TREINO-017, -018)

    public func askRemoveFromPlan() {
        guard let plan = data?.plan, let day = selectedDay, !day.loose, day.workout != nil else { return }
        sheet = PlanRules.removingDay(day.position, from: plan) == nil ? .planNeedsWorkout : .removeFromPlan(position: day.position)
    }

    public func removeFromPlan(position: Int) async {
        guard let removed = data?.day(at: position)?.workout else { return }
        let name = removed.name
        let ok = await once("remove from plan") { await changePlan { d in
            guard let plan = d.plan else { return }
            // A change that was on its way may have moved the day.
            let same = d.day(at: position)?.workout?.id == removed.id
            guard let position = same ? position : d.days.first(where: { $0.workout?.id == removed.id })?.position else { throw WorkoutsError(.notFound) }
            try await useCases.removeFromPlan(plan, position: position, member: d.member, viewer: d.viewer)
        } }
        if ok { flow.flash = .removedFromPlan(workout: name) }
    }

    public func archivePlan() async {
        guard let plan = data?.plan else { return }
        if await once("archive", { await changePlan { _ in try await useCases.archivePlan(id: plan.id) } }) { flow.flash = .archived(plan: plan.name) }
    }

    /// Opens the detail of a workout, in the plan or free.
    public func open(workoutId: String) {
        guard let d = data, let day = (d.days + d.looseDays).first(where: { $0.workout?.id == workoutId }) else { return }
        tab = .day(day.position)
    }

    /// "Copiar de alguém da família": os planos dos outros membros visíveis.
    public func openCopyFrom() async {
        guard let d = data else { return }
        var sources: [PlanSource] = []
        for m in d.members where m.id != d.member.id {
            if let p = try? await useCases.gateway.plan(memberId: m.id) { sources.append(PlanSource(plan: p, member: m)) }
        }
        sheet = .copyFrom(sources)
    }

    public func copy(from source: PlanSource) async {
        _ = await once("copy from") { await changePlan { d in try await useCases.copyPlan(source.plan, to: d.member, viewer: d.viewer, members: d.members) } }
    }

    /// "Iniciar treino": o próximo (overview) ou o dia aberto. Havendo sessão em andamento, pergunta.
    @discardableResult
    public func start(replacing: Bool = false) async -> Bool {
        guard let d = data else { return false }
        // Na visão geral começa o próximo; no dia, o dia aberto.
        let workout = tab == .overview ? d.next?.workout : selectedDay?.workout
        return await begin(workout, member: d.member, viewer: d.viewer, replacing: replacing)
    }

    public func startFree() async -> Bool {
        guard let d = data else { return false }
        return await begin(nil, member: d.member, viewer: d.viewer, replacing: false)
    }

    @ObservationIgnored private var starting = false
    @ObservationIgnored private var opening = false

    private func begin(_ workout: Workout?, member: HealthMember, viewer: Viewer, replacing: Bool) async -> Bool {
        guard !starting else { return false }
        starting = true
        await takeTurn()
        defer { starting = false; endTurn() }
        // With the changes that were still being saved.
        let workout = workout.map { w in data?.workouts.first { $0.id == w.id } ?? w }
        do {
            let s = try await useCases.start(workout: workout, member: member, viewer: viewer, freeName: flow.freeWorkoutName, replacing: replacing)
            sheet = nil
            flow.preview = nil
            flow.session = s
            flow.sessionWorkout = workout
            flow.push(.session)
            return true
        } catch let e as WorkoutsError where e.kind == .conflict {
            if let ongoing = await useCases.ongoing(memberId: member.id) { sheet = .conflict(ongoing, pending: workout) }
            return false
        } catch {
            actionError = asWorkoutsError(error)
            sheet = nil
            flow.flash = .failed
            return false
        }
    }

    /// Toque num exercício do dia: com o treino em andamento, a sessão nesse exercício (RF-SAU-EXECUCAO-001 C06); senão, o
    /// treino parado nele, sem iniciar (C05).
    public func openExercise(_ item: WorkoutItem) async {
        // A slow touch may count as a touch and as a hold (DIV-2335): the second one finds the first on its way or arrived.
        guard !opening, flow.screen != .session else { return }
        opening = true
        defer { opening = false }
        guard let d = data, let w = selectedDay?.workout, let i = w.items.firstIndex(where: { $0.id == item.id }) else { return }
        await flow.settled()
        guard var s = await useCases.ongoing(memberId: d.member.id), s.workoutId == w.id else {
            flow.preview = WorkoutPreview(session: useCases.preview(w, member: d.member, viewer: d.viewer, exercise: i),
                                          workout: w, member: d.member, viewer: d.viewer)
            flow.push(.session)
            return
        }
        // A sessão esquecida pergunta antes: ir ao exercício contaria as horas em que ficou aberta (RF-SAU-EXECUCAO-009 C03).
        if !SessionRules.isForgotten(s, now: useCases.now) {
            // A sessão pode ter trocado ou acrescentado exercícios: vale o exercício, e não só o lugar dele no treino.
            let same = s.exercises.indices.filter { s.exercises[$0].exercise.id == item.exercise.id }
            if let to = same.contains(i) ? i : same.first, to != s.currentIndex {
                SessionRules.go(&s, to: to)
                s.lastActivityAt = useCases.now
                await useCases.persist(s, language: flow.language)
            }
        }
        flow.preview = nil
        flow.session = s
        flow.sessionWorkout = w
        flow.push(.session)
    }

    /// "Continuar a sessão".
    public func resume() async {
        flow.preview = nil
        guard case .conflict(let s, _)? = sheet else {
            if let s = data?.ongoing ?? offlineSession { flow.session = s; flow.push(.session) }
            return
        }
        sheet = nil
        flow.session = s
        flow.push(.session)
    }

    /// "Voltar ao treino" of the Home: the open session of whoever is using the app, whichever member or session was open
    /// here. It comes from the device, so it needs no network. With none open on this device, it stays on the plan.
    public func resumeOwn() async {
        await flow.settled()
        let own = await useCases.ownOnDevice()
        sheet = nil
        flow.memberId = nil
        flow.destination?.memberId = nil
        tab = .overview
        if let own { flow.goOn(with: own) } else { flow.reset(); await refresh() }
    }

    /// "Descartar e começar outra".
    public func discardAndStart() async {
        guard case .conflict(let s, let pending)? = sheet, let d = data else { return }
        _ = try? await flow.close { await useCases.discard(s) }
        _ = await begin(pending, member: d.member, viewer: d.viewer, replacing: true)
    }
}

// MARK: - BibliotecaExercicios

@Observable @MainActor
public final class LibraryModel {
    public var query = ""
    public var regions: Set<MuscleRegion> = []
    public var equipment: Set<Equipment> = []
    public private(set) var results: [Exercise] = []
    /// The last load answered: only then an empty list means that nothing was found.
    private var answered = false
    /// The last load failed, with nothing to show: the screen says so, and is never blank (RF-APP-DADOS-003).
    public private(set) var notRead = false
    /// Nothing found by the text or by the filters alone, which has its own message and "Criar exercício da família".
    public var nothingFound: Bool { results.isEmpty && picked.isEmpty && (!query.isEmpty || answered && activeFilters > 0) }
    public private(set) var recent: [String] = []
    /// Escolhidos (na ordem do toque).
    public var selected: [String] = []
    public var creating = false
    /// The "Filtros" sheet is open; each choice in it applies at once (RF-SAU-EXERCICIO-001 C07).
    public var filtersOpen = false
    public var activeFilters: Int { regions.count + equipment.count }
    public var actionError: WorkoutsError?
    /// Why the new workout was not created.
    public enum CreateFailure: Equatable, Sendable {
        case notSaved
        /// The plan changed and the chosen place is gone: saving again keeps it as a free workout (RN-SAU-TREINO-017).
        case placeRefused
    }
    public private(set) var createFailure: CreateFailure?
    public private(set) var savingWorkout = false
    private var dropsPlace = false
    private var initialized = false
    /// Number of the last load: typing or tapping two filters quickly leaves loads in flight, and an older one that
    /// finishes last must not replace the list of the current search and filters.
    private var loads = 0
    /// Exercícios já vistos, para os escolhidos continuarem no topo quando a busca não os traz (RN-SAU-EXERCICIO-001).
    private var known: [String: Exercise] = [:]
    /// Os escolhidos, na ordem do toque.
    public var picked: [Exercise] { selected.compactMap { known[$0] } }
    public let purpose: LibraryPurpose
    public let useCases: WorkoutsUseCases
    public let flow: WorkoutsFlow

    public init(purpose: LibraryPurpose, useCases: WorkoutsUseCases, flow: WorkoutsFlow) {
        self.purpose = purpose; self.useCases = useCases; self.flow = flow
    }

    /// In a swap, what the workout already has, the exercise being swapped too: none can be chosen (RN-SAU-TREINO-014).
    public var inWorkout: Set<String> {
        guard case .swap(_, _, let exerciseId, let inWorkout) = purpose else { return [] }
        return Set(inWorkout).union([exerciseId])
    }

    /// Sugestões mostradas ao trocar sem busca.
    static let swapShown = 5

    public func refresh() async {
        await load()
        for e in results { known[e.id] = e }
        if selected.contains(where: { known[$0] == nil }) {
            for e in (try? await useCases.gateway.exercises()) ?? [] where selected.contains(e.id) { known[e.id] = e }
        }
    }

    private func load() async {
        loads += 1
        let load = loads
        let member = flow.memberId ?? ""
        recent = (try? await useCases.gateway.recentExerciseIds(memberId: member)) ?? []
        let named = !query.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty
        if case .swap(_, _, let exerciseId, _) = purpose, !named, let current = try? await useCases.exercise(exerciseId) {
            // Trocar: mesmos músculos primeiro, depois mesmo equipamento; os filtros só recortam essa ordem.
            if !initialized, let r = current.primary.first?.region { regions = [r]; initialized = true }
            let all = (try? await useCases.swapSuggestions(for: current, excluding: inWorkout, language: flow.language)) ?? []
            guard load == loads else { return }
            // Sem busca, as cinco mais próximas (como a lista de recentes); a busca por nome abre o catálogo todo.
            results = Array(all.filter { e in
                (regions.isEmpty || e.primary.contains { regions.contains($0.region) } || e.secondary.contains { g in regions.contains { $0.groups.contains(g) } })
                    && (equipment.isEmpty || equipment.contains(e.equipment.filterFamily))
            }.prefix(Self.swapShown))
            answered = true
            notRead = false
            return
        }
        let found = try? await useCases.search(query, filter: .init(regions: regions, equipment: equipment), language: flow.language,
                                               memberId: member)
        guard load == loads else { return }
        // A typed name finds what the workout already has, shown as such: the search never denies an exercise that exists.
        results = (found ?? []).filter { named || !inWorkout.contains($0.id) }
        answered = found != nil
        notRead = found == nil && picked.isEmpty
    }

    /// "Usados recentemente" only when the list starts with an exercise the member did (RN-SAU-EXERCICIO-004, DIV-2913).
    /// Choosing an exercise does not change it.
    public var startsWithRecent: Bool {
        if case .swap = purpose { return false }
        guard regions.isEmpty, equipment.isEmpty, let first = results.first else { return false }
        return recent.contains(first.id)
    }

    public func toggle(_ id: String) {
        if let i = selected.firstIndex(of: id) { selected.remove(at: i) } else { selected.append(id) }
    }

    public func toggle(_ e: Exercise) {
        known[e.id] = e
        toggle(e.id)
    }

    public func toggle(region: MuscleRegion?) async {
        if let region { if regions.contains(region) { regions.remove(region) } else { regions = [region] } } else { regions = [] }
        await refresh()
    }

    public func toggle(equipment e: Equipment) async {
        if equipment.contains(e) { equipment.remove(e) } else { equipment.insert(e) }
        await refresh()
    }

    /// Chosen on its own page (a new copy, for example).
    public func pick(_ e: Exercise) {
        known[e.id] = e
        if !selected.contains(e.id) { selected.append(e.id) }
    }

    /// Changed on its own page: the chosen ones on top of the list do not come from the search.
    public func changed(_ e: Exercise) {
        if known[e.id] != nil { known[e.id] = e }
        results = results.map { $0.id == e.id ? e : $0 }
        sent = nil
    }

    /// Deleted on its own page: it leaves the chosen ones and the list. The key of a creation without an answer goes too,
    /// since the service would answer it with an exercise that is gone.
    public func forget(_ id: String) {
        selected.removeAll { $0 == id }
        known[id] = nil
        results.removeAll { $0.id == id }
        sent = nil
    }

    /// "Limpar": takes every filter off and keeps the sheet open.
    public func clearFilters() async {
        regions = []; equipment = []
        await refresh()
    }

    /// Escolhidos que continuam na lista (busca nova não os tira da seleção).
    public var selectedExercises: [Exercise] {
        get async {
            let all = (try? await useCases.gateway.exercises()) ?? []
            // One that the read does not bring is still chosen: it must not leave the workout without a word (DIV-2303).
            return selected.compactMap { id in all.first { $0.id == id } ?? known[id] }
        }
    }

    /// The workout as it was when adding exercises to it had no answer, and which ones: the service may have taken them (DIV-2155).
    private var unansweredAdding: (before: Workout, exercises: [String])?

    /// "Adicionar N ao Dia 3": entram no fim do dia, com os padrões de série do dono do treino.
    public func addSelected(to training: TrainingModel) async -> Bool {
        guard case .addToDay(let position) = purpose, !savingWorkout,
              let id = training.data?.day(at: position)?.workout?.id else { return false }
        savingWorkout = true
        defer { savingWorkout = false }
        let picked = await selectedExercises
        let ids = useCases.ids
        var before: Workout?
        do {
            try await training.change(id) { w, d in
                before = w
                if let sent = unansweredAdding, sent.before.id == w.id, sent.exercises == picked.map(\.id),
                   w.items.map(\.exercise.id) == sent.before.items.map(\.exercise.id) + sent.exercises { return nil }
                // Os padrões são do dono do treino; sem conseguir lê-los, nada entra com outro valor (RN-SAU-TREINO-019).
                let defaults = try await useCases.gateway.trainingDefaults(memberId: d.member.id)
                var updated = w
                updated.items = WorkoutRules.append(picked, to: w.items, defaults: defaults) { _ in ids.uuid() }
                return updated
            }
            unansweredAdding = nil
            selected = []
            return true
        } catch {
            let e = asWorkoutsError(error)
            unansweredAdding = e.kind == .network ? before.map { ($0, picked.map(\.id)) } : nil
            actionError = e
            return false
        }
    }

    private struct NewWorkoutContent: Equatable {
        let name: String, memberId: String, exercises: [Exercise], defaults: TrainingDefaults, placement: PlanPlacement?, newPlan: String?
    }
    /// The new workout sent without an answer yet: its key and its items, whose ids are part of what is sent.
    private var sentWorkout: (content: NewWorkoutContent, id: String, items: [WorkoutItem], planMayExist: Bool)?

    /// "Adicionar N" de Novo treino: os escolhidos viram o treino do membro, com o nome e o lugar escolhidos antes
    /// (RF-SAU-TREINO-003, DIV-211). O lado de leitura do serviço atrasa o comando: relê os treinos por alguns segundos até o novo aparecer, para os
    /// Treinos voltarem com ele (passivo de E2E contra dev, 2026-12-18).
    public func createWorkout(in training: TrainingModel) async -> Bool {
        guard case .newWorkout(let draft) = purpose, let d = training.data, !savingWorkout else { return false }
        savingWorkout = true
        createFailure = nil
        defer { savingWorkout = false }
        let picked = await selectedExercises
        let ids = useCases.ids
        do {
            let place = dropsPlace ? nil : draft.placement
            let defaults = try await useCases.gateway.trainingDefaults(memberId: d.member.id)
            // Tried again after a lost answer, the same workout goes with the same key. Changed, it is another command: the
            // service refuses a key that comes back with other content (DIV-2155).
            let content = NewWorkoutContent(name: draft.name, memberId: d.member.id, exercises: picked, defaults: defaults, placement: place, newPlan: draft.newPlan)
            let sending = if let sentWorkout, sentWorkout.content == content { sentWorkout } else {
                (content: content, id: ids.uuid(), items: WorkoutRules.append(picked, to: [], defaults: defaults) { _ in ids.uuid() },
                 planMayExist: false)
            }
            sentWorkout = sending
            let w = try await useCases.createWorkout(id: sending.id, name: draft.name, items: sending.items, for: d.member, viewer: d.viewer,
                                                     placement: place, newPlan: draft.newPlan, planMayExist: sending.planMayExist) {
                switch $0 {
                case .undone: sentWorkout = nil
                case .unanswered: sentWorkout?.planMayExist = true
                }
            }
            sentWorkout = nil
            selected = []
            let inPlan = place != nil || draft.newPlan != nil
            await training.settle { o in inPlan ? o.days.contains { $0.workout?.id == w.id } : o.workouts.contains { $0.id == w.id } }
            return true
        } catch {
            let e = asWorkoutsError(error)
            actionError = e
            let refused = e.code.map(WorkoutsUseCases.placeRefused.contains) ?? false
            if refused { dropsPlace = true }
            createFailure = refused ? .placeRefused : .notSaved
            return false
        }
    }

    /// The family exercise being created (RF-SAU-EXERCICIO-003).
    var draft = ExerciseDraft()
    private struct NewExercise: Equatable {
        let name: String, primary: [MuscleGroup], equipment: Equipment, logType: LogType?, stopwatch: Bool?
    }
    /// What was sent without an answer yet, and its key.
    private var sent: (content: NewExercise, id: String)?
    private var saving = false
    enum SaveResult: Equatable { case saved, incomplete, busy, failed }

    /// "Salvar e adicionar": with something missing the fields say so (C02), and a failure keeps what was typed.
    func saveDraft() async -> SaveResult {
        draft.checked = true
        guard draft.nameError == nil, let log = draft.log else { return .incomplete }
        guard !saving else { return .busy }
        saving = true
        defer { saving = false }
        let created = await create(name: draft.name, primary: draft.primary, equipment: draft.equipment,
                                   logType: log.logType, stopwatch: log.usesStopwatch)
        return created == nil ? .failed : .saved
    }

    public func create(name: String, primary: [MuscleGroup], equipment: Equipment, logType: LogType?, stopwatch: Bool? = nil) async -> Exercise? {
        do {
            let viewer = try await useCases.gateway.viewer()
            // Tried again after a lost answer, the same exercise goes with the same key. Changed, it is another command: the
            // service refuses a key that comes back with other content.
            let content = NewExercise(name: name, primary: primary, equipment: equipment, logType: logType, stopwatch: stopwatch)
            let id = sent?.content == content ? sent!.id : useCases.newId()
            sent = (content, id)
            let e = try await useCases.createCustomExercise(id: id, name: name, primary: primary, equipment: equipment, logType: logType,
                                                               stopwatch: stopwatch, createdBy: viewer.memberId)
            sent = nil
            known[e.id] = e
            selected.append(e.id)
            creating = false
            // The new one is already chosen: the search it came from is over (DIV-2330).
            query = ""
            await refresh()
            return e
        } catch { actionError = asWorkoutsError(error); return nil }
    }
}

// MARK: - Planos de treino

/// TreinosPlano · planos (RF-SAU-TREINO-018): archive the active plan, choose or delete a saved one, open a free workout.
@Observable @MainActor
public final class PlansModel {
    public enum Sheet: Equatable, Sendable { case archive(PlanSummary), choose(PlanSummary), delete(PlanSummary) }
    public private(set) var state: Load<PlanShelf> = .loading
    public var sheet: Sheet?
    public private(set) var busy = false
    /// The last command was not saved.
    public var notSaved = false
    public let training: TrainingModel
    private var useCases: WorkoutsUseCases { training.useCases }
    public init(training: TrainingModel) { self.training = training }

    public var now: Date { useCases.now }
    private var memberId: String? { training.data?.member.id ?? training.flow.memberId }
    public var viewerId: String? { training.data?.viewer.memberId }
    public func owner(_ p: PlanSummary) -> HealthMember? { training.data?.members.first { $0.id == p.memberId } }
    /// The plan is of the member on screen: it comes back as it was, and it can be deleted.
    public func own(_ p: PlanSummary) -> Bool { p.memberId == memberId }

    public func refresh() async {
        if training.data == nil { await training.refresh() }
        guard let memberId else { state = .failed(WorkoutsError(.network)); return }
        do { state = .ready(try await useCases.gateway.plans(memberId: memberId)) } catch {
            if state.value == nil { state = .failed(asWorkoutsError(error)) }
        }
    }

    public func retry() async {
        state = .loading
        await refresh()
    }

    private func command(_ block: () async throws -> Void) async -> Bool {
        guard !busy else { return false }
        sheet = nil
        busy = true; notSaved = false
        defer { busy = false }
        do { try await block(); return true } catch { notSaved = true; return false }
    }

    public func archive(_ p: PlanSummary) async {
        guard let memberId else { return }
        let before = training.data?.plan
        guard await command({ try await useCases.archivePlan(id: p.id) }) else { return }
        await training.planChanged(from: before, member: memberId)
        training.flow.flash = .archived(plan: p.name)
        training.flow.pop()
    }

    /// Their own plan comes back with its history; someone else's becomes an independent copy (C03, C04).
    public func choose(_ p: PlanSummary) async {
        guard let memberId else { return }
        let before = training.data?.plan
        guard await command({ try await useCases.gateway.choosePlan(id: p.id, memberId: memberId) }) else { return }
        await training.planChanged(from: before, member: memberId)
        training.flow.pop()
    }

    public func delete(_ p: PlanSummary) async {
        guard await command({ try await useCases.deletePlan(id: p.id) }) else { return }
        // It is gone now, even while the reading side still lists it (DIV-219).
        if let s = state.value { state = .ready(PlanShelf(active: s.active, saved: s.saved.filter { $0.id != p.id }, free: s.free)) }
    }

    public func open(workoutId: String) {
        training.open(workoutId: workoutId)
        training.flow.pop()
    }
}

/// Detalhe e histórico de um exercício (RF-SAU-EXERCICIO-002, -005, -006).
@Observable @MainActor
public final class ExerciseModel {
    public enum Metric: Equatable, Sendable, CaseIterable { case oneRepMax, heaviest, volume }
    public struct Content: Equatable, Sendable {
        public fileprivate(set) var exercise: Exercise
        public let history: [ExerciseHistoryEntry]
        public fileprivate(set) var records: [PersonalRecord]
        public let viewer: Viewer
        /// Whose history it is.
        public let member: HealthMember?
        /// The card "Vídeo da família" (RF-SAU-EXERCICIO-007); nil leaves it out.
        public var video: FamilyVideo?
    }
    public private(set) var state: Load<Content> = .loading
    private var members: [HealthMember] = []
    /// The sheet "Vídeo de execução"; its errors go away when the link changes.
    public private(set) var editingVideo = false
    public var videoLink = "" { didSet { if videoLink != oldValue { videoInvalid = false; videoFailed = false } } }
    public private(set) var videoInvalid = false
    public private(set) var videoFailed = false
    public private(set) var videoBusy = false
    public var metric: Metric = .oneRepMax
    public let exerciseId: String
    public let useCases: WorkoutsUseCases
    public let flow: WorkoutsFlow

    public init(exerciseId: String, useCases: WorkoutsUseCases, flow: WorkoutsFlow) {
        self.exerciseId = exerciseId; self.useCases = useCases; self.flow = flow
    }

    public func refresh() async {
        do {
            var e = try await useCases.exercise(exerciseId)
            let viewer = try await useCases.gateway.viewer()
            // A video that could not be read leaves its card out; the rest of the detail stays.
            async let reading = readFamilySide()
            members = try await useCases.gateway.members()
            let member = members.first { $0.id == (flow.memberId ?? viewer.memberId) }
            var history: [ExerciseHistoryEntry] = []
            if let member { history = try await useCases.history(of: member, exerciseId: exerciseId, viewer: viewer) }
            let side = await reading
            // The library does not say who created it, and a dependent only changes what they created (RN-SAU-EXERCICIO-003).
            e.createdBy = side?.createdBy ?? e.createdBy
            state = .ready(Content(exercise: e, history: history, records: Records.personalRecords(history, equipment: e.equipment), viewer: viewer,
                                   member: member, video: side.flatMap { FamilyVideo($0.video, members: members, viewer: viewer) }))
        } catch {
            // What was already read of this same person stays on the screen; otherwise it says that it could not load.
            if let shown = state.value, shown.member?.id == (flow.memberId ?? shown.viewer.memberId) { return }
            state = .failed(asWorkoutsError(error))
        }
    }

    /// "Tentar de novo": the skeleton again, then the reading.
    public func retry() async {
        state = .loading
        await refresh()
    }

    private func readFamilySide() async -> ExerciseFamilySide? { try? await useCases.gateway.familySide(exerciseId: exerciseId) }

    public func editVideo() {
        guard state.value?.video?.canChange == true, !videoBusy else { return }
        videoLink = ""; videoInvalid = false; videoFailed = false
        editingVideo = true
    }

    public func closeVideo() { editingVideo = false }

    /// "Salvar": a link that is not of YouTube stays in the field with the error, and nothing is sent (C03).
    public func saveVideo() async {
        guard editingVideo else { return }
        guard VideoLink.normalize(videoLink) != nil else { videoInvalid = true; return }
        if await changeVideo(videoLink) { editingVideo = false } else { videoFailed = true }
    }

    /// false when it failed; with no sheet open, the screen says it in a snackbar.
    public func removeVideo() async -> Bool { await changeVideo(nil) }

    private func changeVideo(_ link: String?) async -> Bool {
        guard case .ready(var c) = state, !videoBusy else { return true }
        videoBusy = true
        defer { videoBusy = false }
        do {
            c.video = FamilyVideo(try await useCases.setVideo(exerciseId: exerciseId, link: link, viewer: c.viewer), members: members, viewer: c.viewer)
            state = .ready(c)
            return true
        } catch { return false }
    }

    /// Pontos do gráfico, da sessão mais antiga para a mais recente.
    public func points(_ c: Content) -> [Double] {
        c.history.reversed().map { h in
            switch metric {
            case .oneRepMax: h.bestOneRepMax ?? 0
            case .heaviest: h.heaviest ?? 0
            case .volume: Records.volume(h.sets, equipment: c.exercise.equipment)
            }
        }
    }

    // MARK: Family exercise (RF-SAU-EXERCICIO-004)

    public enum FormKind: Equatable, Sendable { case edit, duplicate }
    /// The form is open, to change the family exercise or to copy this one.
    public private(set) var form: FormKind?
    var draft = ExerciseDraft()
    /// Workouts that lose the exercise: the confirmation is open.
    public var deleting: Int?
    public private(set) var busy = false
    private var deleted = false
    /// The copy that was asked for and has no answer yet, and its key.
    private var sent: (content: Exercise, id: String)?

    public enum SaveResult: Equatable, Sendable {
        case edited(Exercise), copied(Exercise), incomplete, failed
        /// Already saving, or the person left the form before the answer.
        case ignored
    }

    public var canEdit: Bool { state.value.map { ExerciseRules.canEdit($0.exercise, viewer: $0.viewer) } ?? false }
    public var canDelete: Bool { state.value.map { ExerciseRules.canDelete($0.exercise, viewer: $0.viewer) } ?? false }

    public func open(_ kind: FormKind) {
        guard let c = state.value, kind == .duplicate || canEdit else { return }
        draft = ExerciseDraft(c.exercise, language: flow.language)
        form = kind
    }

    public func closeForm() { form = nil }

    /// "Salvar": with something missing the fields say so, and a failure keeps the form open with what was typed.
    public func save() async -> SaveResult {
        guard let c = state.value, let kind = form, !busy else { return .ignored }
        guard let changed = draft.applied(to: c.exercise) else { return .incomplete }
        busy = true
        defer { busy = false }
        do {
            switch kind {
            case .edit:
                try await useCases.updateCustomExercise(changed, viewer: c.viewer)
                if var now = state.value {
                    now.exercise = changed
                    now.records = Records.personalRecords(now.history, equipment: changed.equipment)
                    state = .ready(now)
                }
                form = nil
                return .edited(changed)
            case .duplicate:
                // Asked again after a lost answer, the same copy goes with the same key. Changed, it is another command, and
                // once made, asking again is another copy (DIV-2119).
                let id = sent?.content == changed ? sent!.id : useCases.newId()
                sent = (changed, id)
                let copy = try await useCases.duplicateAsFamily(changed, id: id, language: flow.language, createdBy: c.viewer.memberId)
                sent = nil
                guard form == kind else { return .ignored }
                form = nil
                return .copied(copy)
            }
        } catch { return .failed }
    }

    /// Counts the workouts and opens the confirmation. Without the count it stays closed and answers false: "em nenhum
    /// treino" would be a guess (DIV-2018).
    public func askDelete() async -> Bool {
        guard let c = state.value, canDelete, !busy else { return true }
        busy = true
        defer { busy = false }
        guard let count = try? await useCases.deletionImpact(c.exercise) else { return false }
        deleting = count
        return true
    }

    public enum DeleteResult: Equatable, Sendable {
        case deleted, failed
        /// Some workout has nothing but this exercise: nothing was deleted (C04).
        case onlyExercise
        /// A second tap: the first one is on its way or already took it out.
        case ignored
    }

    public func delete() async -> DeleteResult {
        guard let c = state.value, !busy, !deleted else { return .ignored }
        busy = true
        defer { busy = false }
        deleting = nil
        do { try await useCases.deleteCustomExercise(c.exercise, viewer: c.viewer) } catch {
            return (error as? WorkoutsError)?.code == WorkoutsError.onlyExerciseOfWorkout ? .onlyExercise : .failed
        }
        deleted = true
        return .deleted
    }

    /// What the page says when the deletion did not happen.
    func notice(_ result: DeleteResult) -> String? {
        switch result {
        case .deleted, .ignored: nil
        case .failed: T.commonNetwork
        case .onlyExercise: T.exercisesDeleteOnlyExercise(state.value?.exercise.name(Fmt.language) ?? "")
        }
    }
}

// MARK: - ExecucaoTreino

@Observable @MainActor
public final class SessionModel {
    public enum Sheet: Equatable, Sendable {
        case menu, history, swap([Exercise]), permission, add, note, rest
        /// A set already done, to be corrected (RF-SAU-EXECUCAO-002 C07).
        case editSet
        /// "Iniciar treino" com a sessão de outro treino em andamento.
        case conflict(WorkoutSession)
    }
    /// Busca das folhas "Adicionar exercício depois deste" e "Buscar outro exercício" (troca só de hoje).
    public var query = ""
    public private(set) var found: [Exercise] = []
    /// The words of the last search that answered: only for them an empty list means that nothing was found.
    private var searched: String?
    /// "Nenhum exercício com esse nome" (RF-SAU-EXECUCAO-005 C14); never for a search that failed or is still to answer.
    public var nothingFound: Bool { found.isEmpty && searched != nil && searched == searchText }
    private var searchText: String { query.trimmingCharacters(in: .whitespacesAndNewlines) }
    /// Na folha de troca, a busca no lugar das sugestões.
    public var swapSearching = false
    public var sheet: Sheet? {
        didSet {
            if sheet == nil { sheetExerciseId = nil } else if oldValue == nil { sheetExerciseId = session?.current?.id }
        }
    }
    /// What is typed in the sheets of the note and of the set being corrected, until "Salvar".
    public var noteText = ""
    public var setEdit: SummaryModel.Edit?
    /// The exercise that was on the screen when the sheet opened, also for the sheets that come from its menu. The clock
    /// of a set can end with the sheet open and make another exercise the current one: the sheet stays on this one.
    private var sheetExerciseId: String?
    public var sheetExercise: SessionExercise? { session?.exercises.first { $0.id == sheetExerciseId } }
    private var sheetExerciseIndex: Int? { session?.exercises.firstIndex { $0.id == sheetExerciseId } }
    /// The exercise that the actions of the menu change: the one of the open sheet, or the current one.
    private var target: Int? { sheetExerciseIndex ?? session?.currentIndex }
    /// Série removida (para "Desfazer").
    private var removed: (exercise: SessionExercise, set: Int, value: SessionSet)?
    public let useCases: WorkoutsUseCases
    public let flow: WorkoutsFlow

    /// Família (nome de quem treina quando o responsável registra pelo dependente).
    public private(set) var members: [HealthMember] = []

    /// "Som do fim do descanso" deste aparelho (menu da execução).
    public private(set) var restSound = true

    public init(useCases: WorkoutsUseCases, flow: WorkoutsFlow) { self.useCases = useCases; self.flow = flow }

    private var reading = false

    /// O que vem da rede chega com a sessão já na tela: a família, o histórico e os supersets do treino.
    public func loadMembers() async {
        restSound = await useCases.alerts.soundOn()
        async let histories: Void = readHistories()
        async let supersets: Void = followWorkout()
        members = (try? await useCases.gateway.members()) ?? members
        _ = await (histories, supersets)
    }

    /// Lê, um depois do outro, os históricos que faltam; sem rede, para e tenta de novo na próxima mudança.
    private func readHistories() async {
        guard !reading else { return }
        reading = true
        defer { reading = false }
        // Sem iniciar, só o histórico do exercício na tela: é dele que vem a carga da última vez.
        while let s = flow.preview?.session, let id = s.current?.exercise.id, SessionRules.withoutHistory(s).contains(id) {
            guard let history = await useCases.history(for: s, exerciseId: id) else { return }
            guard flow.preview?.session.id == s.id else { break }
            SessionRules.withHistory(&flow.preview!.session, exerciseId: id, history)
        }
        guard !isPreview else { return }
        while let s = session, let id = SessionRules.withoutHistory(s).first {
            guard let history = await useCases.history(for: s, exerciseId: id) else { return }
            mutate(activity: false) { if $0.id == s.id { SessionRules.withHistory(&$0, exerciseId: id, history) } }
            if closed { return }
        }
    }

    /// Superset feito ou desfeito no treino com a sessão aberta (DEC-524).
    public func followWorkout() async {
        guard let s = session, let items = await useCases.workoutItems(of: s) else { return }
        mutate(activity: false) { if $0.id == s.id { SessionRules.followSupersets(&$0, of: items) } }
    }

    private var closed: Bool { flow.closing || flow.session == nil || isPreview }

    /// De volta ao app: o aviso do descanso que já acabou sai e a Live Activity fica como a sessão está.
    public func becameActive() async {
        guard let s = session, !closed else { return }
        let uc = useCases, lang = flow.language
        flow.write { await uc.persist(s, language: lang) }
        await followWorkout()
    }

    /// "Som do fim do descanso: ligado/desligado": vale já para o descanso que está correndo (o aviso é reagendado).
    public func toggleRestSound() async {
        restSound.toggle()
        await useCases.alerts.setSound(restSound)
        if !restSound { flow.cancelRestSound() }
        // Com outro treino à mostra, o aviso é do descanso da sessão em andamento.
        guard let s = flow.session, !flow.closing else { return }
        // Na fila das gravações: um treino concluído logo depois não recebe o aviso de volta.
        let uc = useCases, lang = flow.language
        flow.write { await uc.alerts.sessionChanged(s, language: lang) }
    }

    public var session: WorkoutSession? { flow.preview?.session ?? flow.session }
    /// O treino está só à mostra: sem relógio e sem nada para registrar (RF-SAU-EXECUCAO-001 C05).
    public var isPreview: Bool { flow.preview != nil }
    private var starting = false

    /// "Iniciar treino" do treino à mostra: começa no primeiro exercício. Com outra sessão em andamento, pergunta.
    public func startWorkout(replacing: Bool = false) async {
        guard let p = flow.preview, !starting else { return }
        starting = true
        defer { starting = false }
        do {
            let s = try await useCases.start(workout: p.workout, member: p.member, viewer: p.viewer, freeName: flow.freeWorkoutName, replacing: replacing)
            show(s, workout: p.workout)
        } catch let e as WorkoutsError where e.kind == .conflict {
            if let open = await useCases.ongoing(memberId: p.member.id) { sheet = .conflict(open) }
        } catch {}
        if !isPreview { await loadMembers() }
    }

    /// "Descartar e começar outra".
    public func discardAndStart() async {
        guard case .conflict(let open)? = sheet else { return }
        sheet = nil
        _ = try? await flow.close { await useCases.discard(open) }
        await startWorkout(replacing: true)
    }

    /// "Continuar a sessão": a que está em andamento, de outro treino.
    public func continueOpen() async {
        guard case .conflict(let open)? = sheet else { return }
        // O treino de onde a sessão veio continua valendo: sem ele, o resumo não oferece "Atualizar o treino com essas mudanças".
        show(open, workout: flow.sessionWorkout?.id == open.workoutId ? flow.sessionWorkout : nil)
        await loadMembers()
    }

    private func show(_ s: WorkoutSession, workout: Workout?) {
        sheet = nil
        flow.session = s
        flow.sessionWorkout = workout
        flow.preview = nil
        fieldsOf = nil
        syncFields()
    }
    public var now: Date { useCases.now }

    /// Mudança na sessão: guarda no aparelho e atualiza a Live Activity.
    /// `activity`: foi a pessoa quem mudou (conta para a sessão esquecida). `behindPreview`: vale para a sessão em andamento
    /// também com outro treino à mostra, como os botões da Live Activity.
    private func mutate(activity: Bool = true, behindPreview: Bool = false, _ change: (inout WorkoutSession) -> Void) {
        guard behindPreview || !isPreview, !flow.closing, let before = flow.session else { return }
        var s = before
        change(&s)
        if activity { s.lastActivityAt = now } else if s == before { return }
        flow.session = s
        let uc = useCases, lang = flow.language, next = s
        flow.write { await uc.persist(next, language: lang) }
        // Exercício trocado ou adicionado agora, ou histórico que antes não deu para ler.
        if activity, !reading, !SessionRules.withoutHistory(s).isEmpty { Task { await readHistories() } }
    }

    /// Primeira série da primeira sessão guiada: pede a permissão de notificação (nunca antes).
    public func askPermissionIfNeeded() async {
        // Never over a sheet in use (the clock logs a set by itself): the next set asks.
        if await !useCases.alerts.notificationsDecided(), sheet == nil { sheet = .permission }
    }

    public func answerPermission(_ allow: Bool) async {
        sheet = nil
        if allow { _ = await useCases.alerts.requestNotifications() } else { await useCases.alerts.declineNotifications() }
    }

    public func logCurrentSet(_ value: LoggedSet? = nil) {
        let t = now
        mutate { SessionRules.logCurrentSet(&$0, value: value, at: t) }
        finishIfComplete()
    }

    /// A última série do treino leva à última página, o resumo (RF-SAU-EXECUCAO-007 C01).
    private func finishIfComplete() {
        if let s = session, !s.exercises.isEmpty, s.exercises.allSatisfy({ $0.skipped || $0.isComplete }) { finish() }
    }

    // MARK: Relógio da série (RF-SAU-EXECUCAO-016, RN-SAU-EXECUCAO-017)

    public enum ClockStart: Equatable, Sendable {
        case started, invalidTime
        /// Another exercise is being timed: only one clock runs at a time.
        case otherRunning(name: String, exercise: Int)
    }

    /// What the signals and the screen reader get; the tests listen here.
    var signal: @MainActor (_ cue: SetTimerCue, _ soundOn: Bool) -> Void = { RestSoundPlayer.signal($0, soundOn: $1) }
    var announce: @MainActor (String) -> Void = {
        // High: the button of the footer changes at the same moment, and VoiceOver would leave the news for the new one.
        var text = AttributedString($0)
        text.accessibilitySpeechAnnouncementPriority = .high
        AccessibilityNotification.Announcement(text).post()
    }
    private var sounded: SetTimerCue?
    private var said: String?

    /// The clock at this moment, when it is the one of the exercise on screen.
    public var clock: SetTimerReading? {
        guard let s = session, let t = s.timer, t.exercise == s.currentIndex else { return nil }
        return SetTimerRules.read(t, at: now)
    }

    /// "Iniciar contagem" and "Iniciar cronômetro". A time typed and not logged is the target the person wants now.
    @discardableResult
    public func startClock() -> ClockStart {
        guard let s = session, let e = s.current else { return .invalidTime }
        if let t = s.timer, t.exercise != s.currentIndex, s.exercises.indices.contains(t.exercise) {
            return .otherRunning(name: s.exercises[t.exercise].exercise.name(flow.language), exercise: t.exercise)
        }
        let target = typedValue?.durationSeconds
        // A stopwatch may start without a target, never with one that cannot be read.
        if target == nil, !e.exercise.usesStopwatch || typed { return .invalidTime }
        let t = now, sides = BaseExerciseCatalog.perSide.contains(e.exercise.id)
        mutate { SetTimerRules.start(&$0, targetSeconds: target, perSide: sides, at: t) }
        fieldsOf = nil
        syncFields()
        tick()
        return .started
    }

    /// The main button while the clock runs: starts now, changes sides, or stops and logs.
    public func nextOfClock() {
        guard let r = clockReading else { return }
        let t = now
        if r.finished != nil {
            logEnded(r)
        } else if r.timer.phase != .run {
            mutate(behindPreview: true) { SetTimerRules.skipPrepare(&$0, at: t) }
        } else if r.timer.onFirstSide {
            mutate(behindPreview: true) { SetTimerRules.endFirstSide(&$0, at: t) }
        } else {
            logClock(seconds: r.secondsToLog, at: t)
            return
        }
        tick()
    }

    /// The action of the Live Activity. It says what the clock was doing when it was last drawn, so with the side changed
    /// since then, or still taking position, it does nothing.
    public func nextOfClockOutside() {
        guard let shown = flow.session?.timer, let r = clockReading, r.timer.phase == .run, r.timer.firstSide == shown.firstSide else { tick(); return }
        nextOfClock()
    }

    public func toggleClock() {
        guard let r = clockReading else { return }
        let t = now
        // Already at zero, there is nothing left to pause: the set is logged.
        if r.finished != nil { logEnded(r) } else { mutate(behindPreview: true) { SetTimerRules.toggle(&$0, at: t) } }
        tick()
    }
    /// "Cancelar": nothing is logged and the set goes back to its target.
    public func cancelClock() { mutate { $0.timer = nil }; said = nil; sounded = nil }

    /// The clock is always the one of the workout in progress, also with another workout on screen (Live Activity).
    private var clockReading: SetTimerReading? { flow.session?.timer.map { SetTimerRules.read($0, at: now) } }

    private var inSummary: Bool { flow.screen == .summary }

    /// A countdown that got to zero where nothing follows it: behind another workout or the summary. On its own screen,
    /// `tick` logs it and says so.
    private func logEnded(_ r: SetTimerReading) {
        guard isPreview || inSummary, let f = r.finished else { return }
        logClock(seconds: f.seconds, at: f.at, activity: false)
    }

    private func logClock(seconds: Int, at when: Date, activity: Bool = true) {
        let summary = inSummary
        mutate(activity: activity, behindPreview: true) {
            if summary { SetTimerRules.logInSummary(&$0, seconds: seconds, at: when) } else { SetTimerRules.log(&$0, seconds: seconds, at: when) }
        }
        logged()
    }

    private func logged() {
        said = nil; sounded = nil
        // From the Live Activity, the person may be on another workout or already on the summary: they stay there.
        guard !isPreview, !inSummary else { return }
        Task { await askPermissionIfNeeded() }
        finishIfComplete()
    }

    /// Follows the clock while the session is on screen: sounds each signal once, says the news and logs the set of a
    /// countdown that got to zero, also when that was with the app closed.
    public func tick() {
        guard let s = session, let t = s.timer, s.exercises.indices.contains(t.exercise), !closed else { return }
        let time = now, r = SetTimerRules.read(t, at: time), cue = SetTimerRules.cue(t, at: time)
        if let cue, cue != sounded { signal(cue, restSound) }
        sounded = cue
        flow.clockTicking = true
        defer { flow.clockTicking = false }
        if let f = r.finished {
            announce(T.sessionSetTimeUpNotification(t.set + 1, s.exercises[t.exercise].exercise.name(flow.language)))
            logClock(seconds: f.seconds, at: f.at, activity: false)
            return
        }
        // The new phase is kept, so the store and the Live Activity follow it.
        if r.timer != t { mutate(activity: false) { $0.timer = r.timer } }
        let news = SetClockText.announcement(r)
        if news != said { said = news; announce(news) }
    }

    // MARK: Campos da série atual (RF-SAU-EXECUCAO-002, RN-SAU-EXECUCAO-004)

    /// O texto dos campos da série atual. Fica preso à série em que foi digitado: ao mudar a série atual, os campos
    /// mostram os valores dela.
    public var loadText = ""
    public var repsText = ""
    /// A série que os campos mostram (id do exercício na sessão e número da série) e o que mostravam ao chegar nela.
    private var fieldsOf: String?
    private var shown = ("", "")

    /// A pessoa mudou algum campo desde que a série ficou atual.
    public var typed: Bool { (loadText, repsText) != shown }

    /// Os campos acompanham a série atual; chamado a cada mudança da sessão. Na mesma série, o campo em que ninguém
    /// digitou segue o valor dela (o histórico chega depois da tela, RN-SAU-EXECUCAO-003); o digitado fica.
    public func syncFields() {
        guard let e = session?.current, let i = e.currentSetIndex else { fieldsOf = nil; return }
        // Trocar o exercício mantém o id dele na sessão, então a chave leva também o exercício da biblioteca.
        let key = "\(e.id)#\(e.exercise.id)#\(i)"
        let v = e.sets[i].value
        let load = v.loadKg.map(Fmt.loadField) ?? ""
        let reps = e.exercise.logType.hasDuration ? v.durationSeconds.map(Fmt.setTime) ?? "" : v.reps.map(String.init) ?? ""
        let same = key == fieldsOf
        fieldsOf = key
        if !same || loadText == shown.0 { loadText = load; shown.0 = load }
        if !same || repsText == shown.1 { repsText = reps; shown.1 = reps }
    }

    /// A carga digitada, com vírgula ou ponto e até duas casas (o valor digitado é o guardado, RN-SAU-EXECUCAO-004).
    static func load(_ text: String) -> Double? {
        let t = text.trimmingCharacters(in: .whitespaces).replacingOccurrences(of: ",", with: ".")
        guard !t.isEmpty, let v = Double(t), v.isFinite, v >= 0 else { return nil }
        return (v * 100).rounded() / 100
    }

    /// O que o serviço aceita numa série (FinishWorkoutSession): fora disso, o treino inteiro seria recusado ao salvar.
    static let repsAccepted = 1...200
    static let loadAccepted = 0.0...999.0

    /// Os valores dos campos da série atual; nil com um campo vazio, que não é número ou que o serviço não aceita.
    public var typedValue: LoggedSet? {
        guard let e = session?.current, let i = e.currentSetIndex else { return nil }
        var v = e.sets[i].value
        if e.exercise.logType.hasDuration {
            guard let time = Fmt.parseSetTime(repsText) else { return nil }
            v.durationSeconds = time
            return v
        }
        if e.exercise.logType.hasLoad {
            // Sem digitar, fica a carga guardada: em lb, reler o texto mudaria 14 kg para 14,02 e daria um recorde falso.
            if v.loadKg == nil || loadText != shown.0 {
                guard let typed = Self.load(loadText) else { return nil }
                // Digitada na unidade de quem usa o app, guardada em kg (RF-SAU-EXECUCAO-013 C02).
                let kg = Fmt.storedLoad(typed)
                guard Self.loadAccepted.contains(kg) else { return nil }
                v.loadKg = kg
            }
        }
        guard let reps = Int(repsText.trimmingCharacters(in: .whitespaces)), Self.repsAccepted.contains(reps) else { return nil }
        v.reps = reps
        return v
    }

    // MARK: Sugestão de carga (RF-SAU-EXECUCAO-012, RN-SAU-EXECUCAO-015)

    /// A sugestão do exercício atual, antes da primeira série dele. Aparece quando "Usar" muda alguma carga, ou para
    /// manter; nunca muda a carga sozinha (C05).
    public var loadSuggestion: LoadSuggestion? {
        guard !forDependent, let e = session?.current, !e.skipped, e.doneCount == 0, let g = LoadSuggestion.of(e, inPounds: Fmt.inPounds) else { return nil }
        return Self.usable(g, e) || g.change == .keep ? g : nil
    }

    /// Para dependente não há indicação (RN-SAU-EXECUCAO-015); sem a família lida, vale o que ficou com a sessão.
    private var forDependent: Bool {
        guard let s = session else { return false }
        return members.first { $0.id == s.memberId }?.isDependent ?? s.member?.dependent ?? false
    }

    /// "Usar" só aparece quando alguma série que falta tem outra carga.
    public var suggestionUsable: Bool {
        guard let e = session?.current, let g = loadSuggestion else { return false }
        return Self.usable(g, e)
    }

    private static func usable(_ g: LoadSuggestion, _ e: SessionExercise) -> Bool {
        e.sets.contains { !$0.done && $0.value.loadKg != g.loadKg }
    }

    /// "Usar": a carga sugerida vai para as séries do exercício e para o campo de carga.
    public func useSuggestion() {
        guard suggestionUsable, let g = loadSuggestion, let i = session?.currentIndex else { return }
        mutate { SessionRules.applyLoad(&$0, exercise: i, kg: g.loadKg) }
        fieldsOf = nil
        syncFields()
    }

    /// "Registrar série", o check da série atual e a tecla da barra do teclado gravam os valores mostrados nos campos.
    @discardableResult
    public func logTyped() -> Bool {
        guard let v = typedValue else { return false }
        logCurrentSet(v)
        fieldsOf = nil
        syncFields()
        return true
    }

    /// Teclado fechado com um campo da série atual em foco (RF-SAU-EXECUCAO-002 C08 e C09): com os campos preenchidos e
    /// algo digitado, registra a série; com campo vazio, só fecha. With a sheet open nobody closed it: the field of the
    /// sheet took the focus, and what was typed stays (DIV-2865).
    public func keyboardClosed() {
        guard typed, sheet == nil else { return }
        logTyped()
    }

    public func logSet(exercise: Int, set: Int, value: LoggedSet? = nil) {
        let t = now
        mutate { s in
            if s.exercises[exercise].sets[set].done, let value { SessionRules.correct(&s, exercise: exercise, set: set, value: value) }
            else { SessionRules.logSet(&s, exercise: exercise, set: set, value: value, at: t) }
        }
    }

    public func edit(exercise: Int, set: Int, value: LoggedSet) {
        mutate { s in
            if s.exercises[exercise].sets[set].done { SessionRules.correct(&s, exercise: exercise, set: set, value: value) }
            else { s.exercises[exercise].sets[set].value = value }
        }
    }

    // MARK: Folhas da nota, do descanso e da série já feita

    public func openNote() {
        guard let e = session?.current else { return }
        noteText = e.note
        sheet = .note
    }

    public func saveNote() {
        if let i = sheetExerciseIndex { mutate { SessionRules.setNote(&$0, exercise: i, noteText) } }
        sheet = nil
    }

    public func openRest() { if session?.current != nil { sheet = .rest } }

    public func changeRest(by seconds: Int) {
        guard let i = sheetExerciseIndex else { return }
        let t = now
        mutate { SessionRules.changeRest(&$0, exercise: i, by: seconds, at: t) }
    }

    /// Tap on a set already done: volume and records are counted again when it is saved (RF-SAU-EXECUCAO-002 C07).
    public func openSet(_ set: Int) {
        guard !isPreview, let e = session?.current, e.sets.indices.contains(set), e.sets[set].done else { return }
        setEdit = SummaryModel.Edit(e, set: set)
        sheet = .editSet
    }

    /// Nil with a field that is empty or that the service refuses ("Salvar" is not available).
    public var editedSet: LoggedSet? {
        guard let x = setEdit, let e = session?.exercises.first(where: { $0.id == x.exerciseId }) else { return nil }
        return x.value(in: e)
    }

    public func saveSet() {
        guard let x = setEdit, let v = editedSet, let i = session?.exercises.firstIndex(where: { $0.id == x.exerciseId }) else { return }
        edit(exercise: i, set: x.set, value: v)
        setEdit = nil
        sheet = nil
    }

    public func adjustRest(by seconds: Int) { let t = now; mutate(behindPreview: true) { SessionRules.adjustRest(&$0, by: seconds, at: t) } }
    public func skipRest() { mutate(behindPreview: true) { SessionRules.skipRest(&$0) } }

    /// The seconds left in the rest that the screen shows over the main action; nil when it shows none.
    var restShown: Int? {
        guard clock == nil, let r = session?.rest, session?.current?.currentSetIndex != nil else { return nil }
        return r.remaining(at: now)
    }

    /// The rest got to its end on the screen: the screen reader says it, with the set to do (RN-SAU-EXECUCAO-005).
    /// - Parameter announces: false when the reader goes to the panel, which says it: both at once would cut each other.
    func restChanged(from old: Int?, to new: Int?, announces: Bool = true) -> Bool {
        guard let old, let new, RestCues.finished(from: old, to: new), session?.current?.currentSetIndex != nil else { return false }
        if announces { announceRestEnd() }
        return true
    }

    func announceRestEnd() {
        guard let e = session?.current, let i = e.currentSetIndex else { return }
        announce(T.sessionRestDoneNotification(i + 1, e.exercise.name(flow.language)))
    }

    // MARK: Pausa (RF-SAU-EXECUCAO-011, RN-SAU-EXECUCAO-014)

    public var isPaused: Bool { session?.pausedAt != nil }

    /// O relógio do treino: pausa o treino e o descanso, ou retoma os dois.
    public func togglePause() {
        let t = now
        mutate { s in if s.pausedAt == nil { SessionPause.pause(&s, at: t) } else { SessionPause.resume(&s, at: t) } }
    }

    /// "Pausar" e "Retomar" do contador de descanso.
    public func toggleRest() { let t = now; mutate { SessionPause.toggleRest(&$0, at: t) } }

    /// "Usar {tempo} sempre" depois de ajustar o descanso (RF-SAU-EXECUCAO-004 C10).
    public var restToKeep: Int? { session.flatMap(SessionRules.restToKeep) }
    public func keepRest() { let t = now; mutate { SessionRules.keepRest(&$0, at: t) } }

    /// Tempo de treino sem as pausas; a sessão esquecida para na última atividade.
    public var elapsedSeconds: Int {
        guard let s = session else { return 0 }
        return Int(SessionPause.elapsed(s, at: isForgotten ? s.lastActivityAt : now))
    }
    public func go(to index: Int) {
        guard isPreview else { return mutate { SessionRules.go(&$0, to: index) } }
        SessionRules.go(&flow.preview!.session, to: index)
        Task { await readHistories() }
    }
    /// "Exercício anterior", "Próximo exercício" e o deslizar (RF-SAU-EXECUCAO-005 C05); depois do último, o resumo.
    public var canGoPrevious: Bool { (session?.currentIndex ?? 0) > 0 }
    public func goPrevious() { guard let i = session?.currentIndex, i > 0 else { return }; go(to: i - 1); fieldsOf = nil; syncFields() }
    public var isLastExercise: Bool { session.map { $0.currentIndex >= $0.exercises.count - 1 } ?? true }
    public func goNext() {
        guard let s = session, !s.exercises.isEmpty else { return }
        if isLastExercise { if !isPreview { finish() }; return }
        go(to: s.currentIndex + 1); fieldsOf = nil; syncFields()
    }
    /// O botão principal do rodapé: com tudo feito, ou no último exercício já feito, é "Concluir treino" (RF-SAU-EXECUCAO-007 C05).
    public enum MainAction: Equatable, Sendable { case skipRest, addExercise, finish, nextExercise, logSet }
    public var mainAction: MainAction {
        guard let s = session else { return .addExercise }
        if let r = s.rest, r.remaining(at: now) > 0 { return .skipRest }
        guard let e = s.current else { return .addExercise }
        if s.exercises.allSatisfy({ $0.skipped || $0.isComplete }) { return .finish }
        guard e.currentSetIndex == nil else { return .logSet }
        return isLastExercise ? .finish : .nextExercise
    }

    /// "Próximo exercício" num exercício já feito: o próximo com série por fazer.
    public func goToPending() {
        guard let s = session, let i = SessionRules.nextPending(s, after: s.currentIndex) else { return }
        go(to: i); fieldsOf = nil; syncFields()
    }

    /// "Fazer em superset com o próximo" ou "Desfazer superset", só nesta sessão (RF-SAU-EXECUCAO-005 C07).
    public var inSuperset: Bool { session.map { SessionRules.group(of: target ?? $0.currentIndex, in: $0).count > 1 } ?? false }
    public var canSupersetNext: Bool { session.map { SessionRules.canLinkSuperset($0, exercise: target ?? $0.currentIndex) } ?? false }
    public func toggleSuperset() {
        guard let i = target else { return }
        let linked = inSuperset
        sheet = nil
        let t = now
        if linked { mutate { SessionRules.unlinkSuperset(&$0, exercise: i, at: t) } }
        else { mutate { SessionRules.linkSuperset(&$0, exercise: i, at: t) } }
    }
    public func addSet() { mutate { SessionRules.addSet(&$0, exercise: $0.currentIndex) } }

    public func removeSet(_ set: Int) {
        guard !isPreview, let s = flow.session, let e = s.current else { return }
        var copy = s
        guard let value = SessionRules.removeSet(&copy, exercise: s.currentIndex, set: set) else { return }
        removed = (e, set, value)
        mutate { $0 = copy }
        flow.flash = .setRemoved
    }

    public func undoRemoveSet() {
        guard let r = removed else { return }
        removed = nil
        flow.flash = nil
        mutate { SessionRules.undoRemove(&$0, from: r.exercise, set: r.set, r.value) }
    }

    public func skipExercise() { sheet = nil; mutate { SessionRules.skip(&$0) } }

    public func openSwap() async {
        guard let ex = sheetExercise ?? session?.current, !ex.isReplaced else { return }
        // Os que já estão na sessão não entram (trocar por um deles repetiria o exercício hoje).
        let out = session.map(SessionRules.swapExcluded) ?? []
        let original = ex.swappedFrom ?? ex.exercise
        var list = (try? await useCases.swapSuggestions(for: original, excluding: out, language: flow.language)) ?? []
        // O que acabou de ser trocado vem primeiro: escolhê-lo desfaz a troca (RF-SAU-EXECUCAO-005 C11).
        if let s = session, let i = s.exercises.firstIndex(where: { $0.id == ex.id }), i > 0 {
            let back = s.exercises[i - 1].exercise
            if !out.contains(back.id) { list = [back] + list.filter { $0.id != back.id } }
        }
        clearSearch()
        sheet = .swap(list)
        sheetExerciseId = ex.id
    }

    /// "Adicionar exercício depois deste" (RF-SAU-EXECUCAO-005): folha com a busca.
    public func openAdd() {
        clearSearch()
        sheet = .add
    }

    /// "Buscar outro exercício": the search in the place of the suggestions.
    public func searchForSwap() {
        clearSearch()
        swapSearching = true
    }

    /// A search starts with nothing of the one before: what "Adicionar exercício" found includes what is already in the session.
    private func clearSearch() { query = ""; found = []; searched = nil }

    /// Busca da biblioteca pelo nome (sem nada digitado, nenhum resultado).
    public func search() async {
        let q = searchText
        guard !q.isEmpty, let member = session?.memberId else { found = []; searched = nil; return }
        let answer = try? await useCases.search(q, filter: .init(), language: flow.language, memberId: member)
        // Each letter starts a search: one that answers late does not replace the list of what is written now.
        guard q == searchText else { return }
        let all = answer ?? []
        searched = answer == nil ? nil : q
        found = all
    }

    /// What the search finds and the session already has: shown as such, with nothing to tap (RN-SAU-EXECUCAO-006).
    public var alreadyThere: Set<String> {
        guard let s = session else { return [] }
        return swapSearching ? SessionRules.swapExcluded(s) : Set(s.exercises.map(\.exercise.id))
    }

    public func addAfterCurrent(_ exercise: Exercise) async {
        backToTheSheetExercise()
        sheet = nil
        await add(exercise)
    }

    /// The two actions below change the exercise on the screen and stay on it: it comes back when the clock went on.
    private func backToTheSheetExercise() {
        if let i = sheetExerciseIndex, i != session?.currentIndex { mutate { $0.currentIndex = i } }
    }

    public func swap(to exercise: Exercise) async {
        backToTheSheetExercise()
        sheet = nil
        swapSearching = false
        mutate { SessionRules.swap(&$0, to: exercise, history: nil) }
    }

    public func add(_ exercise: Exercise) async {
        let id = useCases.ids.uuid()
        mutate { SessionRules.addExercise(&$0, exercise, id: id, history: nil) }
    }

    /// "Concluir treino": vai para o resumo (a confirmação de séries faltando fica no resumo).
    public func finish() {
        guard !isPreview else { return }
        // The clock of the last set can end the workout while the person types: what is there is kept.
        if sheet == .note { saveNote() } else if sheet == .editSet { saveSet() }
        sheet = nil
        let t = now
        mutate { $0.endedAt = t; $0.rest = nil }
        flow.push(.summary)
    }

    /// "Descartar" no "Você deixou um treino aberto".
    public func discard() async {
        guard let s = session else { return }
        _ = try? await flow.close { await useCases.discard(s) }
        flow.session = nil
    }

    /// O "Você deixou um treino aberto" já foi respondido (ou fechado) nesta abertura.
    public var resumeHandled = false

    /// Sessão esquecida (6 h sem atividade); o tempo de treino para na última atividade.
    public var isForgotten: Bool { isPreview ? false : session.map { SessionRules.isForgotten($0, now: now) } ?? false }
}

// MARK: - ResumoTreino

@Observable @MainActor
public final class SummaryModel {
    public enum Dialog: Equatable, Sendable { case incomplete(done: Int, total: Int), discard }
    /// A série em correção, com o texto dos campos (RF-SAU-EXECUCAO-007 C06).
    public struct Edit: Equatable, Sendable {
        public let exerciseId: String
        public let set: Int
        public var load: String
        public var reps: String
    }
    public var dialog: Dialog?
    public var edit: Edit?
    public var note = ""
    public var updateWorkout = false
    public var useTodayLoads = false
    /// Nome do treino novo ao salvar um treino livre (decisão 4 da r11): já vem com o nome da sessão ("Treino livre").
    public var newWorkoutName = ""
    public private(set) var savedOffline = false
    public private(set) var busy = false
    public var actionError: WorkoutsError?
    /// Família e quem usa o app (nome do subtítulo) e o dia que o plano mantém ao descartar.
    public private(set) var members: [HealthMember] = []
    public private(set) var viewerId: String?
    public private(set) var discardDay: Int?
    public let useCases: WorkoutsUseCases
    public let flow: WorkoutsFlow

    public init(useCases: WorkoutsUseCases, flow: WorkoutsFlow) {
        self.useCases = useCases; self.flow = flow
        note = flow.session?.note ?? ""
        newWorkoutName = flow.session?.workoutName ?? ""
    }

    public func load() async {
        members = (try? await useCases.gateway.members()) ?? []
        viewerId = try? await useCases.gateway.viewer().memberId
        guard let s = flow.session, let overview = try? await useCases.overview(memberId: s.memberId) else { return }
        if let next = overview.next { discardDay = next.position + 1 }
        if let workout = overview.workouts.first(where: { $0.id == s.workoutId }) { workoutChanged = SessionRules.edited(workout, since: s) }
    }

    public var summary: SessionSummary? {
        flow.session.map { SessionSummary($0, endedAt: $0.endedAt ?? useCases.now) }
    }

    // MARK: The clock of a set still running (RF-SAU-EXECUCAO-016)

    /// What the end of the set gets here; the tests listen.
    var signal: @MainActor () -> Void = { RestSoundPlayer.signal(.end, soundOn: false) }
    var announce: @MainActor (String) -> Void = { AccessibilityNotification.Announcement($0).post() }

    public var clockRunning: Bool { flow.session?.timer != nil && canCorrect }

    /// The summary opened with the countdown of a set running: at zero the set enters the numbers and what is saved, as
    /// the alert outside the app says. Called while the summary is on screen and before saving.
    public func followClock() {
        guard clockRunning, var s = flow.session, let t = s.timer, s.exercises.indices.contains(t.exercise) else { return }
        let time = useCases.now
        guard let f = SetTimerRules.read(t, at: time).finished else { return }
        let fresh = SetTimerRules.cue(t, at: time) == .end
        SetTimerRules.logInSummary(&s, seconds: f.seconds, at: f.at)
        flow.clockTicking = true
        flow.session = s
        flow.clockTicking = false
        let uc = useCases, lang = flow.language, next = s
        flow.write { await uc.persist(next, language: lang) }
        if fresh { signal() }
        announce(T.sessionSetTimeUpNotification(t.set + 1, s.exercises[t.exercise].exercise.name(flow.language)))
    }

    /// Someone edited the workout after the session started: taking today's changes to it would undo that edit, so nothing is
    /// offered (RN-SAU-EXECUCAO-006). Unknown until it is read; the service refuses what comes late.
    public private(set) var workoutChanged = false

    /// Mostra "Atualizar o treino com essas mudanças" só quando a estrutura mudou.
    public var structureChanged: Bool {
        guard let s = flow.session, !workoutChanged else { return false }
        return SessionRules.structureChanged(s, original: flow.sessionWorkout)
    }

    /// "Salvar treino" com séries faltando pergunta antes: "Concluir com 18 de 24 séries?" (RF-SAU-EXECUCAO-007 C03). Devolve
    /// true quando salvou; com a pergunta na tela, false.
    public func requestSave() async -> Bool {
        followClock()
        if !busy, !discarding, !savedOffline, let s = flow.session, s.canSave, let p = SessionRules.needsCompletionConfirmation(s) {
            dialog = .incomplete(done: p.done, total: p.total)
            return false
        }
        return await save()
    }

    // MARK: Corrigir uma série (RF-SAU-EXECUCAO-007 C06)

    /// Salvo no aparelho, o treino já não muda aqui; durante o descarte também não, senão a correção o guardaria de volta.
    public var canCorrect: Bool {
        guard let s = flow.session else { return false }
        return !busy && !discarding && !savedOffline && (s.synced || s.pendingOptions == nil)
    }

    /// Toca na série: abre os campos dela embaixo da tabela; tocar de novo fecha.
    public func editSet(_ exerciseId: String, _ set: Int) {
        guard canCorrect, let e = flow.session?.exercises.first(where: { $0.id == exerciseId }), e.sets.indices.contains(set), e.sets[set].done else { return }
        if edit?.exerciseId == exerciseId, edit?.set == set { edit = nil; return }
        edit = Edit(e, set: set)
    }

    /// Os valores digitados; nil com um campo vazio ou que não serve ("Pronto" fica indisponível).
    public var editedValue: LoggedSet? {
        guard let x = edit, let e = flow.session?.exercises.first(where: { $0.id == x.exerciseId }) else { return nil }
        return x.value(in: e)
    }

    /// "Pronto": volume, recordes e 1RM do resumo saem da série corrigida, que fica guardada no aparelho.
    public func finishEdit() {
        guard canCorrect, let x = edit, let v = editedValue, var s = flow.session,
              let e = s.exercises.firstIndex(where: { $0.id == x.exerciseId }) else { return }
        SessionRules.correct(&s, exercise: e, set: x.set, value: v)
        edit = nil
        flow.session = s
        let uc = useCases, lang = flow.language, next = s
        flow.write { await uc.persist(next, language: lang) }
    }

    public func backToWorkout() {
        dialog = nil
        keepNote()
        flow.pop()
    }

    /// A nota escrita aqui fica com a sessão ao voltar a um exercício (RF-SAU-EXECUCAO-007 C05, "sem perder nada"): o
    /// resumo é refeito quando a pessoa volta a ele.
    private func keepNote() {
        guard canCorrect, var s = flow.session, s.note != note else { return }
        SessionRules.setSessionNote(&s, note)
        flow.session = s
        let uc = useCases, lang = flow.language, next = s
        flow.write { await uc.persist(next, language: lang) }
    }

    /// Toque num segmento da barra de passos: volta à sessão nesse exercício, sem perder nada.
    public func backToExercise(_ index: Int) {
        guard canCorrect, var s = flow.session, s.exercises.indices.contains(index) else { return }
        SessionRules.go(&s, to: index)
        flow.session = s
        let uc = useCases, lang = flow.language, next = s
        flow.write { await uc.persist(next, language: lang) }
        backToWorkout()
    }

    /// Nome digitado sem os espaços das pontas; vazio fica o nome da sessão.
    static func workoutName(_ typed: String, fallback: String) -> String {
        let t = typed.trimmingCharacters(in: .whitespacesAndNewlines)
        return t.isEmpty ? fallback : String(t.prefix(60))
    }

    public func save() async -> Bool {
        followClock()
        guard var s = flow.session, !busy, !discarding else { return false }
        busy = true; actionError = nil; dialog = nil
        // Salvo no aparelho, o treino já não muda: os campos da correção não ficam na tela sem efeito.
        edit = nil
        defer { busy = false }
        SessionRules.setSessionNote(&s, note)
        // Marked before the edit was known: the session is saved without it, and the person is told.
        let late = workoutChanged && !s.isFree && (updateWorkout || useTodayLoads)
        let options = late ? SaveOptions() : SaveOptions(updateWorkout: updateWorkout, useTodayLoads: useTodayLoads,
                                  newWorkoutName: s.isFree && updateWorkout ? Self.workoutName(newWorkoutName, fallback: s.workoutName) : nil)
        do {
            let closing = s
            let result = try await flow.close { try await useCases.save(closing, options: options) }
            savedOffline = result == .savedOffline
            if savedOffline {
                // Sem rede (RF-SAU-EXECUCAO-009): o resumo fica na tela com o aviso e "Pronto"; a sessão vai quando voltar a conexão.
                s.synced = false
                s.pendingOptions = options
                flow.session = s
                // The upload goes without the option, so the service has nothing to answer about it.
                if late { await useCases.leaveNotUpdatedNotice() }
                return false
            }
            let changed = late || result == .savedWorkoutChanged
            if !changed, options.updateWorkout || options.useTodayLoads { flow.taken = (closing, options, flow.sessionWorkout) }
            if options.newWorkoutName != nil { flow.changedByService = useCases.now }
            // Salvo: a tela fecha já; o próximo treino do aviso vem depois, se a rede deixar.
            flow.session = nil
            flow.sessionWorkout = nil
            flow.reset()
            if changed { flow.flash = .savedWorkoutChanged; return true }
            let overview = try? await useCases.overview(memberId: s.memberId)
            flow.flash = .saved(nextDay: overview?.next.map { $0.position + 1 }, nextName: overview?.next?.workout?.name)
            return true
        } catch { actionError = asWorkoutsError(error); return false }
    }

    /// "Pronto" depois de salvar sem rede: volta ao plano.
    public func done() async {
        flow.session = nil
        flow.sessionWorkout = nil
        flow.flash = nil
        flow.reset()
    }

    private var discarding = false

    /// Enquanto o treino é salvo, e depois de salvo (também no aparelho), ele já não pode ser descartado (DIV-2106).
    public var canDiscard: Bool { flow.session != nil && !busy && !savedOffline && !discarding }

    /// Devolve true quando descartou: um segundo toque não faz a tela sair de novo.
    public func discard() async -> Bool {
        guard canDiscard, let s = flow.session else { return false }
        discarding = true; dialog = nil
        defer { discarding = false }
        _ = try? await flow.close { await useCases.discard(s) }
        flow.session = nil
        flow.sessionWorkout = nil
        flow.reset()
        return true
    }
}

/// The fields of a set already done, corrected during the workout or in the summary.
extension SummaryModel.Edit {
    init(_ e: SessionExercise, set: Int) {
        let v = e.sets[set].value
        exerciseId = e.id; self.set = set
        load = v.loadKg.map(Fmt.loadField) ?? ""
        reps = v.durationSeconds.map(Fmt.setTime) ?? v.reps.map(String.init) ?? ""
    }

    /// Os valores digitados; nil com um campo vazio ou que não serve.
    @MainActor func value(in e: SessionExercise) -> LoggedSet? {
        guard e.sets.indices.contains(set),
              let count = e.exercise.logType.hasDuration ? Fmt.parseSetTime(reps) : Int(reps.trimmingCharacters(in: .whitespaces)) else { return nil }
        var v = e.sets[set].value
        if e.exercise.logType.hasDuration {
            v.durationSeconds = count
        } else {
            guard SessionModel.repsAccepted.contains(count) else { return nil }
            v.reps = count
        }
        // Sem mexer no texto, a carga guardada fica como está: a ida e volta por libras não a arredonda de novo.
        if e.exercise.logType.hasLoad, load != v.loadKg.map(Fmt.loadField) ?? "" {
            guard let typed = SessionModel.load(load) else { return nil }
            let kg = Fmt.storedLoad(typed)
            guard SessionModel.loadAccepted.contains(kg) else { return nil }
            v.loadKg = kg
        }
        return v
    }
}
