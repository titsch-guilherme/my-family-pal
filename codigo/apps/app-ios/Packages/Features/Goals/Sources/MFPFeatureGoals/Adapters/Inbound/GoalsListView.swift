import MFPDesignSystem
import SwiftUI

/// Texto do aviso rápido de uma ação.
@MainActor
func flashText(_ e: GoalsFlashEvent) -> String {
    switch e {
    case .goalCreated(let t): T.goalsCreated(t)
    case .goalUpdated: T.commonSave
    case .goalCompleted(let t), .goalArchived(let t), .goalReactivated(let t), .goalDeleted(let t): t
    case .entryRecorded(_, let unit, let remaining):
        remaining.map { T.progressRecorded(GFmt.plain($0, unit)) } ?? T.progressRecordedNoGoal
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
                   select: { id in Task { await model.select(member: id) } }) {
            content
        } dock: {
            if data?.canManage ?? false { GoalsDock(dockTitle) { create() } }
        }
        .mfpDialog(item: $model.actionsFor) { g in actionsSheet(g) }
        .mfpSnackbar(snackbar)
        .task { if model.state == .loading { await model.refresh() } }
        .onChange(of: model.session.flash) { _, f in show(f) }
        .onAppear { show(model.session.flash) }
        .mfpDialog(item: $model.reachedPrompt) { g in reachedDialog(g) }
        .mfpDialog(item: $model.deleting) { g in deleteDialog(g) }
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
                if !dependentOther {
                    MfpSectionNav(label: T.goalsStatusLabel, sections: [
                        (T.goalsTabActive, model.status == .active),
                        (T.goalsTabCompleted, model.status == .completed),
                        (T.goalsTabArchived, model.status == .archived),
                    ]) { i in model.status = [GoalStatus.active, .completed, .archived][i] }
                }
                GoalsGrid {
                    ForEach(dependentOther ? d.goals(.active) : model.goals) { g in
                        GoalCard(goal: g) { onOpen(g) }
                    }
                }
                if model.status == .archived && !dependentOther {
                    Text(T.goalsArchivedHint).font(MfpFont.bodySm).foregroundStyle(MfpColor.textSecondary)
                }
            }
        }
    }

    // MARK: Folha e diálogos

    private func actionsSheet(_ g: Goal) -> some View {
        MfpContainedSheet(g.title, onDismiss: { model.actionsFor = nil }) {
            VStack(spacing: MfpSpace.s2) {
                sheetItem(T.goalsActionEdit) { model.actionsFor = nil; onEdit(g) }
                if g.status == .active {
                    sheetItem(T.goalsComplete) { model.actionsFor = nil; Task { _ = await model.complete(g) } }
                    sheetItem(T.goalsArchive, meta: T.goalsArchiveHelp) { model.actionsFor = nil; Task { _ = await model.archive(g) } }
                } else {
                    sheetItem(T.goalsTabActive) { model.actionsFor = nil; Task { _ = await model.reactivate(g) } }
                }
                sheetItem(T.commonDelete, danger: true) { model.actionsFor = nil; model.deleteAck = false; model.deleting = g }
            }
            .padding(.horizontal, MfpSpace.s4)
            .padding(.top, MfpSpace.s2)
        }
    }

    private func sheetItem(_ title: String, meta: String? = nil, danger: Bool = false, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            VStack(alignment: .leading, spacing: 2) {
                Text(title).font(MfpFont.sans(16, .body, .bold)).foregroundStyle(danger ? MfpColor.dangerFg : MfpColor.textPrimary)
                if let meta { Text(meta).font(MfpFont.meta).foregroundStyle(MfpColor.textSecondary) }
            }
            .frame(maxWidth: .infinity, minHeight: meta == nil ? 44 : 44, alignment: .leading)
            .padding(.horizontal, 15).padding(.vertical, 11)
            .frame(minHeight: 64)
            .background(MfpColor.bgSurface, in: .rect(cornerRadius: MfpRadius.lg))
            .overlay { RoundedRectangle(cornerRadius: MfpRadius.lg).strokeBorder(MfpColor.borderDefault) }
            .contentShape(.rect)
        }
        .buttonStyle(.plain)
    }

    private func reachedDialog(_ g: Goal) -> some View {
        MfpDialog(T.goalsReachedTitle(GFmt.plain(g.targetValue, g.unit)), actions: [
            MfpDialogAction(T.commonNotNow) { model.skipReachedPrompt() },
            MfpDialogAction(T.goalsCompleteGoal, variant: .primary) { Task { _ = await model.complete(g) } },
        ], onDismiss: { model.skipReachedPrompt() }) {
            MfpDialogBody(T.goalsReachedBody(g.title))
        }
    }

    @ViewBuilder private func deleteDialog(_ g: Goal) -> some View {
        if GoalRules.needsReinforcedDeleteConfirmation(g) {
            MfpDialog(T.goalsDeleteTitle(g.title), actions: [
                MfpDialogAction(T.goalsArchive) { model.deleting = nil; Task { _ = await model.archive(g) } },
                MfpDialogAction(T.commonDelete, variant: .danger, disabled: !model.deleteAck) { model.deleting = nil; Task { _ = await model.delete(g) } },
            ], onDismiss: nil) {
                MfpDialogBody(T.goalsDeleteBody(g.entryCount, GFmt.typeLabel(g).lowercased(with: GFmt.locale)))
                MfpCheckbox(T.goalsDeleteConfirm(g.entryCount), isOn: $model.deleteAck)
            }
        } else {
            MfpDialog(T.goalsDeleteTitle(g.title), actions: [
                MfpDialogAction(T.commonCancel) { model.deleting = nil },
                MfpDialogAction(T.commonDelete, variant: .danger) { model.deleting = nil; Task { _ = await model.delete(g) } },
            ], onDismiss: { model.deleting = nil }) {
                MfpDialogBody(T.goalsDeleteSimpleBody)
            }
        }
    }

    private var healthNoticeDialog: some View {
        MfpDialog(T.goalsDependentWarningTitle(data?.member.displayName ?? ""), actions: [
            MfpDialogAction(T.commonCancel) { model.healthNotice = false },
            MfpDialogAction(T.commonGotIt, variant: .primary) { model.healthNotice = false; onCreate() },
        ], onDismiss: { model.healthNotice = false }) {
            MfpDialogBody(T.goalsDependentWarningBody)
        }
    }
}
