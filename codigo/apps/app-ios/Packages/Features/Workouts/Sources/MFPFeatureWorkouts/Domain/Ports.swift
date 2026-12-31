import Foundation

/// Erro de uma chamada ao serviço de saúde.
public struct WorkoutsError: Error, Equatable, Sendable {
    public enum Kind: Sendable, Equatable { case validation, forbidden, notFound, conflict, network }
    public let kind: Kind
    public let code: String?
    public init(_ kind: Kind, _ code: String? = nil) { self.kind = kind; self.code = code }

    /// DeleteCustomExercise: some workout has nothing but this exercise (RF-SAU-EXERCICIO-004 C04).
    public static let onlyExerciseOfWorkout = "exercise-is-only-exercise-of-workout"
}

/// Item de "Meus treinos" (QRY-ListWorkouts).
public struct WorkoutSummary: Sendable, Equatable, Identifiable {
    public let id: String
    public let name: String
    public let exerciseCount: Int
    public let estimatedMinutes: Int
    public let lastSessionAt: Date?
    public let inActivePlan: Bool
    public let focus: [MuscleRegion]
    public init(id: String, name: String, exerciseCount: Int, estimatedMinutes: Int, lastSessionAt: Date?, inActivePlan: Bool, focus: [MuscleRegion]) {
        self.id = id; self.name = name; self.exerciseCount = exerciseCount; self.estimatedMinutes = estimatedMinutes
        self.lastSessionAt = lastSessionAt; self.inActivePlan = inActivePlan; self.focus = focus
    }
}

/// Sessão em andamento de outro aparelho ou desta (resumo para "Treino em andamento").
public struct OngoingSession: Sendable, Equatable {
    public let sessionId: String
    public let workoutName: String
    public let exerciseIndex: Int
    public let exerciseCount: Int
    public let startedAt: Date
}

/// Opções do salvamento (RN-SAU-EXECUCAO-006): atualizar o treino com as mudanças de hoje, usar as cargas de hoje como
/// alvo, ou (sessão livre) salvar como treino novo.
public struct SaveOptions: Sendable, Equatable, Codable {
    public var updateWorkout: Bool
    public var useTodayLoads: Bool
    public var newWorkoutName: String?
    public init(updateWorkout: Bool = false, useTodayLoads: Bool = false, newWorkoutName: String? = nil) {
        self.updateWorkout = updateWorkout; self.useTodayLoads = useTodayLoads; self.newWorkoutName = newWorkoutName
    }
}

/// Porta de saída para o servico-saude (contratos `codigo/contratos/health`).
public protocol WorkoutsGateway: Sendable {
    func viewer() async throws -> Viewer
    /// The person left the account: what the gateway keeps of them leaves too.
    func signedOut() async
    func members() async throws -> [HealthMember]
    // Biblioteca
    func exercises() async throws -> [Exercise]
    func recentExerciseIds(memberId: String) async throws -> [String]
    func createCustomExercise(_ e: Exercise) async throws -> Exercise
    func updateCustomExercise(_ e: Exercise) async throws
    func deleteCustomExercise(id: String) async throws
    /// Who created the exercise and its video (RF-SAU-EXERCICIO-004, -007).
    func familySide(exerciseId: String) async throws -> ExerciseFamilySide
    /// Keeps `url` as the family's video, or takes it away (nil); answers what the exercise is left with.
    func setVideo(exerciseId: String, url: String?) async throws -> ExerciseVideo?
    /// Quantos treinos da família usam o exercício ("Ele sai de 2 treinos").
    func workoutsUsing(exerciseId: String) async throws -> Int
    func history(memberId: String, exerciseId: String) async throws -> [ExerciseHistoryEntry]
    // Treinos e plano
    func workouts(memberId: String) async throws -> [Workout]
    /// Cria ou altera; devolve o id do treino (o do serviço, quando cria: DEC-050) e a versão em que ele ficou.
    @discardableResult func saveWorkout(_ w: Workout) async throws -> SavedWorkout
    /// A new workout in its `placement` of the active plan; without one, or without an active plan, it is free
    /// (RN-SAU-TREINO-017). Returns the service's id.
    @discardableResult func createWorkout(_ w: Workout, placement: PlanPlacement?) async throws -> String
    func deleteWorkout(id: String) async throws
    func plan(memberId: String) async throws -> WorkoutPlan?
    /// Os padrões de série do membro; quem não escolheu recebe os do app (RF-SAU-TREINO-019).
    func trainingDefaults(memberId: String) async throws -> TrainingDefaults
    /// Devolve o id do plano que o serviço guardou (DEC-050).
    @discardableResult func savePlan(_ p: WorkoutPlan) async throws -> String
    /// A new plan, which becomes the active one; the one active before goes to the saved ones.
    @discardableResult func createPlan(_ p: WorkoutPlan) async throws -> String
    /// Takes the workout of a day out of the active plan: the position of the cycle, or the weekday from Monday (RF-SAU-TREINO-017).
    func removeFromPlan(_ p: WorkoutPlan, position: Int) async throws
    /// The active plan, the family's saved plans and the free workouts of the member (RF-SAU-TREINO-018).
    func plans(memberId: String) async throws -> PlanShelf
    /// The active plan goes to the saved ones.
    func archivePlan(id: String) async throws
    /// A saved plan becomes the member's active one: their own as it was, someone else's as an independent copy.
    func choosePlan(id: String, memberId: String) async throws
    /// Deletes a saved plan; its workouts stay.
    func deletePlan(id: String) async throws
    @discardableResult func copyPlan(_ planId: String, to memberId: String) async throws -> WorkoutCopy
    @discardableResult func copyWorkout(_ workoutId: String, to memberId: String) async throws -> WorkoutCopy
    // Sessões
    /// Idempotente por sessão: reenvio sem rede e retomada não duplicam (RN-SAU-EXECUCAO-010). Devolve o próximo treino
    /// do plano e o treino criado com "salvar como novo", como o serviço respondeu.
    @discardableResult func finishSession(_ s: WorkoutSession, options: SaveOptions) async throws -> SessionFinish
    func discardSession(id: String) async throws
    /// A workout done without the guided session (RF-SAU-TREINO-007 C04); the plan moves on by itself.
    func logSession(_ log: QuickLog) async throws
    /// O resumo de um treino já salvo (RF-SAU-EXECUCAO-017).
    func savedSession(id: String) async throws -> SavedSession
    /// Leva para o treino as mudanças de uma sessão salva; `key` é a mesma ao repetir um pedido que falhou.
    func takeToWorkout(sessionId: String, options: SaveOptions, key: String) async throws -> SavedTake
}

