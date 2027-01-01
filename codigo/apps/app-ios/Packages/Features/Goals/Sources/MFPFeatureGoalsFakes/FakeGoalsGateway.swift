import Foundation
import MFPFeatureGoals

/// Serviço em memória (dev sem back-end, testes e capturas) com os dados dos protótipos aprovados de Objetivos,
/// Progresso e AvaliacaoCorporal: Você (Guilherme), Marina e Theo (dependente com conta, de quem Guilherme é
/// responsável); "hoje" = 10 de dezembro de 2026, o dia dos registros novos nesses protótipos. Aplica as regras do
/// servico-saude (andamento, quem pode o quê, registro de partida, avaliação e gordura estimada).
public actor FakeGoalsGateway: GoalsGateway {
    /// Variações dos dados para os estados do protótipo que contam outra história.
    public enum Seed: Sendable {
        /// Lista de objetivos, medidas e o objetivo de peso com 10 registros.
        case standard
        /// Cintura com 3 registros e ainda sem objetivo (Progresso `semObjetivo`, Objetivos `criarValores`).
        case waistWithoutGoal
        /// Objetivo de peso recém-criado, só com o valor de partida (Progresso `umRegistro`).
        case singleEntry
    }

    public static let familyId = "familia-guilherme"
    public static let guilherme = "m-guilherme", marina = "m-marina1", theo = "m-theo"
    public static let weightGoal = "g-weight-78", swimGoal = "g-swim-1500", waistGoal = "g-waist-88", reachedGoal = "g-swim-2km"
    public static let completedGoal = "g-weight-82", archivedGoal = "g-bench-80", theoGoal = "g-theo-swim-50"
    public static let marinaEntry = "e-w-1201", initialWeightEntry = "e-w-1006", assessment1210 = "a-1210"

    /// Hoje dos protótipos de objetivos e medidas.
    public static let prototypeToday = Day(2026, 12, 8)

    public var members: [HealthMember]
    public var viewerId: String
    /// What the family service reports as `guardianOf`. DIV-015: every active adult is a guardian, so Marina is too.
    public var guardianships: [String: [String]] = [guilherme: [theo], marina: [theo]]
    /// Health profiles of the adults (RN-SAU-PROGRESSO-011): empty in the seed (RF-SAU-PROGRESSO-008 C02).
    public var profiles: [String: HealthProfile] = [:]
    public var goals: [Goal] = []
    public var entries: [ProgressEntry] = []
    public var assessments: [BodyAssessment] = []
    private let todayValue: Day
    private var sequence = 0
    private var clock: Date
    private let catalog: MeasureCatalog

    /// `viewer`: `guilherme` (padrão), `marina` ou `theo` (dependente com conta).
    public init(viewer: String = guilherme, seed: Seed = .standard, today: Day = prototypeToday, catalog: MeasureCatalog = .bundled) {
        self.viewerId = viewer
        self.todayValue = today
        self.catalog = catalog
        self.clock = today.date
        members = [
            HealthMember(memberId: Self.guilherme, displayName: "Guilherme", kind: .adult),
            HealthMember(memberId: Self.marina, displayName: "Marina", kind: .adult),
            HealthMember(memberId: Self.theo, displayName: "Theo", kind: .dependent, hasLinkedAccount: true),
        ]
        var data = SeedData()
        Self.seed(seed, into: &data)
        goals = Self.recomputed(data.goals, data.entries); entries = data.entries; assessments = data.assessments
    }

    // MARK: Dados

    private static func at(_ d: Day, _ hour: Int = 8, _ minute: Int = 0) -> Date { d.date.addingTimeInterval(TimeInterval((hour - 12) * 3600 + minute * 60)) }

    private struct SeedData { var goals: [Goal] = []; var entries: [ProgressEntry] = []; var assessments: [BodyAssessment] = [] }

    private static func seed(_ seed: Seed, into f: inout SeedData) {
        let g = guilherme
        func e(_ id: String, _ member: String, _ m: MeasureKey, _ v: Double, _ unit: String, _ d: Day, note: String? = nil, by: String = guilherme,
               source: EntrySource = .manual, assessment: String? = nil, initialOf: String? = nil, hour: Int = 8, minute: Int = 0) -> ProgressEntry {
            ProgressEntry(entryId: id, memberId: member, measure: m, value: v, unit: unit, date: d, note: note, source: source,
                          assessmentId: assessment, initialOfGoalId: initialOf, createdBy: by, createdAt: at(d, hour, minute))
        }
        let w = MeasureKey.bodyWeight
        let swim1500 = MeasureKey.performance("Nadar 1.500 m"), swim = MeasureKey.performance("Nado contínuo"), bench = MeasureKey.performance("Supino")
        let waist = MeasureKey.catalog("circumference-waist")

        if seed == .singleEntry {
            f.entries = [e("e-w-1208", g, w, 85.4, "kg", Day(2026, 12, 8), initialOf: weightGoal)]
            f.goals = [Goal(goalId: weightGoal, memberId: g, type: .bodyWeight, measure: w, unit: "kg", title: "Chegar a 78 kg", initialValue: 85.4,
                            targetValue: 78, currentValue: 85.4, deadline: Day(2027, 3, 31), status: .active, entryCount: 1, createdOn: Day(2026, 12, 8))]
            return
        }

        // Peso: partida 86,0 em 6 out e um registro por semana desde 13 out (1 dez registrado pela Marina às 7:42).
        let weights: [(Day, Double)] = [(Day(2026, 10, 13), 85.4), (Day(2026, 10, 20), 85.1), (Day(2026, 10, 27), 84.3), (Day(2026, 11, 3), 84.0),
                                        (Day(2026, 11, 10), 83.2), (Day(2026, 11, 17), 82.9), (Day(2026, 11, 24), 82.1), (Day(2026, 12, 1), 81.6),
                                        (Day(2026, 12, 8), 81.4)]
        f.entries = [e(initialWeightEntry, g, w, 86.0, "kg", Day(2026, 10, 6), initialOf: weightGoal)]
        for (d, v) in weights {
            let marina = d == Day(2026, 12, 1)
            f.entries.append(e(marina ? marinaEntry : "e-w-\(d.month)\(d.day)", g, w, v, "kg", d, note: d == Day(2026, 11, 17) ? "depois do feriado" : nil,
                               by: marina ? Self.marina : g, hour: marina ? 7 : 8, minute: marina ? 42 : 0))
        }
        // Desempenho.
        f.entries += [
            e("e-s15-1020", g, swim1500, 38.0, "min", Day(2026, 10, 20), initialOf: swimGoal),
            e("e-s15-1205", g, swim1500, 33.5, "min", Day(2026, 12, 5)),
            e("e-s2k-1115", g, swim, 1200, "m", Day(2026, 11, 15), initialOf: reachedGoal),
            e("e-s2k-1207", g, swim, 2000, "m", Day(2026, 12, 7)),
        ]
        // Circunferências de 5 nov, 19 nov e 3 dez; dobras e gordura estimada da avaliação de 8 dez (3 dobras).
        let waistGoalId: String? = seed == .standard ? waistGoal : nil
        f.entries += [
            e("e-waist-1105", g, waist, 92.0, "cm", Day(2026, 11, 5)),
            e("e-waist-1119", g, waist, 91.2, "cm", Day(2026, 11, 19)),
            e("e-waist-1203", g, waist, 90.5, "cm", Day(2026, 12, 3), initialOf: waistGoalId),
            e("e-arm-1203", g, .catalog("circumference-arm-flexed-right"), 38.0, "cm", Day(2026, 12, 3)),
            e("e-thigh-1203", g, .catalog("circumference-thigh-right"), 58.5, "cm", Day(2026, 12, 3)),
            e("e-sf-chest-1210", g, .catalog("skinfold-chest"), 12.0, "mm", Day(2026, 12, 8), source: .assessment, assessment: assessment1210, hour: 7),
            e("e-sf-abd-1210", g, .catalog("skinfold-abdominal"), 22.5, "mm", Day(2026, 12, 8), source: .assessment, assessment: assessment1210, hour: 7),
            e("e-sf-thigh-1210", g, .catalog("skinfold-thigh"), 15.0, "mm", Day(2026, 12, 8), source: .assessment, assessment: assessment1210, hour: 7),
            e("e-bf-1210", g, .bodyFat, 14.9, "%", Day(2026, 12, 8), source: .estimatedFromSkinfolds, assessment: assessment1210, hour: 7),
        ]
        f.assessments = [BodyAssessment(assessmentId: assessment1210, memberId: g, protocolId: MeasureCatalog.jp3Male, date: Day(2026, 12, 8),
                                        entryIds: ["e-sf-chest-1210", "e-sf-abd-1210", "e-sf-thigh-1210", "e-bf-1210"], estimatedBodyFat: 14.9)]
        // Theo: nado contínuo, registrado pelo responsável.
        f.entries += [
            e("e-theo-1018", theo, swim, 25, "m", Day(2026, 10, 18), initialOf: theoGoal),
            e("e-theo-1108", theo, swim, 30, "m", Day(2026, 11, 8)),
            e("e-theo-1129", theo, swim, 30, "m", Day(2026, 11, 29)),
            e("e-theo-1206", theo, swim, 35, "m", Day(2026, 12, 6)),
        ]

        func goal(_ id: String, _ type: GoalType, _ m: MeasureKey, _ unit: String, _ title: String, _ initial: Double,
                  _ target: Double, deadline: Day? = nil, status: GoalStatus = .active, current: Double? = nil, count: Int = 1, created: Day,
                  changed: Day? = nil, member: String = guilherme) -> Goal {
            Goal(goalId: id, memberId: member, type: type, measure: m, unit: unit, title: title, initialValue: initial, targetValue: target,
                 currentValue: current ?? initial, deadline: deadline, status: status, entryCount: count, createdOn: created, statusChangedOn: changed)
        }
        f.goals = [
            goal(weightGoal, .bodyWeight, w, "kg", "Chegar a 78 kg", 86.0, 78, deadline: Day(2027, 3, 31), created: Day(2026, 10, 6)),
            goal(swimGoal, .performance, swim1500, "min", "Nadar 1.500 m em 30 min", 38.0, 30, created: Day(2026, 10, 20)),
            goal(reachedGoal, .performance, swim, "m", "Nadar 2 km contínuos", 1200, 2000, created: Day(2026, 11, 15)),
            goal(completedGoal, .bodyWeight, w, "kg", "Chegar a 82 kg", 84.0, 82, status: .completed, current: 81.9, count: 6,
                 created: Day(2026, 8, 3), changed: Day(2026, 11, 20)),
            goal(archivedGoal, .performance, bench, "kg", "Supino com 80 kg", 60, 80, status: .archived, current: 70, count: 4,
                 created: Day(2026, 6, 1), changed: Day(2026, 10, 2)),
            goal(theoGoal, .performance, swim, "m", "Nadar 50 m contínuos", 25, 50, created: Day(2026, 10, 18), member: theo),
        ]
        if seed == .standard {
            f.goals.insert(goal(waistGoal, .bodyMeasure, waist, "cm", "Reduzir a cintura para 86 cm", 90.5, 86, deadline: Day(2027, 2, 28), created: Day(2026, 12, 3)), at: 2)
        }
    }

    /// Valor atual e registros dos objetivos ativos a partir dos registros (RN-SAU-PROGRESSO-003/-004); concluídos e
    /// arquivados guardam o valor do dia em que mudaram de estado.
    private func recompute() { goals = Self.recomputed(goals, entries) }

    private static func recomputed(_ goals: [Goal], _ entries: [ProgressEntry]) -> [Goal] {
        goals.map { goal in
            guard goal.status == .active else { return goal }
            var g = goal
            let measure = entries.filter { $0.memberId == goal.memberId && $0.measure.same(as: goal.measure) }
            if let current = ProgressRules.current(measure) { g.currentValue = current.value }
            let mine = ProgressRules.history(of: goal, in: measure).filter { $0.initialOfGoalId == goal.goalId || $0.date >= goal.createdOn }
            g.entryCount = max(1, mine.count)
            return g
        }
    }

    private func nextId(_ prefix: String) -> String { sequence += 1; return "\(prefix)-new-\(sequence)" }
    private func now() -> Date { clock = clock.addingTimeInterval(60); return clock }

    // MARK: Acesso

    private var viewerMember: HealthMember { members.first { $0.memberId == viewerId }! }

    private func viewerValue() -> HealthViewer {
        let me = viewerMember
        return HealthViewer(familyId: Self.familyId, memberId: me.memberId, kind: me.kind,
                            guardianOf: guardianships[me.memberId] ?? [])
    }

    private func member(_ id: String) throws -> HealthMember {
        guard let m = members.first(where: { $0.memberId == id }) else { throw GoalsError.notFound }
        return m
    }

    private func requireManage(_ memberId: String) throws {
        guard HealthAccess.canManage(viewerValue(), try member(memberId)) else { throw GoalsError.forbidden }
    }

    private func requireEdit(_ memberId: String) throws {
        guard HealthAccess.canEditEntries(viewerValue(), try member(memberId)) else { throw GoalsError.forbidden }
    }

    // MARK: Queries

    /// Without network, no read starts.
    public func setOffline(_ on: Bool) { offline = on }
    private var offline = false
    /// Every command is refused or gets no answer; the reads go on.
    public func setFailingCommands(_ on: Bool) { failingCommands = on }
    private var failingCommands = false
    private func answer() throws { if failingCommands { throw GoalsError(.network) } }

    public func viewer() async throws -> HealthViewer {
        if offline { throw GoalsError(.network) }
        return viewerValue()
    }
    public func members(_ familyId: String) async throws -> [HealthMember] { members }
    public func today() async -> Day { todayValue }
    /// The member leaves the family.
    public func removeMember(_ id: String) { members.removeAll { $0.memberId == id } }

    /// Leituras que ainda mostram os objetivos de antes da última mudança de situação, como o lado de leitura do serviço
    /// em dev (DIV-213): os testes ligam para provar que a tela espera a leitura alcançar o comando.
    public var laggingReads = 0
    private var published: [Goal]?
    public func setLaggingReads(_ n: Int) { laggingReads = n }

    public func listGoals(_ familyId: String, memberId: String) async throws -> [Goal] {
        guard HealthAccess.canView(viewerValue(), try member(memberId)) else { throw GoalsError.forbidden }
        if laggingReads > 0, let published {
            laggingReads -= 1
            return published.filter { $0.memberId == memberId }
        }
        published = nil
        return goals.filter { $0.memberId == memberId }
    }

    public func progressHistory(_ familyId: String, memberId: String) async throws -> [ProgressEntry] {
        guard HealthAccess.canView(viewerValue(), try member(memberId)) else { throw GoalsError.forbidden }
        var shown = entries.filter { $0.memberId == memberId }
        if laggingEntryReads > 0, let last = assessments.last(where: { $0.memberId == memberId }) {
            laggingEntryReads -= 1
            shown.removeAll { $0.assessmentId == last.assessmentId && $0.entryId != last.entryIds.first }
        }
        return ProgressRules.newestFirst(shown)
    }

    /// Reads that bring only the first entry of the last assessment, as the read side in dev does (DIV-237).
    private var laggingEntryReads = 0
    public func setLaggingEntryReads(_ n: Int) { laggingEntryReads = n }

    public func assessments(_ familyId: String, memberId: String) async throws -> [BodyAssessment] {
        guard HealthAccess.canView(viewerValue(), try member(memberId)) else { throw GoalsError.forbidden }
        return assessments.filter { $0.memberId == memberId }
    }

    // MARK: Objetivos

    public func createGoal(_ familyId: String, _ draft: GoalDraft) async throws -> String {
        try answer()
        try requireManage(draft.memberId)
        let d = try GoalRules.validate(draft, today: todayValue)
        let id = nextId("g")
        goals.append(Goal(goalId: id, memberId: d.memberId, type: d.type, measure: d.measure, unit: d.unit, title: d.title,
                          initialValue: d.initialValue!, targetValue: d.targetValue!, currentValue: d.initialValue!, deadline: d.deadline,
                          status: .active, entryCount: 1, createdOn: todayValue))
        entries.append(ProgressEntry(entryId: nextId("e"), memberId: d.memberId, measure: d.measure, value: d.initialValue!, unit: d.unit,
                                     date: todayValue, initialOfGoalId: id, createdBy: viewerId, createdAt: now()))
        recompute()
        return id
    }

    public func updateGoal(_ familyId: String, goalId: String, _ change: GoalChange) async throws -> GoalUpdateResult {
        try answer()
        guard let i = goals.firstIndex(where: { $0.goalId == goalId }) else { throw GoalsError.notFound }
        try requireManage(goals[i].memberId)
        let c = try GoalRules.validate(change, of: goals[i])
        if laggingReads > 0 { published = goals }
        if let t = c.targetValue { goals[i].targetValue = t }
        if let d = c.deadline { goals[i].deadline = d }
        if let t = c.title { goals[i].title = t }
        if let s = c.status, s != goals[i].status {
            goals[i].status = s
            goals[i].statusChangedOn = s == .active ? nil : todayValue
        }
        recompute()
        return GoalUpdateResult(status: goals[i].status, targetReached: goals[i].targetReached)
    }

    /// Objetivos ativos do membro, da medida, cujo alvo o valor atual atinge (`reachedGoalIds`).
    private func reached(_ memberId: String, _ measures: [MeasureKey]) -> [String] {
        goals.filter { g in g.memberId == memberId && g.status == .active && g.targetReached && measures.contains { g.measure.same(as: $0) } }
            .map(\.goalId)
    }

    public func deleteGoal(_ familyId: String, goalId: String) async throws {
        try answer()
        guard let goal = goals.first(where: { $0.goalId == goalId }) else { throw GoalsError.notFound }
        try requireManage(goal.memberId)
        // Apaga o objetivo e os registros dele: o de partida e os posteriores à criação (RN-SAU-OBJETIVO-007).
        let others = goals.filter { $0.goalId != goalId && $0.status == .active && $0.measure.same(as: goal.measure) && $0.memberId == goal.memberId }
        entries.removeAll { e in
            e.memberId == goal.memberId && e.measure.same(as: goal.measure)
                && (e.initialOfGoalId == goalId || (e.initialOfGoalId == nil && e.date >= goal.createdOn && others.isEmpty))
        }
        goals.removeAll { $0.goalId == goalId }
        recompute()
    }

    // MARK: Progresso

    public func recordProgress(_ familyId: String, _ draft: EntryDraft) async throws -> RecordResult {
        try answer()
        try requireManage(draft.memberId)
        let d = try ProgressRules.validate(draft, today: todayValue)
        let id = nextId("e")
        // Como no serviço: os objetivos são projetados depois do registro.
        if laggingReads > 0 { published = goals }
        entries.append(ProgressEntry(entryId: id, memberId: d.memberId, measure: d.measure, value: d.value!, unit: d.unit, date: d.date,
                                     note: d.note.isEmpty ? nil : d.note, createdBy: viewerId, createdAt: now()))
        recompute()
        let counted = goals.filter { $0.memberId == d.memberId && $0.status == .active && $0.measure.same(as: d.measure) }.map(\.goalId)
        return RecordResult(entryId: id, goalIds: counted, suggestCreateGoal: counted.isEmpty, reachedGoalIds: reached(d.memberId, [d.measure]))
    }

    public func updateEntry(_ familyId: String, entryId: String, value: Double, date: Day, note: String) async throws -> [String] {
        try answer()
        guard let i = entries.firstIndex(where: { $0.entryId == entryId }) else { throw GoalsError.notFound }
        try requireEdit(entries[i].memberId)
        let d = try ProgressRules.validate(EntryDraft(memberId: entries[i].memberId, measure: entries[i].measure, unit: entries[i].unit,
                                                      value: value, date: date, note: note), today: todayValue)
        entries[i].value = d.value!
        entries[i].date = d.date
        entries[i].note = d.note.isEmpty ? nil : d.note
        entries[i].editedBy = viewerId
        recompute()
        return reached(entries[i].memberId, [entries[i].measure])
    }

    public func deleteEntry(_ familyId: String, entryId: String) async throws {
        try answer()
        guard let entry = entries.first(where: { $0.entryId == entryId }) else { throw GoalsError.notFound }
        try requireEdit(entry.memberId)
        guard ProgressRules.canDelete(entry) else { throw GoalsError.initialEntry }
        entries.removeAll { $0.entryId == entryId }
        recompute()
    }

    // MARK: Perfil de saúde

    /// Profile of an adult the viewer can see; dependents have none (`dependent-no-health-profile`).
    private func profileMember(_ memberId: String) throws -> HealthMember {
        let m = try member(memberId)
        guard HealthAccess.canView(viewerValue(), m) else { throw GoalsError.forbidden }
        guard m.kind == .adult else { throw GoalsError.dependentNoHealthProfile }
        return m
    }

    public func healthProfile(_ familyId: String, memberId: String) async throws -> HealthProfile {
        _ = try profileMember(memberId)
        return profiles[memberId] ?? HealthProfile(memberId: memberId)
    }

    public func updateHealthProfile(_ familyId: String, memberId: String, _ change: HealthProfileChange) async throws {
        _ = try profileMember(memberId)
        if case .some(.some(let b)) = change.birthDate, b > todayValue { throw GoalsError.futureDate }
        var p = (profiles[memberId] ?? HealthProfile(memberId: memberId)).applying(change)
        p.updatedAt = now()
        profiles[memberId] = p
    }

    // MARK: Avaliação corporal

    public func recordAssessment(_ familyId: String, _ draft: AssessmentDraft) async throws -> AssessmentRecorded {
        try answer()
        try requireManage(draft.memberId)
        guard AssessmentRules.issues(draft, catalog: catalog, today: todayValue).isEmpty else { throw GoalsError(.validation, "assessment-invalid") }
        let target = try member(draft.memberId)
        let skinfoldAdult = AssessmentRules.asksHealthProfile(draft, member: target)
        // estimateInputs {sex, birthDate}: adult only on the assessment date, saved in the profile in the same "transaction".
        if skinfoldAdult, let inputs = draft.estimateInputs {
            if inputs.birthDate > todayValue { throw GoalsError.futureDate }
            if AssessmentRules.isUnderage(inputs.birthDate, on: draft.date) { throw GoalsError.estimateAdultOnly }
            var p = (profiles[draft.memberId] ?? HealthProfile(memberId: draft.memberId))
                .applying(HealthProfileChange(sex: .some(inputs.sex), birthDate: .some(inputs.birthDate)))
            p.updatedAt = now()
            profiles[draft.memberId] = p
        }
        var used = draft
        if draft.estimateInputs == nil { used.sex = nil; used.birthDate = nil }
        let profile = profiles[draft.memberId]
        let id = nextId("a")
        let order = (draft.protocolId.flatMap { catalog.protocol($0)?.measures } ?? []) + catalog.measures.map(\.id)
        var ids: [String] = []
        var seen = Set<String>()
        for mid in order where draft.values[mid] != nil && seen.insert(mid).inserted {
            let eid = nextId("e")
            entries.append(ProgressEntry(entryId: eid, memberId: draft.memberId, measure: .catalog(mid), value: draft.values[mid]!,
                                         unit: catalog.measure(mid)?.unit ?? "", date: draft.date, source: .assessment, assessmentId: id,
                                         createdBy: viewerId, createdAt: now()))
            ids.append(eid)
        }
        let fat = AssessmentRules.estimate(used, member: target, profile: profile, catalog: catalog)
        if let fat {
            let eid = nextId("e")
            entries.append(ProgressEntry(entryId: eid, memberId: draft.memberId, measure: .bodyFat, value: fat, unit: "%", date: draft.date,
                                         source: .estimatedFromSkinfolds, assessmentId: id, createdBy: viewerId, createdAt: now()))
            ids.append(eid)
        }
        let a = BodyAssessment(assessmentId: id, memberId: draft.memberId, protocolId: draft.protocolId, date: draft.date, entryIds: ids, estimatedBodyFat: fat)
        assessments.append(a)
        recompute()
        let measures = entries.filter { $0.assessmentId == id }.map(\.measure)
        return AssessmentRecorded(a, reachedGoalIds: reached(draft.memberId, measures),
                                  missingProfile: AssessmentRules.missingProfile(used, member: target, profile: profile))
    }

    public func deleteAssessment(_ familyId: String, assessmentId: String) async throws {
        try answer()
        guard let a = assessments.first(where: { $0.assessmentId == assessmentId }) else { throw GoalsError.notFound }
        try requireEdit(a.memberId)
        entries.removeAll { $0.assessmentId == assessmentId }
        assessments.removeAll { $0.assessmentId == assessmentId }
        recompute()
    }
}
