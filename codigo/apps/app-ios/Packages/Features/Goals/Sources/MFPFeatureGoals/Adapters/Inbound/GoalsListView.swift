import MFPDesignSystem
import SwiftUI

/// Texto do aviso rápido de uma ação.
@MainActor
func flashText(_ e: GoalsFlashEvent) -> String {
    switch e {
    case .goalCreated(let t): T.goalsCreated(t)
    case .goalUpdated: T.commonSave
    case .goalCompleted(let t), .goalArchived(let t), .goalReactivated(let t), .goalDeleted(let t): t
    case .entryRecorded(let measure, let unit, let remaining):
        remaining.map { T.progressRecorded(GFmt.plain($0, unit, measure)) } ?? T.progressRecordedNoGoal
    case .entryUpdated: T.progressRecordedNoGoal
    case .entryDeleted: T.progressRecordedNoGoal
    case .assessmentDeleted: T.progressRecordedNoGoal
    }
}

/// Objetivos (RF-SAU-OBJETIVO-001, -003, -005, -006, -007): membros, estado, cartões, folha de ações e diálogos.
public struct GoalsListView: View {
    @Bindable var model: GoalsListModel
    let sectionNav: AnyView
    let onOpen: (Goal) -> Void
    let onCreate: () -> Void
    let onEdit: (Goal) -> Void
    @Environment(\.horizontalSizeClass) private var sizeClass
    @State private var snackbar = MfpSnackbarCenter()

    public init(model: GoalsListModel, sectionNav: AnyView, onOpen: @escaping (Goal) -> Void = { _ in }, onCreate: @escaping () -> Void = {},
                onEdit: @escaping (Goal) -> Void = { _ in }) {
        self.model = model; self.sectionNav = sectionNav; self.onOpen = onOpen; self.onCreate = onCreate; self.onEdit = onEdit
        let center = MfpSnackbarCenter()
        if let f = model.session.flash { center.show(MfpSnackbarMessage(flashText(f))); model.session.flash = nil }
        _snackbar = State(initialValue: center)
    }

    private var data: MemberHealth? { model.data }
    private var own: Bool { data.map { $0.member.memberId == $0.viewer.memberId } ?? true }
    private var dependentOther: Bool { data.map { $0.member.kind == .dependent && !own } ?? false }

    private var overline: String { dependentOther ? T.healthOverlineMember(data?.member.displayName ?? "") : T.navHealth }

    private var dockTitle: String {
        guard let d = data else { return T.goalsNew }
        if d.goals.isEmpty { return T.goalsCreateFirst }
        return dependentOther ? T.goalsNewFor(d.member.displayName) : T.goalsNew
    }

    public var body: some View {
        HealthPage(title: T.goalsTitle, overline: overline, sectionNav: sectionNav, data: data,
                   select: { id in Task { await model.select(member: id) } },
                   // Com a barra de abas (celular) a snackbar fica no lugar do dock; ao lado da navegação, acima dele.
                   snackbar: sizeClass == .regular ? snackbar : nil) {
            content
        } dock: {
            // Com uma folha ou diálogo aberto a tela não mostra o dock (como no protótipo).
            if data?.canManage ?? false, model.actionsFor == nil, model.deleting == nil, model.reachedPrompt == nil, !model.healthNotice {
                GoalsDock(dockTitle) { create() }
            }
        }
        .mfpSheet(item: model.actionsFor) { g in actionsSheet(g) }
        .overlay { if sizeClass != .regular { Color.clear.mfpSnackbar(snackbar) } }
        .task { if model.state == .loading || model.showsAnotherMember { await model.refresh() } }
        .onChange(of: model.session.flash) { _, f in show(f) }
        .onAppear { show(model.session.flash) }
        .mfpDialog(item: $model.reachedPrompt) { g in reachedDialog(g) }
        .mfpDialog(item: $model.deleting) { g in goalDeleteDialog(g, model: model) }
        .mfpDialog(isPresented: $model.healthNotice) { healthNoticeDialog }
    }

    private func show(_ f: GoalsFlashEvent?) {
        guard let f else { return }
        snackbar.show(MfpSnackbarMessage(flashText(f)))
        model.session.flash = nil
    }

    private func create() {
        if data?.member.kind == .dependent { model.healthNotice = true } else { onCreate() }
    }

