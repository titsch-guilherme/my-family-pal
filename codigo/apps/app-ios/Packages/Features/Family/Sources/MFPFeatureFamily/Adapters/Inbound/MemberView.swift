import MFPDesignSystem
import MFPNavigation
import SwiftUI

/// Detalhe de um membro: PerfilAdulto, Dependente ou MembroPendente. As ações seguem o papel de quem vê
/// (RN-IDF-MEMBRO-012); o serviço verifica cada uma de novo.
/// The confirmations of the member screen that can be opened from outside (`MemberView.opening`).
enum MemberDialog { case signOut, deleteAccount, promote, remove, cancelInvite }

/// Two sliders ("Padrões de treino", prototype Dependente).
private let trainingGlyph = "M4 7h10M18 7h2M4 17h2M10 17h10M18 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0zM10 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0z"

struct MemberView: View {
    @State var model: MemberModel
    let navigator: any Navigator
    /// Painel de detalhe da lista-detalhe (FamiliaAdaptativa, ≥ 840 pt): título h2 no lugar da TopBar, sem ActionDock e
    /// ações lado a lado (`mfp-cluster`); `onClose` volta para "Escolha um membro" quando o membro sai da família.
    var pane = false
    var onClose: (() -> Void)? = nil
    @Environment(\.dismiss) private var dismiss
    /// Dialog the screen starts with. `nil` in the app; the capture tests use it to draw each confirmation as the app
    /// shows it, built by the same code the buttons call.
    var opening: MemberDialog? = nil
    @State private var confirm: Confirm?
    @State private var openingClosed = false
    @State var renaming = false
    /// "Padrões de treino" of the dependent, open (the capture tests can start with it).
    @State var training: TrainingDefaultsModel?
    #if DEBUG
    let inspection = ViewInspection<Self>()
    #endif

    var body: some View {
        Group {
            if pane {
                ScrollView {
                    VStack(alignment: .leading, spacing: MfpSpace.s4) {
                        Text(title).font(MfpFont.h2).foregroundStyle(MfpColor.textPrimary).mfpLineHeight(1.2, size: 22, serif: true)
                            .accessibilityAddTraits(.isHeader)
                        content
                    }
                    .frame(maxWidth: 1040, alignment: .leading)
                    .padding(.top, MfpSpace.s2)
                    .padding(.bottom, MfpSpace.s6)
                    .frame(maxWidth: .infinity, alignment: .leading)
                }
                .background(MfpColor.bgApp)
            } else {
                MfpScreen { content } dock: {
                    if case .ready(let c) = model.state, c.member.status == .pending { pendingDock(c) }
                }
                .refreshable { await model.userRefresh() }
                .dataStatus(model, hasData: model.state.value != nil)
                .mfpTopBar(title, backLabel: T.commonBack)
                .mfpHidesTabBarOnPhone()
            }
        }
        .task { await model.load() }
        .onChange(of: model.noFamily) { _, none in if none { navigator.go(to: .familyCreate) } }
        .confirmHost(presented)
        .nameDialog(model.state.value?.member.status == .pending ? T.pendingFixName : T.adultEditName, isPresented: $renaming,
                    initial: model.state.value?.member.displayName ?? "",
                    help: model.state.value?.member.status == .pending ? T.pendingFixNameHelp(model.state.value?.member.displayName ?? "") : T.adultEditNameHelp) {
            await model.rename($0)
        }
        .sheet(item: $model.share) { ShareInviteSheet(request: $0) }
        .mfpSheet(item: training) { TrainingDefaultsSheet(model: $0, onClose: { training = nil }) }
        .mfpDialog(isPresented: $model.needsReauth) {
            MfpDialog(T.adultReauthTitle, actions: [
                MfpDialogAction(T.commonCancel) { model.needsReauth = false },
                MfpDialogAction(T.adultReauthConfirm, variant: .primary) { Task { await model.reauthenticate() } },
            ], onDismiss: { model.needsReauth = false }) { MfpDialogBody(T.adultReauthBody) }
        }
        #if DEBUG
        .onReceive(inspection.notice) { inspection.visit(self, $0) }
        #endif
    }

