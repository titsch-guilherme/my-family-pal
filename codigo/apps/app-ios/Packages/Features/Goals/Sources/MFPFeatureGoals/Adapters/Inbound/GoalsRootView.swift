import MFPDesignSystem
import SwiftUI

/// Telas empilhadas sobre Objetivos ou Medidas.
public enum GoalsScreen: Equatable, Sendable {
    case goal(String)
    case measure(MeasureKey)
    case create(MeasureKey?)
    case edit(String)
    case assessment
}

/// Raiz de Saúde → Objetivos e Saúde → Medidas: a lista da seção e as telas de progresso, formulário e avaliação.
/// `onDepthChange` avisa o app quando sai da tela raiz (a TabBar some nas telas de detalhe, RN-APP-NAV-006).
public struct GoalsRootView: View {
    public enum Section: Sendable { case goals, measurements }

    let useCases: GoalsUseCases
    let section: Section
    let sectionNav: AnyView
    let onDepthChange: (Bool) -> Void
    /// The Home asked for the creation of one's own goal; `onCreating` says it was opened.
    let creating: Bool
    let onCreating: () -> Void
    /// Toque no destino atual (RF-APP-NAV-003 C03): numa tela interna, volta à raiz da seção.
    @Environment(\.mfpReselections) private var reselections
    @State private var session: GoalsSession
    @State private var stack: [GoalsScreen] = []
    @State private var list: GoalsListModel
    @State private var measures: MeasuresModel
    @State private var progress: ProgressModel?
    @State private var form: GoalFormModel?
    @State private var assessment: AssessmentModel?
    /// Form of a goal of a dependent waiting for the health notice to be read.
    @State private var afterNotice: GoalsScreen?

    public init(useCases: GoalsUseCases, section: Section, session: GoalsSession = GoalsSession(), sectionNav: AnyView,
                onDepthChange: @escaping (Bool) -> Void = { _ in }, creating: Bool = false, onCreating: @escaping () -> Void = {}) {
        self.creating = creating; self.onCreating = onCreating
        self.useCases = useCases; self.section = section; self.sectionNav = sectionNav; self.onDepthChange = onDepthChange
        _session = State(initialValue: session)
        _list = State(initialValue: GoalsListModel(useCases: useCases, session: session))
        _measures = State(initialValue: MeasuresModel(useCases: useCases, session: session))
    }

    public var body: some View {
        screen
            .onChange(of: stack) { _, s in onDepthChange(!s.isEmpty); prepare() }
            .onChange(of: reselections) { _, _ in if !stack.isEmpty { stack = [] } }
            // The member left the family: the inner screens were theirs, and the section shows "Você" (DIV-2116).
            .onChange(of: session.departures) { _, _ in list.closeOpen(); afterNotice = nil; if !stack.isEmpty { stack = [] } }
            .onAppear { prepare(); onDepthChange(!stack.isEmpty) }
            // "Criar objetivo" of the Home (RF-INI-PASSOS-004 C04).
            .onChange(of: creating, initial: true) { _, asked in
                guard asked else { return }
                session.chooseSelf()
                stack = [.create(nil)]
                onCreating()
            }
            // Objetivos asks over its own list; Medidas has no list, so it asks here.
            .mfpDialog(item: Binding(get: { section == .measurements ? list.deleting : nil }, set: { list.deleting = $0 })) { g in
                goalDeleteDialog(g, model: list) { prepare() }
            }
            .mfpDialog(isPresented: Binding(get: { afterNotice != nil }, set: { if !$0 { afterNotice = nil } })) {
                let form = afterNotice
                goalsHealthNotice(progress?.data ?? list.data, session: session, close: { afterNotice = nil }, go: { if let form { push(form) } })
            }
    }

