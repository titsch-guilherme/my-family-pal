import Foundation

/// Porta para o servico-saude (objetivos, progresso e avaliações de `codigo/contratos/health`) e para o contexto da
/// família (quem olha e os membros, de `codigo/contratos/family`).
public protocol GoalsGateway: Sendable {
    func viewer() async throws -> HealthViewer
    func members(_ familyId: String) async throws -> [HealthMember]
    /// "Hoje" do serviço (o relógio do protótipo no app sem serviço).
    func today() async -> Day

    // QRY-ListGoals, QRY-GetProgressHistory
    func listGoals(_ familyId: String, memberId: String) async throws -> [Goal]
    func progressHistory(_ familyId: String, memberId: String) async throws -> [ProgressEntry]
    func assessments(_ familyId: String, memberId: String) async throws -> [BodyAssessment]

    // CMD-CreateGoal, CMD-UpdateGoal, CMD-DeleteGoal
    func createGoal(_ familyId: String, _ draft: GoalDraft) async throws -> String
    func updateGoal(_ familyId: String, goalId: String, _ change: GoalChange) async throws -> GoalUpdateResult
    func deleteGoal(_ familyId: String, goalId: String) async throws

    // CMD-RecordProgress, CMD-UpdateProgressEntry, CMD-DeleteProgressEntry
    func recordProgress(_ familyId: String, _ draft: EntryDraft) async throws -> RecordResult
    /// Os objetivos cujo alvo o valor corrigido atingiu (`reachedGoalIds`).
    func updateEntry(_ familyId: String, entryId: String, value: Double, date: Day, note: String) async throws -> [String]
    func deleteEntry(_ familyId: String, entryId: String) async throws

    // QRY-GetHealthProfile, CMD-UpdateHealthProfile (RN-SAU-PROGRESSO-011). Dependent: `dependent-no-health-profile`.
    func healthProfile(_ familyId: String, memberId: String) async throws -> HealthProfile
    func updateHealthProfile(_ familyId: String, memberId: String, _ change: HealthProfileChange) async throws

    // CMD-RecordBodyAssessment, CMD-DeleteBodyAssessment
    func recordAssessment(_ familyId: String, _ draft: AssessmentDraft) async throws -> AssessmentRecorded
    func deleteAssessment(_ familyId: String, assessmentId: String) async throws
}
