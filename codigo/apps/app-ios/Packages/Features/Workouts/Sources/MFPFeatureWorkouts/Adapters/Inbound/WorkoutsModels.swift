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
    /// "Treino salvo. Próximo: Dia 3, Pernas 1."
    case saved(nextDay: Int?, nextName: String?)
    /// Série removida na execução, com "Desfazer".
    case setRemoved
}

/// Onde o usuário está dentro de Treinos.
public enum WorkoutsScreen: Equatable, Sendable {
    case plan
    case library(LibraryPurpose)
    case exercise(String)
    case history(String)
    case session
    case summary
    /// "Editar treino" do treino `id` (RF-SAU-TREINO-004).
    case editWorkout(String)
}

/// Para que a biblioteca foi aberta.
public enum LibraryPurpose: Equatable, Sendable {
    /// Escolher vários para o dia `position` do plano ("Adicionar 2 ao Dia 3").
    case addToDay(position: Int)
    /// Adicionar na sessão em andamento ("Adicionar exercício depois deste" / treino livre).
    case addToSession
    /// Trocar o exercício `itemId` do dia `position` por outro (mesmos músculos primeiro, RF-SAU-TREINO-014).
    /// `inWorkout`: exercícios que o treino já tem (não entram nas sugestões, RN-SAU-TREINO-014).
    case swap(position: Int, itemId: String, exerciseId: String, inWorkout: [String] = [])
    /// "Novo treino" com os treinos vazios: os escolhidos viram um treino novo ("Adicionar 2", RF-SAU-TREINO-003).
    case newWorkout
    /// Navegar.
    case browse
}

/// Estado compartilhado do módulo: membro escolhido, tela, sessão em andamento e aviso rápido.
@Observable @MainActor
public final class WorkoutsFlow {
    public var memberId: String?
    public var stack: [WorkoutsScreen] = []
    public var session: WorkoutSession? { didSet { if session?.id != oldValue?.id { closing = false } } }
    /// A sessão está sendo salva ou descartada: nada mais a muda.
    private(set) var closing = false
    /// Gravações no aparelho, uma de cada vez e na ordem em que aconteceram.
    @ObservationIgnored private var writing: Task<Void, Never>?
    /// Treino de onde a sessão veio (para "Atualizar o treino com essas mudanças").
    public var sessionWorkout: Workout?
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
    public func reset(to s: WorkoutsScreen? = nil) { stack = s.map { [$0] } ?? [] }

    func write(_ job: @escaping @Sendable () async -> Void) {
        let previous = writing
        writing = Task { await previous?.value; await job() }
    }

    /// Salva ou descarta depois das gravações que já estavam a caminho; se falhar, a sessão continua aberta.
    func close<R: Sendable>(_ job: () async throws -> R) async throws -> R {
        closing = true
        await writing?.value
        do { return try await job() } catch { closing = false; throw error }
    }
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
        /// "Copiar para…" do treino do dia.
        case copyWorkout
        /// Confirmação de "Excluir treino".
        case deleteWorkout
        /// "Criar plano": nome e modelo.
        case createPlan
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
    public private(set) var busy = false
    public var actionError: WorkoutsError?
    /// Para "Desfazer" a remoção.
    private var undo: (workout: Workout, member: HealthMember)?
    public let useCases: WorkoutsUseCases
    public let flow: WorkoutsFlow

    public init(useCases: WorkoutsUseCases, flow: WorkoutsFlow) { self.useCases = useCases; self.flow = flow }

    public var data: TrainingOverview? { state.value }

    /// Treinos que este aparelho acabou de salvar. O lado de leitura do serviço atrasa o comando: por alguns segundos, a
    /// leitura pode devolver a versão anterior, e a tela voltaria sem os exercícios recém-adicionados (DIV-219). Enquanto a
    /// leitura não alcança, a tela mostra o que foi salvo e relê em 1, 2 e 4 s (o recuo por tempo do ADR-0078, item 5).
    private var written: [String: (workout: Workout, at: Date)] = [:]
    private static let writtenWindow: TimeInterval = 15
    private var catchingUp = false

