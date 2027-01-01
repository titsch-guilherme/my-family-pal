import Foundation

// Contratos de treinos e exercícios do servico-saude (`codigo/contratos/health`, v1), escritos à mão a partir dos
// schemas até a geração (ADR-0018). Enums ficam como String aberta: o servidor pode ganhar valores novos.

public enum HealthWorkoutsContracts {
    private static func q(_ name: String) -> String { ContractPath.query(.health, name) }
    private static func c(_ name: String) -> String { ContractPath.command(.health, name) }

    public static let searchExercisesPath = q("SearchExercises")
    public static let getExercisePath = q("GetExercise")
    public static let getExerciseHistoryPath = q("GetExerciseHistory")
    public static let getWorkoutSessionSummaryPath = q("GetWorkoutSessionSummary")
    public static let listWorkoutsPath = q("ListWorkouts")
    public static let getWorkoutPath = q("GetWorkout")
    public static let getWorkoutPlanPath = q("GetWorkoutPlan")
    public static let getHomeHealthSummaryPath = q("GetHomeHealthSummary")
    public static let getTrainingDefaultsPath = q("GetTrainingDefaults")
    public static let createCustomExercisePath = c("CreateCustomExercise")
    public static let updateCustomExercisePath = c("UpdateCustomExercise")
    public static let deleteCustomExercisePath = c("DeleteCustomExercise")
    public static let setExerciseVideoPath = c("SetExerciseVideo")
    public static let createWorkoutPath = c("CreateWorkout")
    public static let updateWorkoutPath = c("UpdateWorkout")
    public static let deleteWorkoutPath = c("DeleteWorkout")
    public static let setTrainingDefaultsPath = c("SetTrainingDefaults")
    public static let setWorkoutPlanPath = c("SetWorkoutPlan")
    public static let copyWorkoutPath = c("CopyWorkout")
    public static let listWorkoutPlansPath = q("ListWorkoutPlans")
    public static let removeWorkoutFromPlanPath = c("RemoveWorkoutFromPlan")
    public static let archiveWorkoutPlanPath = c("ArchiveWorkoutPlan")
    public static let chooseWorkoutPlanPath = c("ChooseWorkoutPlan")
    public static let deleteWorkoutPlanPath = c("DeleteWorkoutPlan")
    public static let finishWorkoutSessionPath = c("FinishWorkoutSession")
    public static let discardWorkoutSessionPath = c("DiscardWorkoutSession")
    public static let logWorkoutSessionPath = c("LogWorkoutSession")
    public static let updateWorkoutFromSessionPath = c("UpdateWorkoutFromSession")
}

/// Resultado de `QRY-GetTrainingDefaults` (`updatedAt` nulo: os padrões do app).
public struct TrainingDefaultsDTO: Codable, Equatable, Sendable {
    public let sets: Int
    public let reps: Int
    public let durationSeconds: Int
    public let restSeconds: Int
    public let updatedAt: String?
}

/// Corpo de `CMD-SetTrainingDefaults`: os quatro valores juntos.
public struct SetTrainingDefaultsRequest: Codable, Equatable, Sendable {
    public let familyId: String
    public let memberId: String
    public let sets: Int
    public let reps: Int
    public let durationSeconds: Int
    public let restSeconds: Int
    public init(familyId: String, memberId: String, sets: Int, reps: Int, durationSeconds: Int, restSeconds: Int) {
        self.familyId = familyId; self.memberId = memberId; self.sets = sets; self.reps = reps
        self.durationSeconds = durationSeconds; self.restSeconds = restSeconds
    }
}

/// Item de `QRY-SearchExercises`.
public struct ExerciseListItemDTO: Codable, Equatable, Sendable {
    public let exerciseId: String
    /// `base` | `family`
    public let origin: String
    public let name: String
    public let primaryMuscles: [String]
    public let equipment: String
    public let logType: String
    public let lastUsedAt: String?
    /// Opcional (ADR-0076): a resposta de um serviço anterior não traz.
    public let secondaryMuscles: [String]?
    /// `countdown` | `stopwatch`, only by time (RN-SAU-EXERCICIO-010).
    public let timerMode: String?
}

