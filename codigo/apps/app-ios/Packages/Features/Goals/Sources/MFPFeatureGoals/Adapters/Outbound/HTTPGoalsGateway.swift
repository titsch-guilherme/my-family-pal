import Foundation
import MFPContracts
import MFPNetworking

// DTOs dos contratos do servico-saude usados por objetivos e progresso (`codigo/contratos/health`, v1), escritos à mão
// até a geração (ADR-0018). Ficam no pacote: MFPContracts só ganha os tipos quando mais de uma feature os usa.

enum HealthGoalsPath {
    static func q(_ name: String) -> String { ContractPath.query(.health, name) }
    static func c(_ name: String) -> String { ContractPath.command(.health, name) }
    static let listGoals = q("ListGoals")
    static let getProgressHistory = q("GetProgressHistory")
    static let createGoal = c("CreateGoal")
    static let updateGoal = c("UpdateGoal")
    static let deleteGoal = c("DeleteGoal")
    static let recordProgress = c("RecordProgress")
    static let updateProgressEntry = c("UpdateProgressEntry")
    static let deleteProgressEntry = c("DeleteProgressEntry")
    static let recordBodyAssessment = c("RecordBodyAssessment")
    static let deleteBodyAssessment = c("DeleteBodyAssessment")
}

struct GoalDTO: Codable, Equatable, Sendable {
    let goalId: String
    let memberId: String
    let type: String
    let measureId: String?
    let performanceName: String?
    let unit: String
    let title: String?
    let initialValue: Double
    let targetValue: Double
    let currentValue: Double
    let direction: String?
    let percentComplete: Int?
    let remaining: Double?
    let deadline: String?
    let status: String
    let targetReached: Bool?
    let entryCount: Int?
}

struct ListGoalsResponse: Codable, Sendable { let items: [GoalDTO] }

struct ProgressEntryDTO: Codable, Equatable, Sendable {
    let entryId: String
    let measureId: String?
    let performanceName: String?
    let value: Double
    let unit: String
    let date: String
    let note: String?
    let source: String?
    let assessmentId: String?
    let isGoalInitial: Bool?
    let createdBy: String
    let editedBy: String?
}

struct ProgressHistoryResponse: Codable, Sendable { let items: [ProgressEntryDTO]; let targetValue: Double? }
struct RecordProgressResult: Codable, Sendable { let entryId: String; let goalIds: [String]; let suggestCreateGoal: Bool }
struct GoalIdResult: Codable, Sendable { let goalId: String }
struct RecordAssessmentResult: Codable, Sendable { let entryIds: [String]; let estimatedBodyFatPercent: Double? }

