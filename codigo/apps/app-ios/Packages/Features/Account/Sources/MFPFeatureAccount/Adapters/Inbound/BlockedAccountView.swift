import MFPDesignSystem
import MFPNavigation
import SwiftUI

/// "Sua conta está bloqueada" (TELA-IDF-CONTA-BLOQUEADA, RF-IDF-AUTH-012): the same screen for a blocked account and a
/// blocked family, without saying which nor why (RN-IDF-AUTH-014). The only ways out are the support and the login.
struct BlockedAccountView: View {
    @State var model: BlockedAccountModel
    let navigator: any Navigator
    /// The capture of the "copied" state passes one that already shows the message.
    @State var notices = MfpSnackbarCenter()
    @Environment(\.openURL) private var openURL

    var body: some View {
        MfpEntryScreen {
            MfpBrandLogo(A.brand)
        } middle: {
            MfpEmptyState(A.blockedTitle, message: A.blockedBody, glyph: MfpGlyph.lock)
                .inColumn(vertical: MfpSpace.s8)
                .details {
                    MfpParagraph(A.blockedHelp, size: 15, lineHeight: 1.5, color: MfpColor.textSecondary, alignment: .center)
                    HStack(spacing: MfpSpace.s1) {
                        Text(A.blockedEmail).font(MfpFont.label).foregroundStyle(MfpColor.textPrimary).textSelection(.enabled)
                        MfpIconButton(A.blockedCopy, glyph: MfpGlyph.copy) { copy() }
                    }
                }
        } bottom: {
            MfpButton(A.blockedWrite, large: true) {
                // Without an e-mail app on the device, the address is copied instead.
                openURL(model.supportMail) { opened in if !opened { copy() } }
            }
            MfpButton(A.blockedBack, variant: .text) { Task { await model.backToSignIn() } }
        }
        // proto-snackbar--no-tabbar: 24 from the bottom.
        .mfpSnackbar(notices, inset: MfpSpace.s3)
        .follow(model.next, navigator)
    }

    private func copy() {
        model.copyAddress()
        notices.show(MfpSnackbarMessage(A.blockedCopied))
    }
}