public struct SearchExercisesResponse: Codable, Equatable, Sendable {
    public let items: [ExerciseListItemDTO]
    public let nextToken: String?
}

/// Resultado de `QRY-GetExercise`.
public struct ExerciseDTO: Codable, Equatable, Sendable {
    public let exerciseId: String
    public let origin: String
    public let name: String
    public let primaryMuscles: [String]
    public let secondaryMuscles: [String]
    public let equipment: String
    public let logType: String
    public let steps: [String]?
    public let illustration: String?
    /// `active` | `inactive`
    public let status: String
    public let createdBy: String?
    public let video: ExerciseVideoDTO?
}

/// The family's video of an exercise (RF-SAU-EXERCICIO-007).
public struct ExerciseVideoDTO: Codable, Equatable, Sendable {
    public let url: String
    public let addedBy: String
    public let addedAt: String
}

public struct HistorySetDTO: Codable, Equatable, Sendable {
    public let setIndex: Int
    public let reps: Int?
    public let durationSeconds: Int?
    public let distanceMeters: Double?
    public let loadKg: Double?
    public let completedAt: String?
    public init(setIndex: Int, reps: Int?, durationSeconds: Int?, distanceMeters: Double? = nil, loadKg: Double?, completedAt: String? = nil) {
        self.setIndex = setIndex; self.reps = reps; self.durationSeconds = durationSeconds; self.distanceMeters = distanceMeters
        self.loadKg = loadKg; self.completedAt = completedAt
    }
}

public struct ExerciseHistoryItemDTO: Codable, Equatable, Sendable {
    public let sessionId: String
    public let performedAt: String
    public let sets: [HistorySetDTO]
    public let estimatedOneRepMaxKg: Double?
    public let volumeKg: Double
    public let note: String?
    /// Nome do treino na época (extensão opcional do resultado).
    public let workoutName: String?
}

public struct ExerciseHistoryResponse: Codable, Equatable, Sendable {
    public let items: [ExerciseHistoryItemDTO]
    public let nextToken: String?
}

public struct WorkoutListItemDTO: Codable, Equatable, Sendable {
    public let workoutId: String
    public let name: String
    public let exerciseCount: Int
    public let estimatedMinutes: Int
    public let lastSessionAt: String?
    public let inActivePlan: Bool
}

public struct ListWorkoutsResponse: Codable, Equatable, Sendable {
    public let items: [WorkoutListItemDTO]
    public let nextToken: String?
}

public struct WorkoutSetTargetDTO: Codable, Equatable, Sendable {
    public let reps: Int?
    public let durationSeconds: Int?
    public let loadKg: Double?
    public init(reps: Int?, durationSeconds: Int?, loadKg: Double?) { self.reps = reps; self.durationSeconds = durationSeconds; self.loadKg = loadKg }
}

/// Exercício do treino no corpo de `CMD-CreateWorkout`/`CMD-UpdateWorkout`.
public struct WorkoutExerciseInputDTO: Codable, Equatable, Sendable {
    public let exerciseId: String
    public let sets: [WorkoutSetTargetDTO]
    public let restSeconds: Int?
    public let supersetGroup: Int?
    public let note: String?
    public init(exerciseId: String, sets: [WorkoutSetTargetDTO], restSeconds: Int?, supersetGroup: Int?, note: String? = nil) {
        self.exerciseId = exerciseId; self.sets = sets; self.restSeconds = restSeconds; self.supersetGroup = supersetGroup; self.note = note
    }
}

