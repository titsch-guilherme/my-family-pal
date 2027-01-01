import Foundation
import MFPNavigation
import Observation

// Estado de tela (UDF) de Objetivos, Medidas/Progresso e Avaliação corporal. Os modelos não têm texto: a tela
// monta as frases do catálogo (`T`) a partir dos eventos e dos erros.

public enum Load<Value: Equatable & Sendable>: Equatable, Sendable {
    case loading
    case ready(Value)
    case failed(GoalsError)

    public var value: Value? { if case .ready(let v) = self { v } else { nil } }
}

/// Aviso rápido depois de uma ação (snackbar).
public enum GoalsFlashEvent: Equatable, Sendable {
    case goalCreated(String)
    case goalUpdated
    case goalCompleted
    case goalArchived
    case goalReactivated
    case goalDeleted
    /// Registro novo: a medida, a unidade e quanto falta para o primeiro objetivo que ele conta (nil sem objetivo).
    case entryRecorded(MeasureKey, unit: String, remaining: Double?)
    case entryUpdated
    case entryDeleted
    /// The service refused the command or did not answer: nothing was saved (DIV-2186).
    case failed
}

/// Dependents whose health notice was read since the app opened: after "Entendi" it does not come back for the same
/// dependent, creating or editing, in Objetivos or in Medidas, as on the web and Android (DIV-2334). Kept by who read it:
/// another guardian signing in on the device reads it too.
@MainActor
public final class HealthNotices {
    public static let shared = HealthNotices()
    private var noticed: Set<[String]> = []
    nonisolated public init() {}
    func wasRead(for memberId: String, by viewerId: String) -> Bool { noticed.contains([viewerId, memberId]) }
    func read(for memberId: String, by viewerId: String) { noticed.insert([viewerId, memberId]) }
}

/// Estado compartilhado entre as telas do módulo: o membro escolhido e o aviso rápido.
@Observable @MainActor
public final class GoalsSession {
    public var memberId: String?
    public var flash: GoalsFlashEvent?
    /// How many times the chosen member was found out of the family: the screens open over the section close (DIV-2116).
    public private(set) var departures = 0
    /// Onde a escolha do membro é dividida com as outras seções de Saúde (RN-APP-NAV-008); `nil` fora delas.
    public let destination: DestinationMember?
    public init(memberId: String? = nil, destination: DestinationMember? = nil, notices: HealthNotices = HealthNotices()) {
        self.memberId = memberId; self.destination = destination; self.notices = notices
    }

    /// The section goes back to "Você".
    func chooseSelf() {
        memberId = nil
        destination?.memberId = nil
    }

    /// The chosen member is not in the family any more.
    func memberLeft() {
        chooseSelf()
        departures += 1
    }

    /// Where the health notices already read are kept: the whole app shares one, the tests and previews have their own.
    @ObservationIgnored let notices: HealthNotices
    /// The notice is the guardian's: the dependent with an account of their own goes straight to the form (RN-SAU-OBJETIVO-009, DEC-643).
    func needsHealthNotice(_ d: MemberHealth?) -> Bool {
        guard let d else { return false }
        return d.member.kind == .dependent && d.member.memberId != d.viewer.memberId && !notices.wasRead(for: d.member.memberId, by: d.viewer.memberId)
    }
    func healthNoticeRead(_ d: MemberHealth) { notices.read(for: d.member.memberId, by: d.viewer.memberId) }

    /// How long a goal created here waits for the read model (the settle of DEC-372 takes up to 15 s).
    public static let savedGoalWindow: TimeInterval = 60
    /// Clock of the wait (the tests move it).
    @ObservationIgnored public var now: () -> Date = Date.init
    /// Goals created here that the read model may not list yet, with the time of the creation (RN-APP-DADOS-008,
    /// FL-APP-DADOS-03): every screen of the module shows them on the way back until a read lists them.
    /// `by` = the member signed in who created it: another account on the same device never sees it (review of PR 230).
    @ObservationIgnored private(set) var savedGoals: [String: (goal: Goal, by: String, at: Date)] = [:]

    /// Objetivos cujo aviso de alvo atingido já foi oferecido (RN-SAU-OBJETIVO-005: uma vez), na lista ou no detalhe.
    @ObservationIgnored var promptedGoals: Set<String> = []

    func rememberCreated(_ goal: Goal, by viewer: String) { savedGoals[goal.goalId] = (goal, viewer, now()) }

    func forget(goalId: String) { savedGoals[goalId] = nil }

