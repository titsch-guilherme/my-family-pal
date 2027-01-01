// GERADO por 01-requisitos-funcionais/_artefatos/_ferramentas/catalogo_de_textos.py a partir de 01-requisitos-funcionais/_artefatos/catalogo-de-textos/catalogo-de-textos.json. Não edite à mão.
// en-US (idioma primário) e pt-BR. O idioma vem do aparelho (`Locale.preferredLanguages`); pt* usa pt-BR, o resto en-US (RNF-I18N-001).
// swiftlint:disable all
import Foundation

enum A {
    /// Idioma dos textos; os testes podem fixar.
    nonisolated(unsafe) static var portuguese: Bool = Locale.preferredLanguages.first?.hasPrefix("pt") ?? false
    private static func pick(_ pt: String, _ en: String) -> String { portuguese ? pt : en }

    static var brand: String { pick("My Family Pal", "My Family Pal") }
    static var commonCancel: String { pick("Cancelar", "Cancel") }
    static var commonRetry: String { pick("Tentar de novo", "Try again") }
    static var introContinue: String { pick("Continuar com Google", "Continue with Google") }
    static var introSigningIn: String { pick("Entrando…", "Signing in…") }
    static var introInviteHint: String { pick("Tem um convite? Abra o link recebido.", "Have an invite? Open the link you received.") }
    static var introLegal: String { pick("Ao continuar, você concorda com os Termos de Uso e a Política de Privacidade.", "By continuing, you agree to the Terms of Use and the Privacy Policy.") }
    static var introFailed: String { pick("Não foi possível entrar. Tente de novo.", "Couldn't sign in. Try again.") }
    static var introExpired: String { pick("Sua sessão terminou. Entre de novo.", "Your session ended. Sign in again.") }
    static var introRestrictedTitle: String { pick("Ambiente restrito", "Restricted environment") }
    static var introRestrictedBody: String { pick("Esta conta não foi convidada para o ambiente de desenvolvimento.", "This account wasn't invited to the development environment.") }
    static var introTestEmail: String { pick("E-mail", "E-mail") }
    static var introTestPassword: String { pick("Senha", "Password") }
    static var introTestSignIn: String { pick("Entrar com e-mail", "Sign in with e-mail") }
    static var introTestSignInFailed: String { pick("E-mail ou senha incorretos.", "Incorrect e-mail or password.") }
    static var introTestOnly: String { pick("Só para contas de teste neste ambiente.", "Test accounts only in this environment.") }
    static var startLoading: String { pick("Abrindo sua conta", "Opening your account") }
    static var startError: String { pick("Não foi possível abrir sua conta", "Couldn't open your account") }
    static var blockedTitle: String { pick("Sua conta está bloqueada", "Your account is blocked") }
    static var blockedBody: String { pick("Você não pode usar o My Family Pal com esta conta agora. Seus dados continuam guardados.", "You can't use My Family Pal with this account right now. Your data is still saved.") }
    static var blockedHelp: String { pick("Para saber o motivo ou pedir o desbloqueio, escreva para o suporte. Você também pode pedir uma cópia dos seus dados ou a exclusão da conta.", "To find out why or ask us to unblock it, write to support. You can also ask for a copy of your data or to delete your account.") }
    static var blockedEmail: String { pick("support@my-family-pal.com", "support@my-family-pal.com") }
    static var blockedWrite: String { pick("Escrever para o suporte", "Write to support") }
    static var blockedCopy: String { pick("Copiar endereço de e-mail", "Copy e-mail address") }
    static var blockedCopied: String { pick("Endereço copiado", "Address copied") }
    static var blockedBack: String { pick("Voltar para o login", "Back to sign in") }
    static func termsHello(_ name: String) -> String { pick("Olá, \(name)", "Hi, \(name)") }
    static var termsTitle: String { pick("Antes de começar", "Before you start") }
    static var termsLead: String { pick("Para criar sua conta, leia e aceite os Termos de Uso e a Política de Privacidade.", "To create your account, read and accept the Terms of Use and the Privacy Policy.") }
    static var termsTerms: String { pick("Termos de Uso", "Terms of Use") }
    static var termsPolicy: String { pick("Política de Privacidade", "Privacy Policy") }
    static func termsVersion(_ version: String) -> String { pick("Versão \(version)", "Version \(version)") }
    static var termsPending: String { pick("Os textos dos termos e da política estão a definir (PQ-051). Cada link abre o documento completo; o app registra a versão aceita e a data.", "The texts of the terms and the policy are still being written (PQ-051). Each link opens the full document; the app records the accepted version and the date.") }
    static var termsAccept: String { pick("Aceitar e criar conta", "Accept and create account") }
    static var termsAccepting: String { pick("Criando conta…", "Creating account…") }
    static var termsRefuse: String { pick("Não aceito", "I don't accept") }
    static var termsRefusedTitle: String { pick("Conta não criada", "Account not created") }
    static var termsRefusedBody: String { pick("Sem aceitar os termos, não dá para usar o app. Você pode entrar de novo quando quiser.", "You can't use the app without accepting the terms. You can sign in again whenever you want.") }
    static var termsBackToStart: String { pick("Voltar ao início", "Back to start") }
    static var termsError: String { pick("Não foi possível criar a conta. Verifique a conexão e tente de novo.", "Couldn't create the account. Check your connection and try again.") }
    static func termsNewHello(_ name: String) -> String { pick("Olá de novo, \(name)", "Hi again, \(name)") }
    static var termsNewTitle: String { pick("Os termos mudaram", "The terms have changed") }
    static var termsNewLead: String { pick("Atualizamos os Termos de Uso e a Política de Privacidade. Para continuar usando o app, aceite a nova versão.", "We updated the Terms of Use and the Privacy Policy. To keep using the app, accept the new version.") }
    static func termsNewVersion(_ version: String) -> String { pick("Versão \(version) · o que mudou está no início", "Version \(version) · what changed is at the top") }
    static var termsNewAccept: String { pick("Aceitar e continuar", "Accept and continue") }
    static var termsNewRefuse: String { pick("Agora não (sair da conta)", "Not now (sign out)") }
    static var termsNewerVersion: String { pick("Uma versão nova entrou em vigor. Confira e aceite de novo.", "A new version is now in force. Check it and accept again.") }
    static var profileTitle: String { pick("Seu perfil", "Your profile") }
    static var profileFamilyNone: String { pick("nenhuma ainda", "none yet") }
    static var profileNoFamily: String { pick("Sem família", "No family") }
    static var profileCreateFamily: String { pick("Criar sua família", "Create your family") }
    static var profileSignOut: String { pick("Sair da conta", "Sign out") }
    static var profileSignOutTitle: String { pick("Sair da conta neste dispositivo?", "Sign out on this device?") }
    static var profileSignOutBody: String { pick("Você pode entrar de novo com a mesma conta Google quando quiser.", "You can sign in again with the same Google account whenever you want.") }
    static var profileDelete: String { pick("Excluir conta", "Delete account") }
    static var profileDeleteTitle: String { pick("Excluir sua conta?", "Delete your account?") }
    static var profileDeleteItem1: String { pick("Sua conta e os dados ligados a ela serão excluídos.", "Your account and the data linked to it will be deleted.") }
    static var profileDeleteItem2: String { pick("Você perde o acesso em todos os dispositivos e no assistente.", "You lose access on every device and in the assistant.") }
    static var profileDeleteItem3: String { pick("Não dá para desfazer.", "This can't be undone.") }
    static var profileDeleteConfirm: String { pick("Excluir minha conta", "Delete my account") }
    static var profileReauthTitle: String { pick("Confirme que é você", "Confirm it's you") }
    static var profileReauthBody: String { pick("Por segurança, entre de novo com a sua conta Google e repita a exclusão logo em seguida.", "For security, sign in again with your Google account and repeat the deletion right after.") }
    static var profileReauthConfirm: String { pick("Entrar de novo", "Sign in again") }
    static var profileReauthRefused: String { pick("Não deu para confirmar que é você, e a conta não foi excluída. Use a mesma conta deste perfil.", "We couldn't confirm it's you, so the account wasn't deleted. Use the same account as this profile.") }
    static var profileError: String { pick("Não foi possível concluir. Verifique a conexão e tente de novo.", "Couldn't finish. Check your connection and try again.") }
    static func profileYou(_ name: String) -> String { pick("\(name) (você)", "\(name) (you)") }
    static var profileEmail: String { pick("E-mail", "Email") }
    static var profileFamily: String { pick("Família", "Family") }
    static var profileGoogleAccount: String { pick("Conta Google", "Google account") }
    static var passwordOr: String { pick("ou", "or") }
    static var passwordSignInWithEmail: String { pick("Entrar com e-mail", "Sign in with e-mail") }
    static var passwordNoAccount: String { pick("Ainda não tem conta?", "No account yet?") }
    static var passwordCreateAccount: String { pick("Criar conta", "Create account") }
    static var passwordEmail: String { pick("E-mail", "E-mail") }
    static var passwordPassword: String { pick("Senha", "Password") }
    static var passwordShowPassword: String { pick("Mostrar senha", "Show password") }
    static var passwordHidePassword: String { pick("Ocultar senha", "Hide password") }
    static var passwordForgot: String { pick("Esqueci minha senha", "Forgot my password") }
    static var passwordSignIn: String { pick("Entrar", "Sign in") }
    static var passwordSigningIn: String { pick("Entrando…", "Signing in…") }
    static var passwordWrongCredentials: String { pick("E-mail ou senha incorretos.", "Incorrect e-mail or password.") }
    static var passwordLocked: String { pick("Muitas tentativas. Espere alguns minutos e tente de novo, ou use \"Esqueci minha senha\".", "Too many attempts. Wait a few minutes and try again, or use \"Forgot my password\".") }
    static var passwordEmailRequired: String { pick("Informe o e-mail.", "Enter your e-mail.") }
    static var passwordPasswordRequired: String { pick("Informe a senha.", "Enter your password.") }
    static var passwordEmailInvalid: String { pick("Informe um e-mail válido.", "Enter a valid e-mail.") }
    static var passwordPasswordCreated: String { pick("Senha criada. Entre com a nova senha.", "Password created. Sign in with your new password.") }
    static var passwordCreateTitle: String { pick("Criar conta", "Create account") }
    static var passwordCreateIntro: String { pick("Use seu nome e um e-mail que você consegue abrir: vamos mandar um código.", "Use your name and an e-mail you can open: we will send you a code.") }
    static var passwordName: String { pick("Nome", "Name") }
    static var passwordPasswordHelp: String { pick("De 10 a 64 caracteres. Uma frase fácil de lembrar funciona bem.", "10 to 64 characters. A phrase you can remember works well.") }
    static var passwordPasswordLength: String { pick("Use de 10 a 64 caracteres.", "Use 10 to 64 characters.") }
    static var passwordPasswordEqualsEmail: String { pick("Escolha uma senha diferente do seu e-mail.", "Choose a password different from your e-mail.") }
    static var passwordPasswordCommon: String { pick("Essa senha é muito comum. Escolha outra.", "This password is too common. Choose another one.") }
    static var passwordCreating: String { pick("Criando conta…", "Creating account…") }
    static var passwordHaveAccount: String { pick("Já tem conta?", "Already have an account?") }
    static var passwordTooMany: String { pick("Muitas tentativas. Espere alguns minutos e tente de novo.", "Too many attempts. Wait a few minutes and try again.") }
    static var passwordConfirmTitle: String { pick("Confirme seu e-mail", "Confirm your e-mail") }
    static func passwordCodeSent(_ email: String) -> String { pick("Enviamos um código de 6 dígitos para \(email).", "We sent a 6-digit code to \(email).") }
    static var passwordCode: String { pick("Código", "Code") }
    static var passwordCodeHelp: String { pick("Confira a caixa de entrada e o spam.", "Check your inbox and spam folder.") }
    static var passwordConfirm: String { pick("Confirmar", "Confirm") }
    static var passwordConfirming: String { pick("Confirmando…", "Confirming…") }
    static var passwordCodeWrong: String { pick("Código incorreto. Confira o e-mail e tente de novo.", "Incorrect code. Check the e-mail and try again.") }
    static var passwordCodeExpired: String { pick("Este código venceu. Peça um novo.", "This code expired. Ask for a new one.") }
    static var passwordResend: String { pick("Reenviar código", "Resend code") }
    static func passwordResendIn(_ time: String) -> String { pick("Reenviar em \(time)", "Resend in \(time)") }
    static var passwordResent: String { pick("Enviamos um novo código.", "We sent a new code.") }
    static var passwordForgotTitle: String { pick("Esqueci minha senha", "Forgot my password") }
    static var passwordForgotIntro: String { pick("Informe o e-mail da sua conta para receber um código.", "Enter the e-mail of your account to get a code.") }
    static var passwordSendCode: String { pick("Enviar código", "Send code") }
    static var passwordSending: String { pick("Enviando…", "Sending…") }
    static var passwordForgotSent: String { pick("Se houver uma conta com este e-mail, enviamos um código.", "If there is an account with this e-mail, we sent a code.") }
    static var passwordNewPasswordTitle: String { pick("Criar nova senha", "Create a new password") }
    static var passwordNewPassword: String { pick("Nova senha", "New password") }
    static var passwordSaveNewPassword: String { pick("Salvar nova senha", "Save new password") }
    static var passwordDevRestricted: String { pick("Este ambiente é só para convidados.", "This environment is for invited people only.") }
    static var passwordChangeTitle: String { pick("Trocar senha", "Change password") }
    static var passwordChangeIntro: String { pick("Você continua conectado aqui. Saímos da sua conta nos outros aparelhos.", "You stay signed in here. We sign you out on your other devices.") }
    static var passwordCurrentPassword: String { pick("Senha atual", "Current password") }
    static var passwordCurrentWrong: String { pick("Senha atual incorreta.", "Incorrect current password.") }
    static var passwordSave: String { pick("Salvar", "Save") }
    static var passwordSaving: String { pick("Salvando…", "Saving…") }
    static var passwordChanged: String { pick("Senha trocada. Saímos da sua conta nos outros aparelhos.", "Password changed. We signed you out on your other devices.") }
    static var passwordProfileItem: String { pick("Trocar senha", "Change password") }
    static var passwordNameRequired: String { pick("Informe seu nome.", "Enter your name.") }
    static var passwordCreateFailed: String { pick("Não foi possível criar a conta. Tente de novo.", "Could not create the account. Try again.") }
    static var passwordSendFailed: String { pick("Não foi possível enviar o código. Tente de novo.", "Could not send the code. Try again.") }
    static func passwordAcceptTerms(_ terms: String, _ privacy: String) -> String { pick("Li e aceito os \(terms) e a \(privacy).", "I have read and accept the \(terms) and the \(privacy).") }
    static var passwordCreateWithEmail: String { pick("Criar conta com e-mail", "Create account with e-mail") }
    static var passwordLengthOk: String { pick("De 10 a 64 caracteres · tamanho certo", "10 to 64 characters · right length") }
    static func passwordLengthMissing(_ count: String) -> String { pick("De 10 a 64 caracteres · faltam \(count)", "10 to 64 characters · \(count) to go") }
    static func passwordInviteSignIn(_ inviter: String) -> String { pick("Entre para aceitar o convite de \(inviter).", "Sign in to accept \(inviter)'s invite.") }
    static var passwordInviteAccept: String { pick("Entrar com e-mail e aceitar", "Sign in with e-mail and accept") }
    static var passwordConfirmedNoMatch: String { pick("Seu e-mail está confirmado, mas a senha não confere. Peça um código para criar uma nova senha.", "Your e-mail is confirmed, but the password does not match. Ask for a code to create a new password.") }
}