/// Exercício do treino no resultado de `QRY-GetWorkout`.
public struct WorkoutExerciseDTO: Codable, Equatable, Sendable {
    public let exerciseId: String
    public let sets: [WorkoutSetTargetDTO]
    public let restSeconds: Int
    public let supersetGroup: Int?
    public let note: String?
    public let exerciseName: String
    public let logType: String
    public let equipment: String
    /// `countdown` | `stopwatch`, only by time (RN-SAU-EXERCICIO-010).
    public let timerMode: String?
}

public struct WorkoutDTO: Codable, Equatable, Sendable {
    public let workoutId: String
    public let memberId: String
    public let name: String
    public let estimatedMinutes: Int
    /// `manual` | `calculated`
    public let estimatedMinutesSource: String
    public let exercises: [WorkoutExerciseDTO]
    public let copiedFrom: String?
    public let updatedAt: String
    /// Grows with each edit; absent in the answers of an older service (DIV-2349).
    public let version: Int?
}

public struct CreateWorkoutRequest: Codable, Equatable, Sendable {
    public let familyId: String
    public let memberId: String
    public let name: String
    public let estimatedMinutes: Int?
    public let exercises: [WorkoutExerciseInputDTO]
    /// Place in the active plan; absent, the workout is free.
    public let placement: PlanPlacementDTO?
    public init(familyId: String, memberId: String, name: String, estimatedMinutes: Int?, exercises: [WorkoutExerciseInputDTO],
                placement: PlanPlacementDTO? = nil) {
        self.familyId = familyId; self.memberId = memberId; self.name = name; self.estimatedMinutes = estimatedMinutes; self.exercises = exercises
        self.placement = placement
    }
}
/// `{"cycle":"end"}` or `{"weekday":"tue"}`.
public struct PlanPlacementDTO: Codable, Equatable, Sendable {
    public let cycle: String?
    public let weekday: String?
    public init(cycle: String? = nil, weekday: String? = nil) { self.cycle = cycle; self.weekday = weekday }
}
/// Exactly one of `position` (cycle, 0-based) and `weekday`.
public struct RemoveWorkoutFromPlanRequest: Codable, Equatable, Sendable {
    public let familyId: String
    public let planId: String
    public let position: Int?
    public let weekday: String?
    public init(familyId: String, planId: String, position: Int? = nil, weekday: String? = nil) {
        self.familyId = familyId; self.planId = planId; self.position = position; self.weekday = weekday
    }
}
public struct WorkoutPlanSummaryDTO: Codable, Equatable, Sendable {
    public struct Position: Codable, Equatable, Sendable {
        public let weekday: String?
        public let workoutId: String?
        public let workoutName: String?
        public let exerciseCount: Int?
    }
    public let planId: String
    public let memberId: String
    public let name: String
    /// `weekly` | `cycle`
    public let model: String
    public let days: Int
    public let workouts: Int
    public let rests: Int
    public let updatedAt: String
    public let positions: [Position]
}
public struct FreeWorkoutDTO: Codable, Equatable, Sendable {
    public let workoutId: String
    public let name: String
    public let exerciseCount: Int
    public let estimatedMinutes: Int
    public let lastSessionAt: String?
}
public struct ListWorkoutPlansResponse: Codable, Equatable, Sendable {
    public let active: WorkoutPlanSummaryDTO?
    public let saved: [WorkoutPlanSummaryDTO]
    public let freeWorkouts: [FreeWorkoutDTO]
}

public struct UpdateWorkoutRequest: Codable, Equatable, Sendable {
    public let familyId: String
    public let workoutId: String
    public let name: String
    public let estimatedMinutes: Int?
    public let exercises: [WorkoutExerciseInputDTO]
    public init(familyId: String, workoutId: String, name: String, estimatedMinutes: Int?, exercises: [WorkoutExerciseInputDTO]) {
        self.familyId = familyId; self.workoutId = workoutId; self.name = name; self.estimatedMinutes = estimatedMinutes; self.exercises = exercises
    }
}

