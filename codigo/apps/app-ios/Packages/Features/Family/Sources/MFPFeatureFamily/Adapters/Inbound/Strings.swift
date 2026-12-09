// Gerado de app-android/feature/family/src/main/res/values{,-pt}/strings.xml: en-US (idioma primário) e pt-BR.
// O idioma vem do aparelho (`Locale.preferredLanguages`); pt* usa pt-BR, o resto en-US (RNF-I18N-001).
// swiftlint:disable all
import Foundation

enum T {
    /// Idioma dos textos; os testes podem fixar.
    nonisolated(unsafe) static var portuguese: Bool = Locale.preferredLanguages.first?.hasPrefix("pt") ?? false
    private static func pick(_ pt: String, _ en: String) -> String { portuguese ? pt : en }

    static var commonCancel: String { pick("Cancelar", "Cancel") }
    static var commonSave: String { pick("Salvar", "Save") }
    static var commonClose: String { pick("Fechar", "Close") }
    static var commonBack: String { pick("Voltar", "Back") }
    static var commonRetry: String { pick("Tentar de novo", "Try again") }
    static func commonYou(_ a1: String) -> String { pick("\(a1) (você)", "\(a1) (you)") }
    static var commonName: String { pick("Nome", "Name") }
    static var commonNameHelp: String { pick("Obrigatório. Até 60 caracteres.", "Required. Up to 60 characters.") }
    static var commonNameInvalid: String { pick("Digite um nome de 1 a 60 caracteres.", "Enter a name with 1 to 60 characters.") }
    static var commonNetwork: String { pick("Não foi possível concluir. Verifique a conexão e tente de novo.", "Couldn't finish. Check your connection and try again.") }
    static var commonLoading: String { pick("Carregando…", "Loading…") }
    static var commonSignOut: String { pick("Sair da conta", "Sign out") }
    static var badgeActive: String { pick("Ativo", "Active") }
    static var badgePending: String { pick("Pendente", "Pending") }
    static var badgeDependent: String { pick("Dependente", "Dependent") }
    static var roleAdmin: String { pick("Administrador", "Admin") }
    static var roleMember: String { pick("Membro", "Member") }
    static var familyTitle: String { pick("Família", "Family") }
    static var familyLoading: String { pick("Carregando membros", "Loading members") }
    static var familyAdminHelp: String { pick("Você gerencia todos os perfis da família. Dependentes não precisam de conta Google.", "You manage every profile in the family. Dependents don't need a Google account.") }
    static var familyAdd: String { pick("Adicionar membro", "Add member") }
    static var familyRename: String { pick("Renomear a família", "Rename the family") }
    static var familyRenameTitle: String { pick("Nome da família", "Family name") }
    static var familyRenameHelp: String { pick("Aparece para todos os membros e nos próximos convites.", "Everyone in the family sees it, and so do the next invites.") }
    static var familyChooseMember: String { pick("Escolha um membro", "Choose a member") }
    static var familyChooseMemberBody: String { pick("O perfil aparece aqui.", "Their profile shows up here.") }
    static var familyLoadError: String { pick("Não foi possível carregar os membros", "Couldn't load the members") }
    static var familyNoAccess: String { pick("Você não tem acesso a esta família", "You don't have access to this family") }
    static func familyMetaAdult(_ a1: String) -> String { pick("Conta Google · \(a1)", "Google account · \(a1)") }
    static var familyMetaPendingOpen: String { pick("Convite compartilhado · aguardando", "Invite shared · waiting") }
    static var familyMetaPendingExpired: String { pick("Convite expirado · gere um novo", "Invite expired · create a new one") }
    static var familyMetaDependentGuardian: String { pick("Menor de idade · gerenciado por você", "Minor · managed by you") }
    static var familyMetaDependent: String { pick("Menor de idade", "Minor") }
    static func familyAfterShare(_ a1: String) -> String { pick("Convite pronto para \(a1). Aparece como Pendente até aceitar.", "Invite ready for \(a1). Shows as Pending until accepted.") }
    static func createHello(_ a1: String) -> String { pick("Olá, \(a1)", "Hi, \(a1)") }
    static var createTitle: String { pick("Criar sua família", "Create your family") }
    static var createLead: String { pick("A família reúne cardápio, receitas e a rotina de saúde de todos. Depois de criar, você adiciona as outras pessoas.", "The family brings together everyone's menu, recipes and health routine. After you create it, you add the other people.") }
    static var createNameLabel: String { pick("Nome da família", "Family name") }
    static var createNameHelp: String { pick("Você pode mudar depois. Até 60 caracteres.", "You can change it later. Up to 60 characters.") }
    static func createDefaultName(_ a1: String) -> String { pick("Família de \(a1)", "\(a1)'s family") }
    static var createInviteTitle: String { pick("Tem um convite?", "Have an invite?") }
    static var createInviteBody: String { pick("Abra o link recebido para entrar na família de quem convidou.", "Open the link you received to join the family of the person who invited you.") }
    static var createSubmit: String { pick("Criar família", "Create family") }
    static var createSubmitting: String { pick("Criando…", "Creating…") }
    static var createError: String { pick("Não foi possível criar a família. Verifique a conexão e tente de novo.", "Couldn't create the family. Check your connection and try again.") }
    static func createLeft(_ a1: String) -> String { pick("Você não faz mais parte da família \(a1).", "You're no longer part of \(a1).") }
    static var createSignOutTitle: String { pick("Sair da conta neste dispositivo?", "Sign out on this device?") }
    static var createSignOutBody: String { pick("Você pode entrar de novo com a mesma conta Google quando quiser.", "You can sign in again with the same Google account whenever you want.") }
    static var addTitle: String { pick("Adicionar membro", "Add member") }
    static var addPlaceholder: String { pick("Como a família vai ver", "How the family will see them") }
    static var addDependent: String { pick("É dependente", "Dependent") }
    static var addDependentHelp: String { pick("Menor de idade; você gerencia o perfil com total autonomia", "A minor; you manage the profile with full autonomy") }
    static var addAdultNoteTitle: String { pick("Convite por link", "Invite by link") }
    static var addAdultNoteBody: String { pick("Você envia o link pelo app que preferir (WhatsApp, SMS, e-mail ou outro). A pessoa entra com a conta Google dela.", "You send the link with the app you prefer (WhatsApp, SMS, email or another). The person signs in with their own Google account.") }
    static var addDependentNoteTitle: String { pick("Perfil gerenciado por você", "Profile managed by you") }
    static var addDependentNoteBody: String { pick("Não precisa de conta Google nem de convite. Se a criança ou adolescente tiver uma conta, você pode vincular depois, no perfil.", "No Google account or invite needed. If the child or teen has an account, you can link it later, on the profile.") }
    static var addDependentWarningTitle: String { pick("Dados de dependentes", "Dependents' data") }
    static var addDependentWarningBody: String { pick("Você é responsável pelo perfil e pelos dados deste dependente. Saiba mais na Política de privacidade.", "You're responsible for this dependent's profile and data. Learn more in the Privacy Policy.") }
    static var addSubmitAdult: String { pick("Compartilhar convite", "Share invite") }
    static var addSubmitDependent: String { pick("Adicionar à família", "Add to family") }
    static var addSubmitting: String { pick("Criando convite…", "Creating invite…") }
    static var addErrorAdult: String { pick("Não foi possível criar o convite. Verifique a conexão e tente de novo.", "Couldn't create the invite. Check your connection and try again.") }
    static var addErrorDependent: String { pick("Não foi possível adicionar agora. Verifique a conexão e tente de novo.", "Couldn't add right now. Check your connection and try again.") }
    static func addDependentCreated(_ a1: String) -> String { pick("Perfil de \(a1) criado.", "\(a1)'s profile created.") }
    static var shareChooser: String { pick("Compartilhar convite", "Share invite") }
    static func shareMessage(_ a1: String, _ a2: String) -> String { pick("\(a1) convidou você para a família no My Family Pal. Toque para entrar: \(a2)", "\(a1) invited you to their family on My Family Pal. Tap to join: \(a2)") }
    static var shareUnknownLink: String { pick("Não foi possível recuperar o link deste convite. Tente de novo ou cancele o convite e crie outro.", "Couldn't get this invite's link. Try again, or cancel the invite and create another.") }
    static var pendingExpiredTitle: String { pick("Convite expirado", "Invite expired") }
    static func pendingExpiredBody(_ a1: String) -> String { pick("O link não funciona mais. Gere um novo convite para \(a1); não precisa cadastrar de novo.", "The link no longer works. Create a new invite for \(a1); no need to add them again.") }
    static var pendingInvite: String { pick("Convite", "Invite") }
    static var pendingSituation: String { pick("Situação", "Status") }
    static var pendingLink: String { pick("Link", "Link") }
    static func pendingSees(_ a1: String) -> String { pick("\(a1) verá", "\(a1) will see") }
    static func pendingSeesValue(_ a1: String) -> String { pick("“Você aparecerá como \(a1)”", "“You'll appear as \(a1)”") }
    static func pendingExpiredOn(_ a1: String) -> String { pick("Expirou em \(a1)", "Expired on \(a1)") }
    static func pendingValidUntil(_ a1: String) -> String { pick("Vale até \(a1)", "Valid until \(a1)") }
    static var pendingLinkHidden: String { pick("enviado no convite (por segurança, não fica guardado)", "sent in the invite (for security, it isn't shown here)") }
    static var pendingShareAgainHelp: String { pick("Envia o mesmo link de novo. A validade não muda.", "Sends the same link again. The expiration doesn't change.") }
    static var pendingRenewHelp: String { pick("Cria um novo link, válido por 7 dias.", "Creates a new link, valid for 7 days.") }
    static var pendingShareAgain: String { pick("Compartilhar convite", "Share invite") }
    static var pendingRenew: String { pick("Gerar novo convite", "Create new invite") }
    static var pendingFixName: String { pick("Corrigir nome", "Fix name") }
    static func pendingFixNameHelp(_ a1: String) -> String { pick("O convite passa a mostrar “Você aparecerá como \(a1)”.", "The invite will show “You'll appear as \(a1)”.") }
    static var pendingCancel: String { pick("Cancelar convite", "Cancel invite") }
    static func pendingCancelTitle(_ a1: String) -> String { pick("Cancelar o convite de \(a1)?", "Cancel \(a1)'s invite?") }
    static func pendingCancelBody(_ a1: String) -> String { pick("O link deixa de funcionar e \(a1) sai da lista.", "The link stops working and \(a1) leaves the list.") }
    static var pendingKeep: String { pick("Manter convite", "Keep invite") }
    static var pendingCancelled: String { pick("Convite cancelado.", "Invite canceled.") }
    static var adultOwnTitle: String { pick("Seu perfil", "Your profile") }
    static var adultEmail: String { pick("E-mail", "Email") }
    static var adultRole: String { pick("Papel", "Role") }
    static var adultStatus: String { pick("Status", "Status") }
    static var adultFamily: String { pick("Família", "Family") }
    static var adultPrivacy: String { pick("Os adultos da família veem e editam as informações uns dos outros, inclusive medidas. Perfis de dependentes ficam com os responsáveis.", "Adults in the family see and edit each other's information, including measurements. Dependents' profiles stay with their guardians.") }
    static var adultOnlyAdminNote: String { pick("Você é o único administrador. A família precisa de pelo menos um; para deixar o papel ou sair, torne outro adulto administrador antes.", "You're the only admin. The family needs at least one; to give up the role or leave, make another adult an admin first.") }
    static var adultOnlyAdultNote: String { pick("Você é o único adulto da família. Se sair, a família é excluída.", "You're the only adult in the family. If you leave, the family is deleted.") }
    static var adultEditName: String { pick("Editar nome", "Edit name") }
    static var adultEditNameHelp: String { pick("Aparece para toda a família. Até 60 caracteres.", "The whole family sees it. Up to 60 characters.") }
    static var adultPromote: String { pick("Tornar administrador", "Make admin") }
    static var adultDemote: String { pick("Remover papel de administrador", "Remove admin role") }
    static var adultDemoteSelf: String { pick("Remover meu papel de administrador", "Remove my admin role") }
    static var adultRemove: String { pick("Remover da família", "Remove from family") }
    static var adultLeave: String { pick("Sair da família", "Leave family") }
    static var adultDeleteAccount: String { pick("Excluir conta", "Delete account") }
    static func adultPromoteTitle(_ a1: String) -> String { pick("Tornar \(a1) administrador?", "Make \(a1) an admin?") }
    static func adultPromoteBody(_ a1: String) -> String { pick("\(a1) poderá convidar e remover membros, adicionar e gerenciar dependentes, mudar papéis e renomear a família.", "\(a1) will be able to invite and remove members, add and manage dependents, change roles and rename the family.") }
    static func adultDemoteTitle(_ a1: String) -> String { pick("Remover o papel de administrador de \(a1)?", "Remove \(a1)'s admin role?") }
    static func adultDemoteBody(_ a1: String) -> String { pick("\(a1) continua na família como Membro.", "\(a1) stays in the family as a Member.") }
    static var adultDemoteConfirm: String { pick("Remover papel", "Remove role") }
    static var adultDemoteSelfTitle: String { pick("Deixar de ser administrador?", "Stop being an admin?") }
    static var adultDemoteSelfBody: String { pick("Você continua na família como Membro. Só um administrador pode devolver o papel a você.", "You stay in the family as a Member. Only an admin can give the role back to you.") }
    static var adultDemoteSelfConfirm: String { pick("Deixar de ser administrador", "Stop being an admin") }
    static func adultRemoveTitle(_ a1: String) -> String { pick("Remover \(a1) da família?", "Remove \(a1) from the family?") }
    static func adultRemoveItem1(_ a1: String) -> String { pick("\(a1) perde o acesso agora, em todos os dispositivos e no assistente.", "\(a1) loses access now, on every device and in the assistant.") }
    static func adultRemoveItem2(_ a1: String) -> String { pick("Os dados pessoais de \(a1) (metas, objetivos, progresso, treinos) deixam a família.", "\(a1)'s personal data (goals, objectives, progress, workouts) leaves the family.") }
    static func adultRemoveItem3(_ a1: String) -> String { pick("As receitas que \(a1) criou continuam na família.", "The recipes \(a1) created stay in the family.") }
    static func adultLeaveTitle(_ a1: String) -> String { pick("Sair da \(a1)?", "Leave \(a1)?") }
    static var adultLeaveItem1: String { pick("Você perde o acesso ao cardápio, às metas e aos registros da família.", "You lose access to the family's menu, goals and records.") }
    static var adultLeaveItem2: String { pick("Seus dados pessoais (metas, objetivos, progresso, treinos) deixam a família; as receitas que você criou continuam.", "Your personal data (goals, objectives, progress, workouts) leaves the family; the recipes you created stay.") }
    static var adultLeaveItem3: String { pick("Para voltar, você precisará de um novo convite.", "To come back, you'll need a new invite.") }
    static var adultLeaveBlockedTitle: String { pick("Antes de sair, escolha outro administrador", "Before leaving, choose another admin") }
    static var adultLeaveBlockedBody: String { pick("Você é o único administrador. Torne outro adulto administrador antes de sair.", "You're the only admin. Make another adult an admin before leaving.") }
    static var adultLeaveBlockedCancel: String { pick("Agora não", "Not now") }
    static var adultLeaveBlockedConfirm: String { pick("Ver membros", "See members") }
    static var adultLeaveOnlyTitle: String { pick("Sair e excluir a família?", "Leave and delete the family?") }
    static var adultLeaveOnlyItem1: String { pick("Você é o único adulto da família. Sair exclui a família, os perfis de dependentes e todos os dados.", "You're the only adult in the family. Leaving deletes the family, the dependents' profiles and all data.") }
    static var adultLeaveOnlyItem2: String { pick("Os convites pendentes deixam de funcionar.", "Pending invites stop working.") }
    static var adultLeaveOnlyItem3: String { pick("Não dá para desfazer.", "This can't be undone.") }
    static var adultLeaveOnlyConfirm: String { pick("Sair e excluir a família", "Leave and delete the family") }
    static var adultSignOutTitle: String { pick("Sair da conta neste dispositivo?", "Sign out on this device?") }
    static var adultSignOutBody: String { pick("Você continua na família e pode entrar de novo quando quiser.", "You stay in the family and can sign in again whenever you want.") }
    static var adultDeleteTitle: String { pick("Excluir sua conta?", "Delete your account?") }
    static var adultDeleteItem1: String { pick("Sua conta e os seus dados dentro da família (metas, objetivos, progresso, treinos, medidas) serão excluídos.", "Your account and your data in the family (goals, objectives, progress, workouts, measurements) will be deleted.") }
    static var adultDeleteItem2: String { pick("Você sai da família agora e perde o acesso em todos os dispositivos e no assistente.", "You leave the family now and lose access on every device and in the assistant.") }
    static var adultDeleteItem3: String { pick("As receitas que você criou continuam na família.", "The recipes you created stay in the family.") }
    static var adultDeleteItem4: String { pick("Não dá para desfazer.", "This can't be undone.") }
    static var adultDeleteConfirm: String { pick("Excluir minha conta", "Delete my account") }
    static var adultDeleteFamilyTitle: String { pick("Excluir sua conta e a família?", "Delete your account and the family?") }
    static func adultDeleteFamilyItem1(_ a1: String) -> String { pick("Você é o único administrador ou o único adulto ativo: a \(a1) deixa de existir.", "You're the only admin or the only active adult: \(a1) will no longer exist.") }
    static var adultDeleteFamilyItem2: String { pick("Os convites pendentes deixam de funcionar e todos os dados da família são excluídos.", "Pending invites stop working and all of the family's data is deleted.") }
    static var adultDeleteFamilyConfirm: String { pick("Excluir conta e família", "Delete account and family") }
    static var adultReauthTitle: String { pick("Confirme que é você", "Confirm it's you") }
    static var adultReauthBody: String { pick("Por segurança, entre de novo com a sua conta Google e repita a exclusão logo em seguida.", "For security, sign in again with your Google account and repeat the deletion right after.") }
    static var adultReauthConfirm: String { pick("Entrar de novo", "Sign in again") }
    static var dependentMeta: String { pick("Menor de idade · gerenciado por você", "Minor · managed by you") }
    static var dependentMetaOther: String { pick("Menor de idade", "Minor") }
    static var dependentControlTitle: String { pick("Você controla tudo", "You're in control") }
    static func dependentControlBody(_ a1: String) -> String { pick("Metas de macros, cardápio, treinos, objetivos e registros de progresso de \(a1) são editados por você, sem precisar de conta. Com uma conta vinculada, \(a1) também pode alterar as próprias metas, objetivos e treinos.", "\(a1)'s macro goals, menu, workouts, objectives and progress records are edited by you, with no account needed. With a linked account, \(a1) can also change their own goals, objectives and workouts.") }
    static var dependentGoals: String { pick("Metas diárias de macros", "Daily macro goals") }
    static var dependentObjectives: String { pick("Objetivos e progresso", "Objectives and progress") }
    static var dependentWorkouts: String { pick("Treinos", "Workouts") }
    static var dependentAccountTitle: String { pick("Conta Google (opcional)", "Google account (optional)") }
    static var dependentNoAccount: String { pick("Sem conta", "No account") }
    static var dependentLinkPending: String { pick("Vínculo pendente", "Link pending") }
    static var dependentLinked: String { pick("Vinculada", "Linked") }
    static func dependentNoAccountBody(_ a1: String) -> String { pick("Se \(a1) tiver uma conta Google, compartilhe um convite de vínculo. Com a própria conta, \(a1) entra no app e você continua gerenciando o perfil.", "If \(a1) has a Google account, share a link invite. With their own account, \(a1) signs in to the app and you keep managing the profile.") }
    static func dependentLinkPendingBody(_ a1: String, _ a2: String) -> String { pick("Convite de vínculo válido até \(a2). Quando \(a1) aceitar, a conta aparece aqui.", "Link invite valid until \(a2). When \(a1) accepts, the account shows up here.") }
    static func dependentLinkExpiredBody(_ a1: String) -> String { pick("O convite de vínculo de \(a1) expirou. Gere um novo para vincular a conta.", "\(a1)'s link invite expired. Create a new one to link the account.") }
    static func dependentLinkedBody(_ a1: String) -> String { pick("\(a1) entra com a própria conta Google. Você continua gerenciando o perfil e os dados.", "\(a1) signs in with their own Google account. You keep managing the profile and the data.") }
    static var dependentShareLink: String { pick("Compartilhar convite de vínculo", "Share link invite") }
    static var dependentShareAgain: String { pick("Compartilhar de novo", "Share again") }
    static var dependentRenewLink: String { pick("Gerar novo convite de vínculo", "Create new link invite") }
    static var dependentCancelLink: String { pick("Cancelar convite de vínculo", "Cancel link invite") }
    static var dependentUnlink: String { pick("Desvincular", "Unlink") }
    static var dependentConvert: String { pick("Converter em perfil adulto", "Convert to adult profile") }
    static var dependentConvertHelp: String { pick("Para converter em perfil adulto, vincule uma conta Google antes.", "To convert to an adult profile, link a Google account first.") }
    static var dependentCancelLinkTitle: String { pick("Cancelar o convite de vínculo?", "Cancel the link invite?") }
    static func dependentCancelLinkBody(_ a1: String) -> String { pick("O link deixa de funcionar e o perfil de \(a1) volta a ficar sem conta.", "The link stops working and \(a1)'s profile goes back to having no account.") }
    static func dependentUnlinkTitle(_ a1: String) -> String { pick("Desvincular a conta de \(a1)?", "Unlink \(a1)'s account?") }
    static func dependentUnlinkBody(_ a1: String) -> String { pick("\(a1) deixa de entrar no app com a própria conta. O perfil e os dados continuam na família, gerenciados por você.", "\(a1) can no longer sign in to the app with their own account. The profile and data stay in the family, managed by you.") }
    static func dependentConvertTitle(_ a1: String) -> String { pick("Converter \(a1) em perfil adulto?", "Convert \(a1) to an adult profile?") }
    static func dependentConvertItem1(_ a1: String) -> String { pick("\(a1) passa a ser membro adulto ativo, com papel Membro, e controla os próprios dados.", "\(a1) becomes an active adult member, with the Member role, and controls their own data.") }
    static func dependentConvertItem2(_ a1: String) -> String { pick("Você deixa de gerenciar as metas, os objetivos, os treinos e o progresso de \(a1).", "You no longer manage \(a1)'s goals, objectives, workouts and progress.") }
    static var dependentConvertItem3: String { pick("Não dá para desfazer.", "This can't be undone.") }
    static var dependentConvertConfirm: String { pick("Converter em adulto", "Convert to adult") }
    static func dependentRemoveTitle(_ a1: String) -> String { pick("Remover \(a1) e excluir o perfil?", "Remove \(a1) and delete the profile?") }
    static func dependentRemoveItem1(_ a1: String) -> String { pick("Metas, objetivos, progresso e treinos de \(a1) serão apagados.", "\(a1)'s goals, objectives, progress and workouts will be deleted.") }
    static var dependentRemoveItem2: String { pick("Se houver conta Google vinculada, ela perde o acesso.", "If a Google account is linked, it loses access.") }
    static var dependentRemoveItem3: String { pick("Não dá para desfazer.", "This can't be undone.") }
    static var dependentRemoveConfirm: String { pick("Remover e excluir", "Remove and delete") }
    static func dependentRemoved(_ a1: String) -> String { pick("Perfil de \(a1) removido.", "\(a1)'s profile removed.") }
    static var memberNotFound: String { pick("Membro não encontrado", "Member not found") }
    static var acceptLoading: String { pick("Carregando o convite", "Loading the invite") }
    static func acceptOverline(_ a1: String) -> String { pick("Convite de \(a1)", "Invite from \(a1)") }
    static func acceptTitle(_ a1: String) -> String { pick("Entre na família de \(a1)", "Join \(a1)'s family") }
    static func acceptLead(_ a1: String) -> String { pick("Você aparecerá como \(a1). Entre com sua conta Google para planejar refeições e acompanhar treinos junto com a família.", "You'll appear as \(a1). Sign in with your Google account to plan meals and track workouts with the family.") }
    static var acceptSignInAndAccept: String { pick("Entrar com Google e aceitar", "Sign in with Google and accept") }
    static var acceptAccept: String { pick("Aceitar convite", "Accept invite") }
    static var addPrivacyPolicy: String { pick("Política de privacidade", "Privacy Policy") }
    static var acceptTermsLink: String { pick("Termos de Uso", "Terms of Use") }
    static var acceptPolicyLink: String { pick("Política de Privacidade", "Privacy Policy") }
    static var acceptLegal: String { pick("Ao continuar, você concorda com os Termos de Uso e com a Política de Privacidade.", "By continuing, you agree to the Terms of Use and the Privacy Policy.") }
    static var acceptUnavailableTitle: String { pick("Este convite não está mais disponível", "This invite is no longer available") }
    static var acceptUnavailableBody: String { pick("Ele expirou ou já foi usado. Peça a quem enviou o link para compartilhar um novo convite.", "It expired or was already used. Ask the person who sent the link to share a new invite.") }
    static var acceptGoToApp: String { pick("Ir para o início do app", "Go to the app's home") }
    static var acceptAlreadyTitle: String { pick("Você já faz parte desta família", "You're already part of this family") }
    static var acceptAlreadyBody: String { pick("Nada mudou na sua conta. Continue de onde parou.", "Nothing changed in your account. Pick up where you left off.") }
    static var acceptGoHome: String { pick("Ir para o início", "Go to home") }
    static func acceptOtherTitle(_ a1: String) -> String { pick("Você já participa da \(a1)", "You're already in \(a1)") }
    static var acceptOtherBody: String { pick("Para entrar nesta, é preciso sair da atual. Cada conta participa de uma família por vez.", "To join this one, you need to leave your current one. Each account is in one family at a time.") }
    static var acceptSwitch: String { pick("Sair da família atual e aceitar", "Leave current family and accept") }
    static var acceptKeep: String { pick("Manter minha família", "Keep my family") }
    static func acceptSwitchTitle(_ a1: String, _ a2: String) -> String { pick("Sair da \(a1) e entrar na família de \(a2)?", "Leave \(a1) and join \(a2)'s family?") }
    static func acceptSwitchItem1(_ a1: String) -> String { pick("Você perde o acesso ao cardápio, às metas e aos registros da \(a1).", "You lose access to \(a1)'s menu, goals and records.") }
    static func acceptSwitchItem2(_ a1: String) -> String { pick("Seus dados pessoais (metas, objetivos, progresso, treinos) deixam a \(a1); as receitas que você criou continuam lá.", "Your personal data (goals, objectives, progress, workouts) leaves \(a1); the recipes you created stay there.") }
    static func acceptSwitchItem3(_ a1: String, _ a2: String) -> String { pick("Você entra na família de \(a1) como Membro, com o nome \(a2).", "You join \(a1)'s family as a Member, named \(a2).") }
    static var acceptSwitchConfirm: String { pick("Sair e aceitar", "Leave and accept") }
    static func acceptSwitchOnlyTitle(_ a1: String) -> String { pick("Você é o único adulto da \(a1)", "You're the only adult in \(a1)") }
    static func acceptSwitchOnlyItem1(_ a1: String) -> String { pick("Sair exclui a \(a1), os perfis de dependentes, os convites pendentes e todos os dados.", "Leaving deletes \(a1), the dependents' profiles, the pending invites and all data.") }
    static var acceptSwitchOnlyItem2: String { pick("Não dá para desfazer.", "This can't be undone.") }
    static func acceptSwitchOnlyConfirm(_ a1: String) -> String { pick("Excluir a \(a1) e aceitar", "Delete \(a1) and accept") }
    static var acceptBlockedTitle: String { pick("Antes de sair, escolha outro administrador", "Before leaving, choose another admin") }
    static func acceptBlockedBody(_ a1: String) -> String { pick("Você é o único administrador da \(a1). Torne outro adulto administrador e abra este link de novo. O convite continua válido até expirar.", "You're the only admin of \(a1). Make another adult an admin and open this link again. The invite stays valid until it expires.") }
    static var acceptOpenMembers: String { pick("Abrir a lista de membros", "Open the member list") }
    static func acceptLinkOverline(_ a1: String) -> String { pick("Convite de vínculo de \(a1)", "Link invite from \(a1)") }
    static func acceptLinkTitle(_ a1: String) -> String { pick("Vincular sua conta Google ao perfil de \(a1)", "Link your Google account to \(a1)'s profile") }
    static func acceptLinkLead(_ a1: String, _ a2: String) -> String { pick("Na família de \(a1), você aparece como \(a2). Depois do vínculo, você entra com a sua conta, e quem é responsável por você na família continua cuidando do seu perfil.", "In \(a1)'s family, you appear as \(a2). After linking, you sign in with your own account, and the person responsible for you in the family keeps looking after your profile.") }
    static var acceptSignInAndLink: String { pick("Entrar com Google e vincular", "Sign in with Google and link") }
    static var acceptLink: String { pick("Vincular conta", "Link account") }
    static var acceptLinkInFamilyTitle: String { pick("Esta conta já está em uma família", "This account is already in a family") }
    static func acceptLinkInFamilyBody(_ a1: String) -> String { pick("Para vincular ao perfil de \(a1), entre com outra conta Google ou peça ajuda a quem enviou o convite.", "To link to \(a1)'s profile, sign in with another Google account or ask the person who sent the invite for help.") }
    static var acceptOtherAccount: String { pick("Entrar com outra conta Google", "Sign in with another Google account") }
    static var acceptNetworkTitle: String { pick("Não foi possível carregar o convite", "Couldn't load the invite") }
    static var acceptNetworkBody: String { pick("Verifique a conexão e tente de novo.", "Check your connection and try again.") }
}