    @ViewBuilder private var content: some View {
        if let d = data {
            if dependentOther { MfpBanner(T.goalsGuardianBanner(d.member.displayName), tone: .info, glyph: MfpGlyph.info) }
            if d.goals.isEmpty {
                MfpEmptyState(T.goalsEmptyTitle, message: T.goalsEmptyBody, glyph: "M4 20V10M10 20V4M16 20v-7M22 20H2", tone: .neutral)
                    .frame(maxWidth: .infinity)
            } else {
                // The status tabs appear when the member has closed goals to browse, whoever the member is (DIV-2114).
                let hasClosed = d.goals.contains { $0.status != .active }
                let status: GoalStatus = hasClosed ? model.status : .active
                if hasClosed {
                    MfpSectionNav(label: T.goalsStatusLabel, sections: [
                        (T.goalsTabActive, model.status == .active),
                        (T.goalsTabCompleted, model.status == .completed),
                        (T.goalsTabArchived, model.status == .archived),
                    ]) { i in model.status = [GoalStatus.active, .completed, .archived][i] }
                }
                GoalsGrid {
                    ForEach(d.goals(status)) { g in
                        GoalCard(goal: g) { onOpen(g) }
                    }
                }
                if status == .archived {
                    Text(T.goalsArchivedHint).font(MfpFont.bodySm).foregroundStyle(MfpColor.textSecondary)
                }
            }
        } else if model.state == .loading {
            // First load: the skeleton of the list after 300 ms (RN-APP-DADOS-007).
            MfpFirstLoad { MfpSkeletonList(label: T.commonLoading) }
        }
    }

    // MARK: Folha e diálogos

    private func actionsSheet(_ g: Goal) -> some View {
        GoalActionsSheet(goal: g, onClose: { model.actionsFor = nil }) { action in
            model.actionsFor = nil
            switch action {
            case .edit: onEdit(g)
            case .complete: Task { _ = await model.complete(g) }
            case .archive: Task { _ = await model.archive(g) }
            case .reactivate: Task { _ = await model.reactivate(g) }
            case .delete: model.deleteAck = false; model.deleting = g
            }
        }
    }

    func reachedDialog(_ g: Goal) -> some View {
        MfpDialog(T.goalsReachedTitle(GFmt.plain(g.targetValue, g.unit, g.measure)), actions: [
            MfpDialogAction(T.commonNotNow) { model.skipReachedPrompt() },
            MfpDialogAction(T.goalsCompleteGoal, variant: .primary) { Task { _ = await model.complete(g) } },
        ], onDismiss: { model.skipReachedPrompt() }) {
            MfpDialogBody(T.goalsReachedBody(g.title))
        }
    }

    var healthNoticeDialog: some View {
        MfpDialog(T.goalsDependentWarningTitle(data?.member.displayName ?? ""), actions: [
            MfpDialogAction(T.commonCancel) { model.healthNotice = false },
            MfpDialogAction(T.commonGotIt, variant: .primary) { model.healthNotice = false; onCreate() },
        ], onDismiss: { model.healthNotice = false }) {
            MfpDialogBody(T.goalsDependentWarningBody)
        }
    }
}

/// "Excluir objetivo?": over Objetivos and over a goal opened from Medidas. `onDone` runs after the goal is deleted or
/// archived, for the screen underneath to read again.
@MainActor @ViewBuilder func goalDeleteDialog(_ g: Goal, model: GoalsListModel, onDone: @escaping () -> Void = {}) -> some View {
    if GoalRules.needsReinforcedDeleteConfirmation(g) {
        MfpDialog(T.goalsDeleteTitle(g.title), actions: [
            MfpDialogAction(T.goalsArchive) { model.deleting = nil; Task { if await model.archive(g) { onDone() } } },
            MfpDialogAction(T.commonDelete, variant: .danger, disabled: !model.deleteAck) { model.deleting = nil; Task { if await model.delete(g) { onDone() } } },
        ], onDismiss: nil) {
            MfpDialogBody(T.goalsDeleteBody(g.entryCount, GFmt.typeLabel(g).lowercased(with: GFmt.locale)))
            MfpCheckbox(T.goalsDeleteConfirm(g.entryCount), isOn: Bindable(model).deleteAck)
        }
    } else {
        MfpDialog(T.goalsDeleteTitle(g.title), actions: [
            MfpDialogAction(T.commonCancel) { model.deleting = nil },
            MfpDialogAction(T.commonDelete, variant: .danger) { model.deleting = nil; Task { if await model.delete(g) { onDone() } } },
        ], onDismiss: { model.deleting = nil }) {
            MfpDialogBody(T.goalsDeleteSimpleBody)
        }
    }
}
