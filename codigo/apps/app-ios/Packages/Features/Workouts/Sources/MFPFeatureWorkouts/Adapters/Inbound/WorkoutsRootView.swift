import MFPDesignSystem
import SwiftUI

/// Raiz de Saúde → Treinos: plano (com o seletor de seção do destino), biblioteca, exercício, execução e resumo.
/// `onDepthChange` avisa o app quando sai da tela raiz (a TabBar some nas telas de detalhe, RN-APP-NAV-006).
public struct WorkoutsRootView: View {
    let useCases: WorkoutsUseCases
    let sectionNav: AnyView
    let sessionBar: SessionBarModel?
    let onDepthChange: (Bool) -> Void
    /// The Home asked for the workout in progress; `onResumed` says it was opened.
    let resuming: Bool
    let onResumed: () -> Void
    /// Toque no destino atual (RF-APP-NAV-003 C03): numa tela interna, volta à raiz da seção.
    @Environment(\.mfpReselections) private var reselections
    @State private var flow: WorkoutsFlow
    @State private var training: TrainingModel
    @State private var session: SessionModel
    @State private var library: LibraryModel?
    @State private var exercise: ExerciseModel?
    @State private var summary: SummaryModel?
    @State private var plans: PlansModel?
    @State private var savedSummary: SavedSummaryModel?
    /// O treino salvo que o app pediu para mostrar ("Abrir resumo" do assistente).
    let savedSession: String?
    let onSavedSessionClosed: (_ back: Bool) -> Void

    /// `onSavedSessionClosed`: o resumo pedido saiu da tela; `back` diz que foi por "Voltar".
    public init(useCases: WorkoutsUseCases, flow: WorkoutsFlow = WorkoutsFlow(), sectionNav: AnyView, sessionBar: SessionBarModel? = nil,
                savedSession: String? = nil, onSavedSessionClosed: @escaping (_ back: Bool) -> Void = { _ in }, onDepthChange: @escaping (Bool) -> Void = { _ in },
                resuming: Bool = false, onResumed: @escaping () -> Void = {}) {
        self.useCases = useCases; self.sectionNav = sectionNav; self.sessionBar = sessionBar; self.onDepthChange = onDepthChange
        self.savedSession = savedSession; self.onSavedSessionClosed = onSavedSessionClosed
        self.resuming = resuming; self.onResumed = onResumed
        flow.freeWorkoutName = T.workoutsFreeWorkout
        flow.language = Fmt.language
        _flow = State(initialValue: flow)
        _training = State(initialValue: TrainingModel(useCases: useCases, flow: flow))
        _session = State(initialValue: SessionModel(useCases: useCases, flow: flow))
    }

    public var body: some View {
        // The container is always there: on an empty view (the model of the screen comes in `prepare`) `onAppear` is lost when
        // the section opens straight on an inner screen, and the screen stays blank (DIV-1300).
        ZStack { screen }
            .onChange(of: flow.stack) { old, stack in
                onDepthChange(!stack.isEmpty); prepare()
                if let savedSession, old.contains(.savedSummary(savedSession)), !stack.contains(.savedSummary(savedSession)) { onSavedSessionClosed(false) }
            }
            .onChange(of: savedSession) { _, _ in openSaved() }
            .onChange(of: reselections) { _, _ in if !flow.stack.isEmpty { flow.reset() } }
            .onAppear { openSaved(); prepare(); onDepthChange(!flow.stack.isEmpty) }
            .task { await training.followOngoing() }
            // "Voltar ao treino" of the Home (RF-INI-PAINEL-004 C02).
            .task(id: resuming) {
                guard resuming else { return }
                await training.resumeOwn()
                onResumed()
            }
            // "Continuar" on the card of the main screens (RF-SAU-EXECUCAO-015 C01).
            .onChange(of: sessionBar?.requested, initial: true) { _, requested in
                guard let requested else { return }
                sessionBar?.requested = nil
                flow.goOn(with: requested)
            }
    }

    private func openSaved() {
        guard let savedSession, !flow.stack.contains(.savedSummary(savedSession)) else { return }
        flow.stack.removeAll { if case .savedSummary = $0 { true } else { false } }
        flow.push(.savedSummary(savedSession))
    }