    private func push(_ s: GoalsScreen) { stack.append(s) }
    /// Opens the form of a goal; for a dependent, the guardian reads the health notice first.
    private func openForm(_ s: GoalsScreen) {
        if session.needsHealthNotice(progress?.data ?? list.data) { afterNotice = s } else { push(s) }
    }
    private func pop() { _ = stack.popLast() }

    /// Depois de salvar: da lista, volta a ela (com o aviso "Objetivo criado", estado `criado`); do progresso de uma
    /// medida ("Criar objetivo de cintura"), abre o objetivo novo pelo id que o serviço devolveu (DEC-050).
    private func done(_ form: GoalFormModel) {
        pop()
        if let id = form.createdGoalId, case .measure? = stack.last { stack[stack.count - 1] = .goal(id) }
    }

    private func prepare() {
        switch stack.last {
        case nil:
            progress = nil; form = nil; assessment = nil
            Task { if section == .goals { await list.refresh() } else { await measures.refresh() } }
        case .goal(let id):
            if progress?.subject != .goal(id) { progress = ProgressModel(useCases: useCases, session: session, subject: .goal(id)) }
            else { Task { await progress?.refresh() } }
            form = nil
        case .measure(let m):
            if progress?.subject != .measure(m) { progress = ProgressModel(useCases: useCases, session: session, subject: .measure(m)) }
            else { Task { await progress?.refresh() } }
            form = nil
        case .create(let m):
            let f = GoalFormModel(useCases: useCases, session: session)
            if let m {
                switch m {
                case .catalog(let id) where id == MeasureCatalog.bodyWeight: f.type = .bodyWeight
                case .catalog(let id): f.type = .bodyMeasure; f.measureId = id
                case .performance(let n): f.type = .performance; f.performanceName = n
                }
                f.step = .values
            }
            form = f
        case .edit(let id):
            form = GoalFormModel(useCases: useCases, session: session, editing: Self.goalToEdit(id, open: progress, list: list))
        case .assessment:
            if assessment == nil { assessment = AssessmentModel(useCases: useCases, session: session) }
        }
    }

    /// The goal as the open progress screen shows it: the list below is only read again on the way back, so after one
    /// change it still holds the goal from before (DIV-2331).
    static func goalToEdit(_ id: String, open progress: ProgressModel?, list: GoalsListModel) -> Goal? {
        progress?.data?.goal(id) ?? list.data?.goal(id)
    }

    @ViewBuilder private var screen: some View {
        switch stack.last {
        case nil:
            if section == .goals {
                GoalsListView(model: list, sectionNav: sectionNav, onOpen: { push(.goal($0.goalId)) }, onCreate: { push(.create(nil)) },
                              onEdit: { openForm(.edit($0.goalId)) })
            } else {
                MeasuresView(model: measures, sectionNav: sectionNav, onOpen: { push(.measure($0)) }, onAssessment: { push(.assessment) },
                             onRecord: { push(.measure(.bodyWeight)) })
            }
        case .goal, .measure:
            if let progress {
                ProgressDetailView(model: progress, sectionNav: sectionNav, onBack: pop, onMore: { _ in },
                                   onCreateGoal: { openForm(.create($0)) }) { action, g in
                    if section == .measurements, let d = progress.data { list.act(on: d) }
                    switch action {
                    case .edit: openForm(.edit(g.goalId))
                    case .complete: Task { if await list.complete(g) { pop() } }
                    case .archive: Task { if await list.archive(g) { pop() } }
                    case .reactivate: Task { if await list.reactivate(g) { await progress.refresh() } }
                    case .delete: list.deleteAck = false; list.deleting = g; pop()
                    }
                }
            }
        case .create, .edit:
            if let form { GoalFormView(model: form, sectionNav: sectionNav, onBack: pop, onDone: { done(form) }) }
        case .assessment:
            if let assessment {
                AssessmentView(model: assessment, onBack: { self.assessment = nil; pop() },
                               onViewMeasures: { self.assessment = nil; pop() })
            }
        }
    }
}
