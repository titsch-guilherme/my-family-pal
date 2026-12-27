import Foundation
import Observation

/// Resumo de um treino já salvo, aberto pelo assistente (RF-SAU-EXECUCAO-017): só leitura, com o que ainda dá para levar
/// para o treino (RN-SAU-EXECUCAO-018).
@Observable @MainActor
public final class SavedSummaryModel {
    public struct Content: Equatable, Sendable {
        public var saved: SavedSession
        public let viewerName: String
    }
    public enum Notice: Equatable, Sendable { case updated, workoutChanged, failed }

    public private(set) var state: Load<Content> = .loading
    // Desmarcadas ao abrir (RN-SAU-EXECUCAO-006).
    public var updateWorkout = false
    public var useTodayLoads = false
    public var saveAsNew = false
    public var newWorkoutName = ""
    public private(set) var busy = false
    /// As opções saíram: já levadas, ou o treino mudou depois da sessão.
    public private(set) var settled = false
    public var notice: Notice?
    public let sessionId: String
    public let useCases: WorkoutsUseCases
    public let flow: WorkoutsFlow
    /// O último pedido, para repetir com a mesma chave o que falhou sem resposta (C07).
    @ObservationIgnored private var attempt: (options: SaveOptions, key: String)?

    public init(sessionId: String, useCases: WorkoutsUseCases, flow: WorkoutsFlow) {
        self.sessionId = sessionId; self.useCases = useCases; self.flow = flow
        newWorkoutName = flow.freeWorkoutName
    }

    public func load() async {
        if state.value == nil { state = .loading }
        do {
            let saved = try await useCases.gateway.savedSession(id: sessionId)
            let viewer = try? await useCases.gateway.viewer().memberId
            let name = (try? await useCases.gateway.members())?.first { $0.id == viewer }?.name ?? ""
            state = .ready(Content(saved: saved, viewerName: name))
        } catch { state = .failed(asWorkoutsError(error)) }
    }

    private var saved: SavedSession? { state.value?.saved }
    public var offersUpdate: Bool { saved?.changes?.structure == true }
    public var offersLoads: Bool { saved?.changes?.loadsDiffer == true }
    public var offersNewWorkout: Bool { saved?.canSaveAsWorkout == true }
    /// Há o que levar (C05, C06): sem isso, nem o cartão nem o botão aparecem.
    public var offered: Bool { !settled && (offersUpdate || offersLoads || offersNewWorkout) }

    private var typedName: String { newWorkoutName.trimmingCharacters(in: .whitespacesAndNewlines) }
    /// "Atualizar treino" só liga com uma opção marcada (C04); o treino novo precisa de nome.
    public var canTake: Bool {
        guard offered, !busy else { return false }
        return offersNewWorkout ? saveAsNew && !typedName.isEmpty : offersUpdate && updateWorkout || offersLoads && useTodayLoads
    }

    public func take() async {
        guard canTake else { return }
        let options = offersNewWorkout ? SaveOptions(newWorkoutName: String(typedName.prefix(60)))
            : SaveOptions(updateWorkout: offersUpdate && updateWorkout, useTodayLoads: offersLoads && useTodayLoads)
        let key = attempt?.options == options ? attempt?.key ?? useCases.ids.uuid() : useCases.ids.uuid()
        attempt = (options, key)
        busy = true; notice = nil
        defer { busy = false }
        do {
            let result = try await useCases.gateway.takeToWorkout(sessionId: sessionId, options: options, key: key)
            settled = true
            if result == .updated { flow.changedByService = useCases.now }
            // Levada a troca, o exercício de hoje já é o do treino.
            if result == .updated, options.updateWorkout, var c = state.value { c.saved = c.saved.withoutSwaps(); state = .ready(c) }
            notice = result == .updated ? .updated : .workoutChanged
        } catch { notice = .failed }
    }
}
