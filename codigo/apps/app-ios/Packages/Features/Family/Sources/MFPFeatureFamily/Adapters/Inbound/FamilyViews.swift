import MFPConfig
import MFPDesignSystem
import MFPNavigation
import SwiftUI

/// Tela Família (RF-IDF-FAMILIA-002/-003, RF-IDF-CONVITE-003, RF-IDF-MEMBRO-010). Lista com "você" primeiro;
/// administradores renomeiam e adicionam membros.
struct FamilyListView: View {
    @State var model: FamilyListModel
    let navigator: any Navigator
    @State private var renaming = false

    var body: some View {
        Group {
            switch model.state {
            case .loading:
                ProgressView(T.familyLoading).frame(maxWidth: .infinity, maxHeight: .infinity)
            case .failed(let error):
                MfpEmptyState(error.kind == .forbidden ? T.familyNoAccess : T.familyLoadError, systemImage: "exclamationmark.triangle", tone: .danger) {
                    if error.kind != .forbidden { MfpButton(T.commonRetry, variant: .outline) { Task { await model.refresh() } } }
                }
            case .ready(let data):
                List {
                    if data.viewer.isAdmin {
                        Text(T.familyAdminHelp).font(MfpFont.bodySm).foregroundStyle(MfpColor.textSecondary).listRowBackground(Color.clear)
                    }
                    ForEach(data.members) { member in
                        let row = MfpListItem(member.memberId == data.viewer.memberId ? T.commonYou(member.displayName) : member.displayName,
                                              meta: memberMeta(member, viewer: data.viewer, invites: data.invites)) {
                            MfpAvatar(member.displayName, tone: MfpAvatar.tone(for: member.memberId))
                        } trailing: { StatusBadge(member: member) }
                        if FamilyRules.canOpen(data.viewer, member) {
                            NavigationLink(value: Route.familyMember(id: member.memberId)) { row }
                        } else {
                            row
                        }
                    }
                    .listRowBackground(MfpColor.bgSurface)
                }
                .scrollContentBackground(.hidden)
                .refreshable { await model.refresh() }
                .safeAreaInset(edge: .bottom) {
                    if data.viewer.isAdmin {
                        NavigationLink(value: Route.familyAdd) { Label(T.familyAdd, systemImage: "plus") }
                            .buttonStyle(.mfp(.primary, large: true))
                            .padding(MfpSpace.s4)
                            .frame(maxWidth: 480)
                    }
                }
                .toolbar {
                    if data.viewer.isAdmin {
                        ToolbarItem(placement: .primaryAction) {
                            Button(T.familyRename, systemImage: "pencil") { renaming = true }
                        }
                    }
                }
                .nameDialog(T.familyRenameTitle, isPresented: $renaming, initial: data.family.name, help: T.familyRenameHelp) { name in
                    await model.rename(name)
                }
            }
        }
        .background(MfpColor.bgApp)
        .navigationTitle(T.familyTitle)
        .modifier(ToastOverlay(flash: model.flash))
        .task { await model.refresh() }
        .onChange(of: model.noFamily) { _, none in if none { navigator.go(to: .familyCreate) } }
    }
}

/// Adicionar membro (RF-IDF-CONVITE-001/-002, RF-IDF-MEMBRO-001).
struct AddMemberView: View {
    @State var model: AddMemberModel
    let legal: LegalLinks
    let onDependentCreated: (String) -> Void
    @Environment(\.dismiss) private var dismiss
    @State private var share: ShareRequest?

