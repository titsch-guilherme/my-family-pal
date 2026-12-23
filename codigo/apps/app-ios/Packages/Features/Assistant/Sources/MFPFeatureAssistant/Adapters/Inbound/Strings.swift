// GERADO por 01-requisitos-funcionais/_artefatos/_ferramentas/catalogo_de_textos.py a partir de 01-requisitos-funcionais/_artefatos/catalogo-de-textos/catalogo-de-textos.json. Não edite à mão.
// en-US (idioma primário) e pt-BR. O idioma vem do aparelho (`Locale.preferredLanguages`); pt* usa pt-BR, o resto en-US (RNF-I18N-001).
// swiftlint:disable all
import Foundation

enum T {
    /// Idioma dos textos; os testes podem fixar.
    nonisolated(unsafe) static var portuguese: Bool = Locale.preferredLanguages.first?.hasPrefix("pt") ?? false
    private static func pick(_ pt: String, _ en: String) -> String { portuguese ? pt : en }

    static var assistantTitle: String { pick("Assistente", "Assistant") }
    static var familyRename: String { pick("Renomear a família", "Rename the family") }
    static var adultEditName: String { pick("Editar nome", "Edit name") }
    static var adultLeave: String { pick("Sair da família", "Leave family") }
    static func adultPromoteTitle(_ name: String) -> String { pick("Tornar \(name) administrador?", "Make \(name) an admin?") }
    static func adultDemoteTitle(_ name: String) -> String { pick("Remover o papel de administrador de \(name)?", "Remove \(name)'s admin role?") }
    static var adultDemoteSelfTitle: String { pick("Deixar de ser administrador?", "Stop being an admin?") }
    static func adultLeaveTitle(_ family: String) -> String { pick("Sair da \(family)?", "Leave \(family)?") }
    static func dependentUnlinkTitle(_ name: String) -> String { pick("Desvincular a conta de \(name)?", "Unlink \(name)'s account?") }
    static func dependentConvertTitle(_ name: String) -> String { pick("Converter \(name) em perfil adulto?", "Convert \(name) to an adult profile?") }
    static var dependentConvertConfirm: String { pick("Converter em adulto", "Convert to adult") }
    static func dependentRemoveTitle(_ name: String) -> String { pick("Remover \(name) e excluir o perfil?", "Remove \(name) and delete the profile?") }
    static var dependentRemoveConfirm: String { pick("Remover e excluir", "Remove and delete") }
    static var assistantPlaceholderBody: String { pick("Chat com o assistente e confirmações.", "Chat with the assistant and confirmations.") }
    static func nutritionDeleteNamed(_ name: String) -> String { pick("Excluir “\(name)”?", "Delete “\(name)”?") }
    static var assistantGreeting: String { pick("Como posso ajudar hoje?", "How can I help today?") }
    static var assistantInputLabel: String { pick("Mensagem para o assistente", "Message to the assistant") }
    static func assistantActingAs(_ name: String) -> String { pick("Em nome de \(name)", "On behalf of \(name)") }
    static var assistantSend: String { pick("Enviar", "Send") }
    static var assistantStop: String { pick("Parar", "Stop") }
    static var assistantRetry: String { pick("Tentar de novo", "Try again") }
    static var assistantNewConversation: String { pick("Nova conversa", "New conversation") }
    static func assistantCounter(_ count: String) -> String { pick("\(count) de 2.000 caracteres", "\(count) of 2,000 characters") }
    static func assistantFor(_ name: String) -> String { pick("Para \(name)", "For \(name)") }
    static var assistantPhotoSent: String { pick("Foto enviada", "Photo sent") }
    static var assistantStatusThinking: String { pick("Pensando…", "Thinking…") }
    static var assistantStatusReading: String { pick("Consultando seus dados…", "Checking your data…") }
    static var assistantStatusSaving: String { pick("Salvando…", "Saving…") }
    static var assistantInterrupted: String { pick("Resposta interrompida", "Response stopped") }
    static var assistantNotSent: String { pick("Não enviada", "Not sent") }
    static var assistantSuggestionInvite: String { pick("Convidar alguém", "Invite someone") }
    static var assistantSuggestionTodayWorkout: String { pick("Ver meu treino de hoje", "See today's workout") }
    static var assistantSuggestionWeeklyMenu: String { pick("Montar o cardápio da semana", "Plan this week's menu") }
    static var assistantSuggestionLogMeal: String { pick("Registrar o que comi", "Log what I ate") }
    static var assistantSuggestionCreateWorkout: String { pick("Criar um treino", "Create a workout") }
    static var assistantSuggestionLogWeight: String { pick("Registrar meu peso", "Log my weight") }
    static var assistantCardOpen: String { pick("Abrir", "Open") }
    static var assistantCardUndo: String { pick("Desfazer", "Undo") }
    static var assistantCardUndone: String { pick("Desfeito", "Undone") }
    static var assistantCardShareInvite: String { pick("Compartilhar convite", "Share invite") }
    static var assistantCardOpenScanner: String { pick("Abrir leitor", "Open scanner") }
    static var assistantCardPickPhoto: String { pick("Escolher foto", "Choose photo") }
    static var assistantCardOpenOnScreen: String { pick("Abrir na tela", "Open in the app") }
    static var assistantCardReview: String { pick("Revisar", "Review") }
    static var assistantCardViewAllActions: String { pick("Ver todas as ações", "See all actions") }
    static var assistantConfirmHeader: String { pick("Confirmação necessária", "Confirmation needed") }
    static var assistantConfirmHeaderDestructive: String { pick("Ação que não pode ser desfeita", "This can't be undone") }
    static var assistantConfirmConfirm: String { pick("Confirmar", "Confirm") }
    static var assistantConfirmCancel: String { pick("Cancelar", "Cancel") }
    static var assistantConfirmConfirmed: String { pick("Confirmada", "Confirmed") }
    static var assistantConfirmCancelled: String { pick("Cancelada", "Cancelled") }
    static var assistantConfirmExpired: String { pick("Esta confirmação expirou", "This confirmation expired") }
    static var assistantConfirmAskAgain: String { pick("Pedir de novo", "Ask again") }
    static func assistantConfirmRemoveMember(_ name: String) -> String { pick("Remover \(name)", "Remove \(name)") }
    static func assistantConfirmTitleRemoveMember(_ name: String) -> String { pick("Remover \(name) da família", "Remove \(name) from the family") }
    static func assistantConfirmTitleCancelInvite(_ name: String) -> String { pick("Cancelar o convite de \(name)", "Cancel \(name)'s invite") }
    static func assistantConfirmTitleBatch(_ count: String) -> String { pick("Fazer \(count) alterações", "Make \(count) changes") }
    static var assistantConfirmTitleReplaceMenu: String { pick("Gerar de novo o cardápio da semana", "Generate this week's menu again") }
    static var assistantConfirmLabelWho: String { pick("Quem", "Who") }
    static var assistantConfirmLabelEffect: String { pick("O que muda", "What changes") }
    static var assistantConfirmLabelData: String { pick("Dados", "Data") }
    static var assistantConfirmLabelChange: String { pick("Alteração", "Change") }
    static var assistantConfirmIrreversible: String { pick("Isso não pode ser desfeito.", "This can't be undone.") }
    static var assistantHistoryTitle: String { pick("Conversas", "Conversations") }
    static var assistantHistoryDelete: String { pick("Apagar conversa", "Delete conversation") }
    static var assistantHistoryDeleteConfirm: String { pick("Apagar", "Delete") }
    static var assistantHistoryDeleteTitle: String { pick("Apagar esta conversa?", "Delete this conversation?") }
    static var assistantHistoryDeleteBody: String { pick("O que o assistente já fez continua valendo e segue na lista de ações.", "What the assistant already did still stands and stays in the actions list.") }
    static var assistantHistoryDeleteAll: String { pick("Apagar todas as conversas", "Delete all conversations") }
    static var assistantHistoryDeleteAllConfirm: String { pick("Apagar tudo", "Delete all") }
    static var assistantHistoryDeleteAllTitle: String { pick("Apagar todas as conversas?", "Delete all conversations?") }
    static var assistantHistoryEmpty: String { pick("Nenhuma conversa guardada", "No saved conversations") }
    static var assistantHistoryEmptyBody: String { pick("Suas conversas com o assistente aparecem aqui. Só você as vê.", "Your conversations with the assistant show up here. Only you can see them.") }
    static var assistantHistoryRetention: String { pick("Só você vê suas conversas. Elas são apagadas depois de 90 dias sem mensagens novas.", "Only you can see your conversations. They are deleted after 90 days without new messages.") }
    static var assistantHistoryDeleted: String { pick("Conversa apagada", "Conversation deleted") }
    static var assistantErrorFailed: String { pick("Não consegui concluir. Nada foi alterado.", "I couldn't finish. Nothing was changed.") }
    static func assistantErrorPartial(_ item: String) -> String { pick("Não foi salvo: \(item)", "Not saved: \(item)") }
    static var assistantErrorRate: String { pick("Muitos pedidos em pouco tempo. Tente de novo em instantes.", "Too many requests in a short time. Try again in a moment.") }
    static var assistantErrorPermission: String { pick("Você não tem mais permissão para isso.", "You no longer have permission to do this.") }
    static var assistantLimitTitle: String { pick("Limite do mês atingido", "Monthly limit reached") }
    static func assistantLimitBody(_ date: String) -> String { pick("O assistente volta em \(date). As telas do app continuam funcionando.", "The assistant is back on \(date). The rest of the app keeps working.") }
    static var assistantPausedTitle: String { pick("Assistente pausado", "Assistant paused") }
    static func assistantPausedBodyUntil(_ date: String) -> String { pick("O assistente volta em \(date). As telas do app continuam funcionando.", "The assistant is back on \(date). The rest of the app keeps working.") }
    static var assistantPausedBody: String { pick("As telas do app continuam funcionando. Dúvidas: support@my-family-pal.com", "The rest of the app keeps working. Questions: support@my-family-pal.com") }
    static var assistantUnavailableTitle: String { pick("Assistente indisponível no momento", "Assistant unavailable right now") }
    static var assistantUnavailableBody: String { pick("Tente de novo em alguns minutos. As telas do app continuam funcionando.", "Try again in a few minutes. The rest of the app keeps working.") }
    static var assistantOffline: String { pick("Sem conexão. O assistente precisa de internet.", "No connection. The assistant needs the internet.") }
    static var assistantSafetyEmergency: String { pick("Se for uma emergência, procure atendimento médico agora.", "If this is an emergency, seek medical care now.") }
    static var assistantActionsTitle: String { pick("Ações do assistente", "Assistant actions") }
    static var assistantActionsDone: String { pick("Feita", "Done") }
    static var assistantActionsDeclined: String { pick("Recusada", "Declined") }
    static var assistantActionsFailed: String { pick("Falhou", "Failed") }
    static var assistantActionsCancelled: String { pick("Cancelada", "Cancelled") }
    static var assistantActionsUndone: String { pick("Desfeita", "Undone") }
    static var assistantActionsConfirmedByYou: String { pick("Confirmada por você", "Confirmed by you") }
    static var assistantActionsEmpty: String { pick("O assistente ainda não fez nada em seu nome", "The assistant hasn't done anything on your behalf yet") }
    static var assistantActionsEmptyBody: String { pick("Quando ele registrar, criar ou alterar algo por você, aparece aqui.", "When it logs, creates or changes something for you, it shows up here.") }
    static var assistantActionsPeriod: String { pick("Últimos 90 dias. Valores de saúde não aparecem nesta lista.", "Last 90 days. Health values are not shown in this list.") }
    static var assistantActionsSummaryLogWeight: String { pick("Registrou o peso", "Logged the weight") }
    static var assistantProposalWorkoutPlan: String { pick("Proposta de plano", "Plan proposal") }
    static var assistantProposalMealLog: String { pick("Proposta de refeição", "Meal proposal") }
    static var assistantProposalRecipe: String { pick("Proposta de receita", "Recipe proposal") }
    static var assistantProposalSavePlan: String { pick("Salvar plano", "Save plan") }
    static var assistantProposalLog: String { pick("Registrar", "Log") }
    static var assistantProposalSaveRecipe: String { pick("Salvar receita", "Save recipe") }
    static var assistantProposalAdjust: String { pick("Ajustar", "Adjust") }
    static var assistantProposalDiscard: String { pick("Descartar", "Discard") }
    static var assistantProposalPlanSaved: String { pick("Plano salvo", "Plan saved") }
    static var assistantProposalLogged: String { pick("Registrada", "Logged") }
    static var assistantProposalRecipeSaved: String { pick("Receita salva", "Recipe saved") }
    static var assistantProposalDiscarded: String { pick("Descartada", "Discarded") }
    static var assistantProposalSuperseded: String { pick("Substituída", "Replaced") }
    static var assistantProposalExpired: String { pick("Esta proposta expirou", "This proposal expired") }
    static var assistantProposalNotice: String { pick("Esta é uma sugestão para você começar. Ela não substitui a orientação de um profissional de educação física ou de saúde.", "This is a suggestion to get you started. It does not replace guidance from a fitness or health professional.") }
    static var assistantProposalRestrictionNotice: String { pick("Contém um alérgeno marcado para este membro.", "Contains an allergen flagged for this member.") }
    static var assistantProposalAdjustHint: String { pick("O que você quer mudar?", "What would you like to change?") }
    static var assistantProposalTotal: String { pick("Total", "Total") }
    static var assistantProposalFlagDefaultMeasure: String { pick("Medida padrão", "Default measure") }
    static var assistantProposalFlagNotFound: String { pick("Não encontrado", "Not found") }
    static var assistantProposalFlagNoQuantity: String { pick("Sem quantidade", "No quantity") }
    static var assistantProposalFlagRestriction: String { pick("Restrição", "Restriction") }
    static var assistantProposalSaveFailedPlan: String { pick("Não consegui salvar o plano. Nada foi alterado.", "I couldn't save the plan. Nothing was changed.") }
    static var assistantProposalLogFailed: String { pick("Não consegui registrar. Nada foi alterado.", "I couldn't log it. Nothing was changed.") }
    static var assistantAttachmentInvalid: String { pick("Envie uma foto de até 10 MB.", "Send a photo of up to 10 MB.") }
    static func assistantMenuNotApplied(_ detail: String) -> String { pick("Não deu para atender: \(detail)", "Couldn't apply: \(detail)") }
    static var assistantMealAfternoonSnack: String { pick("Lanche da tarde", "Afternoon snack") }
    static func assistantActionsRequestedBy(_ name: String) -> String { pick("Pedido por \(name)", "Requested by \(name)") }
    static func assistantActionsViaClient(_ client: String) -> String { pick("pelo \(client)", "via \(client)") }
    static var assistantMcpTitle: String { pick("Conectar outra IA", "Connect another AI") }
    static var assistantMcpNoticeTitle: String { pick("Antes de conectar", "Before you connect") }
    static var assistantMcpNoticeIntro: String { pick("Você pode usar o My Family Pal em outro app de IA, como o Claude. Veja o que isso significa:", "You can use My Family Pal from another AI app, such as Claude. Here is what that means:") }
    static var assistantMcpNoticeData: String { pick("O app de IA recebe os dados que você consultar por ele, inclusive os de saúde e os dos dependentes.", "The AI app receives the data you look up through it, including health data and data about your dependents.") }
    static var assistantMcpNoticeContract: String { pick("O uso desses dados segue o seu contrato com esse app, e não o nosso.", "How it uses that data is covered by your agreement with that app, not by ours.") }
    static var assistantMcpNoticeActions: String { pick("Ele também pode alterar dados em seu nome, sempre com as suas permissões.", "It can also change data on your behalf, always with your permissions.") }
    static var assistantMcpNoticeRevoke: String { pick("Você pode desconectar quando quiser.", "You can disconnect at any time.") }
    static var assistantMcpAccept: String { pick("Entendi e quero conectar", "I understand and want to connect") }
    static func assistantMcpAcceptedOn(_ date: String) -> String { pick("Você aceitou o aviso em \(date)", "You accepted the notice on \(date)") }
    static var assistantMcpUpdatedTitle: String { pick("O aviso mudou", "The notice has changed") }
    static var assistantMcpUpdatedBody: String { pick("Leia e aceite o texto novo para o seu app de IA voltar a funcionar.", "Read and accept the new text so your AI app can work again.") }
    static var assistantMcpHowTitle: String { pick("Como conectar", "How to connect") }
    static var assistantMcpAddress: String { pick("Endereço do servidor (MCP)", "Server address (MCP)") }
    static var assistantMcpCopy: String { pick("Copiar endereço", "Copy address") }
    static var assistantMcpCopied: String { pick("Endereço copiado", "Address copied") }
    static var assistantMcpStep1: String { pick("No Claude, no computador, abra a página de conectores.", "In Claude, on a computer, open the connectors page.") }
    static var assistantMcpStep2: String { pick("Adicione um conector personalizado e cole o endereço.", "Add a custom connector and paste the address.") }
    static var assistantMcpStep3: String { pick("Entre com a conta que você usa no My Family Pal.", "Sign in with the account you use in My Family Pal.") }
    static var assistantMcpClientsTitle: String { pick("Apps conectados", "Connected apps") }
    static var assistantMcpClientsEmpty: String { pick("Nenhum app conectado", "No connected apps") }
    static var assistantMcpClientsEmptyBody: String { pick("Siga os passos acima para conectar o primeiro.", "Follow the steps above to connect your first one.") }
    static func assistantMcpClientMeta(_ date: String, _ lastUse: String) -> String { pick("Conectado em \(date) · último uso: \(lastUse)", "Connected on \(date) · last used \(lastUse)") }
    static var assistantMcpDisconnect: String { pick("Desconectar", "Disconnect") }
    static func assistantMcpDisconnectTitle(_ client: String) -> String { pick("Desconectar \(client)?", "Disconnect \(client)?") }
    static var assistantMcpDisconnectBody: String { pick("Ele deixa de ver e alterar os seus dados. Você pode conectar de novo quando quiser.", "It can no longer see or change your data. You can connect it again at any time.") }
    static func assistantMcpDisconnected(_ client: String) -> String { pick("\(client) desconectado", "\(client) disconnected") }
    static var assistantMcpWithdraw: String { pick("Retirar o aceite", "Withdraw acceptance") }
    static var assistantMcpWithdrawTitle: String { pick("Retirar o aceite do aviso?", "Withdraw your acceptance?") }
    static var assistantMcpWithdrawBody: String { pick("Todos os apps de IA conectados param de funcionar. Para voltar a usar, aceite o aviso e conecte de novo.", "Every connected AI app stops working. To use them again, accept the notice and reconnect.") }
    static var assistantMcpWithdrawConfirm: String { pick("Retirar e desconectar", "Withdraw and disconnect") }
    static var assistantMcpWithdrawn: String { pick("Aceite retirado. Apps desconectados.", "Acceptance withdrawn. Apps disconnected.") }
    static var assistantMcpNoAccessTitle: String { pick("Acesso não liberado", "Access not enabled") }
    static func assistantMcpNoAccessBody(_ email: String) -> String { pick("A nossa equipe libera a conexão com outra IA, uma pessoa por vez. Dúvidas? Escreva para \(email).", "Our team enables connections to another AI one person at a time. Questions? Write to \(email).") }
    static var assistantMcpContact: String { pick("Falar com o suporte", "Contact support") }
    static var assistantCardDraft: String { pick("Rascunho", "Draft") }
    static var assistantPhotoAttach: String { pick("Anexar foto", "Attach photo") }
    static var assistantPhotoTake: String { pick("Tirar foto", "Take photo") }
    static var assistantPhotoChoose: String { pick("Escolher da galeria", "Choose from library") }
    static var assistantPhotoRemove: String { pick("Remover foto", "Remove photo") }
    static var assistantPhotoNotStored: String { pick("A foto não fica guardada.", "The photo is not stored.") }
    static var assistantPhotoUnreadable: String { pick("Não consegui ler a foto. Tente outra, com mais luz.", "I couldn't read the photo. Try another one, with more light.") }
    static var assistantPhotoHealth: String { pick("Não avalio fotos de saúde. Procure um profissional de saúde.", "I don't assess health photos. Please see a health professional.") }
    static var assistantVoiceStart: String { pick("Ditar", "Dictate") }
    static var assistantVoiceListening: String { pick("Ouvindo…", "Listening…") }
    static var assistantVoiceStop: String { pick("Parar de ouvir", "Stop listening") }
    static var assistantVoiceDenied: String { pick("Permita o uso do microfone nas configurações para ditar.", "Allow microphone access in Settings to dictate.") }
    static var assistantVoiceOpenSettings: String { pick("Abrir configurações", "Open Settings") }
    static var assistantFeedbackHelped: String { pick("Ajudou", "Helpful") }
    static var assistantFeedbackNotHelped: String { pick("Não ajudou", "Not helpful") }
    static var assistantFeedbackGroupLabel: String { pick("Avaliar esta resposta", "Rate this answer") }
    static var assistantFeedbackThanks: String { pick("Obrigado pelo retorno.", "Thanks for the feedback.") }
    static var assistantFeedbackReasonTitle: String { pick("O que aconteceu?", "What happened?") }
    static var assistantFeedbackReasonNotUnderstood: String { pick("Não entendeu o pedido", "Didn't understand the request") }
    static var assistantFeedbackReasonWrongInformation: String { pick("Informação errada", "Wrong information") }
    static var assistantFeedbackReasonUnrequestedAction: String { pick("Fez algo que não pedi", "Did something I didn't ask for") }
    static var assistantFeedbackReasonOther: String { pick("Outro", "Other") }
    static var assistantFeedbackShare: String { pick("Enviar esta conversa para a equipe analisar", "Send this conversation to the team for review") }
    static var assistantFeedbackSend: String { pick("Enviar", "Send") }
    static var assistantAttemptsTitle: String { pick("Não consegui concluir depois de algumas tentativas.", "I couldn't finish after a few tries.") }
    static var assistantAttemptsBody: String { pick("Veja abaixo o que foi feito. Você pode tentar de novo.", "See below what was done. You can try again.") }
    static var assistantAttemptsProposal: String { pick("Não consegui montar a proposta. Nada foi salvo.", "I couldn't put the proposal together. Nothing was saved.") }
    static var assistantViewHeaderDaySummary: String { pick("Resumo do dia", "Day summary") }
    static var assistantViewHeaderWeekMenu: String { pick("Cardápio da semana", "Weekly menu") }
    static var assistantViewHeaderTodaysWorkout: String { pick("Treino de hoje", "Today's workout") }
    static var assistantViewHeaderExerciseGuide: String { pick("Guia do exercício", "Exercise guide") }
    static var assistantViewHeaderWorkoutSummary: String { pick("Treino concluído", "Workout completed") }
    static var assistantViewHeaderMeasureTrend: String { pick("Evolução", "Progress") }
    static var assistantViewOpenDiary: String { pick("Abrir diário", "Open diary") }
    static var assistantViewOpenMenu: String { pick("Abrir cardápio", "Open menu") }
    static var assistantViewOpenMeasures: String { pick("Abrir medidas", "Open measurements") }
    static var assistantViewOpenExercise: String { pick("Abrir exercício", "Open exercise") }
    static var assistantViewOpenSummary: String { pick("Abrir resumo", "Open summary") }
    static var assistantViewOpenWorkout: String { pick("Abrir treino", "Open workout") }
    static var assistantViewStartWorkout: String { pick("Começar treino", "Start workout") }
    static var assistantViewStatEnergy: String { pick("Calorias", "Calories") }
    static var assistantViewStatProtein: String { pick("Proteína", "Protein") }
    static var assistantViewStatCarbs: String { pick("Carboidratos", "Carbs") }
    static var assistantViewStatFat: String { pick("Gordura", "Fat") }
    static var assistantViewStatDuration: String { pick("Duração", "Duration") }
    static var assistantViewStatVolume: String { pick("Volume", "Volume") }
    static var assistantViewStatSets: String { pick("Séries", "Sets") }
    static var assistantViewStatRecords: String { pick("Recordes", "Records") }
    static var assistantViewStatLatest: String { pick("Mais recente", "Latest") }
    static var assistantViewStatChange: String { pick("Em 30 dias", "In 30 days") }
    static var assistantViewStatExercises: String { pick("Exercícios", "Exercises") }
    static var assistantViewStatEstimated: String { pick("Tempo estimado", "Estimated time") }
    static var assistantViewEmptyDay: String { pick("Nada registrado hoje.", "Nothing logged today.") }
    static var assistantViewNotSynced: String { pick("Não sincronizado", "Not synced") }
    static var assistantViewHowTo: String { pick("Como fazer", "How to do it") }
    static var assistantViewRecord: String { pick("Recorde", "Record") }
    static var assistantWorkoutPanel: String { pick("Treino em andamento", "Workout in progress") }
    static var assistantWorkoutContinueWithAssistant: String { pick("Continuar com o assistente", "Continue with the assistant") }
    static var assistantWorkoutBackToWorkout: String { pick("Voltar ao treino", "Back to workout") }
    static var assistantWorkoutLeaveMode: String { pick("Sair do modo treino", "Leave workout mode") }
    static func assistantWorkoutOf(_ name: String) -> String { pick("Treino de \(name)", "\(name)'s workout") }
    static func assistantWorkoutExerciseOf(_ n: String, _ total: String) -> String { pick("Exercício \(n) de \(total)", "Exercise \(n) of \(total)") }
    static func assistantWorkoutSetOf(_ n: String, _ total: String) -> String { pick("Série \(n) de \(total)", "Set \(n) of \(total)") }
    static var assistantWorkoutWeight: String { pick("Carga", "Weight") }
    static var assistantWorkoutReps: String { pick("Repetições", "Reps") }
    static var assistantWorkoutKg: String { pick("kg", "kg") }
    static var assistantWorkoutRepsUnit: String { pick("reps", "reps") }
    static func assistantWorkoutDecrease(_ field: String) -> String { pick("Diminuir \(field)", "Decrease \(field)") }
    static func assistantWorkoutIncrease(_ field: String) -> String { pick("Aumentar \(field)", "Increase \(field)") }
    static var assistantWorkoutLogSet: String { pick("Registrar série", "Log set") }
    static var assistantWorkoutLogShort: String { pick("Registrar", "Log") }
    static var assistantWorkoutHowTo: String { pick("Como fazer", "How to do it") }
    static var assistantWorkoutSkip: String { pick("Pular", "Skip") }
    static var assistantWorkoutSkipExercise: String { pick("Pular exercício", "Skip exercise") }
    static var assistantWorkoutSkipped: String { pick("Exercício pulado", "Exercise skipped") }
    static var assistantWorkoutRest: String { pick("Descanso", "Rest") }
    static var assistantWorkoutRestMinus: String { pick("−15 s", "−15 s") }
    static var assistantWorkoutRestPlus: String { pick("+15 s", "+15 s") }
    static var assistantWorkoutRestMinusLabel: String { pick("Menos 15 segundos", "15 seconds less") }
    static var assistantWorkoutRestPlusLabel: String { pick("Mais 15 segundos", "15 seconds more") }
    static var assistantWorkoutSkipRest: String { pick("Pular descanso", "Skip rest") }
    static func assistantWorkoutNext(_ n: String, _ detail: String) -> String { pick("Depois: série \(n) · \(detail)", "Next: set \(n) · \(detail)") }
    static var assistantWorkoutFinish: String { pick("Concluir treino", "Finish workout") }
    static var assistantWorkoutFinishWithLogged: String { pick("Concluir com o que foi registrado", "Finish with what was logged") }
    static var assistantWorkoutDiscard: String { pick("Descartar treino", "Discard workout") }
    static func assistantWorkoutSetLogged(_ n: String) -> String { pick("Série \(n) registrada", "Set \(n) logged") }
    static var assistantWorkoutStale: String { pick("Nada foi registrado: o treino mudou enquanto eu respondia.", "Nothing was logged: the workout changed while I was answering.") }
    static var assistantWorkoutPain: String { pick("Pare o exercício. Se a dor continuar ou for forte, procure um profissional de saúde.", "Stop the exercise. If the pain continues or is strong, see a health professional.") }
    static var assistantWorkoutOpenFull: String { pick("Abrir treino completo", "Open full workout") }
    static var assistantWorkoutConfirmFinish: String { pick("Concluir o treino com séries por fazer?", "Finish the workout with sets left?") }
    static var assistantWorkoutConfirmDiscard: String { pick("Descartar este treino?", "Discard this workout?") }
    static var assistantWorkoutConfirmLeft: String { pick("Por fazer", "Left") }
    static var assistantWorkoutConfirmDone: String { pick("Registrado", "Logged") }
    static var assistantWorkoutConfirmDiscardEffect: String { pick("Nada desta sessão fica salvo.", "Nothing from this session is saved.") }
    static var assistantWorkoutIdle: String { pick("Este treino está parado há mais de 6 horas.", "This workout has been idle for more than 6 hours.") }
    static var assistantWorkoutWebOffline: String { pick("Sem conexão. Não consigo registrar agora.", "No connection. I can't log right now.") }
    static func assistantWorkoutElapsed(_ time: String) -> String { pick("\(time) de treino", "\(time) elapsed") }
    static var assistantWorkoutVoiceHint: String { pick("Diga \"fiz 10 com 30\"", "Say \"did 10 with 30\"") }
    static var assistantWorkoutAllDone: String { pick("Todas as séries feitas", "All sets done") }
    static var assistantWorkoutExpand: String { pick("Mostrar o painel do treino", "Show the workout panel") }
    static var assistantWorkoutBodyweight: String { pick("Peso do corpo", "Bodyweight") }
    static func assistantWorkoutLimit(_ max: String) -> String { pick("A carga vai até \(max) kg. Nada foi registrado.", "Weight goes up to \(max) kg. Nothing was logged.") }
    static var assistantWorkoutUndone: String { pick("Desfeita", "Undone") }
    static var assistantVoiceDictated: String { pick("Ditado", "Dictated") }
    static var assistantViewPending: String { pick("Não registrado", "Not logged") }
    static var assistantInputShort: String { pick("Mensagem", "Message") }
    static var familyAddDependent: String { pick("Adicionar dependente", "Add dependent") }
    static func workoutsDeleteTitle(_ name: String) -> String { pick("Excluir “\(name)”?", "Delete “\(name)”?") }
}
