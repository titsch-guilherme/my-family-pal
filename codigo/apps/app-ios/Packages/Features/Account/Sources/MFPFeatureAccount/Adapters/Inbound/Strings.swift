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
    static func termsHello(_ name: String) -> String { pick("Olá, \(name)", "Hi, \(name)") }
    static var termsTitle: String { pick("Antes de começar", "Before you start") }
    static var termsLead: String { pick("Para criar sua conta, leia e aceite os Termos de Uso e a Política de Privacidade.", "To create your account, read and accept the Terms of Use and the Privacy Policy.") }
    static var termsTerms: String { pick("Termos de Uso", "Terms of Use") }
    static var termsPolicy: String { pick("Política de Privacidade", "Privacy Policy") }
    static var termsVersion: String { pick("Versão 1", "Version 1") }
    static var termsPending: String { pick("Os textos dos termos e da política estão a definir (PQ-051). Cada link abre o documento completo; o app registra a versão aceita e a data.", "The texts of the terms and the policy are still being written (PQ-051). Each link opens the full document; the app records the accepted version and the date.") }
    static var termsAccept: String { pick("Aceitar e criar conta", "Accept and create account") }
    static var termsAccepting: String { pick("Criando conta…", "Creating account…") }
    static var termsRefuse: String { pick("Não aceito", "I don't accept") }
    static var termsRefusedTitle: String { pick("Conta não criada", "Account not created") }
    static var termsRefusedBody: String { pick("Sem aceitar os termos, não dá para usar o app. Você pode entrar de novo quando quiser.", "You can't use the app without accepting the terms. You can sign in again whenever you want.") }
    static var termsBackToStart: String { pick("Voltar ao início", "Back to start") }
    static var termsError: String { pick("Não foi possível criar a conta. Verifique a conexão e tente de novo.", "Couldn't create the account. Check your connection and try again.") }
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
    static var profileError: String { pick("Não foi possível concluir. Verifique a conexão e tente de novo.", "Couldn't finish. Check your connection and try again.") }
    static func profileYou(_ name: String) -> String { pick("\(name) (você)", "\(name) (you)") }
    static var profileEmail: String { pick("E-mail", "Email") }
    static var profileFamily: String { pick("Família", "Family") }
    static var profileGoogleAccount: String { pick("Conta Google", "Google account") }
}
