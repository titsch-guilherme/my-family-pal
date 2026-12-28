import Foundation

// Domínio de objetivos e progresso (capacidades `objetivos` e `progresso` do módulo 03). Regras puras: o
// servico-saude continua sendo a autoridade (RN-SAU-OBJETIVO-008); o app usa as mesmas regras para decidir o que
// mostrar e para validar antes de enviar.

/// Data de calendário (sem hora nem fuso), como o formato `date` dos contratos (`2026-12-10`).
public struct Day: Hashable, Comparable, Sendable, CustomStringConvertible {
    public let year: Int, month: Int, day: Int
    public init(_ year: Int, _ month: Int, _ day: Int) { self.year = year; self.month = month; self.day = day }

    public init?(iso: String) {
        let p = iso.prefix(10).split(separator: "-").compactMap { Int($0) }
        guard p.count == 3 else { return nil }
        self.init(p[0], p[1], p[2])
    }

    public var iso: String { String(format: "%04d-%02d-%02d", year, month, day) }
    public var description: String { iso }

    public static func < (a: Day, b: Day) -> Bool { (a.year, a.month, a.day) < (b.year, b.month, b.day) }

    private static let calendar: Calendar = {
        var c = Calendar(identifier: .gregorian)
        c.timeZone = TimeZone(identifier: "UTC")!
        return c
    }()

    /// Meio-dia UTC do dia (para formatar sem mudar de dia em nenhum fuso das Américas e da Europa).
    public var date: Date { Self.calendar.date(from: DateComponents(year: year, month: month, day: day, hour: 12))! }

    public init(_ date: Date, timeZone: TimeZone = .current) {
        var c = Calendar(identifier: .gregorian)
        c.timeZone = timeZone
        let d = c.dateComponents([.year, .month, .day], from: date)
        self.init(d.year!, d.month!, d.day!)
    }

    public func adding(days: Int) -> Day {
        let d = Self.calendar.dateComponents([.year, .month, .day], from: Self.calendar.date(byAdding: .day, value: days, to: date)!)
        return Day(d.year!, d.month!, d.day!)
    }

    /// Dias de `self` até `other` (positivo quando `other` vem depois).
    public func days(until other: Day) -> Int { Self.calendar.dateComponents([.day], from: date, to: other.date).day ?? 0 }

    /// Anos completos em `on` (idade).
    public func years(until on: Day) -> Int { Self.calendar.dateComponents([.year], from: date, to: on.date).year ?? 0 }
}

// MARK: - Membros e quem olha

public enum MemberKind: Sendable, Equatable { case adult, dependent }
public enum Sex: String, Sendable, Equatable { case male, female }

/// Membro da família como a seção Saúde precisa: se é dependente e se tem conta.
public struct HealthMember: Equatable, Sendable, Identifiable {
    public let memberId: String
    public let displayName: String
    public let kind: MemberKind
    public let hasLinkedAccount: Bool
    public var id: String { memberId }
    public init(memberId: String, displayName: String, kind: MemberKind, hasLinkedAccount: Bool = true) {
        self.memberId = memberId; self.displayName = displayName; self.kind = kind; self.hasLinkedAccount = hasLinkedAccount
    }
}

/// Health profile of an adult member (RN-SAU-PROGRESSO-011, QRY-GetHealthProfile): every field optional, used only in
/// calculations. Dependents have none.
public struct HealthProfile: Equatable, Sendable {
    public let memberId: String
    public var sex: Sex?
    public var birthDate: Day?
    public var heightCm: Double?
    public var activityLevel: String?
    public var restingEnergyKcal: Int?
    public var updatedAt: Date?
    public init(memberId: String, sex: Sex? = nil, birthDate: Day? = nil, heightCm: Double? = nil, activityLevel: String? = nil,
                restingEnergyKcal: Int? = nil, updatedAt: Date? = nil) {
        self.memberId = memberId; self.sex = sex; self.birthDate = birthDate; self.heightCm = heightCm
        self.activityLevel = activityLevel; self.restingEnergyKcal = restingEnergyKcal; self.updatedAt = updatedAt
    }