    /// The read, plus the goals created here for its member that it does not list yet; a goal the read lists, or one
    /// past the wait, is forgotten.
    func withSaved(_ d: MemberHealth) -> MemberHealth {
        let t = now()
        savedGoals = savedGoals.filter { id, saved in d.goal(id) == nil && t.timeIntervalSince(saved.at) <= Self.savedGoalWindow }
        let extra = savedGoals.values.filter { $0.by == d.viewer.memberId }.map(\.goal)
            .filter { $0.memberId == d.member.memberId }.sorted { $0.goalId < $1.goalId }
        guard !extra.isEmpty else { return d }
        return MemberHealth(viewer: d.viewer, members: d.members, member: d.member, goals: d.goals + extra, entries: d.entries,
                            assessments: d.assessments, today: d.today)
    }
}

private func asGoalsError(_ error: Error) -> GoalsError { error as? GoalsError ?? GoalsError(.network) }

/// Base: carrega os dados do membro escolhido, ocupado, erro da última ação e a execução de um command.
@Observable @MainActor
public class GoalsActionModel {
    public internal(set) var state: Load<MemberHealth> = .loading
    public internal(set) var busy = false
    public var actionError: GoalsError?
    public let useCases: GoalsUseCases
    public let session: GoalsSession

    init(useCases: GoalsUseCases, session: GoalsSession) { self.useCases = useCases; self.session = session }

    public var data: MemberHealth? { state.value }

    /// The screen was loaded for one member and another one was chosen since, in another section of Saúde
    /// (RN-APP-NAV-008): it has to load again when it shows.
    public var showsAnotherMember: Bool {
        guard let chosen = session.destination?.memberId ?? session.memberId, let shown = data?.member.memberId else { return false }
        return chosen != shown
    }

    public func refresh() async {
        // O membro escolhido em outra seção de Saúde vale aqui também (RN-APP-NAV-008).
        let chosen = session.destination?.memberId ?? session.memberId
        do {
            show(try await useCases.load(memberId: chosen))
        } catch {
            if let chosen, asGoalsError(error).kind == .forbidden, let own = try? await useCases.load(), !own.members.contains(where: { $0.memberId == chosen }) {
                closeOpen()
                session.memberLeft()
                // What was open for that member never goes on with the data of who uses the app (DIV-2116).
                if picksMember { show(own) } else { state = .failed(.forbidden) }
            } else if state.value == nil {
                state = .failed(asGoalsError(error))
            }
        }
    }

    /// "Tentar de novo" where nothing could be read: the loading shows meanwhile, not the error (RN-APP-DADOS-007).
    public func retry() async {
        guard canRetry else { return }
        state = .loading
        await refresh()
    }

    /// The first read failed. A screen opened for someone who left the family does not read again: it would bring the
    /// data of who uses the app (DIV-2116).
    public var canRetry: Bool {
        guard case .failed(let error) = state else { return false }
        return picksMember || error.kind != .forbidden
    }

    private func show(_ read: MemberHealth) {
        let d = session.withSaved(read)
        session.memberId = d.member.memberId
        state = .ready(d)
        didLoad(d)
    }

    func didLoad(_ data: MemberHealth) {}

    /// The screen has the "De quem são" chips at the root of a section, so it can go back to "Você".
    var picksMember: Bool { false }
    /// Closes the sheets and dialogs open over the screen.
    func closeOpen() {}

    public func select(member: String) async {
        guard member != session.memberId else { return }
        session.memberId = member
        session.destination?.memberId = member
        await refresh()
    }

    /// Roda o command; sucesso → recarrega e devolve o valor; falha → `actionError`.
    /// Esperas da releitura depois de um comando: o lado de leitura do serviço atrasa (DIV-213, E2E do iPhone contra dev).
    static let settleWaits: [Int] = [300, 700, 1_000, 2_000, 3_000, 3_000]

    /// Roda o comando e relê; com `settled`, relê de novo por alguns segundos até a leitura mostrar o efeito.
    func act<V>(_ block: (MemberHealth) async throws -> V, settled: ((MemberHealth, V) -> Bool)? = nil) async -> V? {
        guard !busy, let d = data else { return nil }
        busy = true
        actionError = nil
        defer { busy = false }
        do {
            let value = try await block(d)
            await refresh()
            if let settled {
                for wait in Self.settleWaits {
                    if let now = data, settled(now, value) { break }
                    // The member left meanwhile: reading again would bring the data of who uses the app (DIV-2116).
                    if case .failed(let error) = state, error.kind == .forbidden, !picksMember { break }
                    try? await Task.sleep(for: .milliseconds(wait))
                    await refresh()
                }
            }
            return value
        } catch {
            actionError = asGoalsError(error)
            if !tellsFailureInPlace { session.flash = .failed }
            return nil
        }
    }

    /// An open sheet says itself that the command failed, next to what was typed; elsewhere it is the quick notice (DIV-2186).
    var tellsFailureInPlace: Bool { false }
}

// MARK: - Objetivos

