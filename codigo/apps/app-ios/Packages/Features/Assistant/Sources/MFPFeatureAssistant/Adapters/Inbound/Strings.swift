// GERADO por 01-requisitos-funcionais/_artefatos/_ferramentas/catalogo_de_textos.py a partir de 01-requisitos-funcionais/_artefatos/catalogo-de-textos/catalogo-de-textos.json. Não edite à mão.
// en-US (idioma primário) e pt-BR. O idioma vem do aparelho (`Locale.preferredLanguages`); pt* usa pt-BR, o resto en-US (RNF-I18N-001).
// swiftlint:disable all
import Foundation

enum T {
    /// Idioma dos textos; os testes podem fixar.
    nonisolated(unsafe) static var portuguese: Bool = Locale.preferredLanguages.first?.hasPrefix("pt") ?? false
    private static func pick(_ pt: String, _ en: String) -> String { portuguese ? pt : en }

    static var assistantTitle: String { pick("Assistente", "Assistant") }
    static var assistantPlaceholderBody: String { pick("Chat com o assistente e confirmações.", "Chat with the assistant and confirmations.") }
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
    static var assistantCardDraft: String { pick("Rascunho", "Draft") }
}