public struct PlanDayDTO: Codable, Equatable, Sendable {
    public let weekday: String
    public let workoutId: String?
    public let time: String?
    public init(weekday: String, workoutId: String?, time: String?) { self.weekday = weekday; self.workoutId = workoutId; self.time = time }

    /// `workoutId` is required and `null` means a rest day: it is always written (the synthesized encoder would drop it;
    /// found by the contract test).
    public func encode(to encoder: any Encoder) throws {
        var c = encoder.container(keyedBy: CodingKeys.self)
        try c.encode(weekday, forKey: .weekday)
        try c.encode(workoutId, forKey: .workoutId)
        try c.encodeIfPresent(time, forKey: .time)
    }
}

public struct PlanCycleSlotDTO: Codable, Equatable, Sendable {
    public let workoutId: String?
    public init(workoutId: String?) { self.workoutId = workoutId }

    /// `workoutId` is required and `null` means rest: always written (see `PlanDayDTO`).
    public func encode(to encoder: any Encoder) throws {
        var c = encoder.container(keyedBy: CodingKeys.self)
        try c.encode(workoutId, forKey: .workoutId)
    }
}

public struct WorkoutPlanBodyDTO: Codable, Equatable, Sendable {
    public let name: String
    /// `weekly` | `cycle`
    public let model: String
    public let days: [PlanDayDTO]?
    public let cycle: [PlanCycleSlotDTO]?
    public init(name: String, model: String, days: [PlanDayDTO]?, cycle: [PlanCycleSlotDTO]?) {
        self.name = name; self.model = model; self.days = days; self.cycle = cycle
    }
}

public struct ActivePlanDTO: Codable, Equatable, Sendable {
    public let planId: String
    public let name: String
    public let model: String
    public let days: [PlanDayDTO]?
    public let cycle: [PlanCycleSlotDTO]?
    /// Who built the plan: a member id, or "Equipe My Family Pal". Missing from a service older than PR 801.
    public let createdBy: String?
}

public struct PlanNextDTO: Codable, Equatable, Sendable {
    public let position: Int?
    public let weekday: String?
    public let workoutId: String
    public let workoutName: String
    public let restSuggestedBefore: Int?
}

public struct InactivePlanDTO: Codable, Equatable, Sendable {
    public let planId: String
    public let name: String
    public let model: String
}

public struct GetWorkoutPlanResponse: Codable, Equatable, Sendable {
    public let active: ActivePlanDTO?
    public let next: PlanNextDTO?
    public let inactivePlans: [InactivePlanDTO]
}

public struct SetWorkoutPlanRequest: Codable, Equatable, Sendable {
    public let familyId: String
    public let memberId: String
    public let planId: String?
    public let plan: WorkoutPlanBodyDTO
    public init(familyId: String, memberId: String, planId: String?, plan: WorkoutPlanBodyDTO) {
        self.familyId = familyId; self.memberId = memberId; self.planId = planId; self.plan = plan
    }
}

public struct CopyWorkoutRequest: Codable, Equatable, Sendable {
    public let familyId: String
    /// `workout` | `plan`
    public let scope: String
    public let sourceId: String
    public let targetMemberId: String
    public init(familyId: String, scope: String, sourceId: String, targetMemberId: String) {
        self.familyId = familyId; self.scope = scope; self.sourceId = sourceId; self.targetMemberId = targetMemberId
    }
}

/// `CommandAccepted` do CopyWorkout (DEC-050): `aggregateId` é a cópia (treino ou plano) e `result` traz os treinos
/// criados e o plano novo, quando a cópia é do plano.
public struct CopyWorkoutAccepted: Codable, Equatable, Sendable {
    public let commandId: String
    public let status: String
    public let aggregateId: String
    public let result: CopyWorkoutResultDTO
    public init(commandId: String, status: String, aggregateId: String, result: CopyWorkoutResultDTO) {
        self.commandId = commandId; self.status = status; self.aggregateId = aggregateId; self.result = result
    }
}