/// Lista de objetivos do membro (RF-SAU-OBJETIVO-001, -003, -005, -006).
@Observable @MainActor
public final class GoalsListModel: GoalsActionModel {
    public var status: GoalStatus = .active
    /// Objetivo que atingiu o alvo e ainda não foi concluído: o app oferece concluir uma vez (RN-SAU-OBJETIVO-005).
    public var reachedPrompt: Goal?
    /// Folha de ações do objetivo, exclusão em confirmação (e a caixa "Entendo...") e o aviso de saúde do dependente.
    public var actionsFor: Goal?
    public var deleting: Goal?
    public var deleteAck = false
    public var healthNotice = false

    public override init(useCases: GoalsUseCases, session: GoalsSession) { super.init(useCases: useCases, session: session) }

    public var goals: [Goal] { data?.goals(status) ?? [] }

    override var picksMember: Bool { true }
    override func closeOpen() { reachedPrompt = nil; actionsFor = nil; deleting = nil; deleteAck = false; healthNotice = false }

    /// Medidas never shows the list, so it never loads it: the actions of a goal opened from there run on what that screen
    /// has read, and "Você atingiu o alvo" stays for Objetivos to offer (DIV-2110).
    func act(on data: MemberHealth) { offScreen = true; state = .ready(data) }
    @ObservationIgnored private var offScreen = false

    override func didLoad(_ data: MemberHealth) {
        if !offScreen, reachedPrompt == nil, let g = data.goals(.active).first(where: { $0.targetReached && !session.promptedGoals.contains($0.goalId) }) {
            session.promptedGoals.insert(g.goalId)
            reachedPrompt = g
        }
    }

    /// Marca como oferecido sem abrir (as capturas e a lista que já mostrou o aviso).
    public func skipReachedPrompt() {
        if let g = reachedPrompt { session.promptedGoals.insert(g.goalId) }
        reachedPrompt = nil
    }

    public func complete(_ goal: Goal) async -> Bool {
        reachedPrompt = nil
        let ok = await act({ try await useCases.setStatus($0, goal, .completed) }, settled: { d, _ in d.goal(goal.goalId)?.status == .completed }) != nil
        if ok { session.flash = .goalCompleted }
        return ok
    }

    public func archive(_ goal: Goal) async -> Bool {
        let ok = await act({ try await useCases.setStatus($0, goal, .archived) }, settled: { d, _ in d.goal(goal.goalId)?.status == .archived }) != nil
        if ok { session.flash = .goalArchived }
        return ok
    }

    public func reactivate(_ goal: Goal) async -> Bool {
        let ok = await act({ try await useCases.setStatus($0, goal, .active) }, settled: { d, _ in d.goal(goal.goalId)?.status == .active }) != nil
        if ok { session.flash = .goalReactivated; status = .active }
        return ok
    }

    public func delete(_ goal: Goal) async -> Bool {
        let ok = await act { [session] (d: MemberHealth) -> Void in try await useCases.deleteGoal(d, goal); session.forget(goalId: goal.goalId) } != nil
        if ok { session.flash = .goalDeleted }
        return ok
    }
}

/// Criar (3 passos) e editar objetivo (RF-SAU-OBJETIVO-002, -004, -007).
@Observable @MainActor
public final class GoalFormModel: GoalsActionModel {
    public enum Step: Int, Sendable, CaseIterable { case type = 1, measure, values }

    public let editing: Goal?
    /// Objetivo criado (o `aggregateId` de CMD-CreateGoal, DEC-050): a tela que pediu a criação o abre por ele.
    public private(set) var createdGoalId: String?
    public var step: Step = .type
    public var type: GoalType?
    public var measureId: String?
    public var performanceName = ""
    public var performanceUnit = ""
    public var measureQuery = ""
    public var showAllMeasures = false
    public var initialText = "" { didSet { if initialText != oldValue { targetRefused = false } } }
    public var targetText = "" { didSet { if targetText != oldValue { targetRefused = false } } }
    /// The target was refused for being equal to the starting value: the field says why until one of them changes
    /// (RF-SAU-OBJETIVO-002 C04).
    public private(set) var targetRefused = false
    public var deadline: Day?
    public var title = ""
    /// A pessoa mexeu no nome: o app para de sugerir.
    public var titleEdited = false
    /// "Descartar o que você mudou?" is on screen.
    public var askingToDiscard = false
    /// What the edition opened with.
    private struct Opened { let title: String, target: String, deadline: Day? }
    @ObservationIgnored private var opened: Opened?
    /// The name, the target or the deadline is no longer what the edition opened with (RN-SAU-OBJETIVO-012).
    public var changed: Bool { opened.map { $0.title != title || $0.target != targetText || $0.deadline != deadline } ?? false }