    /// Modelos das telas empilhadas, criados ao entrar.
    private func prepare() {
        switch flow.screen {
        case .library(let p): if library?.purpose != p { library = LibraryModel(purpose: p, useCases: useCases, flow: flow) }
        case .exercise(let id), .history(let id): if exercise?.exerciseId != id { exercise = ExerciseModel(exerciseId: id, useCases: useCases, flow: flow) }
        case .summary: if summary == nil { summary = SummaryModel(useCases: useCases, flow: flow) }
        case .plan:
            summary = nil; savedSummary = nil; plans = nil
            // Each "Novo treino" starts without anything chosen.
            if case .newWorkout? = library?.purpose { library = nil }
            Task { await training.refresh() }
        case .plans: if plans == nil { plans = PlansModel(training: training) }
        case .session: summary = nil
        case .savedSummary(let id): if savedSummary?.sessionId != id { savedSummary = SavedSummaryModel(sessionId: id, useCases: useCases, flow: flow) }
        case .editWorkout: break
        }
    }

    @ViewBuilder private var screen: some View {
        switch flow.screen {
        case .plan:
            TrainingView(model: training, sectionNav: sectionNav, onOpenLibrary: { flow.push(.library($0)) })
        case .library:
            if let library {
                LibraryView(model: library, training: training, onBack: { flow.pop() }, onOpen: { flow.push(.exercise($0)) }) {
                    if case .addToSession = library.purpose {
                        Task {
                            for e in await library.selectedExercises { await session.add(e) }
                            library.selected = []
                            flow.pop()
                        }
                    } else {
                        flow.pop()
                    }
                }
                .id(ObjectIdentifier(library)) // a new model is a new screen, which loads it (DIV-1304)
            }
        case .exercise:
            if let exercise {
                ExerciseView(model: exercise, history: false, addLabel: addLabel, onBack: { flow.pop() },
                             onHistory: { flow.push(.history(exercise.exerciseId)) }, onAdd: { addFromDetail(exercise.exerciseId) },
                             onChanged: { library?.changed($0) }, onCreated: { created($0, from: exercise.exerciseId) },
                             onDeleted: { deleted(exercise.exerciseId) })
                    .id(ObjectIdentifier(exercise))
            }
        case .history:
            if let exercise { ExerciseView(model: exercise, history: true, onBack: { flow.pop() }).id(ObjectIdentifier(exercise)) }
        case .session:
            SessionView(model: session, onExit: { flow.reset() }, onLibrary: { flow.push(.library($0)) },
                        onHistory: { flow.push(.history($0)) }, onDiscarded: { flow.reset() },
                        onDetail: { flow.push(.exercise($0)) })
        case .summary:
            if let summary { SummaryView(model: summary, onSaved: {}, onDiscarded: {}) }
        case .plans:
            if let plans { PlansView(model: plans, onBack: { flow.pop() }) }
        case .savedSummary:
            if let savedSummary {
                SavedSummaryView(model: savedSummary, onBack: { onSavedSessionClosed(true); flow.pop() }).id(ObjectIdentifier(savedSummary))
            }
        case .editWorkout(let id):
            TrainingView(model: training, sectionNav: sectionNav, editing: id, onBack: { flow.pop() }, onOpenLibrary: { flow.push(.library($0)) })
        }
    }

    private var addLabel: String? {
        guard flow.stack.dropLast().last.map({ if case .library(let p) = $0, p != .browse { true } else { false } }) == true else { return nil }
        return T.exercisesAddToWorkout
    }

    /// Adding, the copy is chosen and the library comes back; otherwise its page takes the place of the one it came from.
    /// Who left that page before the answer stays where they are.
    private func created(_ e: Exercise, from id: String) {
        guard flow.screen == .exercise(id) else { return }
        flow.pop()
        if case .library(let p) = flow.screen, p != .browse, let library { library.pick(e) } else { flow.push(.exercise(e.id)) }
    }

    private func deleted(_ id: String) {
        library?.forget(id)
        if flow.screen == .exercise(id) { flow.pop() }
    }

    private func addFromDetail(_ id: String) {
        guard let library else { return }
        if !library.selected.contains(id) { library.toggle(id) }
        flow.pop()
    }
}