    /// Guarda o treino salvo para ele valer sobre uma leitura atrasada.
    public func remember(_ w: Workout) { written[w.id] = (w, useCases.now) }

    private static func same(_ a: Workout, _ b: Workout) -> Bool {
        a.name == b.name && a.items == b.items && a.manualMinutes == b.manualMinutes
    }

    /// Aplica os treinos salvos que a leitura ainda não mostra; devolve se algum ainda estava atrás.
    private func applyWritten(_ fetched: TrainingOverview) -> (TrainingOverview, behind: Bool) {
        var d = fetched
        var behind = false
        for (id, entry) in written {
            if useCases.now.timeIntervalSince(entry.at) > Self.writtenWindow { written[id] = nil; continue }
            guard let read = fetched.workouts.first(where: { $0.id == id }) else { written[id] = nil; continue }
            if Self.same(read, entry.workout) { written[id] = nil } else { d = d.replacing(entry.workout); behind = true }
        }
        return (d, behind)
    }

    private func catchUp() {
        guard !catchingUp else { return }
        catchingUp = true
        Task { [weak self] in
            for wait in [1_000, 2_000, 4_000] {
                try? await Task.sleep(for: .milliseconds(wait))
                guard let self, !self.written.isEmpty else { break }
                await self.refresh(catchingUp: true)
            }
            self?.catchingUp = false
        }
    }

    public func refresh() async { await refresh(catchingUp: false) }

