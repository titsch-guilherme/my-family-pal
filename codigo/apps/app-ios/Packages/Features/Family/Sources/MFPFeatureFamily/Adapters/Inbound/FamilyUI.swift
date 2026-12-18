import MFPDesignSystem
import SwiftUI
#if canImport(UIKit)
import LinkPresentation
import UIKit
#endif

// Pieces shared by the family screens: confirmations, name dialog, share sheet and quick notice.

func formatDate(_ date: Date) -> String {
    date.formatted(.dateTime.day().month(.wide).locale(Locale(identifier: T.portuguese ? "pt_BR" : "en_US")))
}

func errorText(_ error: FamilyError?) -> String? {
    guard let error else { return nil }
    return error.code == FamilyError.invalidName.code ? T.commonNameInvalid : T.commonNetwork
}

/// A pending confirmation (simple or reinforced, with items).
struct Confirm: Identifiable {
    let title: String
    let confirm: String
    var body: String? = nil
    var items: [String] = []
    var dismiss: String = T.commonCancel
    var destructive: Bool = false
    let action: () async -> Void
    var id: String { title }
    var message: String { body ?? items.map { "• \($0)" }.joined(separator: "\n") }
}

extension View {
    /// Shows the pending confirmation in the design system Dialog, as in the prototypes: title, body or list of
    /// consequences, "Cancelar" and the action (danger when destructive; with the warning icon when there are consequences).
    func confirmHost(_ confirm: Binding<Confirm?>) -> some View {
        mfpDialog(item: confirm) { spec in
            // Warning icon only on destructive ones with a list of consequences (PerfilAdulto, Dependente: `danger`);
            // the short-body ones (cancel invite, cancel link) only have the danger button, as in the prototype.
            MfpDialog(spec.title, danger: spec.destructive && !spec.items.isEmpty, actions: [
                MfpDialogAction(spec.dismiss) { confirm.wrappedValue = nil },
                MfpDialogAction(spec.confirm, variant: spec.destructive ? .danger : .primary) {
                    confirm.wrappedValue = nil
                    Task { await spec.action() }
                },
            ], onDismiss: spec.destructive ? nil : { confirm.wrappedValue = nil }) {
                if let body = spec.body { MfpDialogBody(body) }
                if !spec.items.isEmpty { MfpConsequences(spec.items) }
            }
        }
    }

    /// Name dialog (rename family, edit name, correct the invite name): Dialog with the "Nome" Field and the help.
    func nameDialog(_ title: String, isPresented: Binding<Bool>, initial: String, help: String, save: @escaping (String) async -> Bool) -> some View {
        mfpDialog(isPresented: isPresented) {
            NameDialog(title: title, isPresented: isPresented, initial: initial, help: help, save: save)
        }
    }
}

private struct NameDialog: View {
    let title: String
    @Binding var isPresented: Bool
    let initial: String
    let help: String
    let save: (String) async -> Bool
    @State private var value: String?

    var body: some View {
        let text = Binding(get: { value ?? initial }, set: { value = $0 })
        let valid = FamilyRules.isValidName(text.wrappedValue)
        MfpDialog(title, actions: [
            MfpDialogAction(T.commonCancel) { isPresented = false },
            MfpDialogAction(T.commonSave, variant: .primary, disabled: !valid) { submit(text.wrappedValue) },
        ], onDismiss: { isPresented = false }) {
            // Return saves, like the Save button; an invalid name sends nothing (Field, "Envio pelo teclado").
            MfpField(T.commonName, text: text, help: help.isEmpty ? T.commonNameHelp : help, kind: .name, maxLength: nameMaxLength,
                     onSubmit: { if valid { submit(text.wrappedValue) } })
        }
    }

    private func submit(_ name: String) {
        isPresented = false
        Task { _ = await save(String(name.prefix(nameMaxLength))) }
    }
}

/// Invite share sheet (RF-IDF-CONVITE-002; Compartilhar prototype, `nativo` state): the native system sheet,
/// not drawn by the app, with the link preview ("Convite para a família de … · vale por 7 dias") and the
/// ready message. Without the link (created on another device), a notice.
struct ShareInviteSheet: View {
    let request: ShareRequest

    var body: some View {
        if let url = request.url, let message = request.message {
            #if canImport(UIKit)
            ActivitySheet(url: url, message: message, title: T.sharePreviewTitle(request.inviter))
                .ignoresSafeArea()
                .presentationDetents([.medium, .large])
            #else
            ShareLink(item: url, message: Text(message))
            #endif
        } else {
            MfpScreen(maxWidth: 480) { MfpBanner(T.shareUnknownLink, tone: .warning) }
                .presentationDetents([.medium])
        }
    }
}