    /// The profile with `change` applied (absent field: unchanged; `.some(nil)`: cleared).
    public func applying(_ change: HealthProfileChange) -> HealthProfile {
        var p = self
        if let v = change.sex { p.sex = v }
        if let v = change.birthDate { p.birthDate = v }
        if let v = change.heightCm { p.heightCm = v }
        if let v = change.activityLevel { p.activityLevel = v }
        if let v = change.restingEnergyKcal { p.restingEnergyKcal = v }
        return p
    }
}

/// CMD-UpdateHealthProfile: `nil` leaves the field as it is; `.some(nil)` clears it.
public struct HealthProfileChange: Equatable, Sendable {
    public var sex: Sex??
    public var birthDate: Day??
    public var heightCm: Double??
    public var activityLevel: String??
    public var restingEnergyKcal: Int??
    public init(sex: Sex?? = nil, birthDate: Day?? = nil, heightCm: Double?? = nil, activityLevel: String?? = nil, restingEnergyKcal: Int?? = nil) {
        self.sex = sex; self.birthDate = birthDate; self.heightCm = heightCm; self.activityLevel = activityLevel
        self.restingEnergyKcal = restingEnergyKcal
    }
    public var isEmpty: Bool { sex == nil && birthDate == nil && heightCm == nil && activityLevel == nil && restingEnergyKcal == nil }
}

/// Quem está usando o app. `guardianOf` is what the family service reports; since DIV-015 every active adult is a
/// guardian of every dependent, so the access rules no longer depend on it.
public struct HealthViewer: Equatable, Sendable {
    public let familyId: String
    public let memberId: String
    public let kind: MemberKind
    public let guardianOf: [String]
    public init(familyId: String, memberId: String, kind: MemberKind, guardianOf: [String] = []) {
        self.familyId = familyId; self.memberId = memberId; self.kind = kind; self.guardianOf = guardianOf
    }
}

/// RN-SAU-OBJETIVO-008 e RN-SAU-PROGRESSO-002/-006: quem vê, registra e altera objetivos e progresso de quem.
public enum HealthAccess {
    /// Ver: adulto vê os de qualquer adulto e os de todo dependente (DIV-015: every active adult is a guardian);
    /// dependente, só os próprios.
    public static func canView(_ viewer: HealthViewer, _ member: HealthMember) -> Bool {
        if viewer.memberId == member.memberId { return true }
        return viewer.kind == .adult
    }

    /// Criar e alterar objetivos e registrar progresso: as mesmas pessoas que veem.
    public static func canManage(_ viewer: HealthViewer, _ member: HealthMember) -> Bool { canView(viewer, member) }

    /// Corrigir e excluir registros (RN-SAU-PROGRESSO-006): dependente com conta não edita nem exclui, nem os próprios.
    public static func canEditEntries(_ viewer: HealthViewer, _ member: HealthMember) -> Bool {
        viewer.kind == .adult && canView(viewer, member)
    }

    /// DIV-015 (approved in r11/r13): every active adult is a guardian of the family's dependents, admin or not.
    public static func isGuardian(_ viewer: HealthViewer, of member: HealthMember) -> Bool {
        viewer.kind == .adult && member.kind == .dependent && viewer.memberId != member.memberId
    }
}

// MARK: - Objetivos

public enum GoalType: String, Sendable, Equatable, CaseIterable { case bodyWeight = "body_weight", bodyMeasure = "body_measure", performance }
public enum GoalStatus: String, Sendable, Equatable, CaseIterable { case active, completed, archived }
public enum GoalDirection: String, Sendable, Equatable { case decrease, increase }

/// Medida de um objetivo ou de um registro: uma do catálogo (`ART-MEDIDAS`) ou de desempenho (nome livre).
public enum MeasureKey: Hashable, Sendable {
    case catalog(String)
    case performance(String)