    @ViewBuilder private var content: some View {
        switch model.state {
        case .loading: ProgressView(T.commonLoading).frame(maxWidth: .infinity)
        case .failed(let error) where error.memberIsGone:
            MfpEmptyState(T.memberNotFound, systemImage: "person.crop.circle.badge.questionmark", tone: .danger)
        case .failed:
            // Nothing on screen yet and the read failed: as in the member list.
            MfpEmptyState(T.familyLoadError, systemImage: "exclamationmark.triangle", tone: .danger) {
                MfpButton(T.commonRetry, variant: .outline) { Task { await model.refresh() } }
            }
        case .ready(let c):
            if model.actionError != .reauthenticationRefused, let error = errorText(model.actionError) { MfpBanner(error, tone: .danger) }
            if c.member.status == .pending { pending(c) }
            else if c.member.kind == .dependent { dependent(c) }
            else { adult(c) }
        }
    }

    /// Ações do perfil: empilhadas, 12 pt entre elas, na largura da coluna (`mfp-stack`) ou, no painel, lado a lado (`mfp-cluster`).
    private func actions<Content: View>(@ViewBuilder _ buttons: () -> Content) -> some View {
        let layout = pane ? AnyLayout(MfpCluster()) : AnyLayout(VStackLayout(alignment: .leading, spacing: MfpSpace.s3))
        return layout { buttons() }.environment(\.mfpInlineButtons, pane)
    }

    private func back() { if let onClose { onClose() } else { dismiss() } }

    private var title: String {
        guard let c = model.state.value else { return "" }
        return c.own && c.member.kind == .adult ? T.adultOwnTitle : c.member.displayName
    }

    private func run(_ action: @escaping () async -> Bool, thenBack: Bool) -> () async -> Void {
        { if await action(), thenBack { back() } }
    }

    /// Cartão do membro (`mfp-card__header`); no PerfilAdulto os fatos ficam no mesmo cartão, 16 pt abaixo.
    private func header(_ c: MemberModel.Content, name: String, meta: String, badge: some View,
                        facts: [(String, String)] = []) -> some View {
        MfpCard {
          VStack(alignment: .leading, spacing: MfpSpace.s4) {
            HStack(spacing: MfpSpace.s3) {
                MfpAvatar(c.member.displayName, tone: MfpAvatar.tone(for: c.member.memberId), size: .large)
                // Título e meta em blocos seguidos, sem vão (spans display:block do protótipo).
                VStack(alignment: .leading, spacing: 0) {
                    Text(name).font(MfpFont.title).foregroundStyle(MfpColor.textPrimary)
                    Text(meta.replacingOccurrences(of: " · ", with: "\u{00A0}· ")).font(MfpFont.bodySm)
                        .foregroundStyle(MfpColor.textSecondary).mfpLineHeight(1.45, size: 14)
                }
                .frame(maxWidth: .infinity, alignment: .leading)
                .layoutPriority(1)
                badge.fixedSize()
            }
            if !facts.isEmpty { Facts(rows: facts) }
          }
        }
    }

    // MARK: Adulto

