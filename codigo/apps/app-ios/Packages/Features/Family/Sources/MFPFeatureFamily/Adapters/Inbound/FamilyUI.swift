import MFPDesignSystem
import SwiftUI
#if canImport(UIKit)
import LinkPresentation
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
    /// Mostra a confirmação pendente no Dialog do design system, como nos protótipos: título, corpo ou lista de
    /// consequências, "Cancelar" e a ação (perigo quando é destrutiva; com o ícone de alerta quando há consequências).
    func confirmHost(_ confirm: Binding<Confirm?>) -> some View {
        mfpDialog(item: confirm) { spec in
            // Ícone de alerta só nos destrutivos com lista de consequências (PerfilAdulto, Dependente: `danger`);
            // os de corpo curto (cancelar convite, cancelar vínculo) têm só o botão de perigo, como no protótipo.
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

    /// Diálogo de nome (renomear família, editar nome, corrigir nome do convite): Dialog com o Field "Nome" e a ajuda.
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

/// Folha de compartilhamento do convite (RF-IDF-CONVITE-002; protótipo Compartilhar, estado `nativo`): a folha nativa
/// do sistema, não desenhada pelo app, com a prévia do link ("Convite para a família de … · vale por 7 dias") e a
/// mensagem pronta. Sem o link (criado em outro aparelho), um aviso.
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
        // proto-facts: grade `auto 1fr` (a coluna do rótulo tem a largura do maior), 6/16 pt, 14 pt com altura 1,45.
        // Linha de 20,3 pt: 6 pt de espaço + a meia entrelinha de cima e de baixo (8 pt entre linhas e 1 pt nas bordas).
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
    // Dependente com conta vinculada (InicioDependente, estado `familia`).
    if viewer.isDependent {
        if member.memberId == viewer.memberId { return T.familyMetaDependentLinkedSelf }
        if member.kind == .dependent { return T.familyMetaDependent }
        // Todo adulto ativo é responsável pelo dependente (RN-IDF-MEMBRO-004, DIV-015).
        return member.role == .admin ? T.familyMetaYourGuardian : T.familyMetaMemberGuardian
    }
    if member.status == .pending {
        return FamilyRules.invite(of: invites, memberId: member.memberId, type: .join)?.state == .expired ? T.familyMetaPendingExpired : T.familyMetaPendingOpen
    }
    if member.kind == .dependent { return member.isGuardianOf || viewer.isGuardian ? T.familyMetaDependentGuardian : T.familyMetaDependent }
    return T.familyMetaAdult(member.role == .admin ? T.roleAdmin : T.roleMember)
}

/// Texto de apoio da lista: o do administrador, o do membro (gerencia os dependentes) ou o do dependente.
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

/// Dados e conexão acima do conteúdo (protótipo DadosEConexao, RF-APP-DADOS-001 a -003): a faixa de 4 pt do indicador
/// discreto enquanto atualiza, o aviso sem conexão com a hora dos dados, a ação "Atualizar" do VoiceOver e o anúncio
/// "Atualizado" ao terminar.
struct DataStatus: ViewModifier {
    let model: FamilyActionModel
    let hasData: Bool

    func body(content: Content) -> some View {
        content
            .safeAreaInset(edge: .top, spacing: 0) {
                VStack(spacing: 0) {
                    ZStack {
                        if model.refreshing { MfpProgressBar(T.dataRefreshing, showLabel: false) }
                    }
                    .frame(height: 4)
                    if let text = model.offlineText(hasData: hasData) {
                        MfpBanner(text, tone: .warning, glyph: MfpGlyph.warning)
                            .padding(.horizontal, MfpSpace.s4).padding(.vertical, MfpSpace.s2)
                            .accessibilityIdentifier("mfp-offline-banner")
                    }
                }
                .background(MfpColor.bgApp)
            }
            // Leitor de tela: "Atualizar" sem o gesto de puxar (RF-APP-DADOS-002 C03).
            .accessibilityAction(named: Text(T.dataRefresh)) { Task { await model.userRefresh() } }
            .onChange(of: model.refreshedCount) { _, _ in
                AccessibilityNotification.Announcement(T.dataRefreshed).post()
            }
    }
}

extension View {
    func dataStatus(_ model: FamilyActionModel, hasData: Bool) -> some View { modifier(DataStatus(model: model, hasData: hasData)) }
}