    public static let bodyWeight = MeasureKey.catalog(MeasureCatalog.bodyWeight)
    public static let bodyFat = MeasureKey.catalog(MeasureCatalog.bodyFat)

    public var measureId: String? { if case .catalog(let id) = self { id } else { nil } }
    public var performanceName: String? { if case .performance(let n) = self { n } else { nil } }

    /// Desempenho: o mesmo nome sem diferenciar maiúsculas e espaços extras.
    public func same(as other: MeasureKey) -> Bool {
        switch (self, other) {
        case (.catalog(let a), .catalog(let b)): a == b
        case (.performance(let a), .performance(let b)): GoalRules.normalize(a).lowercased() == GoalRules.normalize(b).lowercased()
        default: false
        }
    }
}

public struct Goal: Equatable, Sendable, Identifiable {
    public let goalId: String
    public let memberId: String
    public let type: GoalType
    public let measure: MeasureKey
    public let unit: String
    public var title: String
    public let initialValue: Double
    public var targetValue: Double
    public var currentValue: Double
    public var deadline: Day?
    public var status: GoalStatus
    /// Registros do objetivo (o de partida e os posteriores).
    public var entryCount: Int
    public let createdOn: Day
    /// The instant it was created: its start entry is created with it. Nil when the service did not say.
    public let createdAt: Date?
    /// Quando concluiu ou arquivou ("concluído em 20 nov").
    public var statusChangedOn: Day?
    public var id: String { goalId }

    public init(goalId: String, memberId: String, type: GoalType, measure: MeasureKey, unit: String, title: String,
                initialValue: Double, targetValue: Double, currentValue: Double, deadline: Day?, status: GoalStatus,
                entryCount: Int, createdOn: Day, createdAt: Date? = nil, statusChangedOn: Day? = nil) {
        self.goalId = goalId; self.memberId = memberId; self.type = type; self.measure = measure; self.unit = unit
        self.title = title; self.initialValue = initialValue; self.targetValue = targetValue; self.currentValue = currentValue
        self.deadline = deadline; self.status = status; self.entryCount = entryCount; self.createdOn = createdOn
        self.createdAt = createdAt
        self.statusChangedOn = statusChangedOn
    }

    public var direction: GoalDirection { GoalRules.direction(initial: initialValue, target: targetValue) }
    public var percentComplete: Int { GoalRules.percent(initial: initialValue, current: currentValue, target: targetValue) }
    public var remaining: Double { GoalRules.remaining(initial: initialValue, current: currentValue, target: targetValue) }
    public var targetReached: Bool { GoalRules.reached(initial: initialValue, current: currentValue, target: targetValue) }
}

/// Erro de uma ação: o tipo (para a tela) e o código do serviço.
public struct GoalsError: Error, Equatable, Sendable {
    public enum Kind: Sendable, Equatable { case validation, unauthorized, forbidden, notFound, conflict, network }
    public let kind: Kind
    public let code: String?
    public init(_ kind: Kind, _ code: String? = nil) { self.kind = kind; self.code = code }

    public static let targetEqualsInitial = GoalsError(.validation, "target-equals-initial")
    public static let invalidValue = GoalsError(.validation, "invalid-value")
    public static let futureDate = GoalsError(.validation, "future-date")
    public static let estimateAdultOnly = GoalsError(.validation, "estimate-adult-only")
    public static let dependentNoHealthProfile = GoalsError(.validation, "dependent-no-health-profile")
    public static let deadlineInPast = GoalsError(.validation, "deadline-in-past")
    public static let invalidTitle = GoalsError(.validation, "invalid-title")
    public static let invalidName = GoalsError(.validation, "invalid-performance-name")
    public static let invalidTransition = GoalsError(.conflict, "invalid-status-transition")
    public static let initialEntry = GoalsError(.conflict, "initial-entry")
    public static let forbidden = GoalsError(.forbidden, "forbidden")
    public static let notFound = GoalsError(.notFound, "not-found")
    public static let network = GoalsError(.network)
}

