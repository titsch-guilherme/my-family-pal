// GERADO por 01-requisitos-funcionais/_artefatos/_ferramentas/catalogo_de_textos.py a partir de 01-requisitos-funcionais/_artefatos/catalogo-de-textos/catalogo-de-textos.json. Não edite à mão.
// en-US (idioma primário) e pt-BR. O idioma vem do aparelho (`Locale.preferredLanguages`); pt* usa pt-BR, o resto en-US (RNF-I18N-001).
// swiftlint:disable all
import Foundation

enum T {
    /// Idioma dos textos; os testes podem fixar.
    nonisolated(unsafe) static var portuguese: Bool = Locale.preferredLanguages.first?.hasPrefix("pt") ?? false
    private static func pick(_ pt: String, _ en: String) -> String { portuguese ? pt : en }

    static var brand: String { pick("My Family Pal", "My Family Pal") }
    static var commonCancel: String { pick("Cancelar", "Cancel") }
    static var commonSave: String { pick("Salvar", "Save") }
    static var commonClose: String { pick("Fechar", "Close") }
    static var commonBack: String { pick("Voltar", "Back") }
    static var commonRetry: String { pick("Tentar de novo", "Try again") }
    static func commonYou(_ name: String) -> String { pick("\(name) (você)", "\(name) (you)") }
    static var commonName: String { pick("Nome", "Name") }
    static var commonNameHelp: String { pick("Obrigatório. Até 60 caracteres.", "Required. Up to 60 characters.") }
    static var commonNameInvalid: String { pick("Digite um nome de 1 a 60 caracteres.", "Enter a name with 1 to 60 characters.") }
    static var commonNetwork: String { pick("Não foi possível concluir. Verifique a conexão e tente de novo.", "Couldn't finish. Check your connection and try again.") }
    static var commonLoading: String { pick("Carregando…", "Loading…") }
    static var commonSignOut: String { pick("Sair da conta", "Sign out") }
    static var termsTerms: String { pick("Termos de Uso", "Terms of Use") }
    static var termsPolicy: String { pick("Política de Privacidade", "Privacy Policy") }
    static var familyTitle: String { pick("Família", "Family") }
    static var familyLoading: String { pick("Carregando membros", "Loading members") }
    static var familyAdminHelp: String { pick("Você gerencia todos os perfis da família. Dependentes não precisam de conta Google.", "You manage every profile in the family. Dependents don't need a Google account.") }
    static var familyAdd: String { pick("Adicionar membro", "Add member") }
    static var familyRename: String { pick("Renomear a família", "Rename the family") }
    static var familyRenameTitle: String { pick("Nome da família", "Family name") }
    static var familyRenameHelp: String { pick("Aparece para todos os membros e nos próximos convites.", "Everyone in the family sees it, and so do the next invites.") }
    static var familyChooseMember: String { pick("Escolha um membro", "Choose a member") }
    static var familyChooseMemberBody: String { pick("O perfil aparece aqui.", "Their profile shows up here.") }
    static var familyChooseMemberBodyWide: String { pick("O perfil aparece aqui, ao lado da lista.", "Their profile shows up here, next to the list.") }
    static var familyLoadError: String { pick("Não foi possível carregar os membros", "Couldn't load the members") }
    static var familyNoAccess: String { pick("Você não tem acesso a esta família", "You don't have access to this family") }
    static func familyMetaAdult(_ role: String) -> String { pick("Conta Google · \(role)", "Google account · \(role)") }
    static var familyMetaPendingOpen: String { pick("Convite compartilhado · aguardando", "Invite shared · waiting") }
    static var familyMetaPendingExpired: String { pick("Convite expirado · gere um novo", "Invite expired · create a new one") }
    static var familyBadgeInviteFailedOne: String { pick("1 convite falhou", "1 invite failed") }
    static func familyBadgeInviteFailedMany(_ count: String) -> String { pick("\(count) convites falharam", "\(count) invites failed") }
    static var familyMetaDependentGuardian: String { pick("Menor de idade · gerenciado por você", "Minor · managed by you") }
    static var familyMetaDependent: String { pick("Menor de idade", "Minor") }
    static var familyDependentViewIntro: String { pick("Os adultos da família cuidam do seu perfil. Você vê só os nomes dos membros.", "The adults in your family manage your profile. You only see the members' names.") }
    static var familyMetaYourGuardian: String { pick("Administrador · seu responsável", "Admin · your guardian") }
    static var familyMetaDependentLinkedSelf: String { pick("Dependente · conta vinculada", "Dependent · linked account") }
    static func familyAfterShare(_ name: String) -> String { pick("Convite pronto para \(name). Aparece como Pendente até aceitar.", "Invite ready for \(name). Shows as Pending until accepted.") }
    static var familyListLabel: String { pick("Membros da família", "Family members") }
    static func createHello(_ name: String) -> String { pick("Olá, \(name)", "Hi, \(name)") }
    static var createTitle: String { pick("Criar sua família", "Create your family") }
    static var createLead: String { pick("A família reúne cardápio, receitas e a rotina de saúde de todos. Depois de criar, você adiciona as outras pessoas.", "The family brings together everyone's menu, recipes and health routine. After you create it, you add the other people.") }
    static var createNameLabel: String { pick("Nome da família", "Family name") }
    static var createNameHelp: String { pick("Você pode mudar depois. Até 60 caracteres.", "You can change it later. Up to 60 characters.") }
    static func createDefaultName(_ first: String) -> String { pick("Família de \(first)", "\(first)'s family") }
    static var createInviteTitle: String { pick("Tem um convite?", "Have an invite?") }
    static var createInviteBody: String { pick("Abra o link recebido para entrar na família de quem convidou.", "Open the link you received to join the family of the person who invited you.") }
    static var createSubmit: String { pick("Criar família", "Create family") }
    static var createSubmitting: String { pick("Criando…", "Creating…") }
    static var createError: String { pick("Não foi possível criar a família. Verifique a conexão e tente de novo.", "Couldn't create the family. Check your connection and try again.") }
    static func createLeft(_ family: String) -> String { pick("Você não faz mais parte da família \(family).", "You're no longer part of \(family).") }
    static var createSignOutTitle: String { pick("Sair da conta neste dispositivo?", "Sign out on this device?") }
    static var createSignOutBody: String { pick("Você pode entrar de novo com a mesma conta Google quando quiser.", "You can sign in again with the same Google account whenever you want.") }
    static func createProfileLabel(_ name: String) -> String { pick("Seu perfil: \(name)", "Your profile: \(name)") }
    static var badgeActive: String { pick("Ativo", "Active") }
    static var badgePending: String { pick("Pendente", "Pending") }
    static var badgeDependent: String { pick("Dependente", "Dependent") }
    static var roleAdmin: String { pick("Administrador", "Admin") }
    static var roleMember: String { pick("Membro", "Member") }
    static var memberNotFound: String { pick("Membro não encontrado", "Member not found") }
    static var addTitle: String { pick("Adicionar membro", "Add member") }
    static var addPlaceholder: String { pick("Como a família vai ver", "How the family will see them") }
    static var addDependent: String { pick("É dependente", "Dependent") }
    static var addDependentHelp: String { pick("Menor de idade; você gerencia o perfil com total autonomia", "A minor; you manage the profile with full autonomy") }
    static var addNewMember: String { pick("Novo membro", "New member") }
    static var addNewMemberMeta: String { pick("Preenchendo à direita", "Filling in on the right") }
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
    static func addDependentCreated(_ name: String) -> String { pick("Perfil de \(name) criado.", "\(name)'s profile created.") }
    static var addPrivacyPolicy: String { pick("Política de privacidade", "Privacy Policy") }
    static var shareChooser: String { pick("Compartilhar convite", "Share invite") }
    static func shareMessage(_ inviter: String, _ family: String, _ link: String) -> String { pick("\(inviter) convidou você para a família \(family) no My Family Pal. Toque para entrar: \(link)", "\(inviter) invited you to join \(family) on My Family Pal. Tap to join: \(link)") }
    static var shareUnknownLink: String { pick("Não foi possível recuperar o link deste convite. Tente de novo ou cancele o convite e crie outro.", "Couldn't get this invite's link. Try again, or cancel the invite and create another.") }
    static func sharePreviewTitle(_ inviter: String) -> String { pick("Convite para a família de \(inviter) · vale por 7 dias", "Invite to \(inviter)'s family · valid for 7 days") }
    static var pendingExpiredTitle: String { pick("Convite expirado", "Invite expired") }
    static func pendingExpiredBody(_ name: String) -> String { pick("O link não funciona mais. Gere um novo convite para \(name); não precisa cadastrar de novo.", "The link no longer works. Create a new invite for \(name); no need to add them again.") }
    static var pendingInvite: String { pick("Convite", "Invite") }
    static var pendingSituation: String { pick("Situação", "Status") }
    static var pendingLink: String { pick("Link", "Link") }
    static func pendingSees(_ name: String) -> String { pick("\(name) verá", "\(name) will see") }
    static func pendingSeesValue(_ name: String) -> String { pick("“Você aparecerá como \(name)”", "“You'll appear as \(name)”") }
    static func pendingExpiredOn(_ date: String) -> String { pick("Expirou em \(date)", "Expired on \(date)") }
    static func pendingValidUntil(_ date: String) -> String { pick("Vale até \(date)", "Valid until \(date)") }
    static var pendingLinkHidden: String { pick("enviado no convite (por segurança, não fica guardado)", "sent in the invite (for security, it isn't shown here)") }
    static var pendingShareAgainHelp: String { pick("Envia o mesmo link de novo. A validade não muda.", "Sends the same link again. The expiration doesn't change.") }
    static var pendingRenewHelp: String { pick("Cria um novo link, válido por 7 dias.", "Creates a new link, valid for 7 days.") }
    static var pendingShareAgain: String { pick("Compartilhar convite", "Share invite") }
    static var pendingRenew: String { pick("Gerar novo convite", "Create new invite") }
    static var pendingFixName: String { pick("Corrigir nome", "Fix name") }
    static func pendingFixNameHelp(_ name: String) -> String { pick("O convite passa a mostrar “Você aparecerá como \(name)”.", "The invite will show “You'll appear as \(name)”.") }
    static var pendingCancel: String { pick("Cancelar convite", "Cancel invite") }
    static func pendingCancelTitle(_ name: String) -> String { pick("Cancelar o convite de \(name)?", "Cancel \(name)'s invite?") }
    static func pendingCancelBody(_ name: String) -> String { pick("O link deixa de funcionar e \(name) sai da lista.", "The link stops working and \(name) leaves the list.") }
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
    static func adultPromoteTitle(_ name: String) -> String { pick("Tornar \(name) administrador?", "Make \(name) an admin?") }
    static func adultPromoteBody(_ name: String) -> String { pick("\(name) poderá convidar e remover adultos, mudar papéis e renomear a família.", "\(name) will be able to invite and remove adults, change roles and rename the family.") }
    static func adultDemoteTitle(_ name: String) -> String { pick("Remover o papel de administrador de \(name)?", "Remove \(name)'s admin role?") }
    static func adultDemoteBody(_ name: String) -> String { pick("\(name) continua na família como Membro.", "\(name) stays in the family as a Member.") }
    static var adultDemoteConfirm: String { pick("Remover papel", "Remove role") }
    static var adultDemoteSelfTitle: String { pick("Deixar de ser administrador?", "Stop being an admin?") }
    static var adultDemoteSelfBody: String { pick("Você continua na família como Membro. Só um administrador pode devolver o papel a você.", "You stay in the family as a Member. Only an admin can give the role back to you.") }
    static var adultDemoteSelfConfirm: String { pick("Deixar de ser administrador", "Stop being an admin") }
    static func adultRemoveTitle(_ name: String) -> String { pick("Remover \(name) da família?", "Remove \(name) from the family?") }
    static func adultRemoveItem1(_ name: String) -> String { pick("\(name) perde o acesso agora, em todos os dispositivos e no assistente.", "\(name) loses access now, on every device and in the assistant.") }
    static func adultRemoveItem2(_ name: String) -> String { pick("Os dados pessoais de \(name) (metas, objetivos, progresso, treinos) deixam a família.", "\(name)'s personal data (goals, objectives, progress, workouts) leaves the family.") }
    static func adultRemoveItem3(_ name: String) -> String { pick("As receitas que \(name) criou continuam na família.", "The recipes \(name) created stay in the family.") }
    static func adultLeaveTitle(_ family: String) -> String { pick("Sair da \(family)?", "Leave \(family)?") }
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
    static func adultDeleteFamilyItem1(_ family: String) -> String { pick("Você é o único administrador ou o único adulto ativo: a \(family) deixa de existir.", "You're the only admin or the only active adult: \(family) will no longer exist.") }
    static var adultDeleteFamilyConfirm: String { pick("Excluir conta e família", "Delete account and family") }
    static var adultReauthTitle: String { pick("Confirme que é você", "Confirm it's you") }
    static var adultReauthBody: String { pick("Por segurança, entre de novo com a sua conta Google e repita a exclusão logo em seguida.", "For security, sign in again with your Google account and repeat the deletion right after.") }
    static var adultReauthConfirm: String { pick("Entrar de novo", "Sign in again") }
    static var adultReauthRefused: String { pick("Não deu para confirmar que é você, e a conta não foi excluída. Use a mesma conta deste perfil.", "We couldn't confirm it's you, so the account wasn't deleted. Use the same account as this profile.") }
    static func adultDeleteFamilyLosingAccess(_ adults: String) -> String { pick("Perdem o acesso: \(adults). Os convites pendentes deixam de funcionar.", "Losing access: \(adults). Pending invites stop working.") }
    static var adultDeleteFamilyPendingInvites: String { pick("Os convites pendentes deixam de funcionar.", "Pending invites stop working.") }
    static func adultDeleteFamilyDeleted(_ dependents: String) -> String { pick("São excluídos: \(dependents), os convites e todos os dados da família.", "Deleted: \(dependents), the invites and all of the family's data.") }
    static var adultDeleteFamilyDeletedNoDependents: String { pick("São excluídos os convites e todos os dados da família.", "The invites and all of the family's data are deleted.") }
    static var adultDeleteFamilyCantUndo: String { pick("Não dá para desfazer.", "This can't be undone.") }
    static var adultDangerZone: String { pick("Zona de perigo", "Danger zone") }
    static var adultLeaveNote: String { pick("Você perde o acesso ao cardápio, às metas e aos registros da família.", "You lose access to the family's menu, goals and records.") }
    static var adultLeaveNoteLastAdmin: String { pick("Antes de sair, torne outro adulto administrador.", "Before leaving, make another adult an admin.") }
    static var adultLeaveNoteOnlyAdult: String { pick("Você é o único adulto: sair exclui a família e todos os dados dela.", "You're the only adult: leaving deletes the family and all its data.") }
    static var adultDeleteNote: String { pick("Apaga a sua conta e os seus dados. Não dá para desfazer.", "Deletes your account and your data. This can't be undone.") }
    static var adultDeleteNoteFamily: String { pick("Apaga a sua conta, os seus dados e a família. Não dá para desfazer.", "Deletes your account, your data and the family. This can't be undone.") }
    static func adultRemoveNote(_ name: String) -> String { pick("\(name) perde o acesso, e os dados pessoais de \(name) deixam a família.", "\(name) loses access, and their personal data leaves the family.") }
    static var preferencesTitle: String { pick("Preferências", "Preferences") }
    static var preferencesEntryMeta: String { pick("Idioma, unidades e navegação", "Language, units, and navigation") }
    static var preferencesEntryMetaNoFamily: String { pick("Idioma e unidades", "Language and units") }
    static var preferencesSubtitle: String { pick("Valem para você, em todos os seus aparelhos.", "These apply to you, on all your devices.") }
    static var preferencesDependentNote: String { pick("Mudam só o que você vê. Os adultos da família continuam cuidando do seu perfil.", "They only change what you see. The adults in your family still take care of your profile.") }
    static var preferencesNavigationMeta: String { pick("Ordem das abas e atalhos do Início", "Tab order and Home shortcuts") }
    static var preferencesLanguage: String { pick("Idioma", "Language") }
    static var preferencesLanguageSystem: String { pick("Idioma do sistema", "System language") }
    static func preferencesLanguageSystemNow(_ language: String) -> String { pick("Agora: \(language)", "Now: \(language)") }
    static func preferencesLanguageSystemSummary(_ language: String) -> String { pick("Idioma do sistema · \(language)", "System language · \(language)") }
    static var preferencesLanguageEnglish: String { pick("English (US)", "English (US)") }
    static var preferencesLanguagePortuguese: String { pick("Português (Brasil)", "Português (Brasil)") }
    static func preferencesLanguageOpensSettings(_ language: String) -> String { pick("\(language) · abre os Ajustes do iPhone", "\(language) · opens iPhone Settings") }
    static var preferencesUnits: String { pick("Unidades", "Units") }
    static var preferencesUnitsBody: String { pick("Valem para tudo o que você vê e registra, inclusive os dados dos outros membros. Os valores guardados não mudam.", "They apply to everything you see and log, including other members' data. Saved values don't change.") }
    static var preferencesUnitsInternational: String { pick("Internacional", "International") }
    static var preferencesUnitsInternationalDetail: String { pick("kg, cm, g e ml", "kg, cm, g and ml") }
    static var preferencesUnitsInternationalSummary: String { pick("Internacional (kg, cm, g)", "International (kg, cm, g)") }
    static var preferencesUnitsImperial: String { pick("Imperial (EUA)", "Imperial (US)") }
    static var preferencesUnitsImperialDetail: String { pick("lb, in, oz e fl oz", "lb, in, oz and fl oz") }
    static var preferencesUnitsImperialSummary: String { pick("Imperial (EUA) (lb, in, oz)", "Imperial (US) (lb, in, oz)") }
    static var preferencesUnitsCustom: String { pick("Personalizar por tipo de medida", "Customize by type of measure") }
    static var preferencesUnitsCustomDetail: String { pick("Escolha uma unidade para cada tipo", "Pick a unit for each type") }
    static var preferencesUnitsCustomSummary: String { pick("Personalizado", "Custom") }
    static var preferencesUnitsBodyWeight: String { pick("Peso corporal", "Body weight") }
    static var preferencesUnitsBodyMeasures: String { pick("Medidas do corpo", "Body measurements") }
    static var preferencesUnitsTrainingLoad: String { pick("Carga dos treinos", "Training load") }
    static var preferencesUnitsFood: String { pick("Alimentos", "Food") }
    static var preferencesUnitsFixedNote: String { pick("Energia fica sempre em kcal, e dobras cutâneas, em mm.", "Energy is always in kcal, and skinfolds in mm.") }
    static var preferencesRestSound: String { pick("Som do fim do descanso", "Rest end sound") }
    static var preferencesRestSoundBody: String { pick("Toca nos últimos 3 segundos do descanso. Para desligar, use o menu da execução do treino.", "Plays in the last 3 seconds of a rest. To turn it off, use the workout session menu.") }
    static var preferencesRestSoundClassic: String { pick("Clássico", "Classic") }
    static var preferencesRestSoundClassicDetail: String { pick("Três toques e um sinal longo no fim. É o padrão.", "Three beeps and a long tone at the end. This is the default.") }
    static var preferencesRestSoundLow: String { pick("Grave", "Low") }
    static var preferencesRestSoundLowDetail: String { pick("Os mesmos toques, em tons mais baixos.", "The same beeps, in lower tones.") }
    static var preferencesTraining: String { pick("Padrões de treino", "Workout defaults") }
    static func preferencesTrainingMeta(_ sets: Int, _ reps: Int, _ seconds: Int, _ rest: String) -> String { pick("\(sets) × \(reps) · \(sets) × \(seconds) s por tempo · descanso \(rest)", "\(sets) × \(reps) · \(sets) × \(seconds) s timed · \(rest) rest") }
    static var preferencesTrainingBody: String { pick("Valem para os exercícios que entrarem nos seus treinos daqui em diante. Os que já estão nos treinos não mudam.", "They apply to exercises added to your workouts from now on. Exercises already in your workouts don't change.") }
    static func preferencesTrainingBodyDependent(_ name: String) -> String { pick("Valem para os exercícios que entrarem nos treinos de \(name) daqui em diante. Os que já estão nos treinos não mudam.", "They apply to exercises added to \(name)'s workouts from now on. Exercises already in the workouts don't change.") }
    static var preferencesTrainingSets: String { pick("Séries", "Sets") }
    static var preferencesTrainingReps: String { pick("Repetições", "Reps") }
    static var preferencesTrainingSeconds: String { pick("Tempo por série", "Time per set") }
    static var preferencesTrainingRest: String { pick("Descanso entre séries", "Rest between sets") }
    static var preferencesTrainingUnitSeconds: String { pick("s", "s") }
    static var preferencesTrainingUnitMinutes: String { pick("min", "min") }
    static var preferencesTrainingSetsInvalid: String { pick("Use de 1 a 20 séries.", "Enter 1 to 20 sets.") }
    static var preferencesTrainingRepsInvalid: String { pick("Use de 1 a 200 repetições.", "Enter 1 to 200 reps.") }
    static var preferencesTrainingSecondsInvalid: String { pick("Use de 5 a 7.200 segundos.", "Enter 5 to 7,200 seconds.") }
    static var preferencesTrainingRestInvalid: String { pick("Use de 0:00 a 10:00.", "Enter 0:00 to 10:00.") }
    static var dependentMeta: String { pick("Menor de idade · gerenciado por você", "Minor · managed by you") }
    static var dependentMetaOther: String { pick("Menor de idade", "Minor") }
    static var dependentControlTitle: String { pick("Você controla tudo", "You're in control") }
    static func dependentControlBody(_ name: String) -> String { pick("Metas de macros, cardápio, treinos, objetivos e registros de progresso de \(name) são editados por você, sem precisar de conta. Com uma conta vinculada, \(name) também pode alterar as próprias metas, objetivos e treinos.", "\(name)'s macro goals, menu, workouts, objectives and progress records are edited by you, with no account needed. With a linked account, \(name) can also change their own goals, objectives and workouts.") }
    static var dependentGoals: String { pick("Metas diárias de macros", "Daily macro goals") }
    static var dependentObjectives: String { pick("Objetivos e progresso", "Objectives and progress") }
    static var dependentWorkouts: String { pick("Treinos", "Workouts") }
    static var dependentAccountTitle: String { pick("Conta Google (opcional)", "Google account (optional)") }
    static var dependentNoAccount: String { pick("Sem conta", "No account") }
    static var dependentLinkPending: String { pick("Vínculo pendente", "Link pending") }
    static var dependentLinked: String { pick("Vinculada", "Linked") }
    static func dependentNoAccountBody(_ name: String) -> String { pick("Se \(name) tiver uma conta Google, compartilhe um convite de vínculo. Com a própria conta, \(name) entra no app e você continua gerenciando o perfil.", "If \(name) has a Google account, share a link invite. With their own account, \(name) signs in to the app and you keep managing the profile.") }
    static func dependentLinkPendingBody(_ name: String, _ date: String) -> String { pick("Convite de vínculo válido até \(date). Quando \(name) aceitar, a conta aparece aqui.", "Link invite valid until \(date). When \(name) accepts, the account shows up here.") }
    static func dependentLinkExpiredBody(_ name: String) -> String { pick("O convite de vínculo de \(name) expirou. Gere um novo para vincular a conta.", "\(name)'s link invite expired. Create a new one to link the account.") }
    static func dependentLinkedBody(_ name: String) -> String { pick("\(name) entra com a própria conta Google. Você continua gerenciando o perfil e os dados.", "\(name) signs in with their own Google account. You keep managing the profile and the data.") }
    static var dependentShareLink: String { pick("Compartilhar convite de vínculo", "Share link invite") }
    static var dependentShareAgain: String { pick("Compartilhar de novo", "Share again") }
    static var dependentRenewLink: String { pick("Gerar novo convite de vínculo", "Create new link invite") }
    static var dependentCancelLink: String { pick("Cancelar convite de vínculo", "Cancel link invite") }
    static var dependentUnlink: String { pick("Desvincular", "Unlink") }
    static var dependentConvert: String { pick("Converter em perfil adulto", "Convert to adult profile") }
    static var dependentConvertHelp: String { pick("Para converter em perfil adulto, vincule uma conta Google antes.", "To convert to an adult profile, link a Google account first.") }
    static var dependentCancelLinkTitle: String { pick("Cancelar o convite de vínculo?", "Cancel the link invite?") }
    static func dependentCancelLinkBody(_ name: String) -> String { pick("O link deixa de funcionar e o perfil de \(name) volta a ficar sem conta.", "The link stops working and \(name)'s profile goes back to having no account.") }
    static func dependentUnlinkTitle(_ name: String) -> String { pick("Desvincular a conta de \(name)?", "Unlink \(name)'s account?") }
    static func dependentUnlinkBody(_ name: String) -> String { pick("\(name) deixa de entrar no app com a própria conta. O perfil e os dados continuam na família, gerenciados por você.", "\(name) can no longer sign in to the app with their own account. The profile and data stay in the family, managed by you.") }
    static func dependentConvertTitle(_ name: String) -> String { pick("Converter \(name) em perfil adulto?", "Convert \(name) to an adult profile?") }
    static func dependentConvertItem1(_ name: String) -> String { pick("\(name) passa a ser membro adulto ativo, com papel Membro, e controla os próprios dados.", "\(name) becomes an active adult member, with the Member role, and controls their own data.") }
    static func dependentConvertItem2(_ name: String) -> String { pick("Você deixa de gerenciar as metas, os objetivos, os treinos e o progresso de \(name).", "You no longer manage \(name)'s goals, objectives, workouts and progress.") }
    static var dependentConvertItem3: String { pick("Não dá para desfazer.", "This can't be undone.") }
    static var dependentConvertConfirm: String { pick("Converter em adulto", "Convert to adult") }
    static func dependentRemoveTitle(_ name: String) -> String { pick("Remover \(name) e excluir o perfil?", "Remove \(name) and delete the profile?") }
    static func dependentRemoveItem1(_ name: String) -> String { pick("Metas, objetivos, progresso e treinos de \(name) serão apagados.", "\(name)'s goals, objectives, progress and workouts will be deleted.") }
    static var dependentRemoveItem2: String { pick("Se houver conta Google vinculada, ela perde o acesso.", "If a Google account is linked, it loses access.") }
    static var dependentRemoveItem3: String { pick("Não dá para desfazer.", "This can't be undone.") }
    static var dependentRemoveConfirm: String { pick("Remover e excluir", "Remove and delete") }
    static func dependentRemoved(_ name: String) -> String { pick("Perfil de \(name) removido.", "\(name)'s profile removed.") }
    static var dependentAccountTitleShort: String { pick("Conta Google", "Google account") }
    static var acceptLoading: String { pick("Carregando o convite", "Loading the invite") }
    static func acceptOverline(_ inviter: String) -> String { pick("Convite de \(inviter)", "Invite from \(inviter)") }
    static func acceptTitle(_ inviter: String) -> String { pick("Entre na família de \(inviter)", "Join \(inviter)'s family") }
    static func acceptLead(_ name: String) -> String { pick("Você aparecerá como \(name). Entre com sua conta Google para planejar refeições e acompanhar treinos junto com a família.", "You'll appear as \(name). Sign in with your Google account to plan meals and track workouts with the family.") }
    static var acceptSignInAndAccept: String { pick("Entrar com Google e aceitar", "Sign in with Google and accept") }
    static var acceptAccept: String { pick("Aceitar convite", "Accept invite") }
    static var acceptTermsLink: String { pick("Termos de Uso", "Terms of Use") }
    static var acceptPolicyLink: String { pick("Política de Privacidade", "Privacy Policy") }
    static var acceptLegal: String { pick("Ao continuar, você concorda com os Termos de Uso e com a Política de Privacidade.", "By continuing, you agree to the Terms of Use and the Privacy Policy.") }
    static var acceptUnavailableTitle: String { pick("Este convite não está mais disponível", "This invite is no longer available") }
    static var acceptUnavailableBody: String { pick("Ele expirou ou já foi usado. Peça a quem enviou o link para compartilhar um novo convite.", "It expired or was already used. Ask the person who sent the link to share a new invite.") }
    static var acceptGoToApp: String { pick("Ir para o início do app", "Go to the app's home") }
    static var acceptAlreadyTitle: String { pick("Você já faz parte desta família", "You're already part of this family") }
    static var acceptAlreadyBody: String { pick("Nada mudou na sua conta. Continue de onde parou.", "Nothing changed in your account. Pick up where you left off.") }
    static var acceptGoHome: String { pick("Ir para o início", "Go to home") }
    static func acceptOtherTitle(_ family: String) -> String { pick("Você já participa da \(family)", "You're already in \(family)") }
    static var acceptOtherBody: String { pick("Para entrar nesta, é preciso sair da atual. Cada conta participa de uma família por vez.", "To join this one, you need to leave your current one. Each account is in one family at a time.") }
    static var acceptSwitch: String { pick("Sair da família atual e aceitar", "Leave current family and accept") }
    static var acceptKeep: String { pick("Manter minha família", "Keep my family") }
    static func acceptSwitchTitle(_ current: String, _ inviter: String) -> String { pick("Sair da \(current) e entrar na família de \(inviter)?", "Leave \(current) and join \(inviter)'s family?") }
    static func acceptSwitchItem1(_ current: String) -> String { pick("Você perde o acesso ao cardápio, às metas e aos registros da \(current).", "You lose access to \(current)'s menu, goals and records.") }
    static func acceptSwitchItem2(_ current: String) -> String { pick("Seus dados pessoais (metas, objetivos, progresso, treinos) deixam a \(current); as receitas que você criou continuam lá.", "Your personal data (goals, objectives, progress, workouts) leaves \(current); the recipes you created stay there.") }
    static func acceptSwitchItem3(_ inviter: String, _ name: String) -> String { pick("Você entra na família de \(inviter) como Membro, com o nome \(name).", "You join \(inviter)'s family as a Member, named \(name).") }
    static var acceptSwitchConfirm: String { pick("Sair e aceitar", "Leave and accept") }
    static func acceptSwitchOnlyTitle(_ current: String) -> String { pick("Você é o único adulto da \(current)", "You're the only adult in \(current)") }
    static func acceptSwitchOnlyItem1(_ current: String) -> String { pick("Sair exclui a \(current), os perfis de dependentes, os convites pendentes e todos os dados.", "Leaving deletes \(current), the dependents' profiles, the pending invites and all data.") }
    static var acceptSwitchOnlyItem2: String { pick("Não dá para desfazer.", "This can't be undone.") }
    static func acceptSwitchOnlyConfirm(_ current: String) -> String { pick("Excluir a \(current) e aceitar", "Delete \(current) and accept") }
    static var acceptBlockedTitle: String { pick("Antes de sair, escolha outro administrador", "Before leaving, choose another admin") }
    static func acceptBlockedBody(_ current: String) -> String { pick("Você é o único administrador da \(current). Torne outro adulto administrador e abra este link de novo. O convite continua válido até expirar.", "You're the only admin of \(current). Make another adult an admin and open this link again. The invite stays valid until it expires.") }
    static var acceptOpenMembers: String { pick("Abrir a lista de membros", "Open the member list") }
    static func acceptLinkOverline(_ inviter: String) -> String { pick("Convite de vínculo de \(inviter)", "Link invite from \(inviter)") }
    static func acceptLinkTitle(_ name: String) -> String { pick("Vincular sua conta Google ao perfil de \(name)", "Link your Google account to \(name)'s profile") }
    static func acceptLinkLead(_ inviter: String, _ name: String) -> String { pick("Na família de \(inviter), você aparece como \(name). Depois do vínculo, você entra com a sua conta, e quem é responsável por você na família continua cuidando do seu perfil.", "In \(inviter)'s family, you appear as \(name). After linking, you sign in with your own account, and the person responsible for you in the family keeps looking after your profile.") }
    static var acceptSignInAndLink: String { pick("Entrar com Google e vincular", "Sign in with Google and link") }
    static var acceptLink: String { pick("Vincular conta", "Link account") }
    static var acceptLinkInFamilyTitle: String { pick("Esta conta já está em uma família", "This account is already in a family") }
    static func acceptLinkInFamilyBody(_ name: String) -> String { pick("Para vincular ao perfil de \(name), entre com outra conta Google ou peça ajuda a quem enviou o convite.", "To link to \(name)'s profile, sign in with another Google account or ask the person who sent the invite for help.") }
    static var acceptOtherAccount: String { pick("Entrar com outra conta Google", "Sign in with another Google account") }
    static var acceptNetworkTitle: String { pick("Não foi possível carregar o convite", "Couldn't load the invite") }
    static var acceptNetworkBody: String { pick("Verifique a conexão e tente de novo.", "Check your connection and try again.") }
    static var navigationCustomize: String { pick("Personalizar navegação", "Customize navigation") }
    static var dataRefresh: String { pick("Atualizar", "Refresh") }
    static var dataRefreshing: String { pick("Atualizando", "Refreshing") }
    static var dataRefreshed: String { pick("Atualizado", "Updated") }
    static func dataOfflineShowing(_ time: String) -> String { pick("Sem conexão, mostrando dados de \(time)", "Offline, showing data from \(time)") }
    static func dataRefreshFailedShowing(_ time: String) -> String { pick("Não foi possível atualizar, mostrando dados de \(time)", "Couldn't refresh, showing data from \(time)") }
    static func dataOfflinePull(_ time: String) -> String { pick("Sem conexão. Os dados são de \(time)", "Offline. Data is from \(time)") }
    static var dataOfflineAction: String { pick("Sem conexão. Tente quando estiver online", "Offline. Try again when you're online") }
    static var familyMemberHelp: String { pick("Você gerencia os perfis dos dependentes. Dependentes não precisam de conta Google.", "You manage the dependents' profiles. Dependents don't need a Google account.") }
    static var familyAddDependent: String { pick("Adicionar dependente", "Add dependent") }
    static var familyMetaMemberGuardian: String { pick("Membro · seu responsável", "Member · your guardian") }
    static var addDependentTitle: String { pick("Adicionar dependente", "Add dependent") }
    static var addAdultsByAdmin: String { pick("Para convidar um adulto, peça a um administrador.", "To invite an adult, ask an admin.") }
    static var aboutEntry: String { pick("Sobre o app", "About the app") }
    static var aboutEntryMeta: String { pick("Perguntas frequentes, termos e licenças", "FAQ, terms and licenses") }
    static var aboutTitle: String { pick("Sobre o app", "About the app") }
    static func aboutVersion(_ version: String, _ build: String) -> String { pick("Versão \(version) (\(build))", "Version \(version) (\(build))") }
    static var aboutFaq: String { pick("Perguntas frequentes", "Frequently asked questions") }
    static var aboutFaqMeta: String { pick("Como usar cada parte do app", "How to use each part of the app") }
    static func aboutLegalAccepted(_ version: String, _ date: String) -> String { pick("Versão \(version) · aceita em \(date)", "Version \(version) · accepted on \(date)") }
    static var aboutLicenses: String { pick("Licenças e atribuições", "Licenses and attributions") }
    static var aboutLicensesMeta: String { pick("Código aberto e fontes de dados", "Open source and data sources") }
    static var aboutOpensInBrowser: String { pick("Abre no navegador", "Opens in the browser") }
    static var aboutDataSection: String { pick("Dados e conteúdo", "Data and content") }
    static var aboutLibrariesSection: String { pick("Bibliotecas de código aberto", "Open source libraries") }
    static var aboutLibrariesLead: String { pick("Componentes de terceiros incluídos nesta versão do app, com a licença de cada um.", "Third-party components included in this version of the app, with each one's license.") }
    static func aboutLibraryMeta(_ version: String, _ license: String) -> String { pick("\(version) · \(license)", "\(version) · \(license)") }
    static var aboutLicenseTitle: String { pick("Licença", "License") }
    static var aboutOffBody: String { pick("Parte do catálogo de alimentos vem do Open Food Facts, disponível sob a Open Database License (ODbL). Os conteúdos individuais estão sob a Database Contents License.", "Part of the food catalog comes from Open Food Facts, available under the Open Database License (ODbL). Individual contents are under the Database Contents License.") }
    static var aboutUsdaBody: String { pick("Alimentos genéricos e produtos de marca dos EUA vêm do USDA FoodData Central, de domínio público (CC0 1.0).", "Generic foods and US branded products come from USDA FoodData Central, in the public domain (CC0 1.0).") }
    static var aboutOffName: String { pick("Open Food Facts", "Open Food Facts") }
    static var aboutUsdaName: String { pick("USDA FoodData Central", "USDA FoodData Central") }
    static var aboutSourceLink: String { pick("Ver a fonte", "View source") }
    static var aboutLicenseLink: String { pick("Ver a licença", "View license") }
    static var aboutOffOpenCopyBody: String { pick("A cópia que usamos, com as nossas adaptações, está aberta para baixar, sob a mesma licença. É um arquivo grande.", "The copy we use, with our adaptations, is open to download under the same license. It's a large file.") }
    static var aboutOpenDataLink: String { pick("Baixar os dados", "Download the data") }
    static var aboutOffline: String { pick("Sem conexão. Esta página abre quando a internet voltar.", "No connection. This page opens when you're back online.") }
    static var aboutFaqTopicsItem1: String { pick("Família e convites", "Family and invites") }
    static var aboutFaqTopicsItem2: String { pick("Alimentação", "Food") }
    static var aboutFaqTopicsItem3: String { pick("Saúde e treinos", "Health and workouts") }
    static var aboutFaqTopicsItem4: String { pick("Assistente", "Assistant") }
    static var aboutFaqTopicsItem5: String { pick("Conta e privacidade", "Account and privacy") }
    static var aboutFaqFamilyQuestionsItem1: String { pick("Como convido alguém para a família?", "How do I invite someone to my family?") }
    static var aboutFaqFamilyQuestionsItem2: String { pick("Meu filho precisa de conta Google?", "Does my child need a Google account?") }
    static var aboutFaqFamilyQuestionsItem3: String { pick("Posso participar de mais de uma família?", "Can I be part of more than one family?") }
    static var aboutFaqFamilyAnswersItem1: String { pick("Na tela Família, toque em Adicionar membro, escreva o nome e compartilhe o link pelo app que preferir. O link vale por 7 dias e pode ser usado uma vez. Só administradores convidam.", "On the Family screen, tap Add member, type the name and share the link with any app you like. The link is valid for 7 days and works once. Only admins can invite.") }
    static var aboutFaqFamilyAnswersItem2: String { pick("Não. Ao adicionar, marque É dependente: o perfil é gerenciado pelos responsáveis da família. Se quiser, depois você vincula uma conta Google a esse perfil.", "No. When adding them, check Dependent: the profile is managed by the family's guardians. If you want, you can link a Google account to that profile later.") }
    static var aboutFaqFamilyAnswersItem3: String { pick("Não. Cada conta participa de uma família por vez. Para entrar em outra, você sai da atual ao aceitar o novo convite.", "No. Each account belongs to one family at a time. To join another one, you leave your current family when you accept the new invite.") }
    static var aboutFaqFoodQuestionsItem1: String { pick("Como monto o cardápio da semana?", "How do I plan the week's menu?") }
    static var aboutFaqFoodQuestionsItem2: String { pick("Como registro o que comi?", "How do I log what I ate?") }
    static var aboutFaqFoodQuestionsItem3: String { pick("De onde vêm os dados nutricionais?", "Where does the nutrition data come from?") }
    static var aboutFaqFoodAnswersItem1: String { pick("Em Alimentação, abra Cardápio e adicione receitas ou alimentos às refeições de cada dia. Toda a família vê o mesmo cardápio.", "In Food, open Menu and add recipes or foods to each day's meals. The whole family sees the same menu.") }
    static var aboutFaqFoodAnswersItem2: String { pick("Em Alimentação, abra Diário e adicione o alimento ou a receita na refeição. O diário soma calorias e macros e compara com a sua meta.", "In Food, open Diary and add the food or recipe to the meal. The diary adds up calories and macros and compares them with your goal.") }
    static var aboutFaqFoodAnswersItem3: String { pick("Do USDA FoodData Central e do Open Food Facts, além dos alimentos que a sua família cadastra. Itens conferidos pela equipe têm o selo Verificado. As fontes estão em Sobre o app, Licenças e atribuições.", "From USDA FoodData Central and Open Food Facts, plus the foods your family adds. Items checked by our team have the Verified badge. The sources are listed in About the app, Licenses and attributions.") }
    static var aboutFaqHealthQuestionsItem1: String { pick("Como acompanho meu peso ou minhas medidas?", "How do I track my weight or measurements?") }
    static var aboutFaqHealthQuestionsItem2: String { pick("Como registro um treino?", "How do I log a workout?") }
    static var aboutFaqHealthAnswersItem1: String { pick("Em Saúde, registre o peso ou a medida quando quiser. Se criar um objetivo, o app mostra o seu progresso no gráfico.", "In Health, log your weight or a measurement whenever you like. If you create a goal, the app shows your progress on the chart.") }
    static var aboutFaqHealthAnswersItem2: String { pick("Em Saúde, abra Treinos, escolha o treino e toque em Iniciar. O app guia cada série e o descanso e, no fim, mostra o resumo.", "In Health, open Workouts, pick a workout and tap Start. The app guides each set and rest and shows a summary at the end.") }
    static var aboutFaqAssistantQuestionsItem1: String { pick("O que o assistente pode fazer?", "What can the assistant do?") }
    static var aboutFaqAssistantQuestionsItem2: String { pick("Por que o assistente pede confirmação?", "Why does the assistant ask for confirmation?") }
    static var aboutFaqAssistantAnswersItem1: String { pick("Quase tudo o que você faz nas telas: montar o cardápio, registrar refeições e treinos, convidar pessoas. Ele age sempre com as suas permissões, nunca com mais.", "Almost everything you do on the screens: plan the menu, log meals and workouts, invite people. It always acts with your permissions, never more.") }
    static var aboutFaqAssistantAnswersItem2: String { pick("Antes de ações que mudam ou apagam dados da família, como remover um membro, ele mostra o que vai fazer e só segue com o seu OK.", "Before actions that change or delete family data, such as removing a member, it shows what it will do and only goes ahead with your OK.") }
    static var aboutFaqAccountQuestionsItem1: String { pick("Quem vê os meus dados?", "Who can see my data?") }
    static var aboutFaqAccountQuestionsItem2: String { pick("Como excluo a minha conta?", "How do I delete my account?") }
    static var aboutFaqAccountAnswersItem1: String { pick("Os adultos da sua família veem e editam as informações uns dos outros. Os dados dos dependentes ficam com os responsáveis. Ninguém fora da família vê os seus dados.", "The adults in your family can see and edit each other's information. Dependents' data stays with their guardians. No one outside your family sees your data.") }
    static var aboutFaqAccountAnswersItem2: String { pick("No seu perfil, na tela Família, toque em Excluir conta e confirme entrando de novo com Google. A conta e os seus dados na família são excluídos.", "On your profile, in the Family screen, tap Delete account and confirm by signing in with Google again. Your account and your data in the family are deleted.") }
    static var aboutFaqMore: String { pick("Não encontrou o que procurava?", "Didn't find what you were looking for?") }
    static var aboutFaqAskAssistant: String { pick("Pergunte ao assistente", "Ask the assistant") }
    static var aboutFaqContact: String { pick("Escreva para support@my-family-pal.com", "Email support@my-family-pal.com") }
    static func familyMetaAdultPassword(_ role: String) -> String { pick("E-mail e senha · \(role)", "E-mail and password · \(role)") }
}