    public init(useCases: GoalsUseCases, session: GoalsSession, editing: Goal? = nil) {
        self.editing = editing
        super.init(useCases: useCases, session: session)
        if let g = editing {
            type = g.type
            measureId = g.measure.measureId
            performanceName = g.measure.performanceName ?? ""
            performanceUnit = g.unit
            initialText = GoalsFormat.number(GoalsFormat.shown(g.initialValue, g.unit, g.measure), minDecimals: g.measure.measureId == nil ? 0 : 1)
            targetText = GoalsFormat.number(GoalsFormat.shown(g.targetValue, g.unit, g.measure))
            deadline = g.deadline
            title = g.title
            titleEdited = true
            step = .values
            opened = Opened(title: title, target: targetText, deadline: deadline)
        }
    }

    public var catalog: MeasureCatalog { useCases.catalog }

    /// Medida escolhida.
    public var measure: MeasureKey? {
        switch type {
        case .bodyWeight: .bodyWeight
        case .bodyMeasure: measureId.map(MeasureKey.catalog)
        case .performance: GoalRules.normalize(performanceName).isEmpty ? nil : .performance(GoalRules.normalize(performanceName))
        case nil: nil
        }
    }

    public var unit: String {
        switch type {
        case .bodyWeight: "kg"
        case .bodyMeasure: measureId.flatMap { catalog.measure($0)?.unit } ?? ""
        case .performance: GoalRules.normalize(performanceUnit)
        case nil: ""
        }
    }

    /// Último registro da medida (para "Último registro: 90,5 cm em 3 dez" e para sugerir o valor de partida).
    public func latest(_ key: MeasureKey) -> ProgressEntry? { data.flatMap { ProgressRules.current($0.history(of: key)) } }

    /// Registros anteriores da medida que vão aparecer no histórico do objetivo novo (RN-SAU-PROGRESSO-008).
    public var previousEntries: Int { measure.flatMap { m in data?.history(of: m).count } ?? 0 }

    /// Medidas corporais que a busca mostra (o catálogo sem peso).
    public var searchableMeasures: [Measure] {
        let q = measureQuery.trimmingCharacters(in: .whitespaces).folding(options: [.diacriticInsensitive, .caseInsensitive], locale: nil)
        return catalog.measures.filter { $0.active && $0.id != MeasureCatalog.bodyWeight }
            .filter { q.isEmpty || $0.namePt.folding(options: [.diacriticInsensitive, .caseInsensitive], locale: nil).contains(q) }
    }

    /// Typed in the unit of whoever uses the app, kept in kg or cm (RN-SAU-PROGRESSO-012).
    public var initialValue: Double? { GoalsFormat.parse(initialText).map { GoalsFormat.stored($0, unit, measure) } }
    public var targetValue: Double? { GoalsFormat.parse(targetText).map { GoalsFormat.stored($0, unit, measure) } }

    public var canContinue: Bool {
        switch step {
        case .type: type != nil
        case .measure: measure != nil && (type != .performance || !unit.isEmpty)
        // A target equal to the start keeps the button on: tapping it says why it is refused.
        case .values: valuesValid || (targetEqualsInitial && othersValid)
        }
    }

    public var targetEqualsInitial: Bool { initialValue != nil && initialValue == targetValue }

    /// The deadline has to be after today: the field says so as soon as it is chosen.
    public var deadlinePast: Bool { deadline.map { d in data.map { d <= $0.today } ?? false } ?? false }

    public var valuesValid: Bool { othersValid && !targetEqualsInitial }

    private var othersValid: Bool {
        GoalRules.isValidValue(initialValue) && GoalRules.isValidValue(targetValue)
            && !GoalRules.normalize(title).isEmpty && GoalRules.normalize(title).count <= GoalRules.titleMaxLength
            && !deadlinePast
    }

    public func next() {
        // The weight is its own measure: there is nothing to choose in the step of the measure.
        guard canContinue, let s = type == .bodyWeight ? .values : Step(rawValue: step.rawValue + 1) else { return }
        step = s
        if s == .values { startValues() }
    }

    /// "Criar objetivo de peso" opens straight on the values, before the entries are read: the suggestion comes with the
    /// first read (RF-SAU-PROGRESSO-005 C02), and only then, so it never comes back over what the person cleared.
    @ObservationIgnored private var suggestedOnLoad = false

    override func didLoad(_ data: MemberHealth) {
        let another = valuesOf.map { $0.member != data.member.memberId } ?? false
        if step == .values, another || !suggestedOnLoad { startValues() }
        suggestedOnLoad = true
    }

    /// Whose the values on the screen are: the member, the measure and its unit.
    @ObservationIgnored private var valuesOf: (member: String?, measure: MeasureKey, unit: String)?

