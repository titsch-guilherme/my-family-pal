import MFPConfig
import MFPDesignSystem
import MFPNavigation
import SwiftUI

/// Family screen (RF-IDF-FAMILIA-002/-003, RF-IDF-CONVITE-003, RF-IDF-MEMBRO-010). List with "you" first;
/// admins rename and add members.
struct FamilyListView: View {
    @State var model: FamilyListModel
    let navigator: any Navigator
    /// "Nome da família" dialog open (capture tests can open it already open).
    @State var renaming = false

    /// "Sobre o app" after the members (RF-IDF-SOBRE-001).
    private var aboutLink: some View {
        NavigationLink(value: Route.familyAbout) { AboutEntry() }.buttonStyle(.plain)
    }

    /// "Adicionar membro" for the admin; "Adicionar dependente" for the member (Familia `membro`, DIV-015).
    private var addLabel: some View {
        HStack(spacing: MfpSpace.s2) {
            StrokeGlyph(MfpGlyph.add, lineWidth: 2.2).frame(width: 20, height: 20).accessibilityHidden(true)
            Text(model.state.value?.viewer.isAdmin == false ? T.familyAddDependent : T.familyAdd)
        }
    }

    var body: some View {
        Group {
            switch model.state {
            case .loading:
                // RF-IDF-SOBRE-001 C04: "Sobre o app" stays available while the family loads or fails.
                VStack(spacing: MfpSpace.s4) {
                    // First load with nothing stored: the skeleton of the list after 300 ms (RN-APP-DADOS-007).
                    MfpFirstLoad { MfpSkeletonList(label: T.familyLoading) }
                        .padding(.horizontal, MfpSpace.s4)
                        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .top)
                    aboutLink.padding(.horizontal, MfpSpace.s4).padding(.bottom, MfpSpace.s4)
                }
            case .failed(let error):
                VStack(spacing: MfpSpace.s4) {
                    MfpEmptyState(error.kind == .forbidden ? T.familyNoAccess : T.familyLoadError, systemImage: "exclamationmark.triangle", tone: .danger) {
                        if error.kind != .forbidden { MfpButton(T.commonRetry, variant: .outline) { Task { await model.refresh() } } }
                    }
                    aboutLink.padding(.horizontal, MfpSpace.s4).padding(.bottom, MfpSpace.s4)
                }
            case .ready(let data):
                // As in the prototype: help text and the member cards (8 pt apart) in a 560 pt column, 12 pt between
                // blocks; "Adicionar membro" anchored in the ActionDock.
                MfpScreen(maxWidth: 560, spacing: MfpSpace.s3) {
                    FamilyHelp(viewer: data.viewer)
                    VStack(spacing: MfpSpace.s2) {
                        ForEach(FamilyRules.visibleMembers(data.viewer, data.members)) { member in
                            let row = MfpListItem(member.memberId == data.viewer.memberId ? T.commonYou(member.displayName) : member.displayName,
                                                  meta: memberMeta(member, viewer: data.viewer, invites: data.invites)) {
                                MfpAvatar(member.displayName, tone: MfpAvatar.tone(for: member.memberId))
                            } trailing: { StatusBadge(member: member, viewer: data.viewer) }
                            if FamilyRules.canOpen(data.viewer, member) {
                                NavigationLink(value: Route.familyMember(id: member.memberId)) { row }.buttonStyle(.plain)
                            } else {
                                row
                            }
                        }
                    }
                    // Preferências of the dependent with a linked account (r27, IDF-P-28), before "Sobre o app".
                    if data.viewer.isDependent {
                        NavigationLink(value: Route.familyPreferences) { PreferencesEntry() }.buttonStyle(.plain)
                    }
                    aboutLink.padding(.top, MfpSpace.s3)
                } dock: {
                    if data.viewer.isGuardian {
                        MfpActionDock {
                            if model.isOnline {
                                NavigationLink(value: Route.familyAdd) { addLabel }
                                    .buttonStyle(.mfp(.primary, large: true))
                            } else {
                                // RF-APP-DADOS-004 C01: unavailable offline; tapping explains.
                                Button { model.requireOnline() } label: { addLabel }
                                    .buttonStyle(.mfp(.primary, large: true))
                                    .mfpUnavailable(true)
                                    .accessibilityAddTraits(.isButton)
                                    .accessibilityValue(T.dataOfflineAction)
                            }
                        }
                    }
                }
                .refreshable { await model.userRefresh() }
                .nameDialog(T.familyRenameTitle, isPresented: $renaming, initial: data.family.name, help: T.familyRenameHelp) { name in
                    await model.rename(name)
                }
            }
        }
        .background(MfpColor.bgApp)
        // Below the TopBar, as in the prototype.
        .dataStatus(model, hasData: model.state.value != nil)
        // Large TopBar of the root screen: the family name as overline and "Renomear" (pencil) for admins.
        .mfpTopBar(T.familyTitle, overline: model.state.value?.family.name, large: true, back: false) {
            if model.state.value?.viewer.isAdmin == true {
                MfpIconButton(T.familyRename, glyph: MfpGlyph.edit) { if model.requireOnline() { renaming = true } }
                    .mfpUnavailable(!model.isOnline)
            }
        }
        .modifier(ToastOverlay(flash: model.flash))
        .task { await model.load() }
        .onChange(of: model.noFamily) { _, none in if none { navigator.go(to: .familyCreate) } }
    }
}