/// `CommandAccepted` do FinishWorkoutSession: o `x-result` do contrato traz o resumo e, para o app, o próximo treino do
/// plano (`nextWorkoutId`) e o treino criado com `saveAsNewWorkoutName` (`createdWorkoutId`); os dois podem ser nulos.
public struct FinishWorkoutSessionAccepted: Codable, Equatable, Sendable {
    public let commandId: String
    public let status: String
    public let result: FinishWorkoutSessionResultDTO?
    public init(commandId: String, status: String, result: FinishWorkoutSessionResultDTO?) {
        self.commandId = commandId; self.status = status; self.result = result
    }
}

public struct FinishWorkoutSessionResultDTO: Codable, Equatable, Sendable {
    public let nextWorkoutId: String?
    public let createdWorkoutId: String?
    /// `false`: the workout changed after the session started, and what was asked was not taken to it. Absent in an older service.
    public let workoutUpdated: Bool?
    public init(nextWorkoutId: String?, createdWorkoutId: String?, workoutUpdated: Bool? = nil) {
        self.nextWorkoutId = nextWorkoutId; self.createdWorkoutId = createdWorkoutId; self.workoutUpdated = workoutUpdated
    }
}

public struct CopyWorkoutResultDTO: Codable, Equatable, Sendable {
    public let workoutIds: [String]
    public let planId: String?
    public init(workoutIds: [String], planId: String?) { self.workoutIds = workoutIds; self.planId = planId }
}

public struct CreateCustomExerciseRequest: Codable, Equatable, Sendable {
    public let familyId: String
    public let name: String
    public let primaryMuscles: [String]
    public let secondaryMuscles: [String]
    public let equipment: String
    public let logType: String
    /// `countdown` | `stopwatch`, only by time (RN-SAU-EXERCICIO-010).
    public let timerMode: String?
    public let duplicatedFrom: String?
    public init(familyId: String, name: String, primaryMuscles: [String], secondaryMuscles: [String], equipment: String, logType: String, timerMode: String?, duplicatedFrom: String?) {
        self.familyId = familyId; self.name = name; self.primaryMuscles = primaryMuscles; self.secondaryMuscles = secondaryMuscles
        self.equipment = equipment; self.logType = logType; self.timerMode = timerMode; self.duplicatedFrom = duplicatedFrom
    }
}

public struct UpdateCustomExerciseRequest: Codable, Equatable, Sendable {
    public let familyId: String
    public let exerciseId: String
    public let name: String?
    public let primaryMuscles: [String]?
    public let secondaryMuscles: [String]?
    public let equipment: String?
    public let logType: String?
    /// `countdown` | `stopwatch`, only by time (RN-SAU-EXERCICIO-010); left out, the exercise keeps the one it has.
    public let timerMode: String?
    public init(familyId: String, exerciseId: String, name: String?, primaryMuscles: [String]?, secondaryMuscles: [String]?, equipment: String?, logType: String?,
                timerMode: String?) {
        self.familyId = familyId; self.exerciseId = exerciseId; self.name = name; self.primaryMuscles = primaryMuscles
        self.secondaryMuscles = secondaryMuscles; self.equipment = equipment; self.logType = logType; self.timerMode = timerMode
    }
}

/// `url` nil takes the video away, and the contract wants the `null` written.
public struct SetExerciseVideoRequest: Encodable, Equatable, Sendable {
    public let familyId: String
    public let exerciseId: String
    public let url: String?
    public init(familyId: String, exerciseId: String, url: String?) { self.familyId = familyId; self.exerciseId = exerciseId; self.url = url }

    private enum CodingKeys: String, CodingKey { case familyId, exerciseId, url }
    public func encode(to encoder: Encoder) throws {
        var c = encoder.container(keyedBy: CodingKeys.self)
        try c.encode(familyId, forKey: .familyId)
        try c.encode(exerciseId, forKey: .exerciseId)
        try c.encode(url, forKey: .url)
    }
}