    /// The values stay only while the measure is the same: 81,4 kg would become 81,4 km, and the 60 kg of one exercise would
    /// be the start of another (DIV-2415). For another member, the start is the one of that member.
    private func startValues() {
        guard editing == nil, let m = measure else { return }
        if let was = valuesOf {
            if was.unit.lowercased() != unit.lowercased() || !was.measure.same(as: m) {
                initialText = ""; targetText = ""
                if !titleEdited { title = "" }
            } else if was.member != data?.member.memberId {
                initialText = ""
            }
        }
        valuesOf = (data?.member.memberId, m, unit)
        suggestInitial()
    }

    /// The starting value suggested: the latest entry of the measure (RN-SAU-PROGRESSO-008).
    private func suggestInitial() {
        guard initialText.isEmpty, let m = measure, let l = latest(m) else { return }
        initialText = GoalsFormat.number(GoalsFormat.shown(l.value, l.unit, m), minDecimals: m.measureId == nil ? 0 : 1)
    }

    public func back() -> Bool {
        guard editing == nil, let s = type == .bodyWeight && step == .values ? .type : Step(rawValue: step.rawValue - 1) else { return false }
        step = s
        return true
    }


    public func save() async -> Bool {
        if targetEqualsInitial { targetRefused = true; return false }
        if let g = editing {
            let change = GoalChange(targetValue: targetValue != g.targetValue ? targetValue : nil,
                                    deadline: deadline != g.deadline ? .some(deadline) : nil,
                                    title: GoalRules.normalize(title) != g.title ? title : nil)
            let ok = await act { try await useCases.updateGoal($0, g, change) } != nil
            if ok { session.flash = .goalUpdated }
            return ok
        }
        guard let type, let measure else { return false }
        let id = await act { [session] d in
            let draft = GoalDraft(memberId: d.member.memberId, type: type, measure: measure, unit: unit,
                                  initialValue: initialValue, targetValue: targetValue, deadline: deadline, title: title)
            let id = try await useCases.createGoal(d, draft)
            // Shown on the way back even while the read model does not list it (RN-APP-DADOS-008).
            if let valid = try? GoalRules.validate(draft, today: d.today) {
                session.rememberCreated(GoalRules.fromCreation(valid, goalId: id, today: d.today), by: d.viewer.memberId)
            }
            return id
        }
        if let id { createdGoalId = id; session.flash = .goalCreated(GoalRules.normalize(title)) }
        return id != nil
    }
}

// MARK: - Progresso e medidas

/// Seção Medidas: o último valor de cada medida (RF-SAU-PROGRESSO-002).
@Observable @MainActor
public final class MeasuresModel: GoalsActionModel {
    public override init(useCases: GoalsUseCases, session: GoalsSession) { super.init(useCases: useCases, session: session) }
    override var picksMember: Bool { true }
    public var summaries: [MeasureSummary] { data?.summaries(catalog: useCases.catalog) ?? [] }
}

/// Progresso de um objetivo ou de uma medida sem objetivo (RF-SAU-PROGRESSO-001 a -006).
@Observable @MainActor
public final class ProgressModel: GoalsActionModel {
    public enum Subject: Equatable, Sendable { case goal(String), measure(MeasureKey) }

    /// Registro novo ou em correção (folha).
    public struct EntryForm: Equatable, Sendable {
        public var entry: ProgressEntry?
        public var valueText: String
        public var date: Day
        public var note: String
    }

    public let subject: Subject
    public var period: ChartPeriod = .twoMonths
    public var showTable = false
    public var form: EntryForm?
    /// "Agora não" na sugestão de criar objetivo (RF-SAU-PROGRESSO-005 C01).
    public var suggestionDismissed = false
    /// Ponto em foco no gráfico (dica com valor e data), registro em exclusão e a lista completa aberta.
    public var focus: Int?
    /// Folha de ações do objetivo de um dependente, aberta sobre o progresso.
    public var actionsFor: Goal?
    /// O valor registrado aqui atingiu o alvo do objetivo: o detalhe oferece concluir, uma vez (RF-SAU-OBJETIVO-005 C01, DIV-212).
    public var reachedPrompt: Goal?
    public var deleting: ProgressEntry?
    public var showAllEntries = false

    public init(useCases: GoalsUseCases, session: GoalsSession, subject: Subject) {
        self.subject = subject
        super.init(useCases: useCases, session: session)
    }

    public var goal: Goal? { if case .goal(let id) = subject { data?.goal(id) } else { nil } }
    public var measure: MeasureKey? {
        switch subject {
        case .goal: goal?.measure
        case .measure(let m): m
        }
    }
    public var unit: String { goal?.unit ?? history.first?.unit ?? measure?.measureId.flatMap { useCases.catalog.measure($0)?.unit } ?? "" }

    /// A measure page before the first entry.
    public var emptyMeasure: Bool { if case .measure = subject { history.isEmpty } else { false } }

    public var history: [ProgressEntry] {
        guard let d = data else { return [] }
        if let g = goal { return d.history(of: g) }
        return measure.map { d.history(of: $0) } ?? []
    }