/// Adaptador HTTP do [GoalsGateway]: servico-saude para objetivos, registros e avaliações; servico-identidade-familia
/// para quem olha e os membros.
public actor HTTPGoalsGateway: GoalsGateway {
    private let client: APIClient
    private let encoder = JSONEncoder()
    private let now: @Sendable () -> Date

    public init(client: APIClient, now: @escaping @Sendable () -> Date = { Date() }) { self.client = client; self.now = now }

    // MARK: Transporte

    private func mapped<T>(_ block: () async throws -> T) async throws -> T {
        do { return try await block() } catch let error as APIError { throw Self.domainError(error) }
    }

    static func domainError(_ error: APIError) -> GoalsError {
        switch error {
        case .problem(let p):
            let kind: GoalsError.Kind = switch p.status {
            case 401: .unauthorized
            case 403: .forbidden
            case 404: .notFound
            case 409: .conflict
            case 400, 422: .validation
            default: .network
            }
            return GoalsError(kind, p.code)
        case .unexpectedStatus(401): return GoalsError(.unauthorized)
        case .unexpectedStatus(403): return GoalsError(.forbidden)
        case .unexpectedStatus(404): return GoalsError(.notFound)
        default: return GoalsError(.network)
        }
    }

    private func query<T: Decodable & Sendable>(_ path: String, _ params: [String: String]) async throws -> T {
        try await mapped {
            try await client.send(.query(path, queryItems: params.sorted { $0.key < $1.key }.map { URLQueryItem(name: $0.key, value: $0.value) }))
        }
    }

    @discardableResult
    private func command(_ path: String, _ body: [String: JSONValue]) async throws -> Data {
        let data = try encoder.encode(body)
        return try await mapped { try await client.sendRaw(.command(path, body: data)) }
    }

    // MARK: Mapeamento (valores desconhecidos caem no padrão mais restritivo)

    static func goal(_ d: GoalDTO, initialDate: Day?, today: Day) -> Goal {
        let measure: MeasureKey = d.measureId.map(MeasureKey.catalog) ?? .performance(d.performanceName ?? "")
        return Goal(goalId: d.goalId, memberId: d.memberId, type: GoalType(rawValue: d.type) ?? .performance, measure: measure, unit: d.unit,
                    title: d.title ?? "", initialValue: d.initialValue, targetValue: d.targetValue, currentValue: d.currentValue,
                    deadline: d.deadline.flatMap(Day.init(iso:)), status: GoalStatus(rawValue: d.status) ?? .archived,
                    entryCount: d.entryCount ?? 1, createdOn: initialDate ?? today)
    }

    static func entry(_ d: ProgressEntryDTO, memberId: String, order: Int) -> ProgressEntry {
        let measure: MeasureKey = d.measureId.map(MeasureKey.catalog) ?? .performance(d.performanceName ?? "")
        // O contrato não traz a hora da criação: a ordem da resposta (mais recente primeiro) desempata o mesmo dia.
        return ProgressEntry(entryId: d.entryId, memberId: memberId, measure: measure, value: d.value, unit: d.unit,
                             date: Day(iso: d.date) ?? Day(1970, 1, 1), note: d.note, source: EntrySource(rawValue: d.source ?? "") ?? .manual,
                             assessmentId: d.assessmentId, initialOfGoalId: d.isGoalInitial == true ? "" : nil, createdBy: d.createdBy,
                             createdAt: Date(timeIntervalSince1970: TimeInterval(-order)), editedBy: d.editedBy)
    }

    static func measureFields(_ m: MeasureKey) -> [String: JSONValue] {
        switch m {
        case .catalog(let id): ["measureId": .string(id)]
        case .performance(let name): ["performanceName": .string(name)]
        }
    }

    // MARK: Contexto da família

    public func viewer() async throws -> HealthViewer {
        let d: MyContextDTO = try await query(FamilyContracts.getMyContextPath, [:])
        guard let f = d.family else { throw GoalsError.notFound }
        return HealthViewer(familyId: f.familyId, memberId: f.memberId, kind: f.kind == "adult" ? .adult : .dependent, guardianOf: d.guardianOf ?? [])
    }

    public func members(_ familyId: String) async throws -> [HealthMember] {
        var items: [HealthMember] = []
        var next: String?
        repeat {
            var params = ["familyId": familyId, "limit": "100"]
            if let next { params["nextToken"] = next }
            let page: ListFamilyMembersResponse = try await query(FamilyContracts.listFamilyMembersPath, params)
            items += page.items.filter { $0.status == "active" }.map {
                HealthMember(memberId: $0.memberId, displayName: $0.displayName, kind: $0.kind == "adult" ? .adult : .dependent,
                             hasLinkedAccount: $0.hasLinkedAccount ?? false)
            }
            next = page.nextToken
        } while next != nil
        return items
    }

    public func today() async -> Day { Day(now()) }

    // MARK: Queries

    public func listGoals(_ familyId: String, memberId: String) async throws -> [Goal] {
        let page: ListGoalsResponse = try await query(HealthGoalsPath.listGoals, ["familyId": familyId, "memberId": memberId])
        let today = Day(now())
        var out: [Goal] = []
        for d in page.items {
            // A data de criação não vem no contrato: a do registro de partida faz as vezes.
            let history: ProgressHistoryResponse = try await query(HealthGoalsPath.getProgressHistory,
                                                                   ["familyId": familyId, "memberId": memberId, "goalId": d.goalId])
            let initial = history.items.first { $0.isGoalInitial == true }.flatMap { Day(iso: $0.date) }
            out.append(Self.goal(d, initialDate: initial, today: today))
        }
        return out
    }

    public func progressHistory(_ familyId: String, memberId: String) async throws -> [ProgressEntry] {
        let page: ProgressHistoryResponse = try await query(HealthGoalsPath.getProgressHistory, ["familyId": familyId, "memberId": memberId])
        return page.items.enumerated().map { Self.entry($1, memberId: memberId, order: $0) }
    }

    /// Não há query de avaliações: elas saem dos registros agrupados por `assessmentId`.
    public func assessments(_ familyId: String, memberId: String) async throws -> [BodyAssessment] {
        let entries = try await progressHistory(familyId, memberId: memberId).filter { $0.assessmentId != nil }
        var order: [String] = []
        for e in entries where !order.contains(e.assessmentId!) { order.append(e.assessmentId!) }
        return order.map { id in
            let mine = entries.filter { $0.assessmentId == id }
            return BodyAssessment(assessmentId: id, memberId: memberId, protocolId: nil, date: mine[0].date, entryIds: mine.map(\.entryId),
                                  estimatedBodyFat: mine.first { $0.source == .estimatedFromSkinfolds }?.value)
        }
    }

    // MARK: Commands

    public func createGoal(_ familyId: String, _ draft: GoalDraft) async throws -> String {
        var body: [String: JSONValue] = ["familyId": .string(familyId), "memberId": .string(draft.memberId), "type": .string(draft.type.rawValue),
                                         "unit": .string(draft.unit), "title": .string(draft.title),
                                         "initialValue": .number(draft.initialValue ?? 0), "targetValue": .number(draft.targetValue ?? 0)]
        body.merge(Self.measureFields(draft.measure)) { $1 }
        if let d = draft.deadline { body["deadline"] = .string(d.iso) }
        let data = try await command(HealthGoalsPath.createGoal, body)
        return (try? JSONDecoder().decode(GoalIdResult.self, from: data).goalId) ?? ""
    }

    public func updateGoal(_ familyId: String, goalId: String, _ change: GoalChange) async throws {
        var body: [String: JSONValue] = ["familyId": .string(familyId), "goalId": .string(goalId)]
        if let t = change.targetValue { body["targetValue"] = .number(t) }
        if let t = change.title { body["title"] = .string(t) }
        if let s = change.status { body["status"] = .string(s.rawValue) }
        if let d = change.deadline { body["deadline"] = d.map { .string($0.iso) } ?? .null }
        try await command(HealthGoalsPath.updateGoal, body)
    }

    public func deleteGoal(_ familyId: String, goalId: String) async throws {
        try await command(HealthGoalsPath.deleteGoal, ["familyId": .string(familyId), "goalId": .string(goalId)])
    }

    public func recordProgress(_ familyId: String, _ draft: EntryDraft) async throws -> RecordResult {
        var body: [String: JSONValue] = ["familyId": .string(familyId), "memberId": .string(draft.memberId), "unit": .string(draft.unit),
                                         "value": .number(draft.value ?? 0), "date": .string(draft.date.iso)]
        body.merge(Self.measureFields(draft.measure)) { $1 }
        if !draft.note.isEmpty { body["note"] = .string(draft.note) }
        let data = try await command(HealthGoalsPath.recordProgress, body)
        let r = try JSONDecoder().decode(RecordProgressResult.self, from: data)
        return RecordResult(entryId: r.entryId, goalIds: r.goalIds, suggestCreateGoal: r.suggestCreateGoal)
    }

    public func updateEntry(_ familyId: String, entryId: String, value: Double, date: Day, note: String) async throws {
        try await command(HealthGoalsPath.updateProgressEntry, ["familyId": .string(familyId), "entryId": .string(entryId), "value": .number(value),
                                                                "date": .string(date.iso), "note": note.isEmpty ? .null : .string(note)])
    }

    public func deleteEntry(_ familyId: String, entryId: String) async throws {
        try await command(HealthGoalsPath.deleteProgressEntry, ["familyId": .string(familyId), "entryId": .string(entryId)])
    }

    public func recordAssessment(_ familyId: String, _ draft: AssessmentDraft) async throws -> BodyAssessment {
        let assessmentId = UUID().uuidString.lowercased()
        var body: [String: JSONValue] = [
            "familyId": .string(familyId), "memberId": .string(draft.memberId), "assessmentId": .string(assessmentId),
            "protocolId": draft.protocolId.map { .string($0) } ?? .null, "date": .string(draft.date.iso),
            "measures": .array(draft.values.sorted { $0.key < $1.key }.map { .object(["measureId": .string($0.key), "value": .number($0.value)]) }),
        ]
        if let sex = draft.sex, let age = draft.ageYears {
            body["estimateInputs"] = .object(["sex": .string(sex.rawValue), "ageYears": .number(Double(age))])
        }
        let data = try await command(HealthGoalsPath.recordBodyAssessment, body)
        let r = try JSONDecoder().decode(RecordAssessmentResult.self, from: data)
        return BodyAssessment(assessmentId: assessmentId, memberId: draft.memberId, protocolId: draft.protocolId, date: draft.date,
                              entryIds: r.entryIds, estimatedBodyFat: r.estimatedBodyFatPercent)
    }

    public func deleteAssessment(_ familyId: String, assessmentId: String) async throws {
        try await command(HealthGoalsPath.deleteBodyAssessment, ["familyId": .string(familyId), "assessmentId": .string(assessmentId)])
    }
}

/// Valor JSON mínimo para os corpos dos commands.
enum JSONValue: Encodable, Equatable, Sendable {
    case string(String), number(Double), bool(Bool), null
    case array([JSONValue]), object([String: JSONValue])

    func encode(to encoder: any Encoder) throws {
        var c = encoder.singleValueContainer()
        switch self {
        case .string(let s): try c.encode(s)
        case .number(let n): try c.encode(Decimal(string: String(format: "%.2f", n)) ?? Decimal(n))
        case .bool(let b): try c.encode(b)
        case .null: try c.encodeNil()
        case .array(let a): try c.encode(a)
        case .object(let o): try c.encode(o)
        }
    }
}