    private func refresh(catchingUp: Bool) async {
        do {
            // O membro escolhido em outra seção de Saúde vale aqui também (RN-APP-NAV-008).
            let fetched = try await useCases.overview(memberId: flow.destination?.memberId ?? flow.memberId, calendar: Fmt.calendar)
            let (d, behind) = applyWritten(fetched)
            flow.memberId = d.member.id
            state = .ready(d)
            if behind && !catchingUp { catchUp() }
        } catch {
            if state.value == nil {
                offlineSession = await useCases.ongoingOnDevice()
                state = .failed(asWorkoutsError(error))
            }
        }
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

    public func item(_ id: String) -> WorkoutItem? { selectedDay?.workout?.items.first { $0.id == id } }

    private func act(_ block: () async throws -> Void) async -> Bool {
        guard !busy else { return false }
        busy = true; actionError = nil
        defer { busy = false }
        do { try await block(); await refresh(); return true } catch { actionError = asWorkoutsError(error); return false }
    }

    private func update(_ change: (inout Workout) -> Void) async -> Bool {
        guard let d = data, var w = selectedDay?.workout else { return false }
        change(&w)
        let saved = w
        return await act {
            try await useCases.updateWorkout(saved, member: d.member, viewer: d.viewer)
            remember(saved)
        }
    }

    public func remove(itemId: String) async {
        guard let d = data, let w = selectedDay?.workout, let day = selectedDay, let it = item(itemId) else { return }
        sheet = nil
        if await update({ $0.items.removeAll { $0.id == itemId } }) {
            undo = (w, d.member)
            flow.flash = .removed(exercise: it.exercise.name(flow.language), day: day.position + 1)
        }
    }

    public func undoRemove() async {
        guard let u = undo, let d = data else { return }
        undo = nil
        flow.flash = nil
        _ = await act {
            try await useCases.updateWorkout(u.workout, member: u.member, viewer: d.viewer)
            remember(u.workout)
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
        state = .ready(d.replacing(w))
        if !(await update { $0.items = items }) { await refresh() }
    }

    public func move(itemId: String, before targetId: String) async {
        _ = await update { $0.items = WorkoutRules.move($0.items, itemId: itemId, before: targetId) }
    }

    /// "Fazer superset com…": com o de baixo; no último, com o de cima.
    public func superset(itemId: String) async {
        sheet = nil
        guard let items = selectedDay?.workout?.items, let i = items.firstIndex(where: { $0.id == itemId }) else { return }
        let other = i + 1 < items.count ? items[i + 1].id : (i > 0 ? items[i - 1].id : nil)
        guard let other, let grouped = WorkoutRules.makeSuperset(items, itemId, with: other, groupId: useCases.ids.uuid()) else { return }
        _ = await update { $0.items = grouped }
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
        if await act({ try await useCases.copyPlan(plan, to: target, viewer: d.viewer, members: d.members) }) {
            flow.flash = .copied(member: target.name)
        }
    }

    public func copyWorkout(to target: HealthMember) async {
        guard let d = data, let w = selectedDay?.workout else { return }
        sheet = nil
        _ = await act { try await useCases.copyWorkout(w, to: target, viewer: d.viewer, members: d.members) }
    }

    /// Treino aberto em "Editar treino".
    public func workout(_ id: String) -> Workout? { data?.workouts.first { $0.id == id } }

    /// "Salvar" de "Editar treino": o nome novo (os exercícios e as séries já são salvos ao mudar).
    @discardableResult
    public func rename(workoutId: String, to name: String) async -> Bool {
        guard let d = data, var w = workout(workoutId) else { return false }
        let trimmed = name.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty else { return false }
        w.name = trimmed
        let saved = w
        return await act {
            try await useCases.updateWorkout(saved, member: d.member, viewer: d.viewer)
            remember(saved)
        }
    }

    /// "Excluir treino" confirmado: sai do plano; as sessões registradas ficam (RF-SAU-TREINO-005).
    @discardableResult
    public func deleteWorkout(_ id: String) async -> Bool {
        guard let d = data, let w = workout(id) else { return false }
        sheet = nil
        let ok = await act { try await useCases.deleteWorkout(w, member: d.member, viewer: d.viewer) }
        if ok { tab = .overview }
        return ok
    }

    /// "Criar plano" (RF-SAU-TREINO-006): por estrutura (começa vazio) ou por dia da semana.
    public func createPlan(name: String, weekly: Bool) async {
        guard let d = data else { return }
        let trimmed = name.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty else { return }
        sheet = nil
        let plan = WorkoutPlan(id: useCases.ids.uuid(), memberId: d.member.id, name: trimmed, model: weekly ? .weekly([:]) : .cycle([]),
                               createdBy: d.member.id == d.viewer.memberId ? nil : d.viewer.memberId)
        _ = await act { try await useCases.savePlan(plan, member: d.member, viewer: d.viewer) }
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
        guard let d = data else { return }
        sheet = nil
        _ = await act { try await useCases.copyPlan(source.plan, to: d.member, viewer: d.viewer, members: d.members) }
    }

    /// "Iniciar treino": o próximo (overview) ou o dia aberto. Havendo sessão em andamento, pergunta.
    @discardableResult
    public func start(replacing: Bool = false) async -> Bool {
        guard let d = data, !busy else { return false }
        // Na visão geral começa o próximo; no dia, o dia aberto.
        let workout = tab == .overview ? d.next?.workout : selectedDay?.workout
        return await begin(workout, member: d.member, viewer: d.viewer, replacing: replacing)
    }

    public func startFree() async -> Bool {
        guard let d = data else { return false }
        return await begin(nil, member: d.member, viewer: d.viewer, replacing: false)
    }

    private func begin(_ workout: Workout?, member: HealthMember, viewer: Viewer, replacing: Bool) async -> Bool {
        busy = true
        defer { busy = false }
        do {
            let s = try await useCases.start(workout: workout, member: member, viewer: viewer, freeName: flow.freeWorkoutName, replacing: replacing)
            sheet = nil
            flow.session = s
            flow.sessionWorkout = workout
            flow.push(.session)
            return true
        } catch let e as WorkoutsError where e.kind == .conflict {
            if let ongoing = await useCases.ongoing(memberId: member.id) { sheet = .conflict(ongoing, pending: workout) }
            return false
        } catch {
            actionError = asWorkoutsError(error)
            return false
        }
    }

    /// "Continuar a sessão".
    public func resume() async {
        guard case .conflict(let s, _)? = sheet else {
            if let s = data?.ongoing ?? offlineSession { flow.session = s; flow.push(.session) }
            return
        }
        sheet = nil
        flow.session = s
        flow.push(.session)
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
        if case .swap(_, _, let exerciseId, let inWorkout) = purpose, query.isEmpty, let current = try? await useCases.exercise(exerciseId) {
            // Trocar: mesmos músculos primeiro, depois mesmo equipamento; os filtros só recortam essa ordem.
            if !initialized, let r = current.primary.first?.region { regions = [r]; initialized = true }
            let all = (try? await useCases.swapSuggestions(for: current, excluding: Set(inWorkout), language: flow.language)) ?? []
            guard load == loads else { return }
            // Sem busca, as cinco mais próximas (como a lista de recentes); a busca por nome abre o catálogo todo.
            results = Array(all.filter { e in
                (regions.isEmpty || e.primary.contains { regions.contains($0.region) } || e.secondary.contains { g in regions.contains { $0.groups.contains(g) } })
                    && (equipment.isEmpty || equipment.contains(e.equipment.filterFamily))
            }.prefix(Self.swapShown))
            answered = true
            return
        }
        let found = try? await useCases.search(query, filter: .init(regions: regions, equipment: equipment), language: flow.language,
                                               memberId: member)
        guard load == loads else { return }
        results = found ?? []
        answered = found != nil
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

    /// "Limpar": takes every filter off and keeps the sheet open.
    public func clearFilters() async {
        regions = []; equipment = []
        await refresh()
    }

    /// Escolhidos que continuam na lista (busca nova não os tira da seleção).
    public var selectedExercises: [Exercise] {
        get async {
            let all = (try? await useCases.gateway.exercises()) ?? []
            return selected.compactMap { id in all.first { $0.id == id } }
        }
    }

    /// "Adicionar N ao Dia 3": entram no fim do dia, com os padrões de série do dono do treino.
    public func addSelected(to training: TrainingModel) async -> Bool {
        guard case .addToDay(let position) = purpose, let d = training.data,
              let w = d.day(at: position)?.workout else { return false }
        let picked = await selectedExercises
        var updated = w
        let ids = useCases.ids
        do {
            // Os padrões são do dono do treino; sem conseguir lê-los, nada entra com outro valor (RN-SAU-TREINO-019).
            let defaults = try await useCases.gateway.trainingDefaults(memberId: d.member.id)
            updated.items = WorkoutRules.append(picked, to: w.items, defaults: defaults) { _ in ids.uuid() }
            try await useCases.updateWorkout(updated, member: d.member, viewer: d.viewer)
            selected = []
            // Sem isto, a leitura atrasada voltava ao treino só com o supino (DIV-219).
            training.remember(updated)
            await training.refresh()
            return true
        } catch { actionError = asWorkoutsError(error); return false }
    }

    /// "Adicionar N" de Novo treino: os escolhidos viram o treino "Novo treino" do membro (RF-SAU-TREINO-003, DIV-211).
    /// O lado de leitura do serviço atrasa o comando: relê os treinos por alguns segundos até o novo aparecer, para os
    /// Treinos voltarem com ele (passivo de E2E contra dev, 2026-12-18).
    public func createWorkout(in training: TrainingModel) async -> Bool {
        guard case .newWorkout = purpose, let d = training.data else { return false }
        let picked = await selectedExercises
        let ids = useCases.ids
        do {
            let defaults = try await useCases.gateway.trainingDefaults(memberId: d.member.id)
            let w = try await useCases.createWorkout(name: T.workoutsNewWorkout,
                                                     items: WorkoutRules.append(picked, to: [], defaults: defaults) { _ in ids.uuid() },
                                                     for: d.member, viewer: d.viewer)
            selected = []
            for wait in [0, 300, 700, 1_000, 2_000, 3_000, 3_000] {
                if wait > 0 { try? await Task.sleep(for: .milliseconds(wait)) }
                await training.refresh()
                if training.data?.workouts.contains(where: { $0.id == w.id }) == true { break }
            }
            return true
        } catch { actionError = asWorkoutsError(error); return false }
    }

    /// The family exercise being created (RF-SAU-EXERCICIO-003): up to 3 main muscles. Nothing comes chosen, as on the web:
    /// what the prototype shows filled in is its example.
    struct Draft {
        var name = ""
        var primary: [MuscleGroup] = []
        var equipment: Equipment = .other
        var log: LogChoice?
        /// "Mais…" was tapped: every muscle instead of the first four.
        var allMuscles = false
        /// "Salvar" was tapped with something missing: the fields say what (C02).
        var checked = false

        var nameError: String? { checked && !(1...ExerciseRules.nameMax).contains(trimmed.count) ? T.exercisesNameInvalid : nil }
        var logError: String? { checked && log == nil ? T.exercisesLogTypeRequired : nil }
        private var trimmed: String { name.trimmingCharacters(in: .whitespacesAndNewlines) }
    }

    var draft = Draft()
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
            let e = try await useCases.createCustomExercise(name: name, primary: primary, equipment: equipment, logType: logType,
                                                               stopwatch: stopwatch, createdBy: viewer.memberId)
            selected.append(e.id)
            creating = false
            await refresh()
            return e
        } catch { actionError = asWorkoutsError(error); return nil }
    }
}

/// Detalhe e histórico de um exercício (RF-SAU-EXERCICIO-002, -005, -006).
@Observable @MainActor
public final class ExerciseModel {
    public enum Metric: Equatable, Sendable, CaseIterable { case oneRepMax, heaviest, volume }
    public struct Content: Equatable, Sendable {
        public let exercise: Exercise
        public let history: [ExerciseHistoryEntry]
        public let records: [PersonalRecord]
        public let viewer: Viewer
    }
    public private(set) var state: Load<Content> = .loading
    public var metric: Metric = .oneRepMax
    public let exerciseId: String
    public let useCases: WorkoutsUseCases
    public let flow: WorkoutsFlow