    public var listed: [ProgressEntry] { goal == nil ? Array(history.prefix(ProgressRules.recentInList + 1)) : ProgressRules.listed(history, start: initialEntry) }
    public var chartPoints: [ProgressEntry] { data.map { ProgressRules.chartPoints(history, period: period, today: $0.today) } ?? [] }
    public var current: ProgressEntry? { ProgressRules.current(history) }
    public var initialEntry: ProgressEntry? { goal.map { ProgressRules.start(of: $0, in: history) } ?? history.first { $0.isGoalInitial } }
    /// The start of the goal on screen; without a goal, the start of any. The start of another goal is an entry like the others.
    public func isStart(_ e: ProgressEntry) -> Bool { goal == nil ? e.isGoalInitial : e.entryId == initialEntry?.entryId }
    /// Medida com registro e sem objetivo ativo: sugere criar (RF-SAU-PROGRESSO-005 C01).
    public var suggestsGoal: Bool { goal == nil && !history.isEmpty && !suggestionDismissed && (measure.map { data?.activeGoals(for: $0).isEmpty ?? false } ?? false) }

    override func closeOpen() { form = nil; actionsFor = nil; reachedPrompt = nil; deleting = nil }
    override var tellsFailureInPlace: Bool { form != nil }

    public func openNew() {
        guard let d = data else { return }
        actionError = nil
        form = EntryForm(entry: nil, valueText: "", date: d.today, note: "")
    }

    public func openEdit(_ e: ProgressEntry) {
        guard data?.canEditEntries == true else { return }
        actionError = nil
        form = EntryForm(entry: e, valueText: GoalsFormat.number(GoalsFormat.shown(e.value, e.unit, e.measure), minDecimals: e.measure.measureId == nil ? 0 : 1), date: e.date, note: e.note ?? "")
    }

    /// Typed in the unit of whoever uses the app, kept in kg or cm (RN-SAU-PROGRESSO-012).
    public var formValue: Double? {
        form.flatMap { f in GoalsFormat.parse(f.valueText).map { GoalsFormat.stored($0, f.entry?.unit ?? unit, f.entry?.measure ?? measure) } }
    }
    /// Valor escrito e inválido (vazio não é erro ainda).
    public var valueInvalid: Bool { guard let f = form, !f.valueText.isEmpty else { return false }; return !GoalRules.isValidValue(formValue) }
    public var dateInFuture: Bool { guard let f = form, let d = data else { return false }; return f.date > d.today }
    public var canSave: Bool { GoalRules.isValidValue(formValue) && !dateInFuture && (form?.note.count ?? 0) <= ProgressRules.noteMaxLength }

    public func saveForm() async -> Bool {
        guard let f = form, let measure else { return false }
        if let e = f.entry {
            let ok = await act { try await useCases.editEntry($0, e, value: formValue, date: f.date, note: f.note) } != nil
            if ok { form = nil; session.flash = .entryUpdated }
            return ok
        }
        let unit = self.unit
        let result = await act({ d in
            try await useCases.record(d, EntryDraft(memberId: d.member.memberId, measure: measure, unit: unit, value: formValue, date: f.date, note: f.note))
        }, settled: { d, r in d.entries.contains { $0.entryId == r.entryId } })
        guard let result else { return false }
        form = nil
        if let g = goal, g.status == .active, result.reachedGoalIds.contains(g.goalId) || g.targetReached,
           !session.promptedGoals.contains(g.goalId) {
            session.promptedGoals.insert(g.goalId)
            reachedPrompt = g
        }
        let remaining = result.goalIds.first.flatMap { id in data?.goal(id)?.remaining }
        session.flash = .entryRecorded(measure, unit: unit, remaining: remaining)
        return true
    }

    public func skipReachedPrompt() { reachedPrompt = nil }

    public func delete(_ e: ProgressEntry) async -> Bool {
        let ok = await act { try await useCases.deleteEntry($0, e) } != nil
        if ok { form = nil; session.flash = .entryDeleted }
        return ok
    }
}

// MARK: - Avaliação corporal

/// Nova avaliação corporal (RF-SAU-PROGRESSO-007 e -008).
@Observable @MainActor
public final class AssessmentModel: GoalsActionModel {
    public enum Step: Equatable, Sendable { case chooseProtocol, values, profile, result }
    public static let free = "free"