/// RN-SAU-OBJETIVO-001 a -007.
public enum GoalRules {
    /// The goal just created, as the list shows it before the read model has it (RN-APP-DADOS-008): active, at its
    /// initial value, with the starting entry only. `draft` is the validated one.
    public static func fromCreation(_ draft: GoalDraft, goalId: String, today: Day) -> Goal {
        let initial = draft.initialValue ?? 0
        return Goal(goalId: goalId, memberId: draft.memberId, type: draft.type, measure: draft.measure, unit: draft.unit, title: draft.title,
                    initialValue: initial, targetValue: draft.targetValue ?? initial, currentValue: initial, deadline: draft.deadline,
                    status: .active, entryCount: 1, createdOn: today)
    }

    public static let titleMaxLength = 80
    public static let performanceNameMaxLength = 60
    public static let maxValue = 100_000.0

    public static func normalize(_ s: String) -> String { s.split(whereSeparator: \.isWhitespace).joined(separator: " ") }

    /// Positivo, até 100 000, até duas casas decimais (RN-SAU-OBJETIVO-002).
    public static func isValidValue(_ v: Double?) -> Bool {
        guard let v, v > 0, v <= maxValue else { return false }
        return abs(v * 100 - (v * 100).rounded()) < 1e-6
    }

    public static func direction(initial: Double, target: Double) -> GoalDirection { target < initial ? .decrease : .increase }

    /// (inicial − atual) ÷ (inicial − alvo), entre 0% e 100%, arredondado (RN-SAU-OBJETIVO-004).
    public static func percent(initial: Double, current: Double, target: Double) -> Int {
        guard initial != target else { return 0 }
        let p = (initial - current) / (initial - target)
        return Int((min(1, max(0, p)) * 100 + 1e-9).rounded())
    }

    public static func reached(initial: Double, current: Double, target: Double) -> Bool {
        direction(initial: initial, target: target) == .decrease ? current <= target + 1e-9 : current >= target - 1e-9
    }

    /// |atual − alvo|, ou 0 quando o alvo foi atingido ou ultrapassado.
    public static func remaining(initial: Double, current: Double, target: Double) -> Double {
        reached(initial: initial, current: current, target: target) ? 0 : ((abs(current - target) * 100).rounded() / 100)
    }

    /// Dias até o prazo (RF-SAU-OBJETIVO-003 C03); negativo se passou.
    public static func daysLeft(_ deadline: Day, today: Day) -> Int { today.days(until: deadline) }

    /// Rascunho de um objetivo novo, validado (RF-SAU-OBJETIVO-002).
    public static func validate(_ draft: GoalDraft, today: Day) throws -> GoalDraft {
        guard isValidValue(draft.initialValue), isValidValue(draft.targetValue) else { throw GoalsError.invalidValue }
        guard draft.initialValue != draft.targetValue else { throw GoalsError.targetEqualsInitial }
        if let deadline = draft.deadline, deadline <= today { throw GoalsError.deadlineInPast }
        var d = draft
        if case .performance(let name) = draft.measure {
            let n = normalize(name)
            guard !n.isEmpty, n.count <= performanceNameMaxLength else { throw GoalsError.invalidName }
            d.measure = .performance(n)
        }
        let title = normalize(draft.title)
        guard !title.isEmpty, title.count <= titleMaxLength else { throw GoalsError.invalidTitle }
        d.title = title
        return d
    }