/// Resposta do FinishWorkoutSession: `nextWorkoutId` nulo sem plano ativo; `createdWorkoutId` só com "salvar como novo".
public struct SessionFinish: Sendable, Equatable {
    public let nextWorkoutId: String?
    public let createdWorkoutId: String?
    /// Whether the workout took what was asked with the session; nil when the service did not say.
    public let workoutUpdated: Bool?
    public init(nextWorkoutId: String? = nil, createdWorkoutId: String? = nil, workoutUpdated: Bool? = nil) {
        self.nextWorkoutId = nextWorkoutId; self.createdWorkoutId = createdWorkoutId; self.workoutUpdated = workoutUpdated
    }
}

/// A sessão em andamento vive no aparelho (RN-SAU-EXECUCAO-010, ADR-0038): guardada a cada série e reaberta no mesmo
/// ponto; sessões salvas sem rede esperam aqui para envio.
public protocol SessionStore: Sendable {
    func load(memberId: String) async -> WorkoutSession?
    /// Todas as sessões em andamento neste aparelho.
    func open() async -> [WorkoutSession]
    func save(_ s: WorkoutSession) async
    func clear(memberId: String) async
    func pendingUploads() async -> [WorkoutSession]
    func enqueueUpload(_ s: WorkoutSession) async
    func removeUpload(id: String) async
    /// The workout of a session saved without network kept its own version: the person is told in the next visit to Treinos,
    /// also with the app closed in between (RF-SAU-EXECUCAO-008 C07). One notice per account.
    func leaveNotUpdatedNotice(user: String?) async
    /// Whether there was a notice for the account; it is given once.
    func takeNotUpdatedNotice(user: String?) async -> Bool
}

/// Avisos fora do app (ADR-0039): Live Activity (iOS) e aviso local do fim do descanso; som dos últimos 3 s.
public protocol RestAlerts: Sendable {
    /// Permissão de notificação (pedida na primeira sessão guiada, nunca antes).
    func notificationsDecided() async -> Bool
    func requestNotifications() async -> Bool
    /// "Agora não": a pergunta não volta (só o ajuste muda isso depois).
    func declineNotifications() async
    /// "Som do fim do descanso", no menu da execução: guardado no aparelho; desligado, só vibra (RN-SAU-EXECUCAO-013).
    func soundOn() async -> Bool
    func setSound(_ on: Bool) async
    func sessionChanged(_ s: WorkoutSession, language: AppLanguage) async
    func sessionEnded() async
}

/// O que a cópia criou (CopyWorkout, DEC-050): os treinos novos e o plano novo, quando a cópia é do plano.
public struct WorkoutCopy: Sendable, Equatable {
    public let workoutIds: [String]
    public let planId: String?
    public init(workoutIds: [String], planId: String?) { self.workoutIds = workoutIds; self.planId = planId }
}

public extension WorkoutsGateway {
    func signedOut() async {}
}