    public var step: Step = .chooseProtocol
    /// Id do protocolo do catálogo ou `free`.
    public var choice: String? { didSet { if choice != oldValue { required = [] } } }
    /// Medidas escolhidas na avaliação livre.
    public var freeMeasures: [String] = []
    public var texts: [String: String] = [:] { didSet { if texts != oldValue { required = [] } } }
    /// Measures of the protocol found blank when saving: marked as required, with "Salvar como avaliação livre" offered,
    /// until something changes (RF-SAU-PROGRESSO-007 C04).
    public private(set) var required: Set<String> = []
    public var date: Day = Day(2000, 1, 1) { didSet { if date != oldValue { required = [] } } }
    /// "Before calculating" step: sex and date of birth, filled from the health profile (C03) or entered (C02).
    public var sex: Sex?
    public var birthDate: Day?
    /// Health profile of the adult, fetched when a skinfold protocol is chosen (`nil`: dependent, or not loaded).
    public private(set) var profile: HealthProfile?
    public var showMore = false
    public private(set) var saved: BodyAssessment?

    public init(useCases: GoalsUseCases, session: GoalsSession, saved: BodyAssessment? = nil) {
        self.saved = saved
        super.init(useCases: useCases, session: session)
        if saved != nil { step = .result }
    }

    override func didLoad(_ data: MemberHealth) { if date == Day(2000, 1, 1) { date = data.today } }

    public var catalog: MeasureCatalog { useCases.catalog }

    /// Protocolos oferecidos: 3 dobras do sexo do perfil (ou o masculino), 7 dobras e circunferências; dependente
    /// registra as mesmas medidas, sem a estimativa (RF-SAU-PROGRESSO-008 C04).
    public var protocolId: String? {
        guard let c = choice, c != Self.free else { return nil }
        if c == MeasureCatalog.jp3Male || c == MeasureCatalog.jp3Female {
            let s = profile?.sex ?? .male
            return s == .female ? MeasureCatalog.jp3Female : MeasureCatalog.jp3Male
        }
        return c
    }

    public var measureIds: [String] {
        if choice == Self.free { return freeMeasures }
        return protocolId.flatMap { catalog.protocol($0)?.measures } ?? []
    }

    public var values: [String: Double] {
        var out: [String: Double] = [:]
        for id in measureIds { if let t = texts[id], let v = GoalsFormat.parse(t) { out[id] = GoalsFormat.stored(v, catalog.measure(id)?.unit ?? "", .catalog(id)) } }
        return out
    }

    public var draft: AssessmentDraft {
        let d = AssessmentDraft(memberId: data?.member.memberId ?? "", protocolId: protocolId, date: date, values: values)
        guard let m = data?.member, AssessmentRules.asksHealthProfile(d, member: m) else { return d }
        return AssessmentDraft(memberId: d.memberId, protocolId: d.protocolId, date: d.date, values: d.values, sex: sex, birthDate: birthDate)
    }

    /// Problema de cada medida com texto (vazias não são erro até salvar).
    public func issue(_ id: String) -> AssessmentIssue? {
        guard let t = texts[id], !t.isEmpty else { return nil }
        guard let typed = GoalsFormat.parse(t), GoalRules.isValidValue(typed) else { return .invalid(id) }
        let v = GoalsFormat.stored(typed, catalog.measure(id)?.unit ?? "", .catalog(id))
        if let r = catalog.measure(id)?.range, !r.contains(v) { return .outOfRange(id, r) }
        return nil
    }

    public var issues: [AssessmentIssue] { data.map { AssessmentRules.issues(draft, catalog: catalog, today: $0.today) } ?? [.empty] }
    public var canSave: Bool { issues.isEmpty }
    /// Adult skinfold assessment: the "Before calculating" step always shows (C02/C03); dependents skip it.
    public var needsProfile: Bool { data.map { AssessmentRules.asksHealthProfile(draft, member: $0.member) } ?? false }

    public enum ProfileIssue: Equatable, Sendable { case futureBirthDate, underage }
    /// B10: a date of birth under 18 on the assessment date is refused on the screen (and a future one).
    public var profileIssue: ProfileIssue? {
        guard let b = birthDate else { return nil }
        if let today = data?.today, b > today { return .futureBirthDate }
        return AssessmentRules.isUnderage(b, on: date) ? .underage : nil
    }
    /// Nothing entered is allowed too: the skinfolds are saved without the estimate (C02).
    public var profileValid: Bool { profileIssue == nil }

    /// Goes to the values; for a skinfold protocol of an adult, first fetches the health profile (DEC-121 item 4).
    public func chooseProtocol() async {
        guard let c = choice else { return }
        if c.hasPrefix("jackson-pollock"), data?.member.kind == .adult { await loadProfile() }
        step = .values
    }

    /// QRY-GetHealthProfile: fills sex and date of birth for the step (to check or change). A failure leaves them empty.
    public func loadProfile() async {
        guard let d = data, let p = try? await useCases.healthProfile(d) else { return }
        profile = p
        if sex == nil { sex = p.sex }
        if birthDate == nil { birthDate = p.birthDate }
    }

    /// Só faltam medidas do protocolo (RF-SAU-PROGRESSO-007 C04): dá para salvar o que foi preenchido como avaliação livre.
    public var onlyMissing: Bool {
        let i = issues
        return !i.isEmpty && i.allSatisfy { if case .missing = $0 { true } else { false } }
    }

