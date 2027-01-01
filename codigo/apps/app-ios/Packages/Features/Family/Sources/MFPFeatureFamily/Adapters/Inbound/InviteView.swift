import MFPConfig
import MFPDesignSystem
import MFPNavigation
import SwiftUI

/// Accept invite from the link (RF-IDF-CONVITE-004 and -009 to -014). Expired, used, cancelled and unknown
/// look the same; whoever is already in another family must leave first (one family per account).
struct InviteView: View {
    @State var model: InviteModel
    let legal: LegalLinks
    let navigator: any Navigator
    @State private var confirm: Confirm?
    @Environment(\.dismiss) private var dismiss

    /// Without a session the invite only closes, over the intro: the main area is for who is signed in (DIV-2772).
    private func goToApp() {
        if model.signedIn { navigator.go(to: .home) } else { dismiss() }
    }

    var body: some View {
        content
            .task { await model.refresh() }
            .onChange(of: model.accepted) { _, ok in if ok { Task { await navigator.familyChanged(); navigator.go(to: .home) } } }
            .onChange(of: model.flash.sessionsEnded) { confirm = nil; Task { await model.sessionEnded() } }
            .confirmHost($confirm)
    }

    /// Prototype entry layout (AceitarConvite): logo on top, the invite or the empty state in the middle and the
    /// actions (with the legal notice when sign-in is needed) anchored at the bottom.
    @ViewBuilder private var content: some View {
        switch model.state {
        case .loading:
            MfpEntryScreen { MfpBrandLogo(T.brand) } middle: { EmptyView() } bottom: { EmptyView() }
                .overlay(alignment: .top) {
                    ProgressView().progressViewStyle(.linear).tint(MfpColor.progressFill).frame(height: 4)
                        .accessibilityLabel(T.acceptLoading)
                }
        case .networkError:
            entry {
                MfpEmptyState(T.acceptNetworkTitle, message: T.acceptNetworkBody, glyph: MfpGlyph.wifiOff).inColumn()
            } bottom: {
                MfpButton(T.commonRetry, large: true) { Task { await model.refresh() } }
            }
        case .unavailable:
            entry {
                MfpEmptyState(T.acceptUnavailableTitle, message: T.acceptUnavailableBody, glyph: MfpGlyph.linkBroken, tone: .danger).inColumn()
            } bottom: {
                MfpButton(T.acceptGoToApp, variant: .outline, large: true) { goToApp() }
            }
        case .alreadyMember:
            entry {
                MfpEmptyState(T.acceptAlreadyTitle, message: T.acceptAlreadyBody, glyph: MfpGlyph.check, tone: .success).inColumn()
            } bottom: {
                MfpButton(T.acceptGoHome, large: true) { navigator.go(to: .home) }
            }
        case .signedOut(let preview):
            entry { hero(preview) } bottom: {
                MfpButton(isLink(preview) ? T.acceptSignInAndLink : T.acceptSignInAndAccept, variant: .google, large: true) {
                    Task { await model.signInAndAccept() }
                }
                legalNotice
            }
        case .ready(let preview, let registered):
            entry { hero(preview) } bottom: {
                if let error = errorText(model.actionError) { MfpBanner(error, tone: .danger) }
                MfpButton(isLink(preview) ? T.acceptLink : T.acceptAccept, busy: model.busy, large: true) { Task { await model.accept() } }
                if !registered { legalNotice }
            }
        case .linkInFamily(let preview):
            entry {
                if case let .valid(_, _, _, invited) = preview {
                    MfpEmptyState(T.acceptLinkInFamilyTitle, message: T.acceptLinkInFamilyBody(invited), glyph: MfpGlyph.personBlocked).inColumn()
                }
            } bottom: {
                MfpButton(T.acceptOtherAccount, variant: .google, large: true) { Task { await model.signInWithOtherAccount() } }
                MfpButton(T.acceptGoToApp, variant: .text) { goToApp() }
            }
        case .otherFamily(let preview, let data, let blocked, let onlyAdult):
            let current = data.family.name
            entry {
                hero(preview, short: true)
                if blocked {
                    MfpBanner(T.acceptBlockedBody(current), title: T.acceptBlockedTitle, tone: .warning, glyph: MfpGlyph.none)
                } else {
                    MfpBanner(T.acceptOtherBody, title: T.acceptOtherTitle(current), tone: .warning, glyph: MfpGlyph.none)
                }
            } bottom: {
                if case let .valid(_, _, inviter, invited) = preview {
                    if blocked {
                        MfpButton(T.acceptOpenMembers, variant: .secondary, large: true) { navigator.go(to: .family) }
                        MfpButton(T.acceptKeep, variant: .outline, large: true) { navigator.go(to: .home) }
                    } else {
                        if let error = errorText(model.actionError) { MfpBanner(error, tone: .danger) }
                        MfpButton(T.acceptSwitch, variant: .danger, busy: model.busy, large: true) {
                            confirm = onlyAdult
                                ? Confirm(title: T.acceptSwitchOnlyTitle(current), confirm: T.acceptSwitchOnlyConfirm(current),
                                          items: [T.acceptSwitchOnlyItem1(current), T.acceptSwitchOnlyItem2, T.acceptSwitchItem3(inviter, invited)],
                                          dismiss: T.commonBack, destructive: true, action: { await model.switchAndAccept() })
                                : Confirm(title: T.acceptSwitchTitle(current, inviter), confirm: T.acceptSwitchConfirm,
                                          items: [T.acceptSwitchItem1(current), T.acceptSwitchItem2(current), T.acceptSwitchItem3(inviter, invited)],
                                          dismiss: T.commonBack, destructive: true, action: { await model.switchAndAccept() })
                        }
                        MfpButton(T.acceptKeep, variant: .outline, large: true) { navigator.go(to: .home) }
                    }
                }
            }
        }
    }