    /// Mudança de alvo, prazo ou título (RN-SAU-OBJETIVO-006): o alvo continua diferente do inicial; tipo, medida,
    /// unidade e valor inicial não fazem parte da mudança (RF-SAU-OBJETIVO-004 C02).
    public static func validate(_ change: GoalChange, of goal: Goal) throws -> GoalChange {
        var c = change
        if let target = change.targetValue {
            guard isValidValue(target) else { throw GoalsError.invalidValue }
            guard target != goal.initialValue else { throw GoalsError.targetEqualsInitial }
        }
        if let title = change.title {
            let t = normalize(title)
            guard !t.isEmpty, t.count <= titleMaxLength else { throw GoalsError.invalidTitle }
            c.title = t
        }
        if let status = change.status, status != goal.status, !canMove(goal.status, to: status) { throw GoalsError.invalidTransition }
        return c
    }

    /// Transições de estado (RN-SAU-OBJETIVO-005).
    public static func canMove(_ from: GoalStatus, to: GoalStatus) -> Bool {
        switch (from, to) {
        case (.active, .completed), (.active, .archived), (.completed, .active), (.archived, .active): true
        default: false
        }
    }

    /// Exclusão: confirmação simples só com o registro inicial; reforçada com outros (RN-SAU-OBJETIVO-007).
    public static func needsReinforcedDeleteConfirmation(_ goal: Goal) -> Bool { goal.entryCount > 1 }
}

/// Objetivo novo (CMD-CreateGoal).
public struct GoalDraft: Equatable, Sendable {
    public var memberId: String
    public var type: GoalType
    public var measure: MeasureKey
    public var unit: String
    public var initialValue: Double?
    public var targetValue: Double?
    public var deadline: Day?
    public var title: String
    public init(memberId: String, type: GoalType, measure: MeasureKey, unit: String, initialValue: Double?, targetValue: Double?,
                deadline: Day? = nil, title: String) {
        self.memberId = memberId; self.type = type; self.measure = measure; self.unit = unit; self.initialValue = initialValue
        self.targetValue = targetValue; self.deadline = deadline; self.title = title
    }
}

/// Alteração de alvo, prazo, título ou estado (CMD-UpdateGoal). `deadline: .some(nil)` tira o prazo.
public struct GoalChange: Equatable, Sendable {
    public var targetValue: Double?
    public var deadline: Day??
    public var title: String?
    public var status: GoalStatus?
    public init(targetValue: Double? = nil, deadline: Day?? = nil, title: String? = nil, status: GoalStatus? = nil) {
        self.targetValue = targetValue; self.deadline = deadline; self.title = title; self.status = status
    }
}

// MARK: - Progresso

public enum EntrySource: String, Sendable, Equatable { case manual, assessment, estimatedFromSkinfolds = "estimated_from_skinfolds" }

/// Registro de progresso de uma medida (RN-SAU-PROGRESSO-001).
public struct ProgressEntry: Equatable, Sendable, Identifiable {
    public let entryId: String
    public let memberId: String
    public let measure: MeasureKey
    public var value: Double
    public let unit: String
    public var date: Day
    public var note: String?
    public let source: EntrySource
    public let assessmentId: String?
    /// Registro de partida do objetivo (não se exclui sozinho, RN-SAU-PROGRESSO-007).
    public let initialOfGoalId: String?
    /// The goals it counts for, as the service decided when it was written (RN-SAU-PROGRESSO-008); empty when it counts for
    /// none, `nil` when the service does not say.
    public let goalIds: [String]?
    public let createdBy: String
    /// Ordem de criação (desempate no mesmo dia, RN-SAU-PROGRESSO-003) e a hora de "1 dez, 7:42".
    public let createdAt: Date
    public var editedBy: String?
    /// Última edição (`nil` se nunca editado, RN-SAU-PROGRESSO-006).
    public var editedAt: Date?
    public var id: String { entryId }

    public init(entryId: String, memberId: String, measure: MeasureKey, value: Double, unit: String, date: Day, note: String? = nil,
                source: EntrySource = .manual, assessmentId: String? = nil, initialOfGoalId: String? = nil, goalIds: [String]? = nil, createdBy: String,
                createdAt: Date, editedBy: String? = nil, editedAt: Date? = nil) {
        self.entryId = entryId; self.memberId = memberId; self.measure = measure; self.value = value; self.unit = unit; self.date = date
        self.note = note; self.source = source; self.assessmentId = assessmentId; self.initialOfGoalId = initialOfGoalId
        self.goalIds = goalIds
        self.createdBy = createdBy; self.createdAt = createdAt; self.editedBy = editedBy; self.editedAt = editedAt
    }

