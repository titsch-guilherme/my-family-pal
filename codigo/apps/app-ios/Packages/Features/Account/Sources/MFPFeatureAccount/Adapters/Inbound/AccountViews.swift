import MFPAuth
import MFPConfig
import MFPDesignSystem
import MFPNavigation
import SwiftUI

extension View {
    /// Takes the route requested by the model to the app.
    func follow(_ next: Route?, _ navigator: any Navigator) -> some View {
        onChange(of: next) { _, route in if let route { navigator.go(to: route) } }
    }
}

/// Intro and Google login (TELA-IDF-LOGIN): entry layout with the cover (on the phone, above the lockup; from
/// 840 pt, in a side panel), the large name and, at the bottom, the Google button, the invite hint and the legal notice.
struct IntroView: View {
    @State var model: IntroModel
    let legal: LegalLinks
    let navigator: any Navigator
    @State private var testEmail = ""
    @State private var testPassword = ""

    var body: some View {
        GeometryReader { g in
            MfpEntryScreen(inlineArt: true) {
                MfpBrandLockup(A.brand, wide: g.size.width >= 840)
            } bottom: {
                switch model.outcome {
                case .failed: MfpBanner(A.introFailed, tone: .danger)
                case .restricted: MfpBanner(A.introRestrictedBody, title: A.introRestrictedTitle, tone: .warning, glyph: MfpGlyph.lock)
                default: EmptyView()
                }
                MfpButton(model.busy ? A.introSigningIn : A.introContinue, variant: .google, busy: model.busy, large: true) {
                    Task { await model.signIn() }
                }
                if model.testSignInAvailable { testSignInForm }
                Text(A.introInviteHint).font(MfpFont.bodySm).foregroundStyle(MfpColor.textSecondary)
                    .multilineTextAlignment(.center).frame(maxWidth: .infinity)
                MfpLegalNotice(A.introLegal, links: [(A.termsTerms, legal.terms), (A.termsPolicy, legal.privacy)])
            }
        }
        .task { await model.loadTestSignIn() }
        .follow(model.next, navigator)
    }

    /// E-mail and password of an E2E test account (RF-IDF-TESTE-002): Dev build only, behind the Remote Config toggle.
    @ViewBuilder private var testSignInForm: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text(A.introTestOnly).font(MfpFont.caption).foregroundStyle(MfpColor.textSecondary)
            if model.testFailed { MfpBanner(A.introTestSignInFailed, tone: .danger) }
            MfpField(A.introTestEmail, text: $testEmail, kind: .email)
            MfpField(A.introTestPassword, text: $testPassword, kind: .password)
            MfpButton(model.testBusy ? A.introSigningIn : A.introTestSignIn, variant: .secondary, busy: model.testBusy, large: true) {
                Task { await model.signInWithPassword(email: testEmail, password: testPassword) }
            }
            .disabled(testEmail.trimmingCharacters(in: .whitespaces).isEmpty || testPassword.isEmpty)
        }
    }
}

/// No screen of its own: decides the destination after login (RF-IDF-AUTH-005).
struct AccountStartView: View {
    @State var model: AccountStartModel
    let navigator: any Navigator

    var body: some View {
        MfpScreen(maxWidth: 480) {
            if model.failed {
                MfpEmptyState(A.startError, systemImage: "exclamationmark.triangle", tone: .danger) {
                    MfpButton(A.commonRetry, variant: .outline) { Task { await model.start() } }
                }
            } else {
                ProgressView(A.startLoading).frame(maxWidth: .infinity)
            }
        }
        .task { await model.start() }
        .follow(model.next, navigator)
    }
}

/// Terms on first access (TELA-IDF-TERMOS, RF-IDF-AUTH-011): logo, greeting, title and text, the list of the
/// two documents and the dashed notice on top; "Aceitar e criar conta" and "Não aceito" anchored at the bottom.
struct TermsView: View {
    @State var model: TermsModel
    let legal: LegalLinks
    let navigator: any Navigator

