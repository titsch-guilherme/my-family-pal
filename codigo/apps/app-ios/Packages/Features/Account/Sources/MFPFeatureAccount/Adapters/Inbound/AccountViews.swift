import MFPAuth
import MFPConfig
import MFPDesignSystem
import MFPNavigation
import SwiftUI

extension View {
    /// Leva a rota pedida pelo modelo ao app.
    func follow(_ next: Route?, _ navigator: any Navigator) -> some View {
        onChange(of: next) { _, route in if let route { navigator.go(to: route) } }
    }
}

/// Introdução e login Google (TELA-IDF-LOGIN).
struct IntroView: View {
    @State var model: IntroModel
    let navigator: any Navigator

    var body: some View {
        MfpScreen(maxWidth: 480) {
            Spacer(minLength: MfpSpace.s8)
            Text(A.brand).font(MfpFont.display).foregroundStyle(MfpColor.textPrimary)
            switch model.outcome {
            case .failed: MfpBanner(A.introFailed, tone: .danger)
            case .restricted: MfpBanner(A.introRestrictedBody, title: A.introRestrictedTitle, tone: .warning)
            default: EmptyView()
            }
            MfpButton(model.busy ? A.introSigningIn : A.introContinue, variant: .google, busy: model.busy, large: true) {
                Task { await model.signIn() }
            }
            Text(A.introInviteHint).font(MfpFont.bodySm).foregroundStyle(MfpColor.textSecondary)
            Text(A.introLegal).font(MfpFont.bodySm).foregroundStyle(MfpColor.textSecondary)
        }
        .follow(model.next, navigator)
    }
}

/// Sem tela própria: decide o destino depois do login (RF-IDF-AUTH-005).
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

/// Termos no primeiro acesso (TELA-IDF-TERMOS, RF-IDF-AUTH-011).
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
        } else {
            MfpEntryScreen {
                MfpBrandLogo(A.brand)
                VStack(alignment: .leading, spacing: 0) {
                    Text(A.termsTitle).font(MfpFont.h1).foregroundStyle(MfpColor.textPrimary).padding(.top, 6)
                    Text(A.termsLead).font(MfpFont.body).lineSpacing(4).foregroundStyle(MfpColor.textSecondary).padding(.top, 10)
                }
                VStack(spacing: 0) {
                    Link(destination: legal.terms) {
                        MfpListItem(A.termsTerms, meta: A.termsVersion, divided: true, chevron: true) { MfpListItemIcon(path: MfpGlyph.document) }
                    }
                    Divider().overlay(MfpColor.borderDefault)
                    Link(destination: legal.privacy) {
                        MfpListItem(A.termsPolicy, meta: A.termsVersion, divided: true, chevron: true) { MfpListItemIcon(path: MfpGlyph.document) }
                    }
                }
                .background(MfpColor.bgSurface, in: .rect(cornerRadius: MfpRadius.lg))
                .overlay { RoundedRectangle(cornerRadius: MfpRadius.lg).strokeBorder(MfpColor.borderDefault) }
                Text(A.termsPending).font(MfpFont.bodySm).lineSpacing(4).foregroundStyle(MfpColor.textSecondary)
                    .padding(.vertical, 14).padding(.horizontal, MfpSpace.s4)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .overlay { RoundedRectangle(cornerRadius: MfpRadius.lg).strokeBorder(MfpColor.borderControl, style: StrokeStyle(lineWidth: 1.5, dash: [4, 3])) }
            } bottom: {
                if model.error { MfpBanner(A.termsError, tone: .danger) }
                MfpButton(model.busy ? A.termsAccepting : A.termsAccept, busy: model.busy, large: true) { Task { await model.accept() } }
                MfpButton(A.termsRefuse, variant: .text) { model.refused = true }
            }
        }
        }
        .follow(model.next, navigator)
    }
}

/// Perfil da conta sem família (sair e excluir conta). Com família, abre o perfil de membro.
struct ProfileView: View {
    @State var model: ProfileModel
    let navigator: any Navigator
    @State private var signingOut = false
    @State private var deleting = false

    var body: some View {
        MfpScreen {
            switch model.state {
            case .loading: ProgressView(A.startLoading).frame(maxWidth: .infinity)
            case .failed:
                MfpEmptyState(A.startError, tone: .danger) { MfpButton(A.commonRetry, variant: .outline) { Task { await model.refresh() } } }
            case .ready(let context):
                MfpListItem(context.displayName, meta: A.profileNoFamily) {
                    MfpAvatar(AccountRules.firstName(context.displayName), size: .large)
                }
                if model.error { MfpBanner(A.profileError, tone: .danger) }
                MfpButton(A.profileCreateFamily) { navigator.go(to: .familyCreate) }
                MfpButton(A.profileSignOut, variant: .text) { signingOut = true }
                MfpButton(A.profileDelete, variant: .danger, busy: model.busy) { deleting = true }
            }
        }
        .navigationTitle(A.profileTitle)
        .task { await model.refresh() }
        .follow(model.next, navigator)
        .alert(A.profileSignOutTitle, isPresented: $signingOut) {
            Button(A.profileSignOut, role: .destructive) { Task { await model.signOut() } }
            Button(A.commonCancel, role: .cancel) {}
        } message: { Text(A.profileSignOutBody) }
        .alert(A.profileDeleteTitle, isPresented: $deleting) {
            Button(A.profileDeleteConfirm, role: .destructive) { Task { await model.deleteAccount() } }
            Button(A.commonCancel, role: .cancel) {}
        } message: { Text([A.profileDeleteItem1, A.profileDeleteItem2, A.profileDeleteItem3].map { "• \($0)" }.joined(separator: "\n")) }
        .alert(A.profileReauthTitle, isPresented: $model.needsReauth) {
            Button(A.profileReauthConfirm) { Task { await model.reauthenticate() } }
            Button(A.commonCancel, role: .cancel) {}
        } message: { Text(A.profileReauthBody) }
    }
}