    public var isGoalInitial: Bool { initialOfGoalId != nil }
}

/// Registro novo ou corrigido (CMD-RecordProgress, CMD-UpdateProgressEntry).
public struct EntryDraft: Equatable, Sendable {
    public var memberId: String
    public var measure: MeasureKey
    public var unit: String
    public var value: Double?
    public var date: Day
    public var note: String
    public init(memberId: String, measure: MeasureKey, unit: String, value: Double?, date: Day, note: String = "") {
        self.memberId = memberId; self.measure = measure; self.unit = unit; self.value = value; self.date = date; self.note = note
    }
}

/// Resultado de um registro (x-result de CMD-RecordProgress): `reachedGoalIds`, os objetivos cujo alvo o novo valor
/// atingiu (RN-SAU-OBJETIVO-005).
public struct RecordResult: Equatable, Sendable {
    public let entryId: String
    public let goalIds: [String]
    public let suggestCreateGoal: Bool
    public let reachedGoalIds: [String]
    public init(entryId: String, goalIds: [String], suggestCreateGoal: Bool, reachedGoalIds: [String] = []) {
        self.entryId = entryId; self.goalIds = goalIds; self.suggestCreateGoal = suggestCreateGoal; self.reachedGoalIds = reachedGoalIds
    }
}

/// Resultado de uma mudança no objetivo (x-result de CMD-UpdateGoal): o estado e se o valor atual atinge o alvo
/// (o app oferece concluir, RN-SAU-OBJETIVO-005).
public struct GoalUpdateResult: Equatable, Sendable {
    public let status: GoalStatus
    public let targetReached: Bool
    public init(status: GoalStatus, targetReached: Bool) { self.status = status; self.targetReached = targetReached }
}

/// Avaliação gravada (x-result de CMD-RecordBodyAssessment) com os objetivos cujo alvo ela atingiu.
@dynamicMemberLookup
public struct AssessmentRecorded: Equatable, Sendable {
    public let assessment: BodyAssessment
    public let reachedGoalIds: [String]
    /// Health profile fields the estimate lacked (`missingProfile`: `sex`, `birthDate`): the skinfolds were saved without it.
    public let missingProfile: [String]
    public init(_ assessment: BodyAssessment, reachedGoalIds: [String] = [], missingProfile: [String] = []) {
        self.assessment = assessment; self.reachedGoalIds = reachedGoalIds; self.missingProfile = missingProfile
    }
    public subscript<V>(dynamicMember path: KeyPath<BodyAssessment, V>) -> V { assessment[keyPath: path] }
}

/// RN-SAU-PROGRESSO-001 a -008.
public enum ProgressRules {
    public static let noteMaxLength = 200
    /// Registros na lista do objetivo antes de "Ver os N registros": os mais recentes, e o de partida no fim.
    public static let recentInList = 4

    /// Valor válido e data até hoje.
    public static func validate(_ draft: EntryDraft, today: Day) throws -> EntryDraft {
        guard GoalRules.isValidValue(draft.value) else { throw GoalsError.invalidValue }
        guard draft.date <= today else { throw GoalsError.futureDate }
        var d = draft
        d.note = GoalRules.normalize(draft.note)
        guard d.note.count <= noteMaxLength else { throw GoalsError(.validation, "note-too-long") }
        return d
    }

    /// Mais recentes primeiro: data e, no mesmo dia, o último criado (RN-SAU-PROGRESSO-003).
    public static func newestFirst(_ entries: [ProgressEntry]) -> [ProgressEntry] {
        entries.sorted { $0.date != $1.date ? $0.date > $1.date : $0.createdAt > $1.createdAt }
    }