    /// Passa o que foi preenchido para uma avaliação livre (sem estimativa).
    public func saveAsFree() {
        freeMeasures = measureIds.filter { values[$0] != nil }
        choice = Self.free
    }

    /// "Salvar avaliação": marks the blank measures of the protocol, or goes on. True when it is time to confirm.
    public func requestSave() -> Bool {
        guard onlyMissing else { return proceed() }
        required = Set(issues.compactMap { if case .missing(let id) = $0 { id } else { nil } })
        showMore = true  // a required measure never stays behind "Mais N medidas"
        return false
    }

    /// Salvar a partir das medidas: pede sexo e idade antes, se faltar.
    public func proceed() -> Bool {
        guard canSave else { return false }
        if needsProfile { step = .profile; return false }
        return true
    }

    public func save() async -> Bool {
        let profile = self.profile
        // The entries reach the read side after the command, the estimate included: the result waits for all of them (DIV-237).
        let a = await act({ try await useCases.recordAssessment($0, draft, profile: profile) },
                          settled: { d, a in a.entryIds.allSatisfy { id in d.entries.contains { $0.entryId == id } } })
        if let a { saved = a.assessment; step = .result }
        return a != nil
    }

    public func deleteSaved() async -> Bool {
        guard let a = saved else { return false }
        let ok = await act { try await useCases.deleteAssessment($0, a) } != nil
        if ok { saved = nil }  // no notice, as on the web: Medidas opens without the assessment
        return ok
    }

    /// Registros da avaliação salva, na ordem salva.
    public var savedEntries: [ProgressEntry] {
        guard let a = saved, let d = data else { return [] }
        let mine = d.entries.filter { $0.assessmentId == a.assessmentId }
        guard !a.entryIds.isEmpty else { return mine.sorted { $0.createdAt < $1.createdAt } }
        return a.entryIds.compactMap { id in mine.first { $0.entryId == id } }
    }
}

// MARK: - Números

/// Números no formato do app (pt-BR: vírgula decimal, ponto de milhar).
public enum GoalsFormat {
    /// "81,4", "2.000", "33,5". Até duas casas, sem zeros à direita além de uma casa quando a medida tem decimal.
    public static func number(_ v: Double, minDecimals: Int = 0) -> String {
        let f = NumberFormatter()
        f.locale = Locale(identifier: "pt_BR")
        f.numberStyle = .decimal
        f.minimumFractionDigits = minDecimals
        f.maximumFractionDigits = 2
        return f.string(from: NSNumber(value: v)) ?? "\(v)"
    }

    // Units of whoever uses the app (RF-SAU-PROGRESSO-009, RN-SAU-PROGRESSO-012): body weight in kg or lb, body
    // measures in cm or in. The service keeps kg and cm with two decimals; %, mm (skinfolds) and performance units never
    // change, even a performance goal in kg.

    /// The unit a catalog value in kg or cm is shown in, or nil when it shows as kept.
    public static func shownUnit(_ unit: String, _ measure: MeasureKey?) -> UnitConversion.Shown? {
        guard measure?.measureId != nil else { return nil }
        let units = UnitsInUse.shared.units
        switch unit {
        case "kg": return units.bodyWeight == .lb ? .lb : nil
        case "cm": return units.bodyMeasures == .in ? .in : nil
        default: return nil
        }
    }

    /// A value kept in kg or cm, as the screen shows it: 82,4 kg → 181,7 (lb).
    public static func shown(_ v: Double, _ unit: String, _ measure: MeasureKey?) -> Double {
        shownUnit(unit, measure).map { UnitConversion.shown(v, $0) } ?? v
    }

    /// A value typed on the screen, as kept in kg or cm with two decimals: 180 (lb) → 81,65.
    public static func stored(_ v: Double, _ unit: String, _ measure: MeasureKey?) -> Double {
        shownUnit(unit, measure).map { UnitConversion.toSi(v, $0) } ?? v
    }

    /// Aceita vírgula ou ponto decimal; ponto seguido de 3 dígitos é milhar ("2.000").
    public static func parse(_ text: String) -> Double? {
        var t = text.trimmingCharacters(in: .whitespaces)
        guard !t.isEmpty else { return nil }
        if t.contains(",") { t = t.replacingOccurrences(of: ".", with: "").replacingOccurrences(of: ",", with: ".") }
        else if let dot = t.lastIndex(of: "."), t.distance(from: dot, to: t.endIndex) == 4, t.filter({ $0 == "." }).count >= 1,
                t.split(separator: ".").first.map({ !$0.hasPrefix("0") }) ?? false { t = t.replacingOccurrences(of: ".", with: "") }
        return Double(t)
    }
}