/// Add member (RF-IDF-CONVITE-001/-002, RF-IDF-MEMBRO-001).
struct AddMemberView: View {
    @State var model: AddMemberModel
    let legal: LegalLinks
    let onDependentCreated: (String) -> Void
    /// In the list-detail pane (≥ 840 pt): without the back button; closing the share goes back to the list.
    var onClose: (() -> Void)? = nil
    @Environment(\.dismiss) private var dismiss
    @State private var share: ShareRequest?
    #if DEBUG
    let inspection = ViewInspection<Self>()
    #endif

    var body: some View {
        // mfp-screen__body--form: 560 max width counting the 24 inset on both sides, centered (512 of content).
        MfpScreen(maxWidth: 512, spacing: MfpSpace.s5) {
            if model.actionError != nil {
                MfpBanner(model.addsDependent ? T.addErrorDependent : T.addErrorAdult, tone: .danger)
            }
            MfpField(T.commonName, text: $model.name, help: T.commonNameHelp, placeholder: T.addPlaceholder, kind: .name,
                     maxLength: nameMaxLength, onSubmit: { submit() })
            // A member without the admin role adds only dependents: no checkbox (Convite `membro`, DIV-015).
            if model.onlyDependent {
                Text(T.addAdultsByAdmin).font(MfpFont.bodySm).foregroundStyle(MfpColor.textSecondary).mfpLineHeight(1.45, size: 14)
            } else {
                MfpCheckbox(T.addDependent, isOn: $model.dependent, description: T.addDependentHelp, card: true)
            }
            if model.addsDependent {
                MfpBanner(T.addDependentNoteBody, title: T.addDependentNoteTitle, glyph: MfpGlyph.shield)
                // "Política de privacidade" is a link inside the notice text, as in the prototype.
                MfpBanner(T.addDependentWarningBody, title: T.addDependentWarningTitle, tone: .warning, glyph: MfpGlyph.warning,
                          link: (T.addPrivacyPolicy, legal.dependents))
            } else {
                MfpBanner(T.addAdultNoteBody, title: T.addAdultNoteTitle, glyph: MfpGlyph.share)
            }
        } dock: {
            MfpActionDock {
                MfpButton(model.busy ? T.addSubmitting : model.addsDependent ? T.addSubmitDependent : T.addSubmitAdult,
                          busy: model.busy, large: true, systemImage: model.addsDependent ? nil : "square.and.arrow.up") { submit() }
                .disabled(!model.valid)
            }
        }
        .mfpTopBar(model.onlyDependent ? T.addDependentTitle : T.addTitle, back: onClose == nil, backLabel: T.commonBack)
        .mfpHidesTabBarOnPhone()
        .task { await model.prepare() }
        .sheet(item: $share, onDismiss: { if let onClose { onClose() } else { dismiss() } }) { ShareInviteSheet(request: $0) }
        #if DEBUG
        .onReceive(inspection.notice) { inspection.visit(self, $0) }
        #endif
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

/// Create your family (RF-IDF-FAMILIA-001, RF-IDF-AUTH-005/-008). Entry screen, without the app navigation, like the
/// prototype: logo and avatar (Seu perfil) on top; greeting, title, text, the name Field and the invite notice
/// in the middle; "Criar família" and "Sair da conta" anchored at the bottom.
struct CreateFamilyView: View {
    @State var model: CreateFamilyModel
    let navigator: any Navigator
    @State private var signingOut = false

    var body: some View {
        Group {
            switch model.state {
            case .loading:
                ProgressView(T.commonLoading).frame(maxWidth: .infinity, maxHeight: .infinity).background(MfpColor.bgApp)
            case .failed:
                MfpEntryScreen {
                    MfpBrandLogo(T.brand)
                } bottom: {
                    MfpEmptyState(T.createError, tone: .danger) { MfpButton(T.commonRetry, variant: .outline) { Task { await model.refresh() } } }
                }
            case .ready(let displayName):
                let first = FamilyRules.firstName(displayName)
                MfpEntryScreen {
                    HStack {
                        MfpBrandLogo(T.brand)
                        Spacer(minLength: 0)
                        Button { navigator.go(to: .account) } label: { MfpAvatar(displayName, size: .small) }
                            .buttonStyle(.mfpIcon())
                            .accessibilityLabel(T.createProfileLabel(first))
                    }
                } middle: {
                    if let left = model.leftFamily { MfpBanner(T.createLeft(left), tone: .warning, glyph: MfpGlyph.none) }
                    VStack(alignment: .leading, spacing: 0) {
                        Text(T.createHello(first)).font(MfpFont.label).foregroundStyle(MfpColor.textSecondary)
                        // mfp-text-h1 28/1.15 (6 pt below the overline) and mfp-text-body 16/1.5 (10 pt below).
                        Text(T.createTitle).font(MfpFont.h1).foregroundStyle(MfpColor.textPrimary)
                            .mfpLineHeight(1.15, size: 28, serif: true).padding(.top, 6)
                            .accessibilityAddTraits(.isHeader)
                        MfpParagraph(T.createLead, size: 16, lineHeight: 1.5, color: MfpColor.textSecondary).padding(.top, 10)
                    }
                    MfpField(T.createNameLabel, text: $model.name, help: T.createNameHelp, kind: .name, maxLength: nameMaxLength,
                             onSubmit: { if FamilyRules.isValidName(model.name), !model.busy { Task { await model.create() } } })
                    MfpBanner(T.createInviteBody, title: T.createInviteTitle, glyph: MfpGlyph.link)
                } bottom: {
                    if let error = errorText(model.actionError) { MfpBanner(error, tone: .danger) }
                    MfpButton(model.busy ? T.createSubmitting : T.createSubmit, busy: model.busy, large: true) { Task { await model.create() } }
                        .disabled(!FamilyRules.isValidName(model.name))
                    MfpButton(T.commonSignOut, variant: .text) { signingOut = true }
                }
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
        .mfpDialog(isPresented: $signingOut) {
            MfpDialog(T.createSignOutTitle, actions: [
                MfpDialogAction(T.commonCancel) { signingOut = false },
                MfpDialogAction(T.commonSignOut, variant: .primary) { signingOut = false; Task { await model.signOut() } },
            ], onDismiss: { signingOut = false }) { MfpDialogBody(T.createSignOutBody) }
        }
    }
}