    @ViewBuilder private func adult(_ c: MemberModel.Content) -> some View {
        let m = c.member, name = m.displayName, familyName = c.data.family.name
        let onlyAdmin = c.onlyAdmin, onlyAdult = c.onlyActiveAdult, has = c.actions
        let role = m.role == .admin ? T.roleAdmin : T.roleMember
        header(c, name: c.own ? T.commonYou(name) : name, meta: T.familyMetaAdult(role), badge: MfpBadge(T.badgeActive, tone: .success),
               facts: [c.own ? c.profile.email.map { (T.adultEmail, $0) } : nil, (T.adultRole, role), (T.adultStatus, T.badgeActive),
                       c.own ? (T.adultFamily, familyName) : nil].compactMap { $0 })
        // Under the card, as the prototype `reautenticacaoRecusada`.
        if model.actionError == .reauthenticationRefused { MfpBanner(T.adultReauthRefused, tone: .danger) }
        if c.own && onlyAdmin && !onlyAdult { MfpBanner(T.adultOnlyAdminNote) }
        if c.own && onlyAdult { MfpBanner(T.adultOnlyAdultNote) }

        if c.own {
            actions {
                MfpButton(T.adultEditName, variant: .outline) { renaming = true }
                if has.contains(.demoteSelf) {
                    MfpButton(T.adultDemoteSelf, variant: .outline) {
                        confirm = Confirm(title: T.adultDemoteSelfTitle, confirm: T.adultDemoteSelfConfirm, body: T.adultDemoteSelfBody,
                                          action: run({ await model.changeRole(.member) }, thenBack: true))
                    }
                }
                MfpButton(T.commonSignOut, variant: .text) { confirm = dialog(.signOut, c) }
            }
            // Preferências (r27, IDF-P-25): language, units and "Personalizar navegação", after the account actions and
            // before the danger zone (PerfilAdulto, FamiliaAdaptativa).
            Button { navigator.go(to: .familyPreferences) } label: { PreferencesEntry() }.buttonStyle(.plain)
        } else if !has.isEmpty {
            actions {
                if has.contains(.demote) {
                    MfpButton(T.adultDemote, variant: .outline) {
                        confirm = Confirm(title: T.adultDemoteTitle(name), confirm: T.adultDemoteConfirm, body: T.adultDemoteBody(name),
                                          action: { _ = await model.changeRole(.member) })
                    }
                } else {
                    MfpButton(T.adultPromote, variant: .secondary) { confirm = dialog(.promote, c) }
                }
            }
        }
        if !c.own {
            // PerfilAdulto sets line-height 1.5; the FamiliaAdaptativa pane keeps the caption's own 1.3.
            Text(T.adultPrivacy).font(MfpFont.caption).foregroundStyle(MfpColor.textSecondary).mfpLineHeight(pane ? 1.3 : 1.5, size: 12)
        }
        // Zona de perigo (RN-IDF-MEMBRO-014, RF-IDF-MEMBRO-008 C03 and C04): the actions that delete data or take access
        // away leave the list and go to the last section of the profile, each with what it deletes.
        MfpDangerZone(T.adultDangerZone, actions: dangerActions(c))
    }

    /// The danger zone of an adult profile: Sair da família and Excluir conta on the own one; Remover da família on another
    /// adult's, for the admin. Nothing for whoever has no destructive action.
    private func dangerActions(_ c: MemberModel.Content) -> [MfpDangerAction] {
        let familyName = c.data.family.name, onlyAdmin = c.onlyAdmin, onlyAdult = c.onlyActiveAdult
        if c.own {
            return [
                MfpDangerAction("leave", label: T.adultLeave,
                                note: onlyAdult ? T.adultLeaveNoteOnlyAdult : onlyAdmin ? T.adultLeaveNoteLastAdmin : T.adultLeaveNote) {
                    if onlyAdmin && !onlyAdult {
                        confirm = Confirm(title: T.adultLeaveBlockedTitle, confirm: T.adultLeaveBlockedConfirm, body: T.adultLeaveBlockedBody,
                                          dismiss: T.adultLeaveBlockedCancel, action: { back() })
                    } else if onlyAdult {
                        confirm = Confirm(title: T.adultLeaveOnlyTitle, confirm: T.adultLeaveOnlyConfirm,
                                          items: [T.adultLeaveOnlyItem1, T.adultLeaveOnlyItem2, T.adultLeaveOnlyItem3], destructive: true,
                                          action: { _ = await model.leave() })
                    } else {
                        confirm = Confirm(title: T.adultLeaveTitle(familyName), confirm: T.adultLeave,
                                          items: [T.adultLeaveItem1, T.adultLeaveItem2, T.adultLeaveItem3], destructive: true,
                                          action: { _ = await model.leave() })
                    }
                },
                MfpDangerAction("delete", label: T.adultDeleteAccount, note: onlyAdmin || onlyAdult ? T.adultDeleteNoteFamily : T.adultDeleteNote,
                                busy: model.busy) { confirm = dialog(.deleteAccount, c) },
            ]
        }
        guard c.actions.contains(.remove) else { return [] }
        return [MfpDangerAction("remove", label: T.adultRemove, note: T.adultRemoveNote(c.member.displayName)) { confirm = dialog(.remove, c) }]
    }