    var body: some View {
        Group {
            if model.refused {
                MfpEntryScreen {
                    MfpBrandLogo(A.brand)
                    MfpBanner(A.termsRefusedBody, title: A.termsRefusedTitle, tone: .warning)
                } bottom: {
                    MfpButton(A.termsBackToStart, large: true) { Task { await model.backToStart() } }
                }
            } else if let changed = model.newVersion {
                MfpEntryScreen {
                    MfpBrandLogo(A.brand)
                    VStack(alignment: .leading, spacing: 0) {
                        if let name = model.firstName {
                            Text(changed ? A.termsNewHello(name) : A.termsHello(name)).font(MfpFont.label).foregroundStyle(MfpColor.textSecondary)
                        }
                        // mfp-text-h1 28/1.15 (6 pt below the overline) and mfp-text-body 16/1.5 (10 pt below).
                        Text(changed ? A.termsNewTitle : A.termsTitle).font(MfpFont.h1).foregroundStyle(MfpColor.textPrimary)
                            .mfpLineHeight(1.15, size: 28, serif: true).padding(.top, 6)
                            .accessibilityAddTraits(.isHeader)
                        MfpParagraph(changed ? A.termsNewLead : A.termsLead, size: 16, lineHeight: 1.5, color: MfpColor.textSecondary).padding(.top, 10)
                    }
                    VStack(spacing: 0) {
                        Link(destination: legal.terms) {
                            MfpListItem(A.termsTerms, meta: meta(model.versions?.terms, changed), divided: true, chevron: true) { MfpListItemIcon(path: MfpGlyph.document) }
                                .multilineTextAlignment(.leading)   // a Link centers the line that wraps
                        }
                        MfpListDivider()
                        Link(destination: legal.privacy) {
                            MfpListItem(A.termsPolicy, meta: meta(model.versions?.privacy, changed), divided: true, chevron: true) { MfpListItemIcon(path: MfpGlyph.document) }
                                .multilineTextAlignment(.leading)   // a Link centers the line that wraps
                        }
                    }
                    .mfpDividedList()
                    // termos-placeholder: 14/1.5, 14/16 pt padding plus the 1.5 border and the paragraph's 14 pt margin
                    // above and below.
                    MfpParagraph(A.termsPending, size: 14, lineHeight: 1.5, color: MfpColor.textSecondary)
                        .padding(.vertical, 15.5).padding(.horizontal, 17.5)
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .overlay { RoundedRectangle(cornerRadius: MfpRadius.lg).strokeBorder(MfpColor.borderControl, style: StrokeStyle(lineWidth: 1.5, dash: [4, 3])) }
                        .padding(.vertical, 14)
                } bottom: {
                    if model.newerVersion { MfpBanner(A.termsNewerVersion, tone: .warning) }
                    if model.error { MfpBanner(changed ? A.profileError : A.termsError, tone: .danger) }
                    MfpButton(changed ? A.termsNewAccept : model.busy ? A.termsAccepting : A.termsAccept, busy: model.busy, large: true) { Task { await model.accept() } }
                    MfpButton(changed ? A.termsNewRefuse : A.termsRefuse, variant: .text) { Task { await model.refuse() } }
                        .disabled(model.busy)
                }
            } else {
                MfpEntryScreen {
                    MfpBrandLogo(A.brand)
                    ProgressView(A.startLoading).frame(maxWidth: .infinity)
                } bottom: {}
            }
        }
        .task { await model.load() }
        .follow(model.next, navigator)
    }

    /// "Versão 0.1": what the public page of the document says. A version in a format this app does not know shows no number.
    private func meta(_ version: String?, _ changed: Bool) -> String? { version.map(changed ? A.termsNewVersion : A.termsVersion) }
}

/// Profile of the account without family (PerfilAdulto, `semFamilia` state): card with avatar, "Nome (você)", "Conta Google"
/// and the E-mail and Family rows; "Sair da conta" (outlined) and "Excluir conta" (danger) right below, each with its own
/// Dialog. With a family, opens the member profile.
struct ProfileView: View {
    @State var model: ProfileModel
    let navigator: any Navigator
    @State private var signingOut = false
    @State private var deleting = false

