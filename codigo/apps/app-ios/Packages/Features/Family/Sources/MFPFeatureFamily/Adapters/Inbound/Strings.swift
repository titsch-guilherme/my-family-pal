// Gerado de app-android/feature/family/src/main/res/values/strings.xml (mesmos textos pt-BR do Android; protótipos aprovados).
// swiftlint:disable all
import Foundation

enum T {
    static let commonCancel = "Cancelar"
    static let commonSave = "Salvar"
    static let commonClose = "Fechar"
    static let commonBack = "Voltar"
    static let commonRetry = "Tentar de novo"
    static func commonYou(_ a1: String) -> String { "\(a1) (você)" }
    static let commonName = "Nome"
    static let commonNameHelp = "Obrigatório. Até 60 caracteres."
    static let commonNameInvalid = "Digite um nome de 1 a 60 caracteres."
    static let commonNetwork = "Não foi possível concluir. Verifique a conexão e tente de novo."
    static let commonLoading = "Carregando…"
    static let commonSignOut = "Sair da conta"
    static let badgeActive = "Ativo"
    static let badgePending = "Pendente"
    static let badgeDependent = "Dependente"
    static let roleAdmin = "Administrador"
    static let roleMember = "Membro"
    static let familyTitle = "Família"
    static let familyLoading = "Carregando membros"
    static let familyAdminHelp = "Você gerencia todos os perfis da família. Dependentes não precisam de conta Google."
    static let familyAdd = "Adicionar membro"
    static let familyRename = "Renomear a família"
    static let familyRenameTitle = "Nome da família"
    static let familyRenameHelp = "Aparece para todos os membros e nos próximos convites."
    static let familyChooseMember = "Escolha um membro"
    static let familyChooseMemberBody = "O perfil aparece aqui."
    static let familyLoadError = "Não foi possível carregar os membros"
    static let familyNoAccess = "Você não tem acesso a esta família"
    static func familyMetaAdult(_ a1: String) -> String { "Conta Google · \(a1)" }
    static let familyMetaPendingOpen = "Convite compartilhado · aguardando"
    static let familyMetaPendingExpired = "Convite expirado · gere um novo"
    static let familyMetaDependentGuardian = "Menor de idade · gerenciado por você"
    static let familyMetaDependent = "Menor de idade"
    static func familyAfterShare(_ a1: String) -> String { "Convite pronto para \(a1). Aparece como Pendente até aceitar." }
    static func createHello(_ a1: String) -> String { "Olá, \(a1)" }
    static let createTitle = "Criar sua família"
    static let createLead = "A família reúne cardápio, receitas e a rotina de saúde de todos. Depois de criar, você adiciona as outras pessoas."
    static let createNameLabel = "Nome da família"
    static let createNameHelp = "Você pode mudar depois. Até 60 caracteres."
    static func createDefaultName(_ a1: String) -> String { "Família de \(a1)" }
    static let createInviteTitle = "Tem um convite?"
    static let createInviteBody = "Abra o link recebido para entrar na família de quem convidou."
    static let createSubmit = "Criar família"
    static let createSubmitting = "Criando…"
    static let createError = "Não foi possível criar a família. Verifique a conexão e tente de novo."
    static func createLeft(_ a1: String) -> String { "Você não faz mais parte da família \(a1)." }
    static let createSignOutTitle = "Sair da conta neste dispositivo?"
    static let createSignOutBody = "Você pode entrar de novo com a mesma conta Google quando quiser."
    static let addTitle = "Adicionar membro"
    static let addPlaceholder = "Como a família vai ver"
    static let addDependent = "É dependente"
    static let addDependentHelp = "Menor de idade; você gerencia o perfil com total autonomia"
    static let addAdultNoteTitle = "Convite por link"
    static let addAdultNoteBody = "Você envia o link pelo app que preferir (WhatsApp, SMS, e-mail ou outro). A pessoa entra com a conta Google dela."
    static let addDependentNoteTitle = "Perfil gerenciado por você"
    static let addDependentNoteBody = "Não precisa de conta Google nem de convite. Se a criança ou adolescente tiver uma conta, você pode vincular depois, no perfil."
    static let addDependentWarningTitle = "Dados de dependentes"
    static let addDependentWarningBody = "Você é responsável pelo perfil e pelos dados deste dependente. Saiba mais na Política de privacidade."
    static let addSubmitAdult = "Compartilhar convite"
    static let addSubmitDependent = "Adicionar à família"
    static let addSubmitting = "Criando convite…"
    static let addErrorAdult = "Não foi possível criar o convite. Verifique a conexão e tente de novo."
    static let addErrorDependent = "Não foi possível adicionar agora. Verifique a conexão e tente de novo."
    static func addDependentCreated(_ a1: String) -> String { "Perfil de \(a1) criado." }
    static let shareChooser = "Compartilhar convite"
    static func shareMessage(_ a1: String, _ a2: String) -> String { "\(a1) convidou você para a família no My Family Pal. Toque para entrar: \(a2)" }
    static let shareUnknownLink = "O link deste convite só pode ser enviado de novo no aparelho em que foi criado. Cancele o convite e crie outro para enviar de novo."
    static let pendingExpiredTitle = "Convite expirado"
    static func pendingExpiredBody(_ a1: String) -> String { "O link não funciona mais. Gere um novo convite para \(a1); não precisa cadastrar de novo." }
    static let pendingInvite = "Convite"
    static let pendingSituation = "Situação"
    static let pendingLink = "Link"
    static func pendingSees(_ a1: String) -> String { "\(a1) verá" }
    static func pendingSeesValue(_ a1: String) -> String { "“Você aparecerá como \(a1)”" }
    static func pendingExpiredOn(_ a1: String) -> String { "Expirou em \(a1)" }
    static func pendingValidUntil(_ a1: String) -> String { "Vale até \(a1)" }
    static let pendingLinkHidden = "enviado no convite (por segurança, não fica guardado)"
    static let pendingShareAgainHelp = "Envia o mesmo link de novo. A validade não muda."
    static let pendingRenewHelp = "Cria um novo link, válido por 7 dias."
    static let pendingShareAgain = "Compartilhar convite"
    static let pendingRenew = "Gerar novo convite"
    static let pendingFixName = "Corrigir nome"
    static func pendingFixNameHelp(_ a1: String) -> String { "O convite passa a mostrar “Você aparecerá como \(a1)”." }
    static let pendingCancel = "Cancelar convite"
    static func pendingCancelTitle(_ a1: String) -> String { "Cancelar o convite de \(a1)?" }
    static func pendingCancelBody(_ a1: String) -> String { "O link deixa de funcionar e \(a1) sai da lista." }
    static let pendingKeep = "Manter convite"
    static let pendingCancelled = "Convite cancelado."
    static let adultOwnTitle = "Seu perfil"
    static let adultEmail = "E-mail"
    static let adultRole = "Papel"
    static let adultStatus = "Status"
    static let adultFamily = "Família"
    static let adultPrivacy = "Os adultos da família veem e editam as informações uns dos outros, inclusive medidas. Perfis de dependentes ficam com os responsáveis."
    static let adultOnlyAdminNote = "Você é o único administrador. A família precisa de pelo menos um; para deixar o papel ou sair, torne outro adulto administrador antes."
    static let adultOnlyAdultNote = "Você é o único adulto da família. Se sair, a família é excluída."
    static let adultEditName = "Editar nome"
    static let adultEditNameHelp = "Aparece para toda a família. Até 60 caracteres."
    static let adultPromote = "Tornar administrador"
    static let adultDemote = "Remover papel de administrador"
    static let adultDemoteSelf = "Remover meu papel de administrador"
    static let adultRemove = "Remover da família"
    static let adultLeave = "Sair da família"
    static let adultDeleteAccount = "Excluir conta"
    static func adultPromoteTitle(_ a1: String) -> String { "Tornar \(a1) administrador?" }
    static func adultPromoteBody(_ a1: String) -> String { "\(a1) poderá convidar e remover membros, adicionar e gerenciar dependentes, mudar papéis e renomear a família." }
    static func adultDemoteTitle(_ a1: String) -> String { "Remover o papel de administrador de \(a1)?" }
    static func adultDemoteBody(_ a1: String) -> String { "\(a1) continua na família como Membro." }
    static let adultDemoteConfirm = "Remover papel"
    static let adultDemoteSelfTitle = "Deixar de ser administrador?"
    static let adultDemoteSelfBody = "Você continua na família como Membro. Só um administrador pode devolver o papel a você."
    static let adultDemoteSelfConfirm = "Deixar de ser administrador"
    static func adultRemoveTitle(_ a1: String) -> String { "Remover \(a1) da família?" }
    static func adultRemoveItem1(_ a1: String) -> String { "\(a1) perde o acesso agora, em todos os dispositivos e no assistente." }
    static func adultRemoveItem2(_ a1: String) -> String { "Os dados pessoais de \(a1) (metas, objetivos, progresso, treinos) deixam a família." }
    static func adultRemoveItem3(_ a1: String) -> String { "As receitas que \(a1) criou continuam na família." }
    static func adultLeaveTitle(_ a1: String) -> String { "Sair da \(a1)?" }
    static let adultLeaveItem1 = "Você perde o acesso ao cardápio, às metas e aos registros da família."
    static let adultLeaveItem2 = "Seus dados pessoais (metas, objetivos, progresso, treinos) deixam a família; as receitas que você criou continuam."
    static let adultLeaveItem3 = "Para voltar, você precisará de um novo convite."
    static let adultLeaveBlockedTitle = "Antes de sair, escolha outro administrador"
    static let adultLeaveBlockedBody = "Você é o único administrador. Torne outro adulto administrador antes de sair."
    static let adultLeaveBlockedCancel = "Agora não"
    static let adultLeaveBlockedConfirm = "Ver membros"
    static let adultLeaveOnlyTitle = "Sair e excluir a família?"
    static let adultLeaveOnlyItem1 = "Você é o único adulto da família. Sair exclui a família, os perfis de dependentes e todos os dados."
    static let adultLeaveOnlyItem2 = "Os convites pendentes deixam de funcionar."
    static let adultLeaveOnlyItem3 = "Não dá para desfazer."
    static let adultLeaveOnlyConfirm = "Sair e excluir a família"
    static let adultSignOutTitle = "Sair da conta neste dispositivo?"
    static let adultSignOutBody = "Você continua na família e pode entrar de novo quando quiser."
    static let adultDeleteTitle = "Excluir sua conta?"
    static let adultDeleteItem1 = "Sua conta e os seus dados dentro da família (metas, objetivos, progresso, treinos, medidas) serão excluídos."
    static let adultDeleteItem2 = "Você sai da família agora e perde o acesso em todos os dispositivos e no assistente."
    static let adultDeleteItem3 = "As receitas que você criou continuam na família."
    static let adultDeleteItem4 = "Não dá para desfazer."
    static let adultDeleteConfirm = "Excluir minha conta"
    static let adultDeleteFamilyTitle = "Excluir sua conta e a família?"
    static func adultDeleteFamilyItem1(_ a1: String) -> String { "Você é o único administrador ou o único adulto ativo: a \(a1) deixa de existir." }
    static let adultDeleteFamilyItem2 = "Os convites pendentes deixam de funcionar e todos os dados da família são excluídos."
    static let adultDeleteFamilyConfirm = "Excluir conta e família"
    static let adultReauthTitle = "Confirme que é você"
    static let adultReauthBody = "Por segurança, entre de novo com a sua conta Google e repita a exclusão logo em seguida."
    static let adultReauthConfirm = "Entrar de novo"
    static let dependentMeta = "Menor de idade · gerenciado por você"
    static let dependentMetaOther = "Menor de idade"
    static let dependentControlTitle = "Você controla tudo"
    static func dependentControlBody(_ a1: String) -> String { "Metas de macros, cardápio, treinos, objetivos e registros de progresso de \(a1) são editados por você, sem precisar de conta. Com uma conta vinculada, \(a1) também pode alterar as próprias metas, objetivos e treinos." }
    static let dependentGoals = "Metas diárias de macros"
    static let dependentObjectives = "Objetivos e progresso"
    static let dependentWorkouts = "Treinos"
    static let dependentAccountTitle = "Conta Google (opcional)"
    static let dependentNoAccount = "Sem conta"
    static let dependentLinkPending = "Vínculo pendente"
    static let dependentLinked = "Vinculada"
    static func dependentNoAccountBody(_ a1: String) -> String { "Se \(a1) tiver uma conta Google, compartilhe um convite de vínculo. Com a própria conta, \(a1) entra no app e você continua gerenciando o perfil." }
    static func dependentLinkPendingBody(_ a1: String, _ a2: String) -> String { "Convite de vínculo válido até \(a2). Quando \(a1) aceitar, a conta aparece aqui." }
    static func dependentLinkExpiredBody(_ a1: String) -> String { "O convite de vínculo de \(a1) expirou. Gere um novo para vincular a conta." }
    static func dependentLinkedBody(_ a1: String) -> String { "\(a1) entra com a própria conta Google. Você continua gerenciando o perfil e os dados." }
    static let dependentShareLink = "Compartilhar convite de vínculo"
    static let dependentShareAgain = "Compartilhar de novo"
    static let dependentRenewLink = "Gerar novo convite de vínculo"
    static let dependentCancelLink = "Cancelar convite de vínculo"
    static let dependentUnlink = "Desvincular"
    static let dependentConvert = "Converter em perfil adulto"
    static let dependentConvertHelp = "Para converter em perfil adulto, vincule uma conta Google antes."
    static let dependentCancelLinkTitle = "Cancelar o convite de vínculo?"
    static func dependentCancelLinkBody(_ a1: String) -> String { "O link deixa de funcionar e o perfil de \(a1) volta a ficar sem conta." }
    static func dependentUnlinkTitle(_ a1: String) -> String { "Desvincular a conta de \(a1)?" }
    static func dependentUnlinkBody(_ a1: String) -> String { "\(a1) deixa de entrar no app com a própria conta. O perfil e os dados continuam na família, gerenciados por você." }
    static func dependentConvertTitle(_ a1: String) -> String { "Converter \(a1) em perfil adulto?" }
    static func dependentConvertItem1(_ a1: String) -> String { "\(a1) passa a ser membro adulto ativo, com papel Membro, e controla os próprios dados." }
    static func dependentConvertItem2(_ a1: String) -> String { "Você deixa de gerenciar as metas, os objetivos, os treinos e o progresso de \(a1)." }
    static let dependentConvertItem3 = "Não dá para desfazer."
    static let dependentConvertConfirm = "Converter em adulto"
    static func dependentRemoveTitle(_ a1: String) -> String { "Remover \(a1) e excluir o perfil?" }
    static func dependentRemoveItem1(_ a1: String) -> String { "Metas, objetivos, progresso e treinos de \(a1) serão apagados." }
    static let dependentRemoveItem2 = "Se houver conta Google vinculada, ela perde o acesso."
    static let dependentRemoveItem3 = "Não dá para desfazer."
    static let dependentRemoveConfirm = "Remover e excluir"
    static func dependentRemoved(_ a1: String) -> String { "Perfil de \(a1) removido." }
    static let memberNotFound = "Membro não encontrado"
    static let acceptLoading = "Carregando o convite"
    static func acceptOverline(_ a1: String) -> String { "Convite de \(a1)" }
    static func acceptTitle(_ a1: String) -> String { "Entre na família de \(a1)" }
    static func acceptLead(_ a1: String) -> String { "Você aparecerá como \(a1). Entre com sua conta Google para planejar refeições e acompanhar treinos junto com a família." }
    static let acceptSignInAndAccept = "Entrar com Google e aceitar"
    static let acceptAccept = "Aceitar convite"
    static let addPrivacyPolicy = "Política de privacidade"
    static let acceptTermsLink = "Termos de Uso"
    static let acceptPolicyLink = "Política de Privacidade"
    static let acceptLegal = "Ao continuar, você concorda com os Termos de Uso e com a Política de Privacidade."
    static let acceptUnavailableTitle = "Este convite não está mais disponível"
    static let acceptUnavailableBody = "Ele expirou ou já foi usado. Peça a quem enviou o link para compartilhar um novo convite."
    static let acceptGoToApp = "Ir para o início do app"
    static let acceptAlreadyTitle = "Você já faz parte desta família"
    static let acceptAlreadyBody = "Nada mudou na sua conta. Continue de onde parou."
    static let acceptGoHome = "Ir para o início"
    static func acceptOtherTitle(_ a1: String) -> String { "Você já participa da \(a1)" }
    static let acceptOtherBody = "Para entrar nesta, é preciso sair da atual. Cada conta participa de uma família por vez."
    static let acceptSwitch = "Sair da família atual e aceitar"
    static let acceptKeep = "Manter minha família"
    static func acceptSwitchTitle(_ a1: String, _ a2: String) -> String { "Sair da \(a1) e entrar na família de \(a2)?" }
    static func acceptSwitchItem1(_ a1: String) -> String { "Você perde o acesso ao cardápio, às metas e aos registros da \(a1)." }
    static func acceptSwitchItem2(_ a1: String) -> String { "Seus dados pessoais (metas, objetivos, progresso, treinos) deixam a \(a1); as receitas que você criou continuam lá." }
    static func acceptSwitchItem3(_ a1: String, _ a2: String) -> String { "Você entra na família de \(a1) como Membro, com o nome \(a2)." }
    static let acceptSwitchConfirm = "Sair e aceitar"
    static func acceptSwitchOnlyTitle(_ a1: String) -> String { "Você é o único adulto da \(a1)" }
    static func acceptSwitchOnlyItem1(_ a1: String) -> String { "Sair exclui a \(a1), os perfis de dependentes, os convites pendentes e todos os dados." }
    static let acceptSwitchOnlyItem2 = "Não dá para desfazer."
    static func acceptSwitchOnlyConfirm(_ a1: String) -> String { "Excluir a \(a1) e aceitar" }
    static let acceptBlockedTitle = "Antes de sair, escolha outro administrador"
    static func acceptBlockedBody(_ a1: String) -> String { "Você é o único administrador da \(a1). Torne outro adulto administrador e abra este link de novo. O convite continua válido até expirar." }
    static let acceptOpenMembers = "Abrir a lista de membros"
    static func acceptLinkOverline(_ a1: String) -> String { "Convite de vínculo de \(a1)" }
    static func acceptLinkTitle(_ a1: String) -> String { "Vincular sua conta Google ao perfil de \(a1)" }
    static func acceptLinkLead(_ a1: String, _ a2: String) -> String { "Na família de \(a1), você aparece como \(a2). Depois do vínculo, você entra com a sua conta, e quem é responsável por você na família continua cuidando do seu perfil." }
    static let acceptSignInAndLink = "Entrar com Google e vincular"
    static let acceptLink = "Vincular conta"
    static let acceptLinkInFamilyTitle = "Esta conta já está em uma família"
    static func acceptLinkInFamilyBody(_ a1: String) -> String { "Para vincular ao perfil de \(a1), entre com outra conta Google ou peça ajuda a quem enviou o convite." }
    static let acceptOtherAccount = "Entrar com outra conta Google"
    static let acceptNetworkTitle = "Não foi possível carregar o convite"
    static let acceptNetworkBody = "Verifique a conexão e tente de novo."
}
