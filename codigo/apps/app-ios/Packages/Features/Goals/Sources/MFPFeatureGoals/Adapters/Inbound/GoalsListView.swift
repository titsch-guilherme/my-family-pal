import MFPDesignSystem
import SwiftUI

/// Texto do aviso rápido de uma ação.
@MainActor
func flashText(_ e: GoalsFlashEvent) -> String {
    switch e {
    case .goalCreated(let t): T.goalsCreated(t)
    case .goalUpdated: T.goalsUpdated
    case .goalCompleted: T.goalsCompletedNotice
    case .goalArchived: T.goalsArchivedNotice
    case .goalReactivated: T.goalsReactivatedNotice
    case .goalDeleted: T.goalsDeletedNotice
    case .entryRecorded(let measure, let unit, let remaining):
        remaining.map { T.progressRecorded(GFmt.plain($0, unit, measure)) } ?? T.progressRecordedNoGoal
    case .entryUpdated: T.progressRecordedNoGoal
    case .entryDeleted: T.progressEntryDeleted
    case .failed: T.commonNetwork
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
        _snackbar = State(initialValue: goalsArrivalNotice(model.session))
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
                   // Always above the dock, 18 pt on the phone (prototype: 164 px from the edge, DIV-2736).
                   snackbar: snackbar, snackbarInset: sizeClass != .regular && showsDock ? 18 - MfpSpace.s3 : 0) {
            content
        } dock: {
            if showsDock {
                GoalsDock(dockTitle) { create() }
            }
        }
        .mfpSheet(item: model.actionsFor) { g in actionsSheet(g) }
        .task { if model.state == .loading || model.showsAnotherMember { await model.refresh() } }
        .goalsNotice(model.session, on: snackbar)
        .mfpDialog(item: $model.reachedPrompt) { g in reachedDialog(g) }
        .mfpDialog(item: $model.deleting) { g in goalDeleteDialog(g, model: model) }
        .mfpDialog(isPresented: $model.healthNotice) { healthNoticeDialog }
    }

    /// Com uma folha ou diálogo aberto a tela não mostra o dock (como no protótipo).
    private var showsDock: Bool {
        (data?.canManage ?? false) && model.actionsFor == nil && model.deleting == nil && model.reachedPrompt == nil && !model.healthNotice
    }

    private func create() {
        if model.session.needsHealthNotice(data) { model.healthNotice = true } else { onCreate() }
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
        } else {
            GoalsNotRead(model: model)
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
        goalsHealthNotice(data, session: model.session, close: { model.healthNotice = false }, go: onCreate)
    }
}

/// The notice before the first goal created or edited for a dependent (RF-SAU-OBJETIVO-007 C02): over Objetivos, and over
/// the progress of a goal or of a measure when the form is opened from there.
@MainActor func goalsHealthNotice(_ d: MemberHealth?, session: GoalsSession, close: @escaping () -> Void, go: @escaping () -> Void) -> some View {
    MfpDialog(T.goalsDependentWarningTitle(d?.member.displayName ?? ""), actions: [
        MfpDialogAction(T.commonCancel) { close() },
        MfpDialogAction(T.commonGotIt, variant: .primary) {
            if let d { session.healthNoticeRead(d) }
            close(); go()
        },
    ], onDismiss: close) {
        MfpDialogBody(T.goalsDependentWarningBody)
    }
}

/// A drag that closes a dialog: down, and more down than sideways.
func givesUp(_ drag: CGSize) -> Bool { drag.height >= 80 && drag.height > abs(drag.width) * 2 }

/// "Excluir objetivo?": over Objetivos and over a goal opened from Medidas. `onDone` runs after the goal is deleted or
/// archived, for the screen underneath to read again.
@MainActor @ViewBuilder func goalDeleteDialog(_ g: Goal, model: GoalsListModel, onDone: @escaping () -> Void = {}) -> some View {
    if GoalRules.needsReinforcedDeleteConfirmation(g) {
        MfpDialog(T.goalsDeleteTitle(g.title), actions: [
            MfpDialogAction(T.commonCancel) { model.deleting = nil },
            MfpDialogAction(T.goalsArchive) { model.deleting = nil; Task { if await model.archive(g) { onDone() } } },
            MfpDialogAction(T.commonDelete, variant: .danger, disabled: !model.deleteAck) { model.deleting = nil; Task { if await model.delete(g) { onDone() } } },
        ], onDismiss: nil) {
            MfpDialogBody(T.goalsDeleteBody(g.entryCount, GFmt.typeLabel(g).lowercased(with: GFmt.locale)))
            MfpCheckbox(T.goalsDeleteConfirm(g.entryCount), isOn: Bindable(model).deleteAck)
        }
        // Besides "Cancelar" (SAU-P-52), a drag down or the VoiceOver escape gives up, as the Sheet says.
        // Touching the scrim does nothing, because the dialog deletes.
        .contentShape(Rectangle())
        .gesture(DragGesture(minimumDistance: 20).onEnded { if givesUp($0.translation) { model.deleting = nil } })
        .accessibilityAction(.escape) { model.deleting = nil }
    } else {
        MfpDialog(T.goalsDeleteTitle(g.title), actions: [
            MfpDialogAction(T.commonCancel) { model.deleting = nil },
            MfpDialogAction(T.commonDelete, variant: .danger) { model.deleting = nil; Task { if await model.delete(g) { onDone() } } },
        ], onDismiss: { model.deleting = nil }) {
            MfpDialogBody(T.goalsDeleteSimpleBody)
        }
    }
}