#if canImport(UIKit)
/// `UIActivityViewController` with the invite message and a link preview titled like the prototype's card.
private struct ActivitySheet: UIViewControllerRepresentable {
    let url: URL
    let message: String
    let title: String
    @Environment(\.dismiss) private var dismiss

    func makeUIViewController(context: Context) -> UIActivityViewController {
        let controller = UIActivityViewController(activityItems: [InviteItem(url: url, message: message, title: title)], applicationActivities: nil)
        controller.completionWithItemsHandler = { _, _, _, _ in dismiss() }
        return controller
    }

    func updateUIViewController(_ controller: UIActivityViewController, context: Context) {}
}

private final class InviteItem: NSObject, UIActivityItemSource {
    let url: URL
    let message: String
    let title: String
    init(url: URL, message: String, title: String) { self.url = url; self.message = message; self.title = title }

    func activityViewControllerPlaceholderItem(_ controller: UIActivityViewController) -> Any { message }
    func activityViewController(_ controller: UIActivityViewController, itemForActivityType type: UIActivity.ActivityType?) -> Any? {
        type == .copyToPasteboard ? url : message
    }
    func activityViewControllerLinkMetadata(_ controller: UIActivityViewController) -> LPLinkMetadata? {
        let metadata = LPLinkMetadata()
        metadata.title = title
        metadata.originalURL = url
        metadata.url = url
        return metadata
    }
}
#endif

/// Quick notice (Snackbar) at the bottom, goes away on its own.
struct ToastOverlay: ViewModifier {
    @Bindable var flash: FamilyFlash
    /// Internal screens without the TabBar (About): the `.mfp-snackbar` box, 16 pt from the sides and 24 pt from the
    /// bottom, filling the width once the text wraps (SobreApp `semConexao`, RF-APP-DADOS-004).
    var internalScreen = false
    /// The action dock of the screen ("Adicionar membro"): the notice sits above the main button, never over it (DEC-630).
    @Environment(\.mfpDocks) private var docks

    func body(content: Content) -> some View {
        content.overlay(alignment: .bottom) {
            if let toast = flash.toast {
                Group {
                    if internalScreen {
                        ViewThatFits(in: .horizontal) {
                            bubble(Text(toast).fixedSize())
                            bubble(Text(toast).frame(maxWidth: 560, alignment: .leading))
                        }
                        .padding(.horizontal, MfpSpace.s4)
                        .padding(.bottom, MfpSpace.s6)
                    } else {
                        Text(toast)
                            .font(MfpFont.bodySm)
                            .foregroundStyle(MfpColor.bgApp)
                            .padding(.horizontal, MfpSpace.s3)
                            .padding(.vertical, 14)
                            .background(MfpColor.textPrimary, in: .rect(cornerRadius: MfpRadius.md))
                            .shadow(color: .black.opacity(0.12), radius: 6, y: 4)
                            .padding(MfpSpace.s4)
                            .padding(.bottom, max((docks?.height ?? 0) - 6, 0))
                    }
                }
                    .transition(.move(edge: .bottom).combined(with: .opacity))
                    .task(id: toast) {
                        try? await Task.sleep(for: .seconds(4))
                        withAnimation { flash.toast = nil }
                    }
                    .accessibilityAddTraits(.isStaticText)
            }
        }
        .animation(.default, value: flash.toast)
    }

    private func bubble(_ text: some View) -> some View {
        text
            .font(MfpFont.bodySm)
            .foregroundStyle(MfpColor.bgApp)
            .padding(.leading, MfpSpace.s4).padding(.trailing, 6).padding(.vertical, MfpSpace.s3)
            .frame(minHeight: 48)
            .background(MfpColor.textPrimary, in: .rect(cornerRadius: MfpRadius.md))
    }
}

/// "key: value" rows of a card.
struct Facts: View {
    let rows: [(String, String)]
    var body: some View {
        // proto-facts: `auto 1fr` grid (the label column as wide as the widest), 6/16 pt, 14 pt with height 1.45.
        // 20.3 pt row: 6 pt of space + the half-leading above and below (8 pt between rows and 1 pt at the edges).
        Grid(alignment: .leadingFirstTextBaseline, horizontalSpacing: MfpSpace.s4, verticalSpacing: 8) {
            ForEach(rows, id: \.0) { key, value in
                GridRow {
                    Text(key).font(MfpFont.bodySm).foregroundStyle(MfpColor.textSecondary)
                    Text(value).font(MfpFont.bodySm).lineSpacing(2).foregroundStyle(MfpColor.textPrimary)
                        .frame(maxWidth: .infinity, alignment: .leading)
                }
            }
        }
        .padding(.vertical, 1)
    }
}

