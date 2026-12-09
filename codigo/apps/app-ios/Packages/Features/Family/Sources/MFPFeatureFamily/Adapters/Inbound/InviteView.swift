import MFPConfig
import MFPDesignSystem
import MFPNavigation
import SwiftUI

/// Aceitar convite pelo link (RF-IDF-CONVITE-004 e -009 a -014). Expirado, usado, cancelado e inexistente
/// aparecem iguais; quem já está em outra família precisa sair antes (uma família por conta).
struct InviteView: View {
    @State var model: InviteModel
    let legal: LegalLinks
    let navigator: any Navigator
    @State private var confirm: Confirm?

    var body: some View {
        MfpScreen(maxWidth: 480) {
            switch model.state {
            case .loading:
                ProgressView(T.acceptLoading).frame(maxWidth: .infinity)
            case .networkError:
                MfpEmptyState(T.acceptNetworkTitle, message: T.acceptNetworkBody, systemImage: "wifi.exclamationmark", tone: .danger) {
                    MfpButton(T.commonRetry) { Task { await model.refresh() } }
                }
            case .unavailable:
                MfpEmptyState(T.acceptUnavailableTitle, message: T.acceptUnavailableBody, systemImage: "xmark", tone: .danger) {
                    MfpButton(T.acceptGoToApp, variant: .outline) { navigator.go(to: .home) }
                }
            case .alreadyMember:
                MfpEmptyState(T.acceptAlreadyTitle, message: T.acceptAlreadyBody, systemImage: "checkmark", tone: .success) {
                    MfpButton(T.acceptGoHome) { navigator.go(to: .home) }
                }
            case .signedOut(let preview):
                intro(preview)
                MfpButton(isLink(preview) ? T.acceptSignInAndLink : T.acceptSignInAndAccept, variant: .outline, large: true) {
                    Task { await model.signInAndAccept() }
                }
                legalNotice
            case .ready(let preview, let registered):
                intro(preview)
                if let error = errorText(model.actionError) { MfpBanner(error, tone: .danger) }
                MfpButton(isLink(preview) ? T.acceptLink : T.acceptAccept, busy: model.busy, large: true) { Task { await model.accept() } }
                if !registered { legalNotice }
            case .linkInFamily(let preview):
                if case let .valid(_, _, _, invited) = preview {
                    MfpEmptyState(T.acceptLinkInFamilyTitle, message: T.acceptLinkInFamilyBody(invited), systemImage: "person") {
                        MfpButton(T.acceptOtherAccount, variant: .outline) { Task { await model.signInWithOtherAccount() } }
                        MfpButton(T.acceptGoToApp, variant: .text) { navigator.go(to: .home) }
                    }
                }
            case .otherFamily(let preview, let data, let blocked, let onlyAdult):
                let current = data.family.name
                intro(preview)
                if case let .valid(_, _, inviter, invited) = preview {
                    if blocked {
                        MfpBanner(T.acceptBlockedBody(current), title: T.acceptBlockedTitle, tone: .warning)
                        MfpButton(T.acceptOpenMembers, variant: .secondary) { navigator.go(to: .family) }
                        MfpButton(T.acceptKeep, variant: .outline) { navigator.go(to: .home) }
                    } else {
                        MfpBanner(T.acceptOtherBody, title: T.acceptOtherTitle(current), tone: .warning)
                        if let error = errorText(model.actionError) { MfpBanner(error, tone: .danger) }
                        MfpButton(T.acceptSwitch, variant: .danger, busy: model.busy) {
                            confirm = onlyAdult
                                ? Confirm(title: T.acceptSwitchOnlyTitle(current), confirm: T.acceptSwitchOnlyConfirm(current),
                                          items: [T.acceptSwitchOnlyItem1(current), T.acceptSwitchOnlyItem2, T.acceptSwitchItem3(inviter, invited)],
                                          destructive: true, action: { await model.switchAndAccept() })
                                : Confirm(title: T.acceptSwitchTitle(current, inviter), confirm: T.acceptSwitchConfirm,
                                          items: [T.acceptSwitchItem1(current), T.acceptSwitchItem2(current), T.acceptSwitchItem3(inviter, invited)],
                                          destructive: true, action: { await model.switchAndAccept() })
                        }
                        MfpButton(T.acceptKeep, variant: .outline) { navigator.go(to: .home) }
                    }
                }
            }
        }
        .task { await model.refresh() }
        .onChange(of: model.accepted) { _, ok in if ok { navigator.go(to: .home) } }
        .confirmHost($confirm)
    }

    private func isLink(_ preview: InvitePreview) -> Bool {
        if case let .valid(type, _, _, _) = preview { type == .link } else { false }
    }

    @ViewBuilder private func intro(_ preview: InvitePreview) -> some View {
        if case let .valid(type, _, inviter, invited) = preview {
            let link = type == .link
            HStack(spacing: -12) {
                MfpAvatar(inviter, size: .xLarge)
                MfpAvatar(invited, tone: 2, size: .xLarge, placeholder: !link)
            }
            Text(link ? T.acceptLinkOverline(inviter) : T.acceptOverline(inviter)).font(MfpFont.label).foregroundStyle(MfpColor.textSecondary)
            Text(link ? T.acceptLinkTitle(invited) : T.acceptTitle(inviter)).font(MfpFont.h1).foregroundStyle(MfpColor.textPrimary)
            Text(link ? T.acceptLinkLead(inviter, invited) : T.acceptLead(invited)).font(MfpFont.body).foregroundStyle(MfpColor.textSecondary)
        }
    }

    private var legalNotice: some View {
        VStack(alignment: .leading, spacing: MfpSpace.s2) {
            Text(T.acceptLegal).font(MfpFont.bodySm).foregroundStyle(MfpColor.textSecondary)
            HStack(spacing: MfpSpace.s4) {
                Link(T.acceptTermsLink, destination: legal.terms)
                Link(T.acceptPolicyLink, destination: legal.privacy)
            }
            .font(MfpFont.bodySm)
        }
    }
}