    public init(exerciseId: String, useCases: WorkoutsUseCases, flow: WorkoutsFlow) {
        self.exerciseId = exerciseId; self.useCases = useCases; self.flow = flow
    }

    public func refresh() async {
        do {
            let e = try await useCases.exercise(exerciseId)
            let viewer = try await useCases.gateway.viewer()
            let member = try await useCases.gateway.members().first { $0.id == (flow.memberId ?? viewer.memberId) }
            var history: [ExerciseHistoryEntry] = []
            if let member { history = try await useCases.history(of: member, exerciseId: exerciseId, viewer: viewer) }
            state = .ready(Content(exercise: e, history: history, records: Records.personalRecords(history, equipment: e.equipment), viewer: viewer))
        } catch { state = .failed(asWorkoutsError(error)) }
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

    public func duplicate() async -> Exercise? {
        guard let c = state.value else { return nil }
        return try? await useCases.duplicateAsFamily(c.exercise, language: flow.language, createdBy: c.viewer.memberId)
    }
}

// MARK: - ExecucaoTreino

@Observable @MainActor
public final class SessionModel {
    public enum Sheet: Equatable, Sendable { case menu, history, swap([Exercise]), permission, add }
    /// Busca das folhas "Adicionar exercício depois deste" e "Buscar outro exercício" (troca só de hoje).
    public var query = ""
    public private(set) var found: [Exercise] = []
    /// Na folha de troca, a busca no lugar das sugestões.
    public var swapSearching = false
    public var sheet: Sheet?
    /// Série removida (para "Desfazer").
    private var removed: (exercise: Int, set: Int, value: SessionSet)?
    public let useCases: WorkoutsUseCases
    public let flow: WorkoutsFlow