    /// Valor atual da medida: o registro de data mais recente.
    public static func current(_ entries: [ProgressEntry]) -> ProgressEntry? { newestFirst(entries).first }

    /// Registros do objetivo: todos os da medida do membro, inclusive os anteriores a ele (RN-SAU-PROGRESSO-008), do
    /// mais recente ao mais antigo. The service says which entries count for the goal (`goalIds`); when it does not, the start
    /// of another goal that repeats the entry before it stays only in that goal.
    public static func history(of goal: Goal, in entries: [ProgressEntry]) -> [ProgressEntry] {
        let all = newestFirst(entries.filter { $0.memberId == goal.memberId && $0.measure.same(as: goal.measure) })
        let own = start(of: goal, in: all)?.entryId
        // The goal starts on the day of its first entry: what came before it is there too.
        let from = all.first { $0.entryId == own }?.date ?? all.last { $0.goalIds?.contains(goal.goalId) == true }?.date
        return all.enumerated().filter { i, e in
            if let ids = e.goalIds { return ids.contains(goal.goalId) || from.map { e.date < $0 } == true }
            return !e.isGoalInitial || e.entryId == own || !all.indices.contains(i + 1) || all[i + 1].value != e.value
        }.map(\.element)
    }

    /// The entry the goal started from, among the starts of all goals of the measure: created with the goal, in the same
    /// instant. The value may be corrected later, so it does not count.
    public static func start(of goal: Goal, in history: [ProgressEntry]) -> ProgressEntry? {
        let starts = history.filter { $0.isGoalInitial && $0.goalIds?.contains(goal.goalId) != false }
        if let known = starts.first(where: { $0.initialOfGoalId == goal.goalId }) { return known }
        guard let created = goal.createdAt else { return starts.first { $0.date == goal.createdOn } ?? starts.last }
        return starts.min { abs($0.createdAt.timeIntervalSince(created)) < abs($1.createdAt.timeIntervalSince(created)) }
    }

    /// O registro de partida não se exclui sozinho (RN-SAU-PROGRESSO-007).
    public static func canDelete(_ entry: ProgressEntry) -> Bool { !entry.isGoalInitial }

    /// Lista do objetivo: os `recent` mais recentes (sem o de partida) e o de partida no fim.
    public static func listed(_ history: [ProgressEntry], start: ProgressEntry?, recent: Int = recentInList) -> [ProgressEntry] {
        Array(history.filter { $0.entryId != start?.entryId }.prefix(recent)) + (start.map { [$0] } ?? [])
    }

    /// Gráfico (RN-SAU-PROGRESSO-005): os registros do período em ordem de data (o de partida fica de fora quando
    /// o período começa depois dele).
    public static func chartPoints(_ history: [ProgressEntry], period: ChartPeriod, today: Day) -> [ProgressEntry] {
        let from = period.start(today: today)
        return history.filter { from == nil || $0.date >= from! }
            .sorted { $0.date != $1.date ? $0.date < $1.date : $0.createdAt < $1.createdAt }
    }
}

/// Período do gráfico (padrão: 2 meses).
public enum ChartPeriod: String, CaseIterable, Sendable, Equatable {
    case twoMonths, sixMonths, oneYear, all
    public func start(today: Day) -> Day? {
        switch self {
        case .twoMonths: today.adding(days: -60)
        case .sixMonths: today.adding(days: -183)
        case .oneYear: today.adding(days: -365)
        case .all: nil
        }
    }
}

/// Último valor de cada medida do membro (seção Medidas).
public struct MeasureSummary: Equatable, Sendable, Identifiable {
    public let measure: MeasureKey
    public let latest: ProgressEntry
    /// Objetivo ativo da medida ("objetivo: chegar a 78 kg").
    public let goalTitle: String?
    public var id: MeasureKey { measure }
    public init(measure: MeasureKey, latest: ProgressEntry, goalTitle: String?) { self.measure = measure; self.latest = latest; self.goalTitle = goalTitle }
}

