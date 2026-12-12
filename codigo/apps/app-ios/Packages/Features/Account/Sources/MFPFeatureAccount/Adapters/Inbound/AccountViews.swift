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

/// Introdução e login Google (TELA-IDF-LOGIN): layout de entrada com a capa (no celular, acima do lockup; a partir
/// de 840 pt, num painel ao lado), o nome grande e, embaixo, o botão do Google, a dica do convite e o aviso legal.
struct IntroView: View {
    @State var model: IntroModel
    let legal: LegalLinks
    let navigator: any Navigator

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
                Text(A.introInviteHint).font(MfpFont.bodySm).foregroundStyle(MfpColor.textSecondary)
                    .multilineTextAlignment(.center).frame(maxWidth: .infinity)
                MfpLegalNotice(A.introLegal, links: [(A.termsTerms, legal.terms), (A.termsPolicy, legal.privacy)])
            }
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

/// Termos no primeiro acesso (TELA-IDF-TERMOS, RF-IDF-AUTH-011): logotipo, saudação, título e texto, a lista dos
/// dois documentos e o aviso tracejado em cima; "Aceitar e criar conta" e "Não aceito" ancorados embaixo.
struct TermsView: View {
    @State var model: TermsModel
    let legal: LegalLinks
    let navigator: any Navigator

    var body: some View {
        Group {
            if model.refused {
                MfpEntryScreen {
                    MfpBrandLogo(A.brand)
                    MfpBanner(A.termsRefusedBody, title: A.termsRefusedTitle, tone: .warning, glyph: MfpGlyph.none)
                } bottom: {
                    MfpButton(A.termsBackToStart, large: true) { Task { await model.backToStart() } }
                }
            } else {
                MfpEntryScreen {
                    MfpBrandLogo(A.brand)
                    VStack(alignment: .leading, spacing: 0) {
                        if let name = model.firstName {
                            Text(A.termsHello(name)).font(MfpFont.label).foregroundStyle(MfpColor.textSecondary)
                        }
                        // mfp-text-h1 28/1.15 (6 pt abaixo da sobrelinha) e mfp-text-body 16/1.5 (10 pt abaixo).
                        Text(A.termsTitle).font(MfpFont.h1).foregroundStyle(MfpColor.textPrimary)
                            .mfpLineHeight(1.15, size: 28, serif: true).padding(.top, 6)
                            .accessibilityAddTraits(.isHeader)
                        MfpParagraph(A.termsLead, size: 16, lineHeight: 1.5, color: MfpColor.textSecondary).padding(.top, 10)
                    }
                    VStack(spacing: 0) {
                        Link(destination: legal.terms) {
                            MfpListItem(A.termsTerms, meta: A.termsVersion, divided: true, chevron: true) { MfpListItemIcon(path: MfpGlyph.document) }
                        }
                        MfpListDivider()
                        Link(destination: legal.privacy) {
                            MfpListItem(A.termsPolicy, meta: A.termsVersion, divided: true, chevron: true) { MfpListItemIcon(path: MfpGlyph.document) }
                        }
                    }
                    .mfpDividedList()
                    // termos-placeholder: 14/1.5, 14/16 pt de padding mais a borda de 1,5 e a margem de 14 pt do parágrafo em
                    // cima e embaixo.
                    MfpParagraph(A.termsPending, size: 14, lineHeight: 1.5, color: MfpColor.textSecondary)
                        .padding(.vertical, 15.5).padding(.horizontal, 17.5)
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .overlay { RoundedRectangle(cornerRadius: MfpRadius.lg).strokeBorder(MfpColor.borderControl, style: StrokeStyle(lineWidth: 1.5, dash: [4, 3])) }
                        .padding(.vertical, 14)
                } bottom: {
                    if model.error { MfpBanner(A.termsError, tone: .danger) }
                    MfpButton(model.busy ? A.termsAccepting : A.termsAccept, busy: model.busy, large: true) { Task { await model.accept() } }
                    MfpButton(A.termsRefuse, variant: .text) { model.refused = true }
                }
            }
        }
        .task { await model.load() }
        .follow(model.next, navigator)
    }
}

/// Perfil da conta sem família (PerfilAdulto, estado `semFamilia`): cartão com avatar, "Nome (você)", "Conta Google"
/// e as linhas E-mail e Família; "Sair da conta" (contorno) e "Excluir conta" (perigo) logo abaixo, cada um com o seu
/// Dialog. Com família, abre o perfil de membro.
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
        .mfpDialog(isPresented: $deleting) {
            MfpDialog(A.profileDeleteTitle, danger: true, actions: [
                MfpDialogAction(A.commonCancel) { deleting = false },
                MfpDialogAction(A.profileDeleteConfirm, variant: .danger) { deleting = false; Task { await model.deleteAccount() } },
            ]) { MfpConsequences([A.profileDeleteItem1, A.profileDeleteItem2, A.profileDeleteItem3]) }
        }
        .mfpDialog(isPresented: $model.needsReauth) {
            MfpDialog(A.profileReauthTitle, actions: [
                MfpDialogAction(A.commonCancel) { model.needsReauth = false },
                MfpDialogAction(A.profileReauthConfirm, variant: .primary) { Task { await model.reauthenticate() } },
            ], onDismiss: { model.needsReauth = false }) { MfpDialogBody(A.profileReauthBody) }
        }
    }
}
