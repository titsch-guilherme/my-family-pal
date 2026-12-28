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
    static let listBodyAssessments = q("ListBodyAssessments")
    static let getHealthProfile = q("GetHealthProfile")
    static let updateHealthProfile = c("UpdateHealthProfile")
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
    /// Instantes UTC (ISO 8601) da criação e da última mudança de estado (DEC-050).
    let createdAt: String?
    let statusChangedAt: String?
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
    /// The start of a goal other than the one asked: it cannot be deleted either. Absent in an older service.
    let isOtherGoalInitial: Bool?
    /// The goals it counts for. Absent in an older service.
    let goalIds: [String]?
    let createdBy: String
    let editedBy: String?
    /// Instantes UTC (ISO 8601): criação (não muda) e última edição (`nil` se nunca editado), DEC-050.
    let createdAt: String?
    let editedAt: String?
}

struct ProgressHistoryResponse: Codable, Sendable { let items: [ProgressEntryDTO]; let targetValue: Double? }
struct RecordProgressResult: Codable, Sendable {
    let entryId: String; let goalIds: [String]; let suggestCreateGoal: Bool; let reachedGoalIds: [String]?
}
struct UpdateGoalResult: Codable, Sendable { let status: String; let targetReached: Bool }
struct ReachedGoalsResult: Codable, Sendable { let reachedGoalIds: [String] }
struct CreateGoalResult: Codable, Sendable { let goalId: String; let initialEntryId: String?; let status: String? }
struct RecordAssessmentResult: Codable, Sendable {
    let entryIds: [String]; let estimatedBodyFatPercent: Double?; let reachedGoalIds: [String]?
    /// Health profile fields the estimate lacked (DEC-121): `sex`, `birthDate`.
    let missingProfile: [String]?
}

/// QRY-GetHealthProfile result: `null` in what was not informed.
struct HealthProfileDTO: Codable, Equatable, Sendable {
    let memberId: String
    let sex: String?
    let birthDate: String?
    let heightCm: Double?
    let activityLevel: String?
    let restingEnergyKcal: Int?
    let updatedAt: String?
}

struct BodyAssessmentDTO: Codable, Equatable, Sendable {
    let assessmentId: String
    let date: String
    let protocolId: String?
    let measureCount: Int
    let estimatedBodyFatPercent: Double?
}

struct ListBodyAssessmentsResponse: Codable, Sendable { let items: [BodyAssessmentDTO] }

/// `CommandAccepted` com o `result` do command (`x-result`): `aggregateId` é o id do agregado criado (DEC-050).
struct Accepted<Result: Decodable & Sendable>: Decodable, Sendable {
    let commandId: String?
    let status: String?
    let aggregateId: String?
    let result: Result?
}

