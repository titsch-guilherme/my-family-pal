import Foundation

/// Uma intenção por método; valida antes de ir ao serviço (que valida de novo e é a autoridade).
public struct GoalsUseCases: Sendable {
    public let gateway: any GoalsGateway
    public let catalog: MeasureCatalog
    public init(gateway: any GoalsGateway, catalog: MeasureCatalog = .bundled) { self.gateway = gateway; self.catalog = catalog }

    /// Quem olha, os membros que ele pode ver e os objetivos, registros e avaliações de `memberId` (o próprio se nulo).
    /// RF-SAU-OBJETIVO-001 (C03: adulto vê os de outro adulto) e RN-SAU-OBJETIVO-008.
    public func load(memberId: String? = nil) async throws -> MemberHealth {
        let viewer = try await gateway.viewer()
        let all = try await gateway.members(viewer.familyId)
        let visible = all.filter { HealthAccess.canView(viewer, $0) }
        let own = visible.filter { $0.memberId == viewer.memberId }
        let members = own + visible.filter { $0.memberId != viewer.memberId }
        guard let member = members.first(where: { $0.memberId == (memberId ?? viewer.memberId) }) else { throw GoalsError.forbidden }
        async let goals = gateway.listGoals(viewer.familyId, memberId: member.memberId)
        async let entries = gateway.progressHistory(viewer.familyId, memberId: member.memberId)
        async let assessments = gateway.assessments(viewer.familyId, memberId: member.memberId)
        return MemberHealth(viewer: viewer, members: members, member: member, goals: try await goals, entries: try await entries,
                            assessments: try await assessments, today: await gateway.today())
    }

    private func check(_ data: MemberHealth) throws { guard data.canManage else { throw GoalsError.forbidden } }

    /// RF-SAU-OBJETIVO-002 / -007: o valor inicial vira o primeiro registro (no serviço).
    public func createGoal(_ data: MemberHealth, _ draft: GoalDraft) async throws -> String {
        try check(data)
        return try await gateway.createGoal(data.viewer.familyId, GoalRules.validate(draft, today: data.today))
    }

    /// RF-SAU-OBJETIVO-004 e -005 (concluir, arquivar, reativar).
    @discardableResult
    public func updateGoal(_ data: MemberHealth, _ goal: Goal, _ change: GoalChange) async throws -> GoalUpdateResult {
        try check(data)
        return try await gateway.updateGoal(data.viewer.familyId, goalId: goal.goalId, GoalRules.validate(change, of: goal))
    }

    public func setStatus(_ data: MemberHealth, _ goal: Goal, _ status: GoalStatus) async throws {
        _ = try await updateGoal(data, goal, GoalChange(status: status))
    }

    /// RF-SAU-OBJETIVO-006.
    public func deleteGoal(_ data: MemberHealth, _ goal: Goal) async throws {
        try check(data)
        try await gateway.deleteGoal(data.viewer.familyId, goalId: goal.goalId)
    }

    /// RF-SAU-PROGRESSO-001 / -005 / -006: conta para os objetivos ativos da medida; sem objetivo, sugere criar.
    public func record(_ data: MemberHealth, _ draft: EntryDraft) async throws -> RecordResult {
        try check(data)
        return try await gateway.recordProgress(data.viewer.familyId, ProgressRules.validate(draft, today: data.today))
    }

    /// RF-SAU-PROGRESSO-003: só o adulto que vê (dono, outro adulto ou responsável); o dependente não corrige.
    @discardableResult
    public func editEntry(_ data: MemberHealth, _ entry: ProgressEntry, value: Double?, date: Day, note: String) async throws -> [String] {
        guard data.canEditEntries else { throw GoalsError.forbidden }
        let d = try ProgressRules.validate(EntryDraft(memberId: entry.memberId, measure: entry.measure, unit: entry.unit, value: value,
                                                      date: date, note: note), today: data.today)
        return try await gateway.updateEntry(data.viewer.familyId, entryId: entry.entryId, value: d.value!, date: d.date, note: d.note)
    }

    /// RF-SAU-PROGRESSO-004: o registro de partida não se exclui sozinho.
    public func deleteEntry(_ data: MemberHealth, _ entry: ProgressEntry) async throws {
        guard data.canEditEntries else { throw GoalsError.forbidden }
        guard ProgressRules.canDelete(entry) else { throw GoalsError.initialEntry }
        try await gateway.deleteEntry(data.viewer.familyId, entryId: entry.entryId)
    }

    /// Health profile of the member (RN-SAU-PROGRESSO-011); `nil` for a dependent, who has none (no call is made).
    public func healthProfile(_ data: MemberHealth) async throws -> HealthProfile? {
        guard data.member.kind == .adult else { return nil }
        return try await gateway.healthProfile(data.viewer.familyId, memberId: data.member.memberId)
    }

    /// RF-SAU-PROGRESSO-007 / -008. Com problemas, não envia (a tela aponta cada um). With both sex and date of birth the
    /// pair goes as `estimateInputs` (the service saves it in the profile); with only one, that one is saved in the profile
    /// first (C02: "guarda no perfil de saúde o que a pessoa informar") and the skinfolds go without the estimate.
    public func recordAssessment(_ data: MemberHealth, _ draft: AssessmentDraft, profile: HealthProfile? = nil) async throws -> AssessmentRecorded {
        try check(data)
        guard AssessmentRules.issues(draft, catalog: catalog, today: data.today).isEmpty else { throw GoalsError(.validation, "assessment-invalid") }
        var sent = draft
        if !AssessmentRules.asksHealthProfile(draft, member: data.member) {
            sent.sex = nil; sent.birthDate = nil
        } else {
            if let b = draft.birthDate, b > data.today { throw GoalsError.futureDate }
            if let b = draft.birthDate, AssessmentRules.isUnderage(b, on: draft.date) { throw GoalsError.estimateAdultOnly }
            if draft.estimateInputs == nil {
                var change = HealthProfileChange()
                if let s = draft.sex, s != profile?.sex { change.sex = .some(s) }
                if let b = draft.birthDate, b != profile?.birthDate { change.birthDate = .some(b) }
                if !change.isEmpty { try await gateway.updateHealthProfile(data.viewer.familyId, memberId: data.member.memberId, change) }
            }
        }
        return try await gateway.recordAssessment(data.viewer.familyId, sent)
    }

    public func deleteAssessment(_ data: MemberHealth, _ assessment: BodyAssessment) async throws {
        guard data.canEditEntries else { throw GoalsError.forbidden }
        try await gateway.deleteAssessment(data.viewer.familyId, assessmentId: assessment.assessmentId)
    }
}