    // MARK: Dependente

    @ViewBuilder private func dependent(_ c: MemberModel.Content) -> some View {
        let m = c.member, name = m.displayName, guardian = c.data.viewer.isGuardian
        let link = c.linkInvite, linkState = c.dependentLink
        // No painel (FamiliaAdaptativa) a situação da conta Google vai para o cartão do membro.
        let accountFact = linkState == .linked ? T.dependentLinked : linkState == .none ? T.dependentNoAccount : T.dependentLinkPending
        header(c, name: c.own ? T.commonYou(name) : name, meta: guardian ? T.dependentMeta : T.dependentMetaOther,
               badge: MfpBadge(T.badgeDependent, tone: .info), facts: pane ? [(T.dependentAccountTitleShort, accountFact)] : [])
        if guardian {
            // Only the shortcuts whose destination exists in this app variant (ADR-0051); with none, the card is hidden.
            let controls = [(T.dependentGoals, MfpGlyph.food, MfpModule.alimentacao, Route.goals),
                            (T.dependentObjectives, MfpGlyph.health, MfpModule.saude, Route.goals),
                            (T.dependentWorkouts, MfpGlyph.workout, MfpModule.saude, Route.workouts)]
                .filter { navigator.allows($0.3) }
            if !controls.isEmpty {
                MfpCard {
                    VStack(alignment: .leading, spacing: 0) {
                        // mfp-card__title--display e mfp-card__body (6 pt abaixo); lista dividida e compacta 12 pt abaixo.
                        Text(T.dependentControlTitle).font(MfpFont.h3).foregroundStyle(MfpColor.textPrimary).accessibilityAddTraits(.isHeader)
                        Text(T.dependentControlBody(name)).font(MfpFont.bodySm).foregroundStyle(MfpColor.textSecondary)
                            .mfpLineHeight(1.45, size: 14).padding(.top, 6)
                        VStack(spacing: 0) {
                            ForEach(Array(controls.enumerated()), id: \.offset) { index, item in
                                if index > 0 { MfpListDivider() }
                                manage(item.0, item.1, item.2) { navigator.go(to: item.3) }
                            }
                            // With or without a linked account: who changes them is the guardian (C05, DEC-1151).
                            if navigator.allows(.workouts) {
                                MfpListDivider()
                                manage(T.preferencesTraining, trainingGlyph, .saude) {
                                    let defaults = model.trainingDefaults()
                                    training = defaults
                                    Task { await defaults?.load() }
                                }
                            }
                        }
                        .mfpDividedList()
                        .padding(.top, MfpSpace.s3)
                    }
                }
            }
            if !(pane && linkState == .none) { accountCard(name: name, link: link, linkState: linkState, email: c.linkedEmail) }
            actions {
                if pane && linkState == .none {
                    MfpButton(T.dependentShareLink, busy: model.busy) { Task { await model.inviteAccountLink() } }
                }
                MfpButton(T.adultEditName, variant: .outline) { renaming = true }
                MfpButton(T.adultRemove, variant: .danger) {
                    confirm = Confirm(title: T.dependentRemoveTitle(name), confirm: T.dependentRemoveConfirm,
                                      items: [T.dependentRemoveItem1(name), T.dependentRemoveItem2, T.dependentRemoveItem3], destructive: true,
                                      action: run({ await model.remove() }, thenBack: true))
                }
            }
            // Painel da lista-detalhe sem o cartão da conta: a nota de conversão vem depois das ações (FamiliaAdaptativa, r14).
            if pane && linkState == .none {
                Text(T.dependentConvertHelp).font(MfpFont.caption).foregroundStyle(MfpColor.textSecondary).mfpLineHeight(1.5, size: 12)
            }
        } else if c.actions.contains(.signOut) {
            // Dependente com conta vinculada sai da conta pelo próprio perfil (RF-IDF-AUTH-008). Sem "Excluir conta"
            // (RN-IDF-AUTH-010) nem "Sair da família" (RN-IDF-MEMBRO-007): só o responsável desvincula ou remove.
            actions {
                MfpButton(T.commonSignOut, variant: .text) {
                    confirm = Confirm(title: T.adultSignOutTitle, confirm: T.commonSignOut, body: T.adultSignOutBody, action: { await model.signOut() })
                }
            }
        }
    }