/// Adaptador HTTP do [GoalsGateway]: servico-saude para objetivos, registros e avaliações; servico-identidade-familia
/// para quem olha e os membros.
public actor HTTPGoalsGateway: GoalsGateway {
    private let client: APIClient
    private let encoder = JSONEncoder()
    private let now: @Sendable () -> Date
    /// The keys of the creations whose answer was lost, for when the person tries again (DIV-2156).
    private var creations = CreationKeys()

    /// `timeZone`: the device zone sent in `X-Time-Zone` on every health call (DEC-120), whatever chain the client has.
    public init(client: APIClient, now: @escaping @Sendable () -> Date = { Date() },
                timeZone: @escaping @Sendable () -> TimeZone = { TimeZone.current }) {
        self.client = client.adding([TimeZoneMiddleware(timeZone: timeZone)])
        self.now = now
    }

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

    /// A health query waits for what the health commands of this run wrote (ADR-0078, DEC-900).
    private func query<T: Decodable & Sendable>(_ path: String, _ params: [String: String]) async throws -> T {
        try await mapped { try await client.queryHealth(path, params) }
    }

    /// A query of the family, or of the account, waits for the version this run wrote of it.
    private func query<T: Decodable & Sendable>(_ path: String, _ params: [String: String], of aggregateId: String) async throws -> T {
        try await mapped {
            try await client.written.read(aggregateId) { [client] minVersion in
                try await client.send(.query(path, queryItems: params.withMinVersion(minVersion).sorted { $0.key < $1.key }.map { URLQueryItem(name: $0.key, value: $0.value) }))
            }
        }
    }

    @discardableResult
    private func command(_ path: String, _ body: [String: JSONValue], idempotencyKey: String? = nil) async throws -> Data {
        let data = try encoder.encode(body)
        let answer = try await mapped { try await client.commandHealth(path, body: data, idempotencyKey: idempotencyKey) }
        creations.answered(path)
        return answer
    }

    /// A command that creates something: sent again after a lost answer, it does not create twice. `idField`: the id the app
    /// gives to what it creates, which is the key itself.
    private func creating(_ path: String, _ body: [String: JSONValue], idField: String? = nil) async throws -> (answer: Data, key: String) {
        let key = try creations.key(path, body)
        var sent = body
        if let idField { sent[idField] = .string(key) }
        do {
            let answer = try await command(path, sent, idempotencyKey: key)
            try creations.made(path, body)
            return (answer, key)
        } catch {
            try creations.lost(path, body, key: key)
            throw error
        }
    }

    // MARK: Mapeamento (valores desconhecidos caem no padrão mais restritivo)

    /// Instante UTC do contrato (ISO 8601, com ou sem fração de segundo).
    static func instant(_ s: String?) -> Date? {
        guard let s else { return nil }
        if let d = try? Date(s, strategy: .iso8601) { return d }
        return try? Date(s, strategy: Date.ISO8601FormatStyle(includingFractionalSeconds: true))
    }

    static func goal(_ d: GoalDTO, today: Day, timeZone: TimeZone = .current) -> Goal {
        let measure: MeasureKey = d.measureId.map(MeasureKey.catalog) ?? .performance(d.performanceName ?? "")
        let status = GoalStatus(rawValue: d.status) ?? .archived
        // "concluído em 2 out", "arquivado em 2 out": o dia local de `statusChangedAt` (na criação, igual a `createdAt`).
        let changed = status == .active ? nil : instant(d.statusChangedAt).map { Day($0, timeZone: timeZone) }
        return Goal(goalId: d.goalId, memberId: d.memberId, type: GoalType(rawValue: d.type) ?? .performance, measure: measure, unit: d.unit,
                    title: d.title ?? "", initialValue: d.initialValue, targetValue: d.targetValue, currentValue: d.currentValue,
                    deadline: d.deadline.flatMap(Day.init(iso:)), status: status, entryCount: d.entryCount ?? 1,
                    createdOn: instant(d.createdAt).map { Day($0, timeZone: timeZone) } ?? today, createdAt: instant(d.createdAt), statusChangedOn: changed)
    }

    static func entry(_ d: ProgressEntryDTO, memberId: String, order: Int) -> ProgressEntry {
        let measure: MeasureKey = d.measureId.map(MeasureKey.catalog) ?? .performance(d.performanceName ?? "")
        // `createdAt` dá a hora de "1 dez, 7:42" e desempata o mesmo dia; sem ele, a ordem da resposta (mais recente primeiro).
        return ProgressEntry(entryId: d.entryId, memberId: memberId, measure: measure, value: d.value, unit: d.unit,
                             date: Day(iso: d.date) ?? Day(1970, 1, 1), note: d.note, source: EntrySource(rawValue: d.source ?? "") ?? .manual,
                             assessmentId: d.assessmentId, initialOfGoalId: d.isGoalInitial == true || d.isOtherGoalInitial == true ? "" : nil,
                             goalIds: d.goalIds, createdBy: d.createdBy,
                             createdAt: instant(d.createdAt) ?? Date(timeIntervalSince1970: TimeInterval(-order)), editedBy: d.editedBy,
                             editedAt: instant(d.editedAt))
    }

    static func assessment(_ d: BodyAssessmentDTO, memberId: String) -> BodyAssessment {
        BodyAssessment(assessmentId: d.assessmentId, memberId: memberId, protocolId: d.protocolId, date: Day(iso: d.date) ?? Day(1970, 1, 1),
                       entryIds: [], measureCount: d.measureCount, estimatedBodyFat: d.estimatedBodyFatPercent)
    }

    /// `CommandAccepted` do corpo da resposta; o `result` cai para o corpo inteiro se o serviço o mandar sem o envelope.
    static func accepted<R: Decodable & Sendable>(_ data: Data, as _: R.Type) -> Accepted<R> {
        let envelope = try? JSONDecoder().decode(Accepted<R>.self, from: data)
        if let envelope, envelope.result != nil { return envelope }
        return Accepted(commandId: envelope?.commandId, status: envelope?.status, aggregateId: envelope?.aggregateId,
                        result: try? JSONDecoder().decode(R.self, from: data))
    }

    static func measureFields(_ m: MeasureKey) -> [String: JSONValue] {
        switch m {
        case .catalog(let id): ["measureId": .string(id)]
        case .performance(let name): ["performanceName": .string(name)]
        }
    }

    // MARK: Contexto da família

    public func viewer() async throws -> HealthViewer {
        let first: MyContextDTO = try await query(FamilyContracts.getMyContextPath, [:])
        // Whose account it is comes in the first read. If this run wrote that account (an invite just accepted), the read
        // that counts waits for it (ADR-0078): the first one may still bring the previous family (DIV-2108).
        let d = await client.written.minVersion(first.userId) == nil ? first : try await query(FamilyContracts.getMyContextPath, [:], of: first.userId)
        guard let f = d.family else { throw GoalsError.notFound }
        return HealthViewer(familyId: f.familyId, memberId: f.memberId, kind: f.kind == "adult" ? .adult : .dependent, guardianOf: d.guardianOf ?? [])
    }

    public func members(_ familyId: String) async throws -> [HealthMember] {
        var items: [HealthMember] = []
        var next: String?
        repeat {
            var params = ["familyId": familyId, "limit": "100"]
            if let next { params["nextToken"] = next }
            let page: ListFamilyMembersResponse = try await query(FamilyContracts.listFamilyMembersPath, params, of: familyId)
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
        return page.items.map { Self.goal($0, today: today) }
    }

    public func progressHistory(_ familyId: String, memberId: String) async throws -> [ProgressEntry] {
        let page: ProgressHistoryResponse = try await query(HealthGoalsPath.getProgressHistory, ["familyId": familyId, "memberId": memberId])
        return page.items.enumerated().map { Self.entry($1, memberId: memberId, order: $0) }
    }

    /// QRY-ListBodyAssessments (DEC-050): da mais recente para a mais antiga.
    public func assessments(_ familyId: String, memberId: String) async throws -> [BodyAssessment] {
        let page: ListBodyAssessmentsResponse = try await query(HealthGoalsPath.listBodyAssessments, ["familyId": familyId, "memberId": memberId])
        return page.items.map { Self.assessment($0, memberId: memberId) }
    }

    /// QRY-GetHealthProfile (RN-SAU-PROGRESSO-011): params `{familyId, memberId}`.
    public func healthProfile(_ familyId: String, memberId: String) async throws -> HealthProfile {
        let d: HealthProfileDTO = try await query(HealthGoalsPath.getHealthProfile, ["familyId": familyId, "memberId": memberId])
        return Self.profile(d)
    }

    static func profile(_ d: HealthProfileDTO) -> HealthProfile {
        HealthProfile(memberId: d.memberId, sex: d.sex.flatMap(Sex.init(rawValue:)), birthDate: d.birthDate.flatMap(Day.init(iso:)),
                      heightCm: d.heightCm, activityLevel: d.activityLevel, restingEnergyKcal: d.restingEnergyKcal, updatedAt: instant(d.updatedAt))
    }

    /// CMD-UpdateHealthProfile body: absent field unchanged, `null` clears.
    static func profileBody(familyId: String, memberId: String, _ change: HealthProfileChange) -> [String: JSONValue] {
        var body: [String: JSONValue] = ["familyId": .string(familyId), "memberId": .string(memberId)]
        if let v = change.sex { body["sex"] = v.map { .string($0.rawValue) } ?? .null }
        if let v = change.birthDate { body["birthDate"] = v.map { .string($0.iso) } ?? .null }
        if let v = change.heightCm { body["heightCm"] = v.map { .number($0) } ?? .null }
        if let v = change.activityLevel { body["activityLevel"] = v.map { .string($0) } ?? .null }
        if let v = change.restingEnergyKcal { body["restingEnergyKcal"] = v.map { .integer($0) } ?? .null }
        return body
    }

    public func updateHealthProfile(_ familyId: String, memberId: String, _ change: HealthProfileChange) async throws {
        try await command(HealthGoalsPath.updateHealthProfile, Self.profileBody(familyId: familyId, memberId: memberId, change))
    }

    // MARK: Commands

    public func createGoal(_ familyId: String, _ draft: GoalDraft) async throws -> String {
        var body: [String: JSONValue] = ["familyId": .string(familyId), "memberId": .string(draft.memberId), "type": .string(draft.type.rawValue),
                                         "unit": .string(draft.unit), "title": .string(draft.title),
                                         "initialValue": .number(draft.initialValue ?? 0), "targetValue": .number(draft.targetValue ?? 0)]
        body.merge(Self.measureFields(draft.measure)) { $1 }
        if let d = draft.deadline { body["deadline"] = .string(d.iso) }
        let data = try await creating(HealthGoalsPath.createGoal, body).answer
        // O `aggregateId` vem sempre no command que cria (DEC-050); o `result.goalId` é o mesmo valor.
        let a = Self.accepted(data, as: CreateGoalResult.self)
        guard let id = a.aggregateId ?? a.result?.goalId else { throw GoalsError(.network) }
        return id
    }

    public func updateGoal(_ familyId: String, goalId: String, _ change: GoalChange) async throws -> GoalUpdateResult {
        var body: [String: JSONValue] = ["familyId": .string(familyId), "goalId": .string(goalId)]
        if let t = change.targetValue { body["targetValue"] = .number(t) }
        if let t = change.title { body["title"] = .string(t) }
        if let s = change.status { body["status"] = .string(s.rawValue) }
        if let d = change.deadline { body["deadline"] = d.map { .string($0.iso) } ?? .null }
        let data = try await command(HealthGoalsPath.updateGoal, body)
        // x-result: `{status, targetReached}`.
        guard let r = Self.accepted(data, as: UpdateGoalResult.self).result, let status = GoalStatus(rawValue: r.status) else {
            throw GoalsError(.network)
        }
        return GoalUpdateResult(status: status, targetReached: r.targetReached)
    }

    public func deleteGoal(_ familyId: String, goalId: String) async throws {
        try await command(HealthGoalsPath.deleteGoal, ["familyId": .string(familyId), "goalId": .string(goalId)])
    }

    public func recordProgress(_ familyId: String, _ draft: EntryDraft) async throws -> RecordResult {
        var body: [String: JSONValue] = ["familyId": .string(familyId), "memberId": .string(draft.memberId), "unit": .string(draft.unit),
                                         "value": .number(draft.value ?? 0), "date": .string(draft.date.iso)]
        body.merge(Self.measureFields(draft.measure)) { $1 }
        if !draft.note.isEmpty { body["note"] = .string(draft.note) }
        let data = try await creating(HealthGoalsPath.recordProgress, body).answer
        let a = Self.accepted(data, as: RecordProgressResult.self)
        guard let r = a.result else { throw GoalsError(.network) }
        return RecordResult(entryId: a.aggregateId ?? r.entryId, goalIds: r.goalIds, suggestCreateGoal: r.suggestCreateGoal,
                            reachedGoalIds: r.reachedGoalIds ?? [])
    }

    /// The contract types `note` as a string (no null): an empty note clears it (found by the contract test).
    public func updateEntry(_ familyId: String, entryId: String, value: Double, date: Day, note: String) async throws -> [String] {
        let data = try await command(HealthGoalsPath.updateProgressEntry, ["familyId": .string(familyId), "entryId": .string(entryId), "value": .number(value),
                                                                "date": .string(date.iso), "note": .string(note)])
        // x-result: `{reachedGoalIds}`.
        return Self.accepted(data, as: ReachedGoalsResult.self).result?.reachedGoalIds ?? []
    }

    public func deleteEntry(_ familyId: String, entryId: String) async throws {
        try await command(HealthGoalsPath.deleteProgressEntry, ["familyId": .string(familyId), "entryId": .string(entryId)])
    }

    public func recordAssessment(_ familyId: String, _ draft: AssessmentDraft) async throws -> AssessmentRecorded {
        var body: [String: JSONValue] = [
            "familyId": .string(familyId), "memberId": .string(draft.memberId),
            "protocolId": draft.protocolId.map { .string($0) } ?? .null, "date": .string(draft.date.iso),
            "measures": .array(draft.values.sorted { $0.key < $1.key }.map { .object(["measureId": .string($0.key), "value": .number($0.value)]) }),
        ]
        if let inputs = draft.estimateInputs {
            body["estimateInputs"] = .object(["sex": .string(inputs.sex.rawValue), "birthDate": .string(inputs.birthDate.iso)])
        }
        let (data, assessmentId) = try await creating(HealthGoalsPath.recordBodyAssessment, body, idField: "assessmentId")
        let a = Self.accepted(data, as: RecordAssessmentResult.self)
        guard let r = a.result else { throw GoalsError(.network) }
        let assessment = BodyAssessment(assessmentId: a.aggregateId ?? assessmentId, memberId: draft.memberId, protocolId: draft.protocolId,
                                        date: draft.date, entryIds: r.entryIds, estimatedBodyFat: r.estimatedBodyFatPercent)
        return AssessmentRecorded(assessment, reachedGoalIds: r.reachedGoalIds ?? [], missingProfile: r.missingProfile ?? [])
    }

    public func deleteAssessment(_ familyId: String, assessmentId: String) async throws {
        try await command(HealthGoalsPath.deleteBodyAssessment, ["familyId": .string(familyId), "assessmentId": .string(assessmentId)])
    }
}

/// Valor JSON mínimo para os corpos dos commands.
enum JSONValue: Encodable, Equatable, Sendable {
    case string(String), number(Double), integer(Int), bool(Bool), null
    case array([JSONValue]), object([String: JSONValue])

    func encode(to encoder: any Encoder) throws {
        var c = encoder.singleValueContainer()
        switch self {
        case .string(let s): try c.encode(s)
        case .number(let n): try c.encode(Decimal(string: String(format: "%.2f", n)) ?? Decimal(n))
        case .integer(let i): try c.encode(i)
        case .bool(let b): try c.encode(b)
        case .null: try c.encodeNil()
        case .array(let a): try c.encode(a)
        case .object(let o): try c.encode(o)
        }
    }
}