    /// Família (nome de quem treina quando o responsável registra pelo dependente).
    public private(set) var members: [HealthMember] = []

    public init(useCases: WorkoutsUseCases, flow: WorkoutsFlow) { self.useCases = useCases; self.flow = flow }

    private var reading = false

    /// O que vem da rede chega com a sessão já na tela: a família, o histórico e os supersets do treino.
    public func loadMembers() async {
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

    private var closed: Bool { flow.closing || flow.session == nil }

    /// De volta ao app: o aviso do descanso que já acabou sai e a Live Activity fica como a sessão está.
    public func becameActive() async {
        guard let s = session, !closed else { return }
        let uc = useCases, lang = flow.language
        flow.write { await uc.persist(s, language: lang) }
        await followWorkout()
    }

    public var session: WorkoutSession? { flow.session }
    public var now: Date { useCases.now }

    /// Mudança na sessão: guarda no aparelho e atualiza a Live Activity.
    /// `activity`: foi a pessoa quem mudou (conta para a sessão esquecida).
    private func mutate(activity: Bool = true, _ change: (inout WorkoutSession) -> Void) {
        guard !flow.closing, let before = flow.session else { return }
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
        if await !useCases.alerts.notificationsDecided() { sheet = .permission }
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
    var signal: @MainActor (SetTimerCue) -> Void = { RestSound.signal($0) }
    var announce: @MainActor (String) -> Void = { AccessibilityNotification.Announcement($0).post() }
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
        if r.timer.phase != .run {
            mutate { SetTimerRules.skipPrepare(&$0, at: t) }
        } else if r.timer.onFirstSide {
            mutate { SetTimerRules.endFirstSide(&$0, at: t) }
        } else {
            mutate { SetTimerRules.log(&$0, seconds: r.secondsToLog, at: t) }
            logged()
            return
        }
        tick()
    }

    /// The action of the Live Activity. It says what the clock was doing when it was last drawn, so with the side changed
    /// since then, or still taking position, it does nothing.
    public func nextOfClockOutside() {
        guard let shown = session?.timer, let r = clockReading, r.timer.phase == .run, r.timer.firstSide == shown.firstSide else { tick(); return }
        nextOfClock()
    }

    public func toggleClock() { let t = now; mutate { SetTimerRules.toggle(&$0, at: t) }; tick() }
    /// "Cancelar": nothing is logged and the set goes back to its target.
    public func cancelClock() { mutate { $0.timer = nil }; said = nil; sounded = nil }

    private var clockReading: SetTimerReading? { session?.timer.map { SetTimerRules.read($0, at: now) } }

    private func logged() {
        said = nil; sounded = nil
        Task { await askPermissionIfNeeded() }
        finishIfComplete()
    }

    /// Follows the clock while the session is on screen: sounds each signal once, says the news and logs the set of a
    /// countdown that got to zero, also when that was with the app closed.
    public func tick() {
        guard let s = session, let t = s.timer, s.exercises.indices.contains(t.exercise), !closed else { return }
        let time = now, r = SetTimerRules.read(t, at: time), cue = SetTimerRules.cue(t, at: time)
        if let cue, cue != sounded { signal(cue) }
        sounded = cue
        if let f = r.finished {
            announce(T.sessionSetTimeUpNotification(t.set + 1, s.exercises[t.exercise].exercise.name(flow.language)))
            mutate(activity: false) { SetTimerRules.log(&$0, seconds: f.seconds, at: f.at) }
            logged()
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
    static let durationAccepted = 1...7200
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
    /// algo digitado, registra a série; com campo vazio, só fecha.
    public func keyboardClosed() {
        guard typed else { return }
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

    public func adjustRest(by seconds: Int) { let t = now; mutate { SessionRules.adjustRest(&$0, by: seconds, at: t) } }
    public func skipRest() { mutate { SessionRules.skipRest(&$0) } }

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
    public func go(to index: Int) { mutate { SessionRules.go(&$0, to: index) } }
    /// "Exercício anterior", "Próximo exercício" e o deslizar (RF-SAU-EXECUCAO-005 C05); depois do último, o resumo.
    public var canGoPrevious: Bool { (session?.currentIndex ?? 0) > 0 }
    public func goPrevious() { guard let i = session?.currentIndex, i > 0 else { return }; go(to: i - 1); fieldsOf = nil; syncFields() }
    public var isLastExercise: Bool { session.map { $0.currentIndex >= $0.exercises.count - 1 } ?? true }
    public func goNext() {
        guard let s = session, !s.exercises.isEmpty else { return }
        if isLastExercise { finish(); return }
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
    public var inSuperset: Bool { session.map { SessionRules.group(of: $0.currentIndex, in: $0).count > 1 } ?? false }
    public var canSupersetNext: Bool { session.map { SessionRules.canLinkSuperset($0, exercise: $0.currentIndex) } ?? false }
    public func toggleSuperset() {
        sheet = nil
        let t = now
        if inSuperset { mutate { SessionRules.unlinkSuperset(&$0, exercise: $0.currentIndex, at: t) } }
        else { mutate { SessionRules.linkSuperset(&$0, exercise: $0.currentIndex, at: t) } }
    }
    public func addSet() { mutate { SessionRules.addSet(&$0, exercise: $0.currentIndex) } }

    public func removeSet(_ set: Int) {
        guard let s = flow.session else { return }
        var copy = s
        guard let value = SessionRules.removeSet(&copy, exercise: s.currentIndex, set: set) else { return }
        removed = (s.currentIndex, set, value)
        mutate { $0 = copy }
        flow.flash = .setRemoved
    }

    public func undoRemoveSet() {
        guard let r = removed else { return }
        removed = nil
        flow.flash = nil
        mutate { SessionRules.undoRemove(&$0, exercise: r.exercise, set: r.set, r.value) }
    }

    public func skipExercise() { sheet = nil; mutate { SessionRules.skip(&$0) } }
    public func setNote(_ text: String) { mutate { SessionRules.setNote(&$0, exercise: $0.currentIndex, text) } }

    public func openSwap() async {
        guard let ex = session?.current else { return }
        // Os que já estão na sessão não entram (trocar por um deles repetiria o exercício hoje).
        let inSession = Set(session?.exercises.map(\.exercise.id) ?? [])
        let list = (try? await useCases.swapSuggestions(for: ex.swappedFrom ?? ex.exercise, excluding: inSession, language: flow.language)) ?? []
        sheet = .swap(list)
    }

    /// "Adicionar exercício depois deste" (RF-SAU-EXECUCAO-005): folha com a busca.
    public func openAdd() {
        query = ""; found = []
        sheet = .add
    }

    /// Busca da biblioteca pelo nome (sem nada digitado, nenhum resultado).
    public func search() async {
        let q = query.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !q.isEmpty, let member = session?.memberId else { found = []; return }
        found = (try? await useCases.search(q, filter: .init(), language: flow.language, memberId: member)) ?? []
    }

    public func addAfterCurrent(_ exercise: Exercise) async {
        sheet = nil
        await add(exercise)
    }

    public func swap(to exercise: Exercise) async {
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
    public var isForgotten: Bool { session.map { SessionRules.isForgotten($0, now: now) } ?? false }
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
        if let m = flow.session?.memberId, let next = try? await useCases.overview(memberId: m).next { discardDay = next.position + 1 }
    }

    public var summary: SessionSummary? {
        flow.session.map { SessionSummary($0, endedAt: $0.endedAt ?? useCases.now) }
    }

    /// Mostra "Atualizar o treino com essas mudanças" só quando a estrutura mudou.
    public var structureChanged: Bool {
        guard let s = flow.session else { return false }
        return SessionRules.structureChanged(s, original: flow.sessionWorkout)
    }

    /// "Salvar treino" com séries faltando pergunta antes: "Concluir com 18 de 24 séries?" (RF-SAU-EXECUCAO-007 C03). Devolve
    /// true quando salvou; com a pergunta na tela, false.
    public func requestSave() async -> Bool {
        if !savedOffline, let s = flow.session, s.canSave, let p = SessionRules.needsCompletionConfirmation(s) {
            dialog = .incomplete(done: p.done, total: p.total)
            return false
        }
        return await save()
    }

    // MARK: Corrigir uma série (RF-SAU-EXECUCAO-007 C06)

    /// Salvo no aparelho, o treino já não muda aqui.
    public var canCorrect: Bool {
        guard let s = flow.session else { return false }
        return !busy && !savedOffline && (s.synced || s.pendingOptions == nil)
    }

    /// Toca na série: abre os campos dela embaixo da tabela; tocar de novo fecha.
    public func editSet(_ exerciseId: String, _ set: Int) {
        guard canCorrect, let e = flow.session?.exercises.first(where: { $0.id == exerciseId }), e.sets.indices.contains(set), e.sets[set].done else { return }
        if edit?.exerciseId == exerciseId, edit?.set == set { edit = nil; return }
        let v = e.sets[set].value
        edit = Edit(exerciseId: exerciseId, set: set, load: v.loadKg.map(Fmt.loadField) ?? "", reps: (v.durationSeconds ?? v.reps).map(String.init) ?? "")
    }

    /// Os valores digitados; nil com um campo vazio ou que não serve ("Pronto" fica indisponível).
    public var editedValue: LoggedSet? {
        guard let x = edit, let e = flow.session?.exercises.first(where: { $0.id == x.exerciseId }), e.sets.indices.contains(x.set),
              let count = Int(x.reps.trimmingCharacters(in: .whitespaces)),
              (e.exercise.logType.hasDuration ? SessionModel.durationAccepted : SessionModel.repsAccepted).contains(count) else { return nil }
        var v = e.sets[x.set].value
        if e.exercise.logType.hasDuration { v.durationSeconds = count } else { v.reps = count }
        // Sem mexer no texto, a carga guardada fica como está: a ida e volta por libras não a arredonda de novo.
        if e.exercise.logType.hasLoad, x.load != v.loadKg.map(Fmt.loadField) ?? "" {
            guard let typed = SessionModel.load(x.load) else { return nil }
            let kg = Fmt.storedLoad(typed)
            guard SessionModel.loadAccepted.contains(kg) else { return nil }
            v.loadKg = kg
        }
        return v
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
        guard var s = flow.session, !busy else { return false }
        busy = true; actionError = nil
        // Salvo no aparelho, o treino já não muda: os campos da correção não ficam na tela sem efeito.
        edit = nil
        defer { busy = false }
        SessionRules.setSessionNote(&s, note)
        let options = SaveOptions(updateWorkout: updateWorkout, useTodayLoads: useTodayLoads,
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
                return false
            }
            // Salvo: a tela fecha já; o próximo treino do aviso vem depois, se a rede deixar.
            flow.session = nil
            flow.sessionWorkout = nil
            flow.reset()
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

    public func discard() async {
        guard let s = flow.session else { return }
        dialog = nil
        _ = try? await flow.close { await useCases.discard(s) }
        flow.session = nil
        flow.sessionWorkout = nil
        flow.reset()
    }
}
