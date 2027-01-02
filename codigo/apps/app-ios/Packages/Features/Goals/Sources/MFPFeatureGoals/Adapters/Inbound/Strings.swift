// GERADO por 01-requisitos-funcionais/_artefatos/_ferramentas/catalogo_de_textos.py a partir de 01-requisitos-funcionais/_artefatos/catalogo-de-textos/catalogo-de-textos.json. Não edite à mão.
// en-US (idioma primário) e pt-BR. O idioma vem do aparelho (`Locale.preferredLanguages`); pt* usa pt-BR, o resto en-US (RNF-I18N-001).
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
    static var commonNetwork: String { pick("Não foi possível concluir. Verifique a conexão e tente de novo.", "Couldn't finish. Check your connection and try again.") }
    static var commonLoading: String { pick("Carregando…", "Loading…") }
    static var goalsError: String { pick("Não foi possível carregar. Tente de novo em instantes.", "Couldn't load. Try again in a moment.") }
    static var commonMainAction: String { pick("Ação principal", "Main action") }
    static var goalsTitle: String { pick("Objetivos", "Goals") }
    static var navHealth: String { pick("Saúde", "Health") }
    static var goalsPlaceholderBody: String { pick("Objetivos e progresso.", "Goals and progress.") }
    static var navWorkoutsSection: String { pick("Treinos", "Workouts") }
    static var navMeasurements: String { pick("Medidas", "Measurements") }
    static var navigationHealthSections: String { pick("Seções de saúde", "Health sections") }
    static var goalsMeasurementsEmpty: String { pick("Nenhuma medida registrada", "No measurements recorded") }
    static var dataOfflineAction: String { pick("Sem conexão. Tente quando estiver online", "Offline. Try again when you're online") }
    static var commonDelete: String { pick("Excluir", "Delete") }
    static var commonUndo: String { pick("Desfazer", "Undo") }
    static var commonContinue: String { pick("Continuar", "Continue") }
    static var commonNotNow: String { pick("Agora não", "Not now") }
    static var commonEdit: String { pick("Editar", "Edit") }
    static var commonDiscard: String { pick("Descartar", "Discard") }
    static var commonDone: String { pick("Pronto", "Done") }
    static var commonOptional: String { pick("(opcional)", "(optional)") }
    static var commonMoreActions: String { pick("Mais ações", "More actions") }
    static var commonGotIt: String { pick("Entendi", "Got it") }
    static func healthJoinDot(_ first: String, _ second: String) -> String { pick("\(first) · \(second)", "\(first) · \(second)") }
    static func healthJoinAnd(_ first: String, _ last: String) -> String { pick("\(first) e \(last)", "\(first) and \(last)") }
    static var healthMemberYou: String { pick("Você", "You") }
    static var healthYouLower: String { pick("você", "you") }
    static var healthWhoseData: String { pick("De quem são os dados", "Whose data") }
    static func healthOverlineMember(_ name: String) -> String { pick("Saúde · \(name)", "Health · \(name)") }
    static var healthOverlineMeasurements: String { pick("Saúde · Medidas", "Health · Measurements") }
    static func healthStep(_ n: Int, _ total: Int, _ name: String) -> String { pick("Passo \(n) de \(total) · \(name)", "Step \(n) of \(total) · \(name)") }
    static var healthRecordBadge: String { pick("Recorde", "PR") }
    static var healthUnitKg: String { pick("kg", "kg") }
    static var healthUnitLb: String { pick("lb", "lb") }
    static var healthUnitCm: String { pick("cm", "cm") }
    static var healthUnitIn: String { pick("in", "in") }
    static var healthNote: String { pick("Nota", "Note") }
    static func healthNoteRef(_ note: String) -> String { pick("nota: \(note)", "note: \(note)") }
    static func goalsGuardianBanner(_ name: String) -> String { pick("Objetivos do \(name). Você é responsável por ele e pode criar, alterar e registrar o progresso.", "\(name)'s goals. You're their guardian, so you can create and change goals and log progress.") }
    static var goalsStatusLabel: String { pick("Estado dos objetivos", "Goal status") }
    static var goalsTabActive: String { pick("Ativos", "Active") }
    static var goalsTabCompleted: String { pick("Concluídos", "Completed") }
    static var goalsTabArchived: String { pick("Arquivados", "Archived") }
    static func goalsDue(_ date: String) -> String { pick("prazo \(date)", "due \(date)") }
    static var goalsNoDeadline: String { pick("sem prazo", "no deadline") }
    static func goalsCompletedOn(_ date: String) -> String { pick("concluído em \(date)", "completed \(date)") }
    static func goalsArchivedOn(_ date: String) -> String { pick("arquivado em \(date)", "archived \(date)") }
    static var goalsTargetReached: String { pick("Alvo atingido", "Target reached") }
    static var goalsTargetReachedLower: String { pick("alvo atingido", "target reached") }
    static var goalsCompleted: String { pick("Concluído", "Completed") }
    static var goalsCompletedLower: String { pick("concluído", "completed") }
    static var goalsArchived: String { pick("Arquivado", "Archived") }
    static var goalsArchivedLower: String { pick("arquivado", "archived") }
    static func goalsPercentDone(_ percent: String) -> String { pick("\(percent) concluído", "\(percent) complete") }
    static func goalsProgressLabel(_ name: String, _ percent: String) -> String { pick("\(name): \(percent) concluído", "\(name): \(percent) complete") }
    static func goalsRemaining(_ value: String) -> String { pick("faltam \(value)", "\(value) to go") }
    static var goalsArchivedHint: String { pick("Objetivos arquivados guardam o histórico. Abra um para reativar.", "Archived goals keep their history. Open one to reactivate it.") }
    static var goalsEmptyTitle: String { pick("Nenhum objetivo ainda", "No goals yet") }
    static var goalsEmptyBody: String { pick("Um objetivo tem valor de partida, alvo e prazo, se você quiser. O progresso conta sozinho a cada medida registrada.", "A goal has a starting value, a target and, if you like, a deadline. Progress updates on its own with every measurement you log.") }
    static var goalsCreateFirst: String { pick("Criar o primeiro objetivo", "Create your first goal") }
    static var goalsNew: String { pick("Novo objetivo", "New goal") }
    static func goalsNewFor(_ name: String) -> String { pick("Novo objetivo para o \(name)", "New goal for \(name)") }
    static var goalsStepType: String { pick("Tipo", "Type") }
    static var goalsStepMeasure: String { pick("Medida", "Measurement") }
    static var goalsStepValues: String { pick("Valores", "Values") }
    static var goalsTypeLabel: String { pick("Tipo de objetivo", "Goal type") }
    static var goalsTypeBodyWeight: String { pick("Peso corporal", "Body weight") }
    static func goalsTypeBodyWeightHelp(_ weight: String) -> String { pick("Ex.: chegar a \(weight)", "E.g., reach \(weight)") }
    static var goalsTypeMeasurement: String { pick("Medida corporal", "Body measurement") }
    static var goalsTypeMeasurementHelp: String { pick("Cintura, braço, dobras ou gordura corporal, da lista de medidas", "Waist, arm, skinfolds or body fat, from the measurement list") }
    static var goalsTypePerformance: String { pick("Desempenho", "Performance") }
    static var goalsTypePerformanceHelp: String { pick("Nome e unidade livres. Ex.: nadar 1.500 m em 30 min; correr 5 km", "Any name and unit. E.g., swim 1,500 m in 30 min; run 5 km") }
    static var goalsPerformanceName: String { pick("Nome do desempenho", "Performance name") }
    static var goalsPerformanceUnit: String { pick("Unidade", "Unit") }
    static var goalsSearchMeasure: String { pick("Buscar medida", "Search measurements") }
    static var goalsGroupCompositionSkinfolds: String { pick("Composição e dobras", "Composition and skinfolds") }
    static func goalsLastEntry(_ value: String, _ date: String) -> String { pick("Último registro: \(value) em \(date)", "Last entry: \(value) on \(date)") }
    static func goalsLastEstimated(_ value: String, _ date: String) -> String { pick("Último: \(value) estimado pelas dobras em \(date)", "Last: \(value) estimated from skinfolds on \(date)") }
    static var goalsNoEntries: String { pick("Sem registros", "No entries") }
    static func goalsViewAllMeasures(_ count: Int) -> String { pick("Ver as \(count) medidas", "See all \(count) measurements") }
    static var goalsStartValue: String { pick("Valor de partida", "Starting value") }
    static func goalsStartValueHelp(_ date: String) -> String { pick("Seu registro mais recente (\(date)). Ele vira o primeiro registro do objetivo.", "Your most recent entry (\(date)). It becomes the goal's first entry.") }
    static var goalsStartValueLockedHelp: String { pick("Para corrigir, edite o primeiro registro no histórico.", "To correct it, edit the first entry in the history.") }
    static var goalsTarget: String { pick("Alvo", "Target") }
    static func goalsReduceBy(_ value: String) -> String { pick("Reduzir \(value).", "Down \(value).") }
    static var goalsErrorTargetEqualsStart: String { pick("O alvo precisa ser diferente do valor de partida.", "The target must be different from the starting value.") }
    static var goalsErrorDeadlinePast: String { pick("O prazo precisa ser depois de hoje.", "The deadline must be after today.") }
    static func goalsIncreaseBy(_ value: String) -> String { pick("Aumentar \(value).", "Up \(value).") }
    static var goalsDeadline: String { pick("Prazo", "Deadline") }
    static var goalsDateToday: String { pick("Hoje", "Today") }
    static var goalsDateYesterday: String { pick("Ontem", "Yesterday") }
    static func goalsDaysLeft(_ count: Int) -> String { pick("faltam \(count) dias", "\(count) days left") }
    static var goalsDaysLeftOne: String { pick("falta 1 dia", "1 day left") }
    static var goalsName: String { pick("Nome do objetivo", "Goal name") }
    static func goalsDefaultNameReach(_ value: String) -> String { pick("Chegar a \(value)", "Reach \(value)") }
    static func goalsDefaultNameMeasure(_ measure: String, _ value: String) -> String { pick("Reduzir \(measure) para \(value)", "Reduce \(measure) to \(value)") }
    static func goalsDefaultNameMeasureIncrease(_ measure: String, _ value: String) -> String { pick("Aumentar \(measure) para \(value)", "Increase \(measure) to \(value)") }
    static func goalsPreviousEntries(_ count: Int, _ measure: String) -> String { pick("Os \(count) registros anteriores de \(measure) aparecem no histórico do objetivo.", "The \(count) earlier \(measure) entries appear in the goal's history.") }
    static var goalsCreate: String { pick("Criar objetivo", "Create goal") }
    static func goalsCreated(_ name: String) -> String { pick("Objetivo criado: \(name).", "Goal created: \(name).") }
    static var goalsUpdated: String { pick("Objetivo atualizado.", "Goal updated.") }
    static var goalsCompletedNotice: String { pick("Objetivo concluído.", "Goal completed.") }
    static var goalsArchivedNotice: String { pick("Objetivo arquivado.", "Goal archived.") }
    static var goalsReactivatedNotice: String { pick("Objetivo reativado.", "Goal reactivated.") }
    static var goalsDeletedNotice: String { pick("Objetivo excluído.", "Goal deleted.") }
    static var goalsEditTitle: String { pick("Editar objetivo", "Edit goal") }
    static var goalsActionEdit: String { pick("Editar nome, alvo ou prazo", "Edit name, target or deadline") }
    static var goalsComplete: String { pick("Concluir", "Complete") }
    static var goalsArchive: String { pick("Arquivar", "Archive") }
    static var goalsReactivate: String { pick("Reativar", "Reactivate") }
    static var goalsArchiveHelp: String { pick("Sai da lista e guarda o histórico", "Removes it from the list and keeps its history") }
    static func goalsReachedTitle(_ value: String) -> String { pick("Você chegou a \(value)!", "You reached \(value)!") }
    static func goalsReachedBody(_ name: String) -> String { pick("“\(name)” atingiu o alvo. Quer concluir o objetivo? Ele continua com o histórico em Concluídos.", "“\(name)” hit its target. Mark the goal as complete? It keeps its history under Completed.") }
    static var goalsReached: String { pick("Você atingiu o objetivo", "You reached your goal") }
    static var goalsCompleteGoal: String { pick("Concluir objetivo", "Complete goal") }
    static func goalsDeleteTitle(_ name: String) -> String { pick("Excluir “\(name)”?", "Delete “\(name)”?") }
    static func goalsDeleteBody(_ count: Int, _ measure: String) -> String { pick("Os \(count) registros de \(measure) deste objetivo também serão apagados, e isso não pode ser desfeito. Se quiser só tirar da lista, arquive.", "This goal's \(count) \(measure) entries will also be deleted, and this can't be undone. To just remove it from the list, archive it.") }
    static func goalsDeleteConfirm(_ count: Int) -> String { pick("Entendo que os \(count) registros serão apagados", "I understand the \(count) entries will be deleted") }
    static var goalsDeleteSimpleBody: String { pick("O objetivo só tem o registro de partida, que também será apagado.", "This goal only has its starting entry, which will also be deleted.") }
    static func goalsDependentWarningTitle(_ name: String) -> String { pick("Antes de criar um objetivo para o \(name)", "Before creating a goal for \(name)") }
    static var goalsDependentWarningBody: String { pick("O My Family Pal só guarda o que vocês definem. Ele não substitui a orientação de um pediatra, nutricionista ou profissional de educação física.", "My Family Pal only stores what you set. It doesn't replace guidance from a pediatrician, dietitian or fitness professional.") }
    static func progressGuardianBanner(_ name: String) -> String { pick("Progresso do \(name). Você é responsável por ele e pode registrar, corrigir e excluir.", "\(name)'s progress. You're their guardian, so you can log, correct and delete entries.") }
    static var progressOwnDependentBanner: String { pick("Você pode registrar o seu progresso. Para corrigir ou excluir um registro, peça ao seu responsável.", "You can log your progress. To correct or delete an entry, ask your guardian.") }
    static var progressGroupWeightComposition: String { pick("Peso e composição", "Weight and composition") }
    static func progressGoalRef(_ goal: String) -> String { pick("objetivo: \(goal)", "goal: \(goal)") }
    static var progressFromSkinfolds: String { pick("pelas dobras", "from skinfolds") }
    static func progressEstimatedValue(_ value: String) -> String { pick("\(value) estimado", "\(value) estimated") }
    static var progressEstimatedFromSkinfolds: String { pick("estimado pelas dobras", "estimated from skinfolds") }
    static func progressBodyFatEstimated(_ measure: String, _ value: String) -> String { pick("\(measure): \(value) (estimado pelas dobras)", "\(measure): \(value) (estimated from skinfolds)") }
    static func progressSkinfoldName(_ measure: String) -> String { pick("Dobra \(measure)", "\(measure) skinfold") }
    static var progressSkinfoldChest: String { pick("Dobra peitoral", "Chest skinfold") }
    static var progressSkinfoldMidaxillary: String { pick("Dobra axilar média", "Midaxillary skinfold") }
    static var progressSkinfoldTriceps: String { pick("Dobra do tríceps", "Triceps skinfold") }
    static var progressSkinfoldSubscapular: String { pick("Dobra subescapular", "Subscapular skinfold") }
    static var progressSkinfoldAbdominal: String { pick("Dobra abdominal", "Abdominal skinfold") }
    static var progressSkinfoldSuprailiac: String { pick("Dobra supra-ilíaca", "Suprailiac skinfold") }
    static var progressSkinfoldThigh: String { pick("Dobra da coxa", "Thigh skinfold") }
    static var progressAssessmentTitle: String { pick("Avaliação corporal", "Body assessment") }
    static func progressAssessmentBody(_ date: String, _ `protocol`: String) -> String { pick("Várias medidas na mesma data: 3 ou 7 dobras, circunferências ou só as que você escolher. A última foi em \(date) (\(`protocol`)).", "Several measurements on the same date: 3 or 7 skinfolds, circumferences, or just the ones you pick. Your last one was on \(date) (\(`protocol`)).") }
    static var progressAssessmentBodyFirst: String { pick("Várias medidas na mesma data: 3 ou 7 dobras, circunferências ou só as que você escolher.", "Several measurements on the same date: 3 or 7 skinfolds, circumferences, or just the ones you pick.") }
    static var progressCurrent: String { pick("Atual", "Current") }
    static var progressRemaining: String { pick("Faltam", "To go") }
    static func progressStartedAt(_ value: String, _ date: String) -> String { pick("partida: \(value) em \(date)", "start: \(value) on \(date)") }
    static var progressPeriod: String { pick("Período do gráfico", "Chart period") }
    static var progressPeriod2m: String { pick("2 meses", "2 months") }
    static var progressPeriod6m: String { pick("6 meses", "6 months") }
    static var progressPeriod1y: String { pick("1 ano", "1 year") }
    static var progressPeriodAll: String { pick("Tudo", "All") }
    static func progressLastMonths(_ count: Int) -> String { pick("Últimos \(count) meses", "Last \(count) months") }
    static func progressSince(_ date: String) -> String { pick("Desde \(date)", "Since \(date)") }
    static func progressChartLabel(_ measure: String, _ from: String, _ fromDate: String, _ to: String, _ toDate: String, _ target: String) -> String { pick("\(measure): de \(from) em \(fromDate) a \(to) em \(toDate); alvo \(target)", "\(measure): from \(from) on \(fromDate) to \(to) on \(toDate); target \(target)") }
    static func progressChartLabelNoTarget(_ measure: String, _ from: String, _ fromDate: String, _ to: String, _ toDate: String) -> String { pick("\(measure): de \(from) em \(fromDate) a \(to) em \(toDate)", "\(measure): from \(from) on \(fromDate) to \(to) on \(toDate)") }
    static func progressChartLabelSingle(_ measure: String, _ value: String, _ date: String) -> String { pick("\(measure): um registro, \(value) em \(date)", "\(measure): one entry, \(value) on \(date)") }
    static func progressTargetLine(_ value: String) -> String { pick("Alvo \(value)", "Target \(value)") }
    static func progressPoint(_ date: String, _ value: String) -> String { pick("\(date): \(value)", "\(date): \(value)") }
    static func progressPointStart(_ date: String, _ value: String) -> String { pick("\(date): \(value), valor de partida", "\(date): \(value), starting value") }
    static var progressViewTable: String { pick("Ver como tabela", "View as table") }
    static var progressViewChart: String { pick("Ver como gráfico", "View as chart") }
    static var progressDate: String { pick("Data", "Date") }
    static var progressValue: String { pick("Valor", "Value") }
    static var progressEntries: String { pick("Registros", "Entries") }
    static func progressViewAllEntries(_ count: Int) -> String { pick("Ver os \(count) registros", "See all \(count) entries") }
    static func progressRecordedBy(_ name: String) -> String { pick("registrado por \(name)", "logged by \(name)") }
    static var progressRecordedByYou: String { pick("registrado por você", "logged by you") }
    static var progressGoalStart: String { pick("partida do objetivo", "goal start") }
    static var progressStartValueLower: String { pick("valor de partida", "starting value") }
    static func progressToday(_ date: String) -> String { pick("Hoje, \(date)", "Today, \(date)") }
    static var progressMoreValuesHint: String { pick("Registre mais valores para ver a evolução", "Log more entries to see your trend") }
    static var progressSuggestGoal: String { pick("Quer transformar isso em um objetivo? O último registro vira o valor de partida.", "Want to turn this into a goal? Your latest entry becomes the starting value.") }
    static func progressCreateMeasureGoal(_ measure: String) -> String { pick("Criar objetivo de \(measure)", "Create \(measure) goal") }
    static func progressHowToMeasure(_ howTo: String) -> String { pick("Como medir: \(howTo)", "How to measure: \(howTo)") }
    static var progressRecord: String { pick("Registrar", "Log") }
    static func progressRecordMeasure(_ measure: String) -> String { pick("Registrar \(measure)", "Log \(measure)") }
    static var progressRecordAnyMeasure: String { pick("Registrar medida", "Log measurement") }
    static func progressCountsFor(_ goal: String) -> String { pick("Conta para “\(goal)”.", "Counts toward “\(goal)”.") }
    static func progressCountsForLower(_ goal: String) -> String { pick("conta para “\(goal)”", "counts toward “\(goal)”") }
    static var progressNotePlaceholder: String { pick("Ex.: depois do treino", "E.g., after a workout") }
    static var progressSaveEntry: String { pick("Salvar registro", "Save entry") }
    static var progressErrorPositive: String { pick("Informe um valor maior que 0.", "Enter a value greater than 0.") }
    static var progressErrorFutureDate: String { pick("A data não pode ser no futuro.", "The date can't be in the future.") }
    static func progressEntryTitle(_ date: String) -> String { pick("Registro de \(date)", "Entry from \(date)") }
    static func progressEntryMeta(_ name: String, _ date: String, _ time: String) -> String { pick("Registrado por \(name) em \(date), \(time).", "Logged by \(name) on \(date) at \(time).") }
    static var progressDeleteEntry: String { pick("Excluir registro", "Delete entry") }
    static func progressStartEntryTitle(_ date: String) -> String { pick("Partida do objetivo · \(date)", "Goal start · \(date)") }
    static func progressStartEntryBody(_ goal: String) -> String { pick("Este é o registro de partida de “\(goal)”. Dá para corrigir o valor ou a data; para apagá-lo, exclua o objetivo.", "This is the starting entry for “\(goal)”. You can correct the value or date; to remove it, delete the goal.") }
    static func progressDeleteTitle(_ date: String) -> String { pick("Excluir o registro de \(date)?", "Delete the entry from \(date)?") }
    static func progressDeleteBody(_ value: String) -> String { pick("\(value) sai do histórico, e o andamento do objetivo é recalculado.", "\(value) will be removed from the history, and the goal's progress will be recalculated.") }
    static func progressRecorded(_ value: String) -> String { pick("Registro salvo. Faltam \(value) para o alvo.", "Entry saved. \(value) to go.") }
    static var progressRecordedNoGoal: String { pick("Registro salvo.", "Entry saved.") }
    static var progressEntryDeleted: String { pick("Registro excluído.", "Entry deleted.") }
    static func progressGoalOverline(_ type: String) -> String { pick("Objetivo · \(type)", "Goal · \(type)") }
    static var assessmentNew: String { pick("Nova avaliação", "New assessment") }
    static func assessmentTitle(_ date: String) -> String { pick("Avaliação de \(date)", "Assessment from \(date)") }
    static var assessmentStepProtocol: String { pick("Protocolo", "Protocol") }
    static var assessmentProtocolSkinfold3: String { pick("3 dobras (Jackson e Pollock)", "3-site skinfold (Jackson & Pollock)") }
    static var assessmentProtocolSkinfold3Help: String { pick("Homens: peitoral, abdominal e coxa. Mulheres: tríceps, supra-ilíaca e coxa. Calcula a gordura estimada.", "Men: chest, abdominal and thigh. Women: triceps, suprailiac and thigh. Calculates estimated body fat.") }
    static var assessmentProtocolSkinfold7Help: String { pick("Peitoral, axilar média, tríceps, subescapular, abdominal, supra-ilíaca e coxa. Calcula a gordura estimada.", "Chest, midaxillary, triceps, subscapular, abdominal, suprailiac and thigh. Calculates estimated body fat.") }
    static var assessmentProtocolCircumferencesHelp: String { pick("16 medidas com fita: tronco e braços, antebraços, coxas e panturrilhas dos dois lados.", "16 tape measurements: torso and arms, forearms, thighs and calves on both sides.") }
    static var assessmentProtocolCustom: String { pick("Escolher as medidas", "Choose measurements") }
    static func assessmentProtocolCustomHelp(_ count: Int) -> String { pick("Só as que você quiser, da lista de \(count) medidas.", "Just the ones you want, from the list of \(count) measurements.") }
    static var assessmentProtocolCustomName: String { pick("Avaliação livre", "Custom assessment") }
    static var assessmentMeasuresLabel: String { pick("Medidas da avaliação", "Assessment measurements") }
    static var assessmentRequiredInProtocol: String { pick("Obrigatória no protocolo.", "Required in this protocol.") }
    static var assessmentSkinfold3Male: String { pick("3 dobras (homens)", "3-site skinfold (men)") }
    static var assessmentSkinfold3Female: String { pick("3 dobras (mulheres)", "3-site skinfold (women)") }
    static func assessmentSkinfoldShort(_ sites: Int) -> String { pick("\(sites) dobras", "\(sites)-site skinfold") }
    static var assessmentSkinfoldHint: String { pick("Dobras são medidas com adipômetro, no lado direito do corpo; registre a média de 3 medições.", "Skinfolds are measured with calipers on the right side of the body; log the average of 3 readings.") }
    static func assessmentRangeError(_ min: Int, _ max: Int) -> String { pick("Entre \(min) e \(max) mm. Confira se a medida está em milímetros.", "Between \(min) and \(max) mm. Check that the measurement is in millimeters.") }
    static var assessmentSaveAsFree: String { pick("Salvar como avaliação livre", "Save as a free assessment") }
    static var assessmentGroupTorso: String { pick("Tronco", "Torso") }
    static var assessmentGroupLimbs: String { pick("Membros · direito e esquerdo", "Limbs · right and left") }
    static func assessmentMoreMeasures(_ count: Int, _ names: String) -> String { pick("Mais \(count) medidas: \(names)", "\(count) more measurements: \(names)") }
    static var assessmentMoreMeasuresForearmsCalves: String { pick("antebraços e panturrilhas", "forearms and calves") }
    static var assessmentBeforeCalc: String { pick("Antes de calcular", "Before calculating") }
    static var assessmentProfileBanner: String { pick("Para estimar a gordura, a conta usa o sexo e a data de nascimento do seu perfil de saúde. Confira ou altere; o que você informar fica guardado para as próximas contas.", "To estimate body fat, the formula uses the sex and date of birth in your health profile. Check or change them; what you enter is saved for future calculations.") }
    static var assessmentSex: String { pick("Sexo para a equação", "Sex for the formula") }
    static var assessmentMale: String { pick("Masculino", "Male") }
    static var assessmentFemale: String { pick("Feminino", "Female") }
    static var assessmentBirthDate: String { pick("Data de nascimento", "Date of birth") }
    static var assessmentErrorUnder18: String { pick("A estimativa é só para quem tem 18 anos ou mais na data da avaliação.", "The estimate is only for people aged 18 or older on the assessment date.") }
    static var assessmentCalcAndSave: String { pick("Calcular e salvar", "Calculate and save") }
    static func assessmentResultLabel(_ measure: String) -> String { pick("\(measure) · estimado", "\(measure) · estimated") }
    static func assessmentResultNote(_ sites: Int) -> String { pick("Estimado pelas \(sites) dobras (Jackson e Pollock, Siri). É uma estimativa, não um diagnóstico.", "Estimated from \(sites) skinfolds (Jackson & Pollock, Siri). This is an estimate, not a diagnosis.") }
    static func assessmentRecordedOn(_ date: String) -> String { pick("Registrado em \(date)", "Logged on \(date)") }
    static var assessmentKindSkinfold: String { pick("dobra", "skinfold") }
    static func assessmentDependentBanner(_ name: String) -> String { pick("Avaliação do \(name). As dobras e circunferências ficam no histórico dele; a gordura estimada não é calculada para menores de 18 anos, porque as equações são de adultos.", "\(name)'s assessment. Skinfolds and circumferences go into their history; estimated body fat isn't calculated for anyone under 18 because the formulas are for adults.") }
    static var assessmentDate: String { pick("Data da avaliação", "Assessment date") }
    static var assessmentSave: String { pick("Salvar avaliação", "Save assessment") }
    static var assessmentViewMeasures: String { pick("Ver medidas", "View measurements") }
    static var assessmentDelete: String { pick("Excluir avaliação", "Delete assessment") }
    static func assessmentConfirmTitle(_ date: String) -> String { pick("Salvar a avaliação de \(date)?", "Save the assessment from \(date)?") }
    static func assessmentConfirmBody(_ `protocol`: String, _ values: String) -> String { pick("\(`protocol`): \(values). Cada medida vira um registro no histórico, e a gordura estimada é calculada.", "\(`protocol`): \(values). Each measurement becomes an entry in the history, and estimated body fat is calculated.") }
    static func assessmentConfirmBodyNoEstimate(_ `protocol`: String, _ values: String) -> String { pick("\(`protocol`): \(values). Cada medida vira um registro no histórico.", "\(`protocol`): \(values). Each measurement becomes an entry in the history.") }
    static var assessmentReview: String { pick("Revisar", "Review") }
    static func assessmentDeleteTitle(_ date: String) -> String { pick("Excluir a avaliação de \(date)?", "Delete the assessment from \(date)?") }
    static func assessmentDeleteItemsSkinfold(_ sites: Int) -> String { pick("as \(sites) dobras e a gordura estimada", "the \(sites) skinfolds and the estimated body fat") }
    static func assessmentDeleteItemsMeasures(_ count: Int) -> String { pick("as \(count) medidas", "the \(count) measurements") }
    static func assessmentDeleteBody(_ count: Int, _ items: String) -> String { pick("Os \(count) registros dela também saem do histórico: \(items).", "Its \(count) entries will also be removed from the history: \(items).") }
    static func assessmentDeleteItemsSkinfoldsEstimate(_ count: Int) -> String { pick("as \(count) dobras e a gordura estimada", "the \(count) skinfolds and the estimated body fat") }
}