    /// Cartão "Conta Google (opcional)" do dependente: vínculo, convite de vínculo e conversão em adulto.
    private func accountCard(name: String, link: PendingInvite?, linkState: DependentLink, email: String?) -> some View {
        // mfp-card__header, mfp-card__body 6 pt abaixo, mfp-card__actions 16 pt abaixo (8 entre botões) e a ajuda
        // (caption 12/1.5) 12 pt abaixo.
        MfpCard {
            VStack(alignment: .leading, spacing: 0) {
                HStack {
                    displayTitle(T.dependentAccountTitle)
                    Spacer()
                    switch linkState {
                    case .linked: MfpBadge(T.dependentLinked, tone: .success)
                    case .none: MfpBadge(T.dependentNoAccount)
                    case .pending, .expired: MfpBadge(T.dependentLinkPending, tone: .warning)
                    }
                }
                Text(linkState == .linked ? T.dependentLinkedBody(name)
                     : linkState == .pending ? T.dependentLinkPendingBody(name, formatDate(link!.expiresAt))
                     : linkState == .expired ? T.dependentLinkExpiredBody(name) : T.dependentNoAccountBody(name))
                    .font(MfpFont.bodySm).foregroundStyle(MfpColor.textSecondary)
                    .mfpLineHeight(1.45, size: 14).padding(.top, 6)
                // Conta vinculada: o e-mail dela (RF-IDF-MEMBRO-004 C03).
                if linkState == .linked, let email { Facts(rows: [(T.adultEmail, email)]).padding(.top, MfpSpace.s3) }
                VStack(spacing: MfpSpace.s2) {
                    switch linkState {
                    case .none: MfpButton(T.dependentShareLink, busy: model.busy) { Task { await model.inviteAccountLink() } }
                    case .pending: MfpButton(T.dependentShareAgain, systemImage: "square.and.arrow.up") { Task { await model.shareAgain(link!) } }
                    case .expired: MfpButton(T.dependentRenewLink, busy: model.busy) { Task { await model.renewInvite() } }
                    case .linked:
                        MfpButton(T.dependentUnlink, variant: .outline) {
                            confirm = Confirm(title: T.dependentUnlinkTitle(name), confirm: T.dependentUnlink, body: T.dependentUnlinkBody(name),
                                              action: { await model.unlink() })
                        }
                        MfpButton(T.dependentConvert, variant: .secondary) {
                            confirm = Confirm(title: T.dependentConvertTitle(name), confirm: T.dependentConvertConfirm,
                                              items: [T.dependentConvertItem1(name), T.dependentConvertItem2(name), T.dependentConvertItem3],
                                              destructive: true, action: { await model.convertToAdult() })
                        }
                    }
                    if let link, linkState == .pending || linkState == .expired {
                        MfpButton(T.dependentCancelLink, variant: .outline) {
                            confirm = Confirm(title: T.dependentCancelLinkTitle, confirm: T.pendingCancel, body: T.dependentCancelLinkBody(name),
                                              destructive: true, action: { _ = await model.revokeInvite(link, leaveScreen: false) })
                        }
                    }
                }
                .padding(.top, MfpSpace.s4)
                if linkState != .linked {
                    Text(T.dependentConvertHelp).font(MfpFont.sans(12, .caption, .medium)).foregroundStyle(MfpColor.textSecondary)
                        .mfpLineHeight(1.5, size: 12).padding(.top, MfpSpace.s3)
                }
            }
        }
    }