public struct FinishSessionExerciseDTO: Codable, Equatable, Sendable {
    public let exerciseId: String
    public let exerciseName: String?
    public let sets: [HistorySetDTO]
    public let restSeconds: Int?
    public let supersetGroup: Int?
    public let note: String?
    public let skipped: Bool?
    /// Exercício do treino que este substituiu só hoje; `.some(nil)` vai como `null`, o acrescentado hoje. `nil` não vai, e o
    /// serviço deduz pela ordem (DIV-166).
    public let replacesExerciseId: String??
    /// Trocado depois de ter séries feitas: vai só com elas, e quem tomou o lugar dele vem depois. Sem o campo, não.
    public let replaced: Bool?
    public init(exerciseId: String, exerciseName: String?, sets: [HistorySetDTO], restSeconds: Int?, supersetGroup: Int?, note: String?, skipped: Bool?,
                replacesExerciseId: String?? = nil, replaced: Bool? = nil) {
        self.exerciseId = exerciseId; self.exerciseName = exerciseName; self.sets = sets; self.restSeconds = restSeconds
        self.supersetGroup = supersetGroup; self.note = note; self.skipped = skipped
        self.replacesExerciseId = replacesExerciseId; self.replaced = replaced
    }
}

public struct FinishWorkoutSessionRequest: Codable, Equatable, Sendable {
    public let familyId: String
    public let memberId: String
    public let sessionId: String
    public let workoutId: String?
    public let startedAt: String
    public let finishedAt: String
    public let exercises: [FinishSessionExerciseDTO]
    public let note: String?
    public let updateWorkout: Bool?
    public let useTodayLoadsAsTargets: Bool?
    public let saveAsNewWorkoutName: String?
    public let recordedBy: String?
    /// Tempo total em pausa (RN-SAU-EXECUCAO-014); fica de fora sem pausa.
    public let pausedSeconds: Int?
    /// `version` of the workout the session copied. An older service refuses the field: it goes only when `GetWorkout` gave it.
    public let workoutVersion: Int?
    public init(familyId: String, memberId: String, sessionId: String, workoutId: String?, startedAt: String, finishedAt: String,
                exercises: [FinishSessionExerciseDTO], note: String?, updateWorkout: Bool?, useTodayLoadsAsTargets: Bool?,
                saveAsNewWorkoutName: String?, recordedBy: String?, pausedSeconds: Int? = nil, workoutVersion: Int? = nil) {
        self.pausedSeconds = pausedSeconds; self.workoutVersion = workoutVersion
        self.familyId = familyId; self.memberId = memberId; self.sessionId = sessionId; self.workoutId = workoutId
        self.startedAt = startedAt; self.finishedAt = finishedAt; self.exercises = exercises; self.note = note
        self.updateWorkout = updateWorkout; self.useTodayLoadsAsTargets = useTodayLoadsAsTargets
        self.saveAsNewWorkoutName = saveAsNewWorkoutName; self.recordedBy = recordedBy
    }

    private enum CodingKeys: String, CodingKey {
        case familyId, memberId, sessionId, workoutId, startedAt, finishedAt, exercises, note, updateWorkout, useTodayLoadsAsTargets
        case saveAsNewWorkoutName, recordedBy, pausedSeconds, workoutVersion
    }