    var body: some View {
        MfpScreen(maxWidth: 720, spacing: MfpSpace.s4) {
            switch model.state {
            case .loading: ProgressView(A.startLoading).frame(maxWidth: .infinity)
            case .failed:
                MfpEmptyState(A.startError, tone: .danger) { MfpButton(A.commonRetry, variant: .outline) { Task { await model.refresh() } } }
                // Signing out needs no read, so it stays when the account could not be read (RF-IDF-AUTH-008, DIV-2165).
                MfpButton(A.profileSignOut, variant: .outline) { signingOut = true }
            case .ready(let context):
                VStack(alignment: .leading, spacing: MfpSpace.s4) {
                    HStack(spacing: MfpSpace.s3) {
                        MfpAvatar(context.displayName, tone: MfpAvatar.tone(for: context.userId), size: .large)
                        VStack(alignment: .leading, spacing: 2) {
                            Text(A.profileYou(AccountRules.firstName(context.displayName))).font(MfpFont.sans(18, .headline, .bold))
                                .foregroundStyle(MfpColor.textPrimary)
                            Text(A.profileGoogleAccount).font(MfpFont.bodySm).foregroundStyle(MfpColor.textSecondary)
                        }
                    }
                    Grid(alignment: .leading, horizontalSpacing: MfpSpace.s4, verticalSpacing: 6) {
                        if let email = model.email {
                            GridRow { Text(A.profileEmail).foregroundStyle(MfpColor.textSecondary); Text(email).foregroundStyle(MfpColor.textPrimary) }
                        }
                        GridRow { Text(A.profileFamily).foregroundStyle(MfpColor.textSecondary); Text(A.profileFamilyNone).foregroundStyle(MfpColor.textPrimary) }
                    }
                    .font(MfpFont.bodySm)
                }
                .mfpCard()
                if model.reauthRefused { MfpBanner(A.profileReauthRefused, tone: .danger) }
                if model.error { MfpBanner(A.profileError, tone: .danger) }
                MfpButton(A.profileSignOut, variant: .outline) { signingOut = true }
                MfpButton(A.profileDelete, variant: .danger, busy: model.busy) { deleting = true }
            }
        }
        .mfpInlineTitle()
        .mfpHidesTabBarOnPhone()
        .navigationTitle(A.profileTitle)
        .task { await model.refresh() }
        .follow(model.next, navigator)
        .mfpDialog(isPresented: $signingOut) {
            MfpDialog(A.profileSignOutTitle, actions: [
                MfpDialogAction(A.commonCancel) { signingOut = false },
                MfpDialogAction(A.profileSignOut, variant: .primary) { signingOut = false; Task { await model.signOut() } },
            ], onDismiss: { signingOut = false }) { MfpDialogBody(A.profileSignOutBody) }
        }
        .mfpDialog(isPresented: $deleting) { deletion }
        .mfpDialog(isPresented: $model.needsReauth) {
            MfpDialog(A.profileReauthTitle, actions: [
                MfpDialogAction(A.commonCancel) { model.needsReauth = false },
                MfpDialogAction(A.profileReauthConfirm, variant: .primary) { Task { await model.reauthenticate() } },
            ], onDismiss: { model.needsReauth = false }) { MfpDialogBody(A.profileReauthBody) }
        }
    }

    /// The reinforced confirmation of "Excluir conta": what is lost, before the button that deletes.
    var deletion: some View {
        MfpDialog(A.profileDeleteTitle, danger: true, actions: [
            MfpDialogAction(A.commonCancel) { deleting = false },
            MfpDialogAction(A.profileDeleteConfirm, variant: .danger) { deleting = false; Task { await model.deleteAccount() } },
        ]) { MfpConsequences([A.profileDeleteItem1, A.profileDeleteItem2, A.profileDeleteItem3]) }
    }
}