    var body: some View {
        MfpScreen {
            if model.actionError != nil {
                MfpBanner(model.dependent ? T.addErrorDependent : T.addErrorAdult, tone: .danger)
            }
            VStack(alignment: .leading, spacing: MfpSpace.s1) {
                Text(T.commonName).font(MfpFont.label)
                TextField(T.addPlaceholder, text: $model.name)
                    .textFieldStyle(.roundedBorder)
                    .submitLabel(.done)
                    .onSubmit { submit() }
                    .onChange(of: model.name) { _, v in if v.count > nameMaxLength { model.name = String(v.prefix(nameMaxLength)) } }
                Text(T.commonNameHelp).font(MfpFont.caption).foregroundStyle(MfpColor.textSecondary)
            }
            Toggle(isOn: $model.dependent) {
                VStack(alignment: .leading) {
                    Text(T.addDependent).font(MfpFont.title)
                    Text(T.addDependentHelp).font(MfpFont.bodySm).foregroundStyle(MfpColor.textSecondary)
                }
            }
            .padding(MfpSpace.s3)
            .background(MfpColor.bgSurface, in: .rect(cornerRadius: MfpRadius.md))
            if model.dependent {
                MfpBanner(T.addDependentNoteBody, title: T.addDependentNoteTitle)
                MfpBanner(T.addDependentWarningBody, title: T.addDependentWarningTitle, tone: .warning)
                Link(T.addPrivacyPolicy, destination: legal.dependents).font(MfpFont.bodySm)
            } else {
                MfpBanner(T.addAdultNoteBody, title: T.addAdultNoteTitle)
            }
            MfpButton(model.busy ? T.addSubmitting : model.dependent ? T.addSubmitDependent : T.addSubmitAdult,
                      busy: model.busy, large: true, systemImage: model.dependent ? nil : "square.and.arrow.up") { submit() }
            .disabled(!model.valid)
        }
        .navigationTitle(T.addTitle)
        .sheet(item: $share, onDismiss: { dismiss() }) { ShareInviteSheet(request: $0) }
    }

    /// The main action, from the button or the keyboard's return key (Field, "Envio pelo teclado").
    private func submit() {
        guard model.valid, !model.busy else { return }
        Task {
            switch await model.submit() {
            case .shared(let request): share = request
            case .dependent(let id): onDependentCreated(id)
            case nil: break
            }
        }
    }
}

/// Criar sua família (RF-IDF-FAMILIA-001, RF-IDF-AUTH-005/-008). Tela de entrada, sem a navegação do app.
struct CreateFamilyView: View {
    @State var model: CreateFamilyModel
    let navigator: any Navigator
    @State private var signingOut = false

    var body: some View {
        MfpScreen(maxWidth: 480) {
            switch model.state {
            case .loading:
                ProgressView(T.commonLoading).frame(maxWidth: .infinity)
            case .failed:
                MfpEmptyState(T.createError, tone: .danger) { MfpButton(T.commonRetry, variant: .outline) { Task { await model.refresh() } } }
            case .ready(let displayName):
                Text(T.createHello(FamilyRules.firstName(displayName))).font(MfpFont.label).foregroundStyle(MfpColor.textSecondary)
                Text(T.createTitle).font(MfpFont.h1).foregroundStyle(MfpColor.textPrimary)
                if let left = model.leftFamily { MfpBanner(T.createLeft(left), tone: .warning) }
                Text(T.createLead).font(MfpFont.body).foregroundStyle(MfpColor.textSecondary)
                VStack(alignment: .leading, spacing: MfpSpace.s1) {
                    Text(T.createNameLabel).font(MfpFont.label)
                    TextField(T.createNameLabel, text: $model.name).textFieldStyle(.roundedBorder)
                        .submitLabel(.done)
                        .onSubmit { if FamilyRules.isValidName(model.name), !model.busy { Task { await model.create() } } }
                    Text(T.createNameHelp).font(MfpFont.caption).foregroundStyle(MfpColor.textSecondary)
                }
                MfpBanner(T.createInviteBody, title: T.createInviteTitle)
                if let error = errorText(model.actionError) { MfpBanner(error, tone: .danger) }
                MfpButton(model.busy ? T.createSubmitting : T.createSubmit, busy: model.busy, large: true) { Task { await model.create() } }
                    .disabled(!FamilyRules.isValidName(model.name))
                MfpButton(T.commonSignOut, variant: .text) { signingOut = true }
            }
        }
        .task { await model.refresh() }
        .onChange(of: model.next) { _, next in
            switch next {
            case .terms: navigator.go(to: .accountTerms)
            case .home: navigator.go(to: .home)
            case nil: break
            }
        }
        .alert(T.createSignOutTitle, isPresented: $signingOut) {
            Button(T.commonSignOut, role: .destructive) { Task { await model.signOut() } }
            Button(T.commonCancel, role: .cancel) {}
        } message: { Text(T.createSignOutBody) }
    }
}