    /// `workoutId` is required by the contract and is `null` for a free workout: it is never left out (found by the
    /// shared fixture of cr01 SAU-017). The other optionals are left out when absent.
    public func encode(to encoder: Encoder) throws {
        var c = encoder.container(keyedBy: CodingKeys.self)
        try c.encode(familyId, forKey: .familyId); try c.encode(memberId, forKey: .memberId); try c.encode(sessionId, forKey: .sessionId)
        try c.encode(workoutId, forKey: .workoutId)
        try c.encode(startedAt, forKey: .startedAt); try c.encode(finishedAt, forKey: .finishedAt); try c.encode(exercises, forKey: .exercises)
        try c.encodeIfPresent(note, forKey: .note); try c.encodeIfPresent(updateWorkout, forKey: .updateWorkout)
        try c.encodeIfPresent(useTodayLoadsAsTargets, forKey: .useTodayLoadsAsTargets)
        try c.encodeIfPresent(saveAsNewWorkoutName, forKey: .saveAsNewWorkoutName); try c.encodeIfPresent(recordedBy, forKey: .recordedBy)
        try c.encodeIfPresent(pausedSeconds, forKey: .pausedSeconds)
        try c.encodeIfPresent(workoutVersion, forKey: .workoutVersion)
    }
}

/// Body of `CMD-LogWorkoutSession`: the quick log, without sets (RF-SAU-TREINO-007 C04).
public struct LogWorkoutSessionRequest: Codable, Equatable, Sendable {
    public let familyId: String
    public let memberId: String
    public let sessionId: String
    public let workoutId: String
    public let performedAt: String
    public let durationMinutes: Int?
    public init(familyId: String, memberId: String, sessionId: String, workoutId: String, performedAt: String, durationMinutes: Int?) {
        self.familyId = familyId; self.memberId = memberId; self.sessionId = sessionId; self.workoutId = workoutId
        self.performedAt = performedAt; self.durationMinutes = durationMinutes
    }
}

/// Resultado de `QRY-GetWorkoutSessionSummary`: um treino já salvo (RF-SAU-EXECUCAO-017). `workoutChanges` falta quando não
/// há o que levar para o treino, ou quando ele mudou depois da sessão.
public struct WorkoutSessionSummaryResponse: Codable, Equatable, Sendable {
    public struct Record: Codable, Equatable, Sendable {
        public let exerciseId: String
        public let kind: String
    }
    public struct Changes: Codable, Equatable, Sendable {
        public struct Swap: Codable, Equatable, Sendable { public let from: String; public let to: String }
        public struct Rest: Codable, Equatable, Sendable { public let exerciseName: String; public let restSeconds: Int }
        public struct SetCount: Codable, Equatable, Sendable { public let exerciseName: String; public let setCount: Int }
        public let swaps: [Swap]
        public let rests: [Rest]
        public let supersets: [[String]]
        /// The four below are absent from an answer older than them (SAU-P-44).
        public let added: [String]?
        public let setCounts: [SetCount]?
        public let supersetsUndone: [[String]]?
        public let reordered: Bool?
        public let other: Bool
        public let loadsDiffer: Bool
    }
    public let sessionId: String
    public let memberId: String
    public let workoutName: String?
    public let performedAt: String
    public let durationMinutes: Int
    public let setCount: Int
    public let volumeKg: Double
    public let musclesPrimary: [String]
    public let musclesSecondary: [String]
    public let records: [Record]
    public let exercises: [FinishSessionExerciseDTO]
    public let workoutChanges: Changes?
    public let canSaveAsWorkout: Bool?
    public let note: String?
}

/// Corpo de `CMD-UpdateWorkoutFromSession`: só vão as opções marcadas.
public struct UpdateWorkoutFromSessionRequest: Codable, Equatable, Sendable {
    public let familyId: String
    public let sessionId: String
    public let updateWorkout: Bool?
    public let useTodayLoadsAsTargets: Bool?
    public let saveAsNewWorkoutName: String?
    public init(familyId: String, sessionId: String, updateWorkout: Bool?, useTodayLoadsAsTargets: Bool?, saveAsNewWorkoutName: String?) {
        self.familyId = familyId; self.sessionId = sessionId; self.updateWorkout = updateWorkout
        self.useTodayLoadsAsTargets = useTodayLoadsAsTargets; self.saveAsNewWorkoutName = saveAsNewWorkoutName
    }
}
