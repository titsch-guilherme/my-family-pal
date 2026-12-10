import MFPDesignSystem
import SwiftUI
#if canImport(UIKit)
import UIKit
#endif

// Peças compartilhadas pelas telas de família: confirmações, diálogo de nome, folha de compartilhamento e aviso rápido.

func formatDate(_ date: Date) -> String {
    date.formatted(.dateTime.day().month(.wide).locale(Locale(identifier: T.portuguese ? "pt_BR" : "en_US")))
}

func errorText(_ error: FamilyError?) -> String? {
    guard let error else { return nil }
    return error.code == FamilyError.invalidName.code ? T.commonNameInvalid : T.commonNetwork
}

/// Uma confirmação pendente (simples ou reforçada, com itens).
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
    /// Mostra a confirmação pendente como alerta do sistema (destrutiva em vermelho).
    func confirmHost(_ confirm: Binding<Confirm?>) -> some View {
        alert(confirm.wrappedValue?.title ?? "", isPresented: Binding(get: { confirm.wrappedValue != nil }, set: { if !$0 { confirm.wrappedValue = nil } }),
              presenting: confirm.wrappedValue) { spec in
            Button(spec.confirm, role: spec.destructive ? .destructive : nil) { Task { await spec.action() } }
            Button(spec.dismiss, role: .cancel) {}
        } message: { spec in
            Text(spec.message)
        }
    }

    /// Diálogo de nome (renomear família, editar nome, corrigir nome do convite).
    func nameDialog(_ title: String, isPresented: Binding<Bool>, initial: String, help: String, save: @escaping (String) async -> Bool) -> some View {
        modifier(NameDialog(title: title, isPresented: isPresented, initial: initial, help: help, save: save))
    }
}

private struct NameDialog: ViewModifier {
    let title: String
    @Binding var isPresented: Bool
    let initial: String
    let help: String
    let save: (String) async -> Bool
    @State private var value = ""

    func body(content: Content) -> some View {
        content
            .onChange(of: isPresented) { _, shown in if shown { value = initial } }
            .alert(title, isPresented: $isPresented) {
                TextField(T.commonName, text: $value)
                    .submitLabel(.done)
                    // Return saves, like the Save button; an invalid name sends nothing (Field, "Envio pelo teclado").
                    .onSubmit {
                        guard FamilyRules.isValidName(value) else { return }
                        isPresented = false
                        Task { _ = await save(String(value.prefix(nameMaxLength))) }
                    }
                Button(T.commonSave) { Task { _ = await save(String(value.prefix(nameMaxLength))) } }
                    .disabled(!FamilyRules.isValidName(value))
                Button(T.commonCancel, role: .cancel) {}
            } message: {
                Text(help.isEmpty ? T.commonNameHelp : help)
            }
    }
}

/// Folha de compartilhamento do convite (RF-IDF-CONVITE-002): a folha nativa do sistema e "Copiar link".
struct ShareInviteSheet: View {
    let request: ShareRequest
    @Environment(\.dismiss) private var dismiss
    @State private var copied = false

    var body: some View {
        NavigationStack {
            MfpScreen(maxWidth: 480) {
                if let url = request.url, let message = request.message {
                    Text(T.familyAfterShare(request.name)).font(MfpFont.body).foregroundStyle(MfpColor.textSecondary)
                    Text(url.absoluteString).font(MfpFont.bodySm).foregroundStyle(MfpColor.textSecondary).textSelection(.enabled)
                    ShareLink(item: url, message: Text(message)) {
                        Label(T.shareChooser, systemImage: "square.and.arrow.up")
                    }
                    .buttonStyle(.mfp(.primary, large: true))
                    MfpButton(copied ? "Link copiado" : "Copiar link", variant: .outline, systemImage: "doc.on.doc") {
                        #if canImport(UIKit)
                        UIPasteboard.general.string = url.absoluteString
                        #endif
                        copied = true
                    }
                } else {
                    MfpBanner(T.shareUnknownLink, tone: .warning)
                }
            }
            .navigationTitle(T.shareChooser)
            .toolbar { ToolbarItem(placement: .cancellationAction) { Button(T.commonClose) { dismiss() } } }
        }
        .presentationDetents([.medium, .large])
    }
}

/// Aviso rápido (Snackbar) no rodapé, some sozinho.
struct ToastOverlay: ViewModifier {
    @Bindable var flash: FamilyFlash

    func body(content: Content) -> some View {
        content.overlay(alignment: .bottom) {
            if let toast = flash.toast {
                Text(toast)
                    .font(MfpFont.bodySm)
                    .foregroundStyle(MfpColor.bgApp)
                    .padding(MfpSpace.s3)
                    .background(MfpColor.textPrimary, in: .rect(cornerRadius: MfpRadius.md))
                    .padding(MfpSpace.s4)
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
}

/// Linhas "chave: valor" de um cartão.
struct Facts: View {
    let rows: [(String, String)]
    var body: some View {
        VStack(alignment: .leading, spacing: MfpSpace.s2) {
            ForEach(rows, id: \.0) { key, value in
                HStack(alignment: .firstTextBaseline, spacing: MfpSpace.s4) {
                    Text(key).font(MfpFont.bodySm).foregroundStyle(MfpColor.textSecondary).frame(minWidth: 80, alignment: .leading)
                    Text(value).font(MfpFont.bodySm).foregroundStyle(MfpColor.textPrimary)
                }
            }
        }
    }
}

func memberMeta(_ member: MemberItem, viewer: Viewer, invites: [PendingInvite]) -> String {
    if member.status == .pending {
        return FamilyRules.invite(of: invites, memberId: member.memberId, type: .join)?.state == .expired ? T.familyMetaPendingExpired : T.familyMetaPendingOpen
    }
    if member.kind == .dependent { return member.isGuardianOf || viewer.isAdmin ? T.familyMetaDependentGuardian : T.familyMetaDependent }
    return T.familyMetaAdult(member.role == .admin ? T.roleAdmin : T.roleMember)
}

struct StatusBadge: View {
    let member: MemberItem
    var body: some View {
        if member.status == .pending { MfpBadge(T.badgePending, tone: .warning) }
        else if member.kind == .dependent { MfpBadge(T.badgeDependent, tone: .info) }
        else { MfpBadge(T.badgeActive, tone: .success) }
    }
}