/// Tudo que as telas de objetivos e medidas de um membro leem de uma vez.
public struct MemberHealth: Equatable, Sendable {
    public let viewer: HealthViewer
    public let members: [HealthMember]
    public let member: HealthMember
    public let goals: [Goal]
    public let entries: [ProgressEntry]
    public let assessments: [BodyAssessment]
    public let today: Day

    public init(viewer: HealthViewer, members: [HealthMember], member: HealthMember, goals: [Goal], entries: [ProgressEntry],
                assessments: [BodyAssessment], today: Day) {
        self.viewer = viewer; self.members = members; self.member = member; self.entries = entries
        self.assessments = assessments; self.today = today
        // O valor atual de um objetivo ativo é o último registro que conta para ele (RN-SAU-PROGRESSO-003/-004/-008): lido dos registros, e
        // não do resumo do objetivo, que o serviço projeta depois e pode chegar atrasado (jornada 03-objetivos contra dev).
        self.goals = goals.map { goal in
            guard goal.status == .active,
                  let latest = ProgressRules.history(of: goal, in: entries).first,
                  latest.unit == goal.unit else { return goal }
            var g = goal
            g.currentValue = latest.value
            return g
        }
    }

    public func goal(_ id: String) -> Goal? { goals.first { $0.goalId == id } }
    public func goals(_ status: GoalStatus) -> [Goal] { goals.filter { $0.status == status } }
    public func history(of goal: Goal) -> [ProgressEntry] { ProgressRules.history(of: goal, in: entries) }
    public func history(of measure: MeasureKey) -> [ProgressEntry] {
        ProgressRules.newestFirst(entries.filter { $0.memberId == member.memberId && $0.measure.same(as: measure) })
    }
    /// What the service sends when the team recorded the entry (RN-BKO-API-004).
    public static let teamAuthor = "Equipe My Family Pal"
    /// Who recorded an entry: a member or the team. Nil for someone who left the family, known only by the id.
    public func authorName(_ createdBy: String) -> String? {
        createdBy == Self.teamAuthor ? createdBy : members.first { $0.memberId == createdBy }?.displayName
    }

    /// Objetivos ativos que contam a medida (RN-SAU-PROGRESSO-008).
    public func activeGoals(for measure: MeasureKey) -> [Goal] { goals.filter { $0.status == .active && $0.measure.same(as: measure) } }

    /// Último valor de cada medida com registro, na ordem do catálogo; depois as de desempenho.
    public func summaries(catalog: MeasureCatalog) -> [MeasureSummary] {
        var keys: [MeasureKey] = []
        for e in entries where e.memberId == member.memberId && !keys.contains(where: { $0.same(as: e.measure) }) { keys.append(e.measure) }
        let order = catalog.measures.map(\.id)
        keys.sort { a, b in
            switch (a, b) {
            case (.catalog(let x), .catalog(let y)): (order.firstIndex(of: x) ?? .max) < (order.firstIndex(of: y) ?? .max)
            case (.catalog, .performance): true
            case (.performance, .catalog): false
            case (.performance(let x), .performance(let y)): x < y
            }
        }
        return keys.compactMap { key in
            guard let latest = ProgressRules.current(history(of: key)) else { return nil }
            return MeasureSummary(measure: key, latest: latest, goalTitle: activeGoals(for: key).first?.title)
        }
    }

    public var canManage: Bool { HealthAccess.canManage(viewer, member) }
    public var canEditEntries: Bool { HealthAccess.canEditEntries(viewer, member) }
    public var isGuardian: Bool { HealthAccess.isGuardian(viewer, of: member) }
    /// Dependente vendo os próprios dados (conta vinculada).
    public var isOwnDependent: Bool { viewer.memberId == member.memberId && viewer.kind == .dependent }
}