func memberMeta(_ member: MemberItem, viewer: Viewer, invites: [PendingInvite]) -> String {
    // Dependent with a linked account (InicioDependente, `familia` state).
    if viewer.isDependent {
        if member.memberId == viewer.memberId { return T.familyMetaDependentLinkedSelf }
        if member.kind == .dependent { return T.familyMetaDependent }
        // Every active adult is a guardian of the dependent (RN-IDF-MEMBRO-004, DIV-015).
        return member.role == .admin ? T.familyMetaYourGuardian : T.familyMetaMemberGuardian
    }
    if member.status == .pending {
        return FamilyRules.invite(of: invites, memberId: member.memberId, type: .join)?.state == .expired ? T.familyMetaPendingExpired : T.familyMetaPendingOpen
    }
    if member.kind == .dependent { return member.isGuardianOf || viewer.isGuardian ? T.familyMetaDependentGuardian : T.familyMetaDependent }
    return T.familyMetaAdult(member.role == .admin ? T.roleAdmin : T.roleMember)
}

/// Supporting text of the list: the admin one, the member one (manages the dependents) or the dependent one.
struct FamilyHelp: View {
    let viewer: Viewer
    var body: some View {
        Text(viewer.isAdmin ? T.familyAdminHelp : viewer.isDependent ? T.familyDependentViewIntro : T.familyMemberHelp)
            .font(MfpFont.bodySm).foregroundStyle(MfpColor.textSecondary).mfpLineHeight(1.45, size: 14)
    }
}

struct StatusBadge: View {
    let member: MemberItem
    var viewer: Viewer?
    var body: some View {
        if let viewer, !FamilyRules.showsStatusBadge(viewer, member) { EmptyView() }
        else if member.status == .pending { MfpBadge(T.badgePending, tone: .warning) }
        else if member.kind == .dependent { MfpBadge(T.badgeDependent, tone: .info) }
        else { MfpBadge(T.badgeActive, tone: .success) }
    }
}

/// Data and connection above the content (DadosEConexao prototype, RF-APP-DADOS-001 to -003): the 4 pt strip of the subtle
/// indicator while refreshing, the offline notice with the data time, the VoiceOver "Atualizar" action and the
/// "Atualizado" announcement when done.
struct DataStatus: ViewModifier {
    let model: FamilyActionModel
    let hasData: Bool

    func body(content: Content) -> some View {
        content
            .safeAreaInset(edge: .top, spacing: 0) {
                VStack(spacing: 0) {
                    if let text = model.offlineText(hasData: hasData) {
                        MfpBanner(text, tone: .warning, glyph: model.isOnline ? MfpGlyph.warning : MfpGlyph.wifiOff)
                            .padding(.horizontal, MfpSpace.s4).padding(.top, MfpSpace.s2).padding(.bottom, MfpSpace.s1)
                            .accessibilityIdentifier("mfp-offline-banner")
                    }
                }
                .frame(maxWidth: .infinity)
                .background(MfpColor.bgApp)
                // The 4 pt strip lies over the top of the content and takes no room, as in the prototype and the web
                // (`.mfp-data-progress` is absolute): an in-flow slot pushed every data screen 4 pt down.
                .overlay(alignment: .top) {
                    ZStack {
                        if model.refreshing { MfpProgressBar(T.dataRefreshing, showLabel: false) }
                    }
                    .frame(height: 4)
                    .padding(.horizontal, MfpSpace.s4)
                }
            }
            // Screen reader: "Atualizar" without the pull gesture (RF-APP-DADOS-002 C03).
            .accessibilityAction(named: Text(T.dataRefresh)) { Task { await model.userRefresh() } }
            .onChange(of: model.refreshedCount) { _, _ in
                // "Atualizado" only when it worked; a failure is announced as such (APP-P-10, DEC-415).
                AccessibilityNotification.Announcement(model.refreshedAnnouncement).post()
            }
    }
}

extension View {
    func dataStatus(_ model: FamilyActionModel, hasData: Bool) -> some View { modifier(DataStatus(model: model, hasData: hasData)) }
}