    /// Item compacto da lista "o que você gerencia" (ícone do módulo, título e chevron).
    private func manage(_ title: String, _ glyph: String, _ module: MfpModule, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            MfpListItem(title, compact: true, divided: true, chevron: true) {
                // No painel da lista-detalhe (FamiliaAdaptativa) a lista é só de texto.
                if !pane { MfpListItemIcon(path: glyph, module: module) }
            }
        }
        .buttonStyle(.plain)
    }

    /// Título display do cartão; o complemento entre parênteses do catálogo ("(opcional)") sai em body-sm secundário.
    private func displayTitle(_ text: String) -> Text {
        guard let open = text.range(of: " (") else { return Text(text).font(MfpFont.h3).foregroundColor(MfpColor.textPrimary) }
        let head = Text(text[..<open.lowerBound]).font(MfpFont.h3).foregroundColor(MfpColor.textPrimary)
        let tail = Text(text[open.lowerBound...]).font(MfpFont.bodySm).foregroundColor(MfpColor.textSecondary)
        return Text("\(head)\(tail)")
    }

    // MARK: Pendente

    @ViewBuilder private func pending(_ c: MemberModel.Content) -> some View {
        let name = c.member.displayName
        let invite = c.joinInvite
        let expired = invite?.state == .expired
        if pane {
            // FamiliaAdaptativa: situação e link no cartão do membro; compartilhar, corrigir e cancelar lado a lado.
            header(c, name: name, meta: expired ? T.familyMetaPendingExpired : T.familyMetaPendingOpen, badge: MfpBadge(T.badgePending, tone: .warning),
                   facts: invite.map { i in expired ? [(T.pendingSituation, T.pendingExpiredOn(formatDate(i.expiresAt)))]
                                                    : [(T.pendingSituation, T.pendingValidUntil(formatDate(i.expiresAt))), (T.pendingLink, T.pendingLinkHidden)] } ?? [])
            if expired { MfpBanner(T.pendingExpiredBody(name), title: T.pendingExpiredTitle, tone: .warning) }
            actions {
                if let invite {
                    // Mesmo ícone de compartilhar do dock do MembroPendente (FamiliaAdaptativa, r14).
                    MfpButton(expired ? T.pendingRenew : T.pendingShareAgain, busy: model.busy, systemImage: "square.and.arrow.up") {
                        Task { if expired { await model.renewInvite() } else { await model.shareAgain(invite) } }
                    }
                }
                MfpButton(T.pendingFixName, variant: .outline) { renaming = true }
                if let invite { cancelInvite(invite, name: name) }
            }
        } else {
            pendingColumn(c, invite: invite, expired: expired, name: name)
        }
    }

    private func cancelInvite(_ invite: PendingInvite, name: String) -> some View {
        MfpButton(T.pendingCancel, variant: .danger) { confirm = cancelInviteDialog(invite, name: name) }
    }

    private func cancelInviteDialog(_ invite: PendingInvite, name: String) -> Confirm {
        Confirm(title: T.pendingCancelTitle(name), confirm: T.pendingCancel, body: T.pendingCancelBody(name),
                dismiss: T.pendingKeep, destructive: true,
                action: run({ await model.revokeInvite(invite, leaveScreen: true) }, thenBack: true))
    }

    /// The confirmation of an action of this screen: what the button opens, and what `opening` starts with.
    private func dialog(_ kind: MemberDialog, _ c: MemberModel.Content) -> Confirm? {
        let name = c.member.displayName
        switch kind {
        case .signOut:
            return Confirm(title: T.adultSignOutTitle, confirm: T.commonSignOut, body: T.adultSignOutBody, action: { await model.signOut() })
        case .deleteAccount:
            if let items = c.deleteFamilyItems {
                return Confirm(title: T.adultDeleteFamilyTitle, confirm: T.adultDeleteFamilyConfirm, items: items, destructive: true,
                               action: { await model.deleteAccount() })
            }
            return Confirm(title: T.adultDeleteTitle, confirm: T.adultDeleteConfirm,
                           items: [T.adultDeleteItem1, T.adultDeleteItem2, T.adultDeleteItem3, T.adultDeleteItem4], destructive: true,
                           action: { await model.deleteAccount() })
        case .promote:
            return Confirm(title: T.adultPromoteTitle(name), confirm: T.adultPromote, body: T.adultPromoteBody(name),
                           action: { _ = await model.changeRole(.admin) })
        case .remove:
            return Confirm(title: T.adultRemoveTitle(name), confirm: T.adultRemove,
                           items: [T.adultRemoveItem1(name), T.adultRemoveItem2(name), T.adultRemoveItem3(name)], destructive: true,
                           action: run({ await model.remove() }, thenBack: true))
        case .cancelInvite:
            return c.joinInvite.map { cancelInviteDialog($0, name: name) }
        }
    }

    /// The open confirmation: the one a button asked for, or the one the screen starts with until it is closed.
    private var presented: Binding<Confirm?> {
        Binding(get: {
            if let confirm { return confirm }
            guard let opening, !openingClosed, case .ready(let c) = model.state else { return nil }
            return dialog(opening, c)
        }, set: {
            confirm = $0
            if $0 == nil { openingClosed = true }
        })
    }

    @ViewBuilder private func pendingColumn(_ c: MemberModel.Content, invite: PendingInvite?, expired: Bool, name: String) -> some View {
        header(c, name: name, meta: expired ? T.familyMetaPendingExpired : T.familyMetaPendingOpen, badge: MfpBadge(T.badgePending, tone: .warning))
        if expired { MfpBanner(T.pendingExpiredBody(name), title: T.pendingExpiredTitle, tone: .warning) }
        if let invite {
            MfpCard {
                VStack(alignment: .leading, spacing: 10) {
                    Text(T.pendingInvite).font(MfpFont.title)
                    Facts(rows: [
                        (T.pendingSituation, expired ? T.pendingExpiredOn(formatDate(invite.expiresAt)) : T.pendingValidUntil(formatDate(invite.expiresAt))),
                        (T.pendingLink, T.pendingLinkHidden),
                        (T.pendingSees(name), T.pendingSeesValue(name)),
                    ])
                }
            }
        }
        // mfp-stack com 4 pt a mais acima; a ação principal (compartilhar ou gerar outro) fica no ActionDock.
        VStack(alignment: .leading, spacing: MfpSpace.s3) {
            Text(expired ? T.pendingRenewHelp : T.pendingShareAgainHelp).font(MfpFont.bodySm).foregroundStyle(MfpColor.textSecondary)
            MfpButton(T.pendingFixName, variant: .outline) { renaming = true }
            if let invite { cancelInvite(invite, name: name) }
        }
        .padding(.top, 4)
    }

    @ViewBuilder private func pendingDock(_ c: MemberModel.Content) -> some View {
        if let invite = FamilyRules.invite(of: c.data.invites, memberId: c.member.memberId, type: .join) {
            let expired = invite.state == .expired
            MfpActionDock {
                MfpButton(expired ? T.pendingRenew : T.pendingShareAgain, busy: model.busy, large: true, systemImage: "square.and.arrow.up") {
                    Task { if expired { await model.renewInvite() } else { await model.shareAgain(invite) } }
                }
            }
        }
    }
}