    private func entry<Middle: View, Bottom: View>(@ViewBuilder _ middle: () -> Middle, @ViewBuilder bottom: () -> Bottom) -> some View {
        MfpEntryScreen { MfpBrandLogo(T.brand) } middle: { middle() } bottom: { bottom() }
    }

    private func isLink(_ preview: InvitePreview) -> Bool {
        if case let .valid(type, _, _, _) = preview { type == .link } else { false }
    }

    /// Invite (`accept-hero`): the two overlapped 72 pt avatars (the invitee dashed with "?"), the overline, the title
    /// in Fraunces 30 and the text with the invitee's name in bold, all centered and 20 pt below the avatars.
    @ViewBuilder private func hero(_ preview: InvitePreview, short: Bool = false) -> some View {
        if case let .valid(type, _, inviter, invited) = preview {
            let link = type == .link
            VStack(spacing: MfpSpace.s5) {
                HStack(spacing: -16) {
                    MfpAvatar(inviter, size: .xLarge)
                        .overlay { Circle().inset(by: -1.5).stroke(MfpColor.bgApp, lineWidth: 3) }
                    MfpAvatar(invited, tone: 4, size: .xLarge, placeholder: !link)
                        .overlay { Circle().inset(by: -1.5).stroke(MfpColor.bgApp, lineWidth: 3) }
                }
                .accessibilityHidden(true)
                VStack(spacing: 0) {
                    Text(link ? T.acceptLinkOverline(inviter) : T.acceptOverline(inviter)).font(MfpFont.label).foregroundStyle(MfpColor.textSecondary)
                    // h1 at 30/1.15; MfpParagraph breaks like the browser ("Entre na família de / Guilherme").
                    MfpParagraph(link ? T.acceptLinkTitle(invited) : T.acceptTitle(inviter), .serif, size: 30, style: .title,
                                 lineHeight: 1.15, alignment: .center)
                        .padding(.top, 6)
                        .accessibilityAddTraits(.isHeader)
                    Text(lead(link ? T.acceptLinkLead(inviter, invited) : T.acceptLead(invited), bold: invited))
                        .font(MfpFont.body).mfpLineHeight(1.5, size: 16).foregroundStyle(MfpColor.textSecondary).padding(.top, 12)
                }
                .multilineTextAlignment(.center)
            }
            .frame(maxWidth: .infinity)
        }
    }

    /// The invited name in bold `text-primary` inside the lead, as the prototype does.
    private func lead(_ text: String, bold name: String) -> AttributedString {
        var value = AttributedString(text)
        if let range = value.range(of: name) {
            value[range].swiftUI.font = MfpFont.sans(16, .body, .bold)
            value[range].swiftUI.foregroundColor = MfpColor.textPrimary
        }
        return value
    }

    private var legalNotice: some View {
        MfpLegalNotice(T.acceptLegal, links: [(T.acceptTermsLink, legal.terms), (T.acceptPolicyLink, legal.privacy)])
    }
}
