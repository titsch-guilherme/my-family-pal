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
    static var commonName: String { pick("Nome", "Name") }
    static var commonNameInvalid: String { pick("Digite um nome de 1 a 60 caracteres.", "Enter a name with 1 to 60 characters.") }
    static var commonNetwork: String { pick("Não foi possível concluir. Verifique a conexão e tente de novo.", "Couldn't finish. Check your connection and try again.") }
    static var commonLoading: String { pick("Carregando…", "Loading…") }
    static var workoutsError: String { pick("Não foi possível carregar. Tente de novo em instantes.", "Couldn't load. Try again in a moment.") }
    static var commonMainAction: String { pick("Ação principal", "Main action") }
    static var workoutsTitle: String { pick("Saúde", "Health") }
    static var navGoals: String { pick("Objetivos", "Goals") }
    static var navHealth: String { pick("Saúde", "Health") }
    static var workoutsPlaceholderBody: String { pick("Exercícios e treinos.", "Exercises and workouts.") }
    static var navWorkoutsSection: String { pick("Treinos", "Workouts") }
    static var navMeasurements: String { pick("Medidas", "Measurements") }
    static var navigationHealthSections: String { pick("Seções de saúde", "Health sections") }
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
    static func healthPlus(_ first: String, _ second: String) -> String { pick("\(first) + \(second)", "\(first) + \(second)") }
    static var healthMemberYou: String { pick("Você", "You") }
    static var healthYouLower: String { pick("você", "you") }
    static var healthWhoseWorkouts: String { pick("De quem são os treinos", "Whose workouts") }
    static func healthOverlineMember(_ name: String) -> String { pick("Saúde · \(name)", "Health · \(name)") }
    static var healthOverlineWorkouts: String { pick("Saúde · Treinos", "Health · Workouts") }
    static var healthMapFront: String { pick("Frente", "Front") }
    static var healthMapBack: String { pick("Costas", "Back") }
    static var healthMusclePrimary: String { pick("Principal", "Primary") }
    static var healthMuscleSecondary: String { pick("Auxiliar", "Secondary") }
    static var healthRecordBadge: String { pick("Recorde", "PR") }
    static var healthPerDumbbell: String { pick("por halter", "per dumbbell") }
    static var healthPerSide: String { pick("por lado", "per side") }
    static func healthPerDumbbellValue(_ value: String) -> String { pick("\(value) por halter", "\(value) per dumbbell") }
    static var healthUnitKg: String { pick("kg", "kg") }
    static var healthUnitLb: String { pick("lb", "lb") }
    static var healthUnitCm: String { pick("cm", "cm") }
    static var healthUnitIn: String { pick("in", "in") }
    static func healthDurationHoursMinutes(_ hours: Int, _ minutes: String) -> String { pick("\(hours) h \(minutes)", "\(hours) h \(minutes)") }
    static func healthDurationHours(_ hours: Int) -> String { pick("\(hours) h", "\(hours) h") }
    static func healthDurationMinutes(_ minutes: Int) -> String { pick("\(minutes) min", "\(minutes) min") }
    static func healthSetWeightReps(_ weight: String, _ reps: String) -> String { pick("\(weight) × \(reps)", "\(weight) × \(reps)") }
    static var healthColSet: String { pick("Série", "Set") }
    static var healthColReps: String { pick("Repetições", "Reps") }
    static func healthColWeightUnit(_ unit: String) -> String { pick("Carga (\(unit))", "Weight (\(unit))") }
    static func healthWeightOfSet(_ n: Int) -> String { pick("Carga da série \(n)", "Weight for set \(n)") }
    static func healthRepsOfSet(_ n: Int) -> String { pick("Repetições da série \(n)", "Reps for set \(n)") }
    static var healthAddSet: String { pick("Adicionar série", "Add set") }
    static func healthSetN(_ n: Int) -> String { pick("Série \(n)", "Set \(n)") }
    static func healthCountSets(_ count: Int) -> String { pick("\(count) séries", "\(count) sets") }
    static func healthCountSetsOne(_ count: Int) -> String { pick("\(count) série", "\(count) set") }
    static func healthCountReps(_ count: Int) -> String { pick("\(count) repetições", "\(count) reps") }
    static func healthCountRepsOne(_ count: Int) -> String { pick("\(count) repetição", "\(count) rep") }
    static var healthUnitMinutes: String { pick("min", "min") }
    static var healthNote: String { pick("Nota", "Note") }
    static func healthNoteRef(_ note: String) -> String { pick("nota: \(note)", "note: \(note)") }
    static var exercisesTitle: String { pick("Exercícios", "Exercises") }
    static var exercisesSearchLabel: String { pick("Buscar exercício", "Search exercises") }
    static var exercisesSearchPlaceholder: String { pick("Buscar por nome", "Search by name") }
    static var exercisesFilterMuscleLabel: String { pick("Filtrar por grupo muscular", "Filter by muscle group") }
    static var exercisesFilterEquipmentLabel: String { pick("Filtrar por equipamento", "Filter by equipment") }
    static var exercisesFilterAll: String { pick("Todos", "All") }
    static var exercisesFilterLegs: String { pick("Pernas", "Legs") }
    static var exercisesFilterArms: String { pick("Braços", "Arms") }
    static var exercisesFilterDumbbells: String { pick("Halteres", "Dumbbells") }
    static var exercisesFilters: String { pick("Filtros", "Filters") }
    static func exercisesFiltersActiveOne(_ count: Int) -> String { pick("Filtros, \(count) ativo", "Filters, \(count) active") }
    static func exercisesFiltersActive(_ count: Int) -> String { pick("Filtros, \(count) ativos", "Filters, \(count) active") }
    static var exercisesActiveFilters: String { pick("Filtros ativos", "Active filters") }
    static func exercisesRemoveFilter(_ filter: String) -> String { pick("Tirar o filtro \(filter)", "Remove the filter \(filter)") }
    static var exercisesFilterMuscle: String { pick("Grupo muscular", "Muscle group") }
    static func exercisesShowCountOne(_ count: Int) -> String { pick("Ver \(count) exercício", "See \(count) exercise") }
    static func exercisesShowCount(_ count: Int) -> String { pick("Ver \(count) exercícios", "See \(count) exercises") }
    static var exercisesClearFilters: String { pick("Limpar", "Clear") }
    static var exercisesCreateHint: String { pick("Não achou? Crie um exercício da família.", "Can't find it? Create a family exercise.") }
    static func exercisesSameMuscles(_ muscles: String) -> String { pick("Mesmos músculos · \(muscles)", "Same muscles · \(muscles)") }
    static var exercisesRecent: String { pick("Usados recentemente", "Recently used") }
    static func exercisesSelect(_ name: String) -> String { pick("Escolher \(name)", "Select \(name)") }
    static var exercisesFamilyBadge: String { pick("Da família", "Family") }
    static var exercisesEmptyTitle: String { pick("Nenhum exercício com esse nome", "No exercises with that name") }
    static func exercisesEmptyBody(_ query: String) -> String { pick("Crie um exercício da família com o nome “\(query)” já preenchido. Ele fica disponível para todos aqui de casa.", "Create a family exercise with “\(query)” already filled in. Everyone in your household will be able to use it.") }
    static var exercisesCreateFamily: String { pick("Criar exercício da família", "Create family exercise") }
    static func exercisesAddCount(_ count: Int) -> String { pick("Adicionar \(count)", "Add \(count)") }
    static func exercisesAddCountToDay(_ count: Int, _ day: String) -> String { pick("Adicionar \(count) ao \(day)", "Add \(count) to \(day)") }
    static var exercisesAddToWorkout: String { pick("Adicionar ao treino", "Add to workout") }
    static var exercisesSwapTitle: String { pick("Trocar exercício", "Swap exercise") }
    static var exercisesIllustrationLabel: String { pick("Ilustração do exercício", "Exercise illustration") }
    static var exercisesEquipment: String { pick("Equipamento", "Equipment") }
    static func exercisesEquipmentPerDumbbell(_ equipment: String) -> String { pick("\(equipment) (carga por halter)", "\(equipment) (weight per dumbbell)") }
    static var exercisesLogType: String { pick("Registro", "Tracking") }
    static var exercisesOrigin: String { pick("Origem", "Source") }
    static var exercisesOriginLibrary: String { pick("Biblioteca do My Family Pal", "My Family Pal library") }
    static var exercisesOriginFamily: String { pick("Exercício da família", "Family exercise") }
    static var exercisesDuplicate: String { pick("Duplicar como exercício da família", "Duplicate as family exercise") }
    static var exercisesDuplicateHelp: String { pick("Exercícios da biblioteca não podem ser editados nem excluídos. A cópia fica com o selo “Da família” e pode ser ajustada.", "Library exercises can't be edited or deleted. The copy gets the “Family” badge and can be adjusted.") }
    static var exercisesLastTime: String { pick("Sua última vez", "Your last session") }
    static func exercisesEstimated1rm(_ weight: String) -> String { pick("1RM estimado: \(weight)", "Estimated 1RM: \(weight)") }
    static var exercisesViewHistoryRecords: String { pick("Ver histórico", "View history") }
    static var exercisesMuscles: String { pick("Músculos", "Muscles") }
    static func exercisesPrimaryList(_ muscles: String) -> String { pick("Principal: \(muscles)", "Primary: \(muscles)") }
    static func exercisesSecondaryList(_ muscles: String) -> String { pick("Auxiliar: \(muscles)", "Secondary: \(muscles)") }
    static var exercisesHowTo: String { pick("Como fazer", "How to") }
    static var exercisesDisclaimer: String { pick("Este app não substitui orientação de um profissional de educação física.", "This app doesn't replace guidance from a qualified fitness professional.") }
    static func exercisesHistoryOverline(_ name: String) -> String { pick("Histórico · \(name)", "History · \(name)") }
    static var exercisesChartMetricLabel: String { pick("Métrica do gráfico", "Chart metric") }
    static var exercisesMetric1rm: String { pick("1RM estimado", "Estimated 1RM") }
    static var exercisesMetricHeaviest: String { pick("Maior carga", "Heaviest weight") }
    static var exercisesMetricVolume: String { pick("Volume", "Volume") }
    static func exercisesChartLabel(_ metric: String, _ from: String, _ fromDate: String, _ to: String, _ toDate: String) -> String { pick("\(metric) por sessão: de \(from) em \(fromDate) a \(to) em \(toDate)", "\(metric) per session: from \(from) on \(fromDate) to \(to) on \(toDate)") }
    static var exercisesRecords: String { pick("Recordes", "Personal records") }
    static var exercisesRecordMostReps: String { pick("Mais repetições", "Most reps") }
    static var exercisesRecordVolume: String { pick("Maior volume", "Highest volume") }
    static func exercisesRecordWithWeight(_ weight: String) -> String { pick("com \(weight)", "with \(weight)") }
    static var exercisesRecordInSession: String { pick("numa sessão", "in one session") }
    static var exercisesSessions: String { pick("Sessões", "Sessions") }
    static func exercisesUnitPerDumbbell(_ unit: String) -> String { pick("(\(unit) por halter)", "(\(unit) per dumbbell)") }
    static var exercisesCreateTitle: String { pick("Novo exercício da família", "New family exercise") }
    static var exercisesEditTitle: String { pick("Editar exercício", "Edit exercise") }
    static var exercisesPrimaryMuscle: String { pick("Músculo principal", "Primary muscle") }
    static var exercisesMoreMuscles: String { pick("Mais…", "More…") }
    static var exercisesHowToLog: String { pick("Como registrar", "How to track") }
    static var exercisesLogTypeLabel: String { pick("Tipo de registro", "Tracking type") }
    static var exercisesCreateHelp: String { pick("Fica disponível para todos da família, com o selo “Da família”.", "Available to everyone in the family, with the “Family” badge.") }
    static var exercisesSaveAndAdd: String { pick("Salvar e adicionar", "Save and add") }
    static func exercisesDeleteTitle(_ name: String) -> String { pick("Excluir “\(name)”?", "Delete “\(name)”?") }
    static func exercisesDeleteBody(_ count: Int) -> String { pick("Ele sai de \(count) treinos. As sessões já registradas ficam.", "It will be removed from \(count) workouts. Logged sessions are kept.") }
    static func exercisesDeleteBodyOne(_ count: Int) -> String { pick("Ele sai de \(count) treino. As sessões já registradas ficam.", "It will be removed from \(count) workout. Logged sessions are kept.") }
    static var exercisesDeleteBodyUnused: String { pick("Ele não está em nenhum treino.", "It isn't in any workout.") }
    static func exercisesDeleteOnlyExercise(_ name: String) -> String { pick("“\(name)” é o único exercício de um treino. Edite ou exclua esse treino antes.", "“\(name)” is the only exercise in a workout. Edit or delete that workout first.") }
    static var exercisesNameInvalid: String { pick("Digite um nome de 1 a 80 caracteres.", "Enter a name with 1 to 80 characters.") }
    static var exercisesLogTypeRequired: String { pick("Escolha como registrar.", "Choose how to log it.") }
    static var exercisesFamilyVideo: String { pick("Vídeo da família", "Family video") }
    static var exercisesVideoIntro: String { pick("Guarde o link de um vídeo do YouTube que mostra a execução. Só a sua família vê.", "Save the link to a YouTube video that shows how to do it. Only your family sees it.") }
    static var exercisesAddVideo: String { pick("Adicionar vídeo", "Add video") }
    static func exercisesVideoAddedBy(_ name: String, _ date: String) -> String { pick("adicionado por \(name) em \(date)", "added by \(name) on \(date)") }
    static func exercisesVideoAddedOn(_ date: String) -> String { pick("adicionado em \(date)", "added on \(date)") }
    static var exercisesWatchVideo: String { pick("Ver vídeo", "Watch video") }
    static var exercisesChangeVideo: String { pick("Trocar vídeo", "Change video") }
    static var exercisesRemoveVideo: String { pick("Tirar vídeo", "Remove video") }
    static var exercisesVideoOutside: String { pick("Abre no YouTube, fora do app. Só a sua família vê este link.", "Opens on YouTube, outside the app. Only your family sees this link.") }
    static var exercisesVideoTitle: String { pick("Vídeo de execução", "Exercise video") }
    static var exercisesVideoLink: String { pick("Link do YouTube", "YouTube link") }
    static var exercisesVideoLinkPlaceholder: String { pick("https://youtu.be/…", "https://youtu.be/…") }
    static var exercisesVideoLinkHelp: String { pick("Só a sua família vê. O vídeo abre no YouTube, fora do app.", "Only your family sees it. The video opens on YouTube, outside the app.") }
    static var exercisesVideoLinkInvalid: String { pick("Use um link do YouTube.", "Use a YouTube link.") }
    static var exercisesVideoFailed: String { pick("Não foi possível mudar o vídeo. Tente de novo.", "Couldn't change the video. Try again.") }
    static var exercisesLogTypeCountdown: String { pick("Tempo com contagem regressiva", "Time, counting down") }
    static var exercisesLogTypeStopwatch: String { pick("Tempo com cronômetro", "Time, with a stopwatch") }
    static var exercisesLogTypeDistance: String { pick("Distância e tempo (cronômetro)", "Distance and time (stopwatch)") }
    static var exercisesLogTypeCountdownHint: String { pick("O tempo é a meta: conta para baixo e avisa no fim, como a prancha.", "The time is the goal: it counts down and alerts you at the end, like a plank.") }
    static var exercisesLogTypeStopwatchHint: String { pick("O tempo é o resultado: conta para cima até você parar, como a corrida.", "The time is the result: it counts up until you stop, like a run.") }
    static var workoutsLibraryLabel: String { pick("Biblioteca de exercícios", "Exercise library") }
    static func workoutsGuardianBanner(_ name: String) -> String { pick("Treinos do \(name). Você é responsável por ele e pode montar, alterar e conduzir os treinos. As cargas copiadas de outro membro vêm em branco para você ajustar.", "\(name)'s workouts. You're their guardian, so you can build, change and run their workouts. Weights copied from another member come in blank for you to adjust.") }
    static var workoutsOngoingTitle: String { pick("Treino em andamento", "Workout in progress") }
    static func workoutsOngoingMeta(_ workout: String, _ done: Int, _ total: Int, _ time: String) -> String { pick("\(workout) · \(done) de \(total) exercícios · começou às \(time)", "\(workout) · \(done) of \(total) exercises · started at \(time)") }
    static var workoutsEmptyTitle: String { pick("Nenhum treino ainda", "No workouts yet") }
    static var workoutsEmptyBodyPlan: String { pick("Crie um treino com os exercícios, as séries e as cargas. Depois, organize os treinos num plano de treino por estrutura de treinos e folgas (como \"A B C folga\") ou por dia da semana. Você também pode copiar o plano de alguém da família.", "Create a workout with exercises, sets and weights. Then organize your workouts into a workout plan by structure, with workouts and rest days (like \"A B C rest\"), or by weekday. You can also copy a family member's plan.") }
    static var workoutsNewWorkout: String { pick("Novo treino", "New workout") }
    static var workoutsWorkoutWord: String { pick("Treino", "Workout") }
    static var workoutsNewWorkoutDay: String { pick("Dia no plano de treino", "Day in the workout plan") }
    static var workoutsNewWorkoutDayHelp: String { pick("Num dia que já tem treino, o novo toma o lugar dele, e o antigo vai para Treinos livres.", "On a day that already has a workout, the new one takes its place, and the old one goes to Free workouts.") }
    static func workoutsNewWorkoutAtEnd(_ day: String) -> String { pick("Entra no fim do plano de treino, como \(day).", "It goes to the end of the workout plan, as \(day).") }
    static func workoutsNewWorkoutPlanFull(_ max: Int) -> String { pick("O plano de treino já tem \(max) dias. Este fica em Treinos livres.", "The workout plan already has \(max) days. This one goes to Free workouts.") }
    static var workoutsNewWorkoutNoPlan: String { pick("Você ainda não tem um plano de treino. Ele fica em Treinos livres.", "You don't have a workout plan yet. It goes to Free workouts.") }
    static var workoutsFreeWorkoutChoice: String { pick("Treino livre", "Free workout") }
    static var workoutsFreeWorkoutChoiceHint: String { pick("Fica fora do plano de treino, em Treinos livres", "Stays out of the workout plan, in Free workouts") }
    static var workoutsChooseExercises: String { pick("Escolher exercícios", "Choose exercises") }
    static var workoutsUseExistingWorkout: String { pick("Usar um treino que já existe", "Use a workout I already have") }
    static var workoutsCopyFromFamily: String { pick("Copiar de alguém da família", "Copy from a family member") }
    static var workoutsFreeWorkout: String { pick("Treino livre", "Empty workout") }
    static var workoutsEditTitle: String { pick("Editar treino", "Edit workout") }
    static var workoutsWorkoutName: String { pick("Nome do treino", "Workout name") }
    static var workoutsActivePlan: String { pick("Plano ativo", "Active plan") }
    static var workoutsWorkoutPlanActions: String { pick("Ações do plano de treino", "Workout plan actions") }
    static var workoutsWorkoutPlanByStructure: String { pick("Por estrutura", "By structure") }
    static var workoutsPlanByWeekday: String { pick("Por dia da semana", "Weekly") }
    static var workoutsWorkoutPlanModel: String { pick("Modelo do plano de treino", "Workout plan type") }
    static var workoutsWeekLabel: String { pick("Semana do plano", "Plan week") }
    static func workoutsTimeOf(_ day: String) -> String { pick("Horário de \(day)", "Time on \(day)") }
    static func workoutsCycleSummary(_ days: Int, _ workouts: String, _ rests: String) -> String { pick("Ciclo de \(days) dias · \(workouts), \(rests)", "\(days)-day cycle · \(workouts), \(rests)") }
    static func workoutsCycleSummaryOne(_ days: Int, _ workouts: String, _ rests: String) -> String { pick("Ciclo de \(days) dia · \(workouts), \(rests)", "\(days)-day cycle · \(workouts), \(rests)") }
    static func workoutsCountWorkouts(_ count: Int) -> String { pick("\(count) treinos", "\(count) workouts") }
    static func workoutsCountWorkoutsOne(_ count: Int) -> String { pick("\(count) treino", "\(count) workout") }
    static func workoutsCountRests(_ count: Int) -> String { pick("\(count) folgas", "\(count) rest days") }
    static func workoutsCountRestsOne(_ count: Int) -> String { pick("\(count) folga", "\(count) rest day") }
    static func workoutsCountExercises(_ count: Int) -> String { pick("\(count) exercícios", "\(count) exercises") }
    static func workoutsCountExercisesOne(_ count: Int) -> String { pick("\(count) exercício", "\(count) exercise") }
    static func workoutsWorkoutsAndRests(_ workouts: String, _ rests: String) -> String { pick("\(workouts) e \(rests)", "\(workouts) and \(rests)") }
    static func workoutsNextRef(_ day: String) -> String { pick("próximo: \(day)", "next: \(day)") }
    static func workoutsBuiltBy(_ name: String) -> String { pick("montado por \(name)", "built by \(name)") }
    static func workoutsDayWithName(_ n: Int, _ name: String) -> String { pick("Dia \(n), \(name)", "Day \(n), \(name)") }
    static func workoutsDayN(_ n: Int) -> String { pick("Dia \(n)", "Day \(n)") }
    static func workoutsDayTab(_ n: Int, _ name: String) -> String { pick("Dia \(n) · \(name)", "Day \(n) · \(name)") }
    static var workoutsDayLabel: String { pick("Dia", "Day") }
    static var workoutsWorkoutPlanView: String { pick("Visão do plano de treino", "Workout plan view") }
    static var workoutsTabOverview: String { pick("Visão geral", "Overview") }
    static var workoutsPlanDays: String { pick("Dias do plano", "Plan days") }
    static var workoutsPlanHint: String { pick("Os dias são livres: o próximo treino vem depois do último que você fez, e a folga é uma sugestão de descanso. Arraste para mudar a ordem.", "Days aren't tied to the calendar: your next workout is the one after the last one you did, and rest days are only suggestions. Drag to reorder.") }
    static func workoutsDayMeta(_ muscles: String, _ duration: String, _ exercises: String) -> String { pick("\(muscles) · cerca de \(duration) · \(exercises)", "\(muscles) · about \(duration) · \(exercises)") }
    static func workoutsLastDoneDaysAgo(_ count: Int) -> String { pick("há \(count) dias", "\(count) days ago") }
    static var workoutsLastDoneYesterday: String { pick("ontem", "yesterday") }
    static var workoutsLastDoneToday: String { pick("hoje", "today") }
    static var workoutsNext: String { pick("Próximo", "Up next") }
    static var workoutsRest: String { pick("Folga", "Rest day") }
    static var workoutsRestSuggested: String { pick("Folga sugerida", "Suggested rest") }
    static var workoutsRestSuggestedBetween: String { pick("Folga sugerida entre treinos", "Suggested rest between workouts") }
    static var workoutsRestSuggestedCycleEnd: String { pick("Folga sugerida; depois, o ciclo recomeça no Dia 1", "Suggested rest; then the cycle starts over at Day 1") }
    static var workoutsAddWorkout: String { pick("Adicionar treino", "Add workout") }
    static var workoutsAddRest: String { pick("Adicionar folga", "Add rest day") }
    static func workoutsNextWorkout(_ when: String) -> String { pick("Próximo treino · \(when)", "Next workout · \(when)") }
    static func workoutsTomorrowAt(_ time: String) -> String { pick("amanhã \(time)", "tomorrow \(time)") }
    static var workoutsDayDetail: String { pick("Detalhe do dia", "Day details") }
    static func workoutsDayDetailMeta(_ duration: String, _ exercises: String, _ rest: String) -> String { pick("Cerca de \(duration) · \(exercises) · descanso padrão \(rest)", "About \(duration) · \(exercises) · default rest \(rest)") }
    static var workoutsDayMuscles: String { pick("Músculos do dia", "Muscles worked") }
    static var workoutsDayExercises: String { pick("Exercícios do dia", "Exercises for this day") }
    static func workoutsTargetShort(_ sets: String, _ reps: String) -> String { pick("\(sets) × \(reps)", "\(sets) × \(reps)") }
    static func workoutsTargetShortWeight(_ sets: String, _ reps: String, _ weight: String) -> String { pick("\(sets) × \(reps) · \(weight)", "\(sets) × \(reps) · \(weight)") }
    static func workoutsWeightRange(_ min: Int, _ max: Int, _ unit: String) -> String { pick("\(min) a \(max) \(unit)", "\(min)–\(max) \(unit)") }
    static func workoutsExerciseActions(_ name: String) -> String { pick("Ações de \(name)", "Actions for \(name)") }
    static var workoutsSuperset: String { pick("Superset", "Superset") }
    static func workoutsSupersetRest(_ total: String, _ breakdown: String) -> String { pick("Superset · descanso no fim: \(total) (\(breakdown))", "Superset · rest after: \(total) (\(breakdown))") }
    static var workoutsUndoSuperset: String { pick("Desfazer superset", "Remove superset") }
    static var workoutsAddExercise: String { pick("Adicionar exercício", "Add exercise") }
    static var workoutsStart: String { pick("Iniciar treino", "Start workout") }
    static func workoutsStartDay(_ day: String) -> String { pick("Iniciar treino · \(day)", "Start workout · \(day)") }
    static var workoutsStartThis: String { pick("Iniciar este treino", "Start this workout") }
    static var workoutsActionEditSets: String { pick("Editar séries e descanso", "Edit sets and rest") }
    static var workoutsSwap: String { pick("Trocar", "Swap") }
    static var workoutsActionSwap: String { pick("Trocar por outro", "Swap for another") }
    static var workoutsActionSwapHelp: String { pick("Sugestões com os mesmos músculos", "Suggestions that work the same muscles") }
    static var workoutsActionSuperset: String { pick("Fazer superset com…", "Superset with…") }
    static var workoutsActionSupersetHelp: String { pick("Com o exercício de cima ou de baixo", "With the exercise above or below") }
    static var workoutsMoveUp: String { pick("Mover para cima", "Move up") }
    static var workoutsMoveDown: String { pick("Mover para baixo", "Move down") }
    static var workoutsRemoveFromDay: String { pick("Remover do dia", "Remove from day") }
    static func workoutsRemoved(_ name: String, _ day: String) -> String { pick("\(name) saiu do \(day).", "\(name) removed from \(day).") }
    static func workoutsSetsTitle(_ name: String) -> String { pick("\(name) · séries", "\(name) · sets") }
    static var workoutsSetsTable: String { pick("Alvo de cada série", "Target for each set") }
    static var workoutsColRemove: String { pick("Remover", "Remove") }
    static func workoutsRemoveSet(_ n: Int) -> String { pick("Remover série \(n)", "Remove set \(n)") }
    static var workoutsApplyToNext: String { pick("Aplicar às séries seguintes", "Apply to remaining sets") }
    static func workoutsApplyToNextHelp(_ n: Int, _ sets: String) -> String { pick("A carga da série \(n) vai para as séries \(sets)", "Set \(n)'s weight is copied to sets \(sets)") }
    static var workoutsRestBetweenSets: String { pick("Descanso entre séries", "Rest between sets") }
    static func workoutsEstimatedDuration(_ duration: String) -> String { pick("Duração estimada do dia: cerca de \(duration)", "Estimated duration: about \(duration)") }
    static func workoutsSwapSheetTitle(_ name: String) -> String { pick("Trocar \(name)", "Swap \(name)") }
    static var workoutsSwapHelp: String { pick("As séries e repetições ficam. A carga alvo fica em branco quando o equipamento muda.", "Sets and reps stay the same. The target weight is cleared when the equipment changes.") }
    static var workoutsSwapSameWeight: String { pick("mesma carga", "same weight") }
    static var workoutsSearchOther: String { pick("Buscar outro exercício", "Search for another exercise") }
    static var workoutsCopyTo: String { pick("Copiar para…", "Copy to…") }
    static func workoutsCopyTitle(_ plan: String) -> String { pick("Copiar “\(plan)” para…", "Copy “\(plan)” to…") }
    static var workoutsCopyBody: String { pick("A cópia é independente: mudanças daqui para a frente não passam de um plano para o outro. O histórico não é copiado.", "The copy is independent: future changes don't carry over between the two plans. History isn't copied.") }
    static var workoutsCopyRoleAdult: String { pick("Adulto", "Adult") }
    static var workoutsCopyRoleDependent: String { pick("Dependente", "Dependent") }
    static var workoutsCopyReplacesPlan: String { pick("substitui o plano ativo, que fica guardado", "replaces their active plan, which is kept") }
    static var workoutsCopyBlankWeights: String { pick("as cargas vão em branco", "weights come in blank") }
    static var workoutsCopy: String { pick("Copiar", "Copy") }
    static func workoutsWorkoutPlanCopied(_ name: String) -> String { pick("Plano de treino copiado para \(name). As mudanças daqui em diante não se propagam.", "Workout plan copied to \(name). Future changes won't carry over.") }
    static var workoutsConflictTitle: String { pick("Você já tem um treino em andamento", "You already have a workout in progress") }
    static func workoutsConflictBody(_ ongoing: String, _ workout: String) -> String { pick("\(ongoing). Quer continuar de onde parou ou descartar e começar \(workout)?", "\(ongoing). Pick up where you left off, or discard it and start \(workout)?") }
    static var workoutsDiscardAndStart: String { pick("Descartar e começar outra", "Discard and start new") }
    static var workoutsContinueSession: String { pick("Continuar a sessão", "Resume workout") }
    static var workoutsEditWorkout: String { pick("Editar treino", "Edit workout") }
    static var workoutsDeleteWorkout: String { pick("Excluir treino", "Delete workout") }
    static func workoutsDeleteTitle(_ name: String) -> String { pick("Excluir “\(name)”?", "Delete “\(name)”?") }
    static var workoutsDeleteWorkoutBody: String { pick("Ele sai do plano. As sessões já registradas ficam.", "It leaves the plan. Sessions already logged stay.") }
    static func workoutsAboutDuration(_ duration: String) -> String { pick("cerca de \(duration)", "about \(duration)") }
    static var workoutsCreateWorkoutPlan: String { pick("Criar plano de treino", "Create workout plan") }
    static var workoutsNotDoneYet: String { pick("ainda não feito", "not done yet") }
    static var workoutsRemoveFromPlan: String { pick("Tirar do plano", "Take out of the plan") }
    static var workoutsRemoveFromPlanMeta: String { pick("Ele fica em Treinos livres", "It stays in Free workouts") }
    static func workoutsRemoveFromPlanTitle(_ name: String) -> String { pick("Tirar “\(name)” do plano?", "Take “\(name)” out of the plan?") }
    static var workoutsLogDone: String { pick("Registrar como feito", "Log as done") }
    static var workoutsLogDoneMeta: String { pick("Sem passar pela execução", "Without going through the session") }
    static var workoutsLogDoneTitle: String { pick("Registrar treino feito", "Log a finished workout") }
    static func workoutsLogDoneBody(_ name: String) -> String { pick("\(name) · sem as séries.", "\(name) · without the sets.") }
    static func workoutsLogDoneBodyCycle(_ name: String, _ done: String, _ next: String) -> String { pick("\(name) · sem as séries. O \(done) conta como feito, e o próximo passa a ser o \(next).", "\(name) · without the sets. \(done) counts as done, and \(next) becomes the next one.") }
    static var workoutsLogDoneDate: String { pick("Data", "Date") }
    static var workoutsLogDoneTime: String { pick("Hora", "Time") }
    static var workoutsLogDoneDateInvalid: String { pick("Informe uma data dos últimos 30 dias.", "Enter a date from the last 30 days.") }
    static var workoutsLogDoneTimeInvalid: String { pick("Informe uma hora até agora.", "Enter a time up to now.") }
    static var workoutsLogDoneDurationHelp: String { pick("A estimada do treino. Ajuste se foi diferente.", "The workout's estimate. Change it if it was different.") }
    static func workoutsLogDoneDurationInvalid(_ max: Int) -> String { pick("Informe de 1 a \(max) minutos.", "Enter 1 to \(max) minutes.") }
    static var workoutsLogDoneAction: String { pick("Registrar", "Log") }
    static var workoutsLogDoneFailed: String { pick("Não foi possível registrar o treino. Tente de novo.", "Couldn't log the workout. Try again.") }
    static func workoutsLogged(_ name: String, _ when: String) -> String { pick("\(name) registrado \(when).", "\(name) logged \(when).") }
    static func workoutsLoggedNext(_ name: String, _ when: String, _ next: String) -> String { pick("\(name) registrado \(when). O próximo é o \(next).", "\(name) logged \(when). \(next) is next.") }
    static var workoutsContinueWorkout: String { pick("Continuar treino", "Continue workout") }
    static func workoutsRemoveFromPlanCycleBody(_ days: Int) -> String { pick("O ciclo fica com \(days) dias e os dias seguintes mudam de número. O treino e as sessões ficam, em Treinos livres.", "The cycle goes down to \(days) days and the days after it are renumbered. The workout and its sessions stay, in Free workouts.") }
    static func workoutsRemoveFromPlanCycleBodyOne(_ days: Int) -> String { pick("O ciclo fica com \(days) dia e os dias seguintes mudam de número. O treino e as sessões ficam, em Treinos livres.", "The cycle goes down to \(days) day and the days after it are renumbered. The workout and its sessions stay, in Free workouts.") }
    static var workoutsRemoveFromPlanWeeklyBody: String { pick("Esse dia passa a ser folga. O treino e as sessões ficam, em Treinos livres.", "That day becomes a rest day. The workout and its sessions stay, in Free workouts.") }
    static func workoutsRemovedFromPlan(_ name: String) -> String { pick("\(name) saiu do plano e está em Treinos livres.", "\(name) left the plan and is in Free workouts.") }
    static var workoutsPlanNeedsWorkoutTitle: String { pick("O plano precisa de ao menos um treino", "The plan needs at least one workout") }
    static var workoutsPlanNeedsWorkoutBody: String { pick("Para deixar de seguir o plano de treino, arquive-o. Os treinos continuam em Treinos livres.", "To stop following the workout plan, archive it. The workouts stay in Free workouts.") }
    static var workoutsPlans: String { pick("Planos de treino", "Workout plans") }
    static var workoutsPlansMeta: String { pick("Guardados da família e treinos livres", "The family's saved plans and free workouts") }
    static var workoutsArchivePlan: String { pick("Arquivar plano de treino", "Archive workout plan") }
    static var workoutsArchivePlanMeta: String { pick("Os treinos ficam em Treinos livres", "The workouts stay in Free workouts") }
    static var workoutsArchive: String { pick("Arquivar", "Archive") }
    static func workoutsArchiveTitle(_ name: String) -> String { pick("Arquivar “\(name)”?", "Archive “\(name)”?") }
    static func workoutsArchiveBody(_ workouts: String) -> String { pick("Ele fica nos planos guardados da família, e você pode voltar a ele quando quiser. Os \(workouts) continuam em Treinos livres.", "It goes to the family's saved plans, and you can go back to it any time. The \(workouts) stay in Free workouts.") }
    static func workoutsArchived(_ name: String) -> String { pick("\(name) foi guardado. Os treinos dele estão em Treinos livres.", "\(name) was saved. Its workouts are in Free workouts.") }
    static var workoutsNoPlanTitle: String { pick("Sem plano de treino", "No workout plan") }
    static var workoutsNoPlanBody: String { pick("Seus treinos continuam aqui, como treinos livres. Crie um plano de treino ou escolha um dos planos guardados da família.", "Your workouts are still here, as free workouts. Create a workout plan or choose one of the family's saved plans.") }
    static var workoutsChoosePlan: String { pick("Escolher plano de treino", "Choose a workout plan") }
    static var workoutsFreeWorkouts: String { pick("Treinos livres", "Free workouts") }
    static var workoutsFreeWorkoutsHint: String { pick("Treinos fora do plano de treino. Você pode iniciá-los quando quiser.", "Workouts outside the workout plan. You can start them any time.") }
    static var workoutsActivePlanTitle: String { pick("Plano de treino ativo", "Active workout plan") }
    static var workoutsSavedPlans: String { pick("Planos guardados da família", "The family's saved plans") }
    static var workoutsSavedPlansHint: String { pick("Escolha um para usar. O seu volta como estava; o de outra pessoa vira uma cópia sua.", "Choose one to use. Yours comes back as it was; someone else's becomes your own copy.") }
    static func workoutsSavedOn(_ date: String) -> String { pick("guardado em \(date)", "saved on \(date)") }
    static var workoutsUseThisPlan: String { pick("Usar este plano de treino", "Use this workout plan") }
    static var workoutsChooseOwnHelp: String { pick("Ele volta como estava, com o histórico. O plano de treino de agora fica guardado.", "It comes back as it was, with its history. Your current workout plan is saved.") }
    static var workoutsUseACopy: String { pick("Usar uma cópia", "Use a copy") }
    static func workoutsChooseOtherHelp(_ name: String) -> String { pick("Você recebe uma cópia independente, sem o histórico de \(name). O plano original não muda, e o seu de agora fica guardado.", "You get an independent copy, without \(name)'s history. The original plan doesn't change, and your current one is saved.") }
    static var workoutsDeletePlan: String { pick("Excluir plano de treino", "Delete workout plan") }
    static func workoutsDeletePlanBody(_ workouts: String) -> String { pick("O plano de treino some dos planos guardados. Os \(workouts) e as sessões ficam, em Treinos livres.", "The workout plan leaves the saved plans. The \(workouts) and their sessions stay, in Free workouts.") }
    static var workoutsWorkoutActions: String { pick("Ações do treino", "Workout actions") }
    static var workoutsNeedOneExercise: String { pick("Escolha ao menos um exercício.", "Pick at least one exercise.") }
    static func sessionMemberWorkout(_ name: String) -> String { pick("Treino do \(name)", "\(name)'s workout") }
    static var sessionLoggedByYou: String { pick("registrado por você", "logged by you") }
    static var sessionExit: String { pick("Sair da execução (o treino continua em andamento)", "Leave workout (it stays in progress)") }
    static func sessionElapsed(_ time: String) -> String { pick("\(time) de treino", "\(time) elapsed") }
    static var sessionExerciseActions: String { pick("Mais ações do exercício", "More exercise actions") }
    static var sessionExercises: String { pick("Exercícios do treino", "Workout exercises") }
    static func sessionStepItem(_ n: Int, _ total: Int, _ name: String) -> String { pick("Exercício \(n) de \(total): \(name)", "Exercise \(n) of \(total): \(name)") }
    static func sessionStepItemCurrent(_ n: Int, _ total: Int, _ name: String) -> String { pick("Exercício \(n) de \(total): \(name) (atual)", "Exercise \(n) of \(total): \(name) (current)") }
    static func sessionStepItemDone(_ n: Int, _ total: Int, _ name: String) -> String { pick("Exercício \(n) de \(total): \(name) (feito)", "Exercise \(n) of \(total): \(name) (done)") }
    static func sessionStep(_ n: Int, _ total: Int) -> String { pick("Exercício \(n) de \(total)", "Exercise \(n) of \(total)") }
    static func sessionSkipped(_ name: String) -> String { pick("Pulado: \(name)", "Skipped: \(name)") }
    static func sessionStepItemSkipped(_ n: Int, _ total: Int, _ name: String) -> String { pick("Exercício \(n) de \(total): \(name) (pulado)", "Exercise \(n) of \(total): \(name) (skipped)") }
    static func sessionSetsDone(_ done: Int, _ total: Int) -> String { pick("\(done) de \(total)", "\(done) of \(total)") }
    static var sessionSideSkipped: String { pick("pulado", "skipped") }
    static func sessionSupersetBanner(_ pos: Int, _ count: Int, _ current: String, _ next: String, _ rest: String) -> String { pick("Superset · \(pos) de \(count): \(current) → \(next). O descanso começa depois de \(next) e soma os dois: \(rest).", "Superset · \(pos) of \(count): \(current) → \(next). Rest starts after \(next) and adds up both: \(rest).") }
    static var sessionFreeBody: String { pick("A sessão começou vazia. Adicione os exercícios na ordem em que for fazer; as séries vêm com a última carga de cada um.", "This workout starts empty. Add exercises in the order you'll do them; sets are prefilled with your last weight for each.") }
    static var sessionNoExercisesYet: String { pick("nenhum exercício ainda", "no exercises yet") }
    static func sessionRestChip(_ time: String) -> String { pick("Descanso \(time)", "Rest \(time)") }
    static var sessionHistory: String { pick("Histórico", "History") }
    static var sessionLastNoteLabel: String { pick("Nota da última vez", "Note from last time") }
    static func sessionLastNote(_ note: String) -> String { pick("Nota da última vez: \(note)", "Note from last time: \(note)") }
    static var sessionOneRmNotApplicable: String { pick("1RM não se aplica", "1RM doesn't apply") }
    static func sessionLastEstimated1rm(_ weight: String) -> String { pick("1RM estimado da última vez: \(weight)", "Last estimated 1RM: \(weight)") }
    static func sessionSetsOf(_ name: String) -> String { pick("Séries de \(name)", "Sets for \(name)") }
    static var sessionColDone: String { pick("Feita", "Done") }
    static var sessionLogSet: String { pick("Registrar série", "Log set") }
    static func sessionLogSetN(_ n: Int) -> String { pick("Registrar série \(n)", "Log set \(n)") }
    static var sessionSkipRest: String { pick("Pular descanso", "Skip rest") }
    static var sessionSkipRestShort: String { pick("Pular", "Skip") }
    static var sessionRest: String { pick("Descanso", "Rest") }
    static func sessionRestTimer(_ seconds: Int) -> String { pick("Descanso: faltam \(seconds) segundos", "Rest: \(seconds) seconds left") }
    static func sessionMinusSeconds(_ seconds: Int) -> String { pick("−\(seconds) s", "−\(seconds)s") }
    static func sessionPlusSeconds(_ seconds: Int) -> String { pick("+\(seconds) s", "+\(seconds)s") }
    static func sessionMinusSecondsLabel(_ seconds: Int) -> String { pick("Menos \(seconds) segundos", "Subtract \(seconds) seconds") }
    static func sessionPlusSecondsLabel(_ seconds: Int) -> String { pick("Mais \(seconds) segundos", "Add \(seconds) seconds") }
    static func sessionRestNext(_ n: Int, _ target: String) -> String { pick("Depois: série \(n) · \(target)", "Next: set \(n) · \(target)") }
    static var sessionRestDone: String { pick("Descanso acabou", "Rest's over") }
    static func sessionSetOfTotal(_ n: Int, _ total: Int) -> String { pick("Série \(n) de \(total)", "Set \(n) of \(total)") }
    static func sessionRestRemaining(_ time: String) -> String { pick("Descanso: \(time)", "Rest: \(time)") }
    static func sessionRestDoneNotification(_ n: Int, _ name: String) -> String { pick("Descanso acabou: série \(n) de \(name)", "Rest's over: set \(n) of \(name)") }
    static func sessionEditSetN(_ n: Int) -> String { pick("Corrigir série \(n)", "Fix set \(n)") }
    static func sessionSetRemoved(_ n: Int) -> String { pick("Série \(n) removida.", "Set \(n) removed.") }
    static var sessionSwapToday: String { pick("Trocar só hoje", "Swap for today only") }
    static var sessionSwapTodayHelp: String { pick("O treino não muda, a menos que você escolha ao salvar", "The workout doesn't change unless you choose to when saving") }
    static var sessionSwapSheetHelp: String { pick("O treino não muda, a menos que você escolha ao salvar. As séries e repetições ficam. A carga alvo fica em branco quando o equipamento muda.", "The workout doesn't change unless you choose to when saving. Sets and reps stay the same. The target weight is cleared when the equipment changes.") }
    static var sessionAlreadyInWorkout: String { pick("Já está no treino", "Already in the workout") }
    static var sessionAddAfter: String { pick("Adicionar exercício depois deste", "Add exercise after this one") }
    static func sessionAddAfterHelp(_ name: String) -> String { pick("Entra depois de \(name), com 3 séries. O treino não muda, a menos que você escolha ao salvar.", "It goes after \(name), with 3 sets. The workout doesn't change unless you choose to when saving.") }
    static var sessionSkipExercise: String { pick("Pular exercício", "Skip exercise") }
    static var sessionViewHistory: String { pick("Ver histórico", "View history") }
    static var sessionFinish: String { pick("Concluir treino", "Finish workout") }
    static var sessionFinishNow: String { pick("Concluir treino agora", "Finish workout now") }
    static var sessionFinishNowHelp: String { pick("Mostra o resumo antes de salvar", "Shows the summary before saving") }
    static func sessionHistoryLast(_ date: String, _ sets: String, _ weight: String) -> String { pick("Última vez, \(date): \(sets). 1RM estimado: \(weight).", "Last time, \(date): \(sets). Estimated 1RM: \(weight).") }
    static func sessionHistoryChart(_ count: Int, _ values: String) -> String { pick("1RM estimado nas últimas \(count) sessões: \(values)", "Estimated 1RM over the last \(count) sessions: \(values)") }
    static var sessionViewFullHistory: String { pick("Ver histórico completo e recordes", "View full history and PRs") }
    static var sessionNotifyTitle: String { pick("Quer um aviso quando o descanso acabar?", "Get notified when your rest is over?") }
    static func sessionNotifyBody(_ example: String) -> String { pick("Mesmo com o app fechado, o celular vibra e mostra “\(example)”. Você pode mudar isso depois nos ajustes.", "Even with the app closed, your phone vibrates and shows “\(example)”. You can change this later in Settings.") }
    static var sessionResumeTitle: String { pick("Você deixou um treino aberto", "You left a workout open") }
    static func sessionResumeBody(_ workout: String, _ when: String, _ done: Int, _ total: Int) -> String { pick("\(workout), \(when). Você registrou \(done) de \(total) séries. Quer concluir com o que foi registrado ou descartar?", "\(workout), \(when). You logged \(done) of \(total) sets. Finish with what you logged, or discard it?") }
    static func sessionTodayAt(_ time: String) -> String { pick("hoje às \(time)", "today at \(time)") }
    static func sessionYesterdayAt(_ time: String) -> String { pick("ontem às \(time)", "yesterday at \(time)") }
    static var sessionFinishWithLogged: String { pick("Concluir com o que foi registrado", "Finish with what's logged") }
    static var sessionNotSynced: String { pick("Não sincronizada", "Not synced") }
    static var summaryBackToWorkout: String { pick("Voltar ao treino", "Back to workout") }
    static func summaryOffline(_ status: String) -> String { pick("Sessão salva no aparelho. Vamos enviar quando a conexão voltar; até lá ela aparece como “\(status)”.", "Session saved on this device. We'll upload it when you're back online; until then it shows as “\(status)”.") }
    static var summaryTitle: String { pick("Treino concluído", "Workout complete") }
    static func summarySubtitle(_ name: String, _ records: String) -> String { pick("Mandou bem, \(name). Você bateu \(records) hoje.", "Nice work, \(name). You set \(records) today.") }
    static func summarySubtitleNoRecords(_ name: String) -> String { pick("Mandou bem, \(name).", "Nice work, \(name).") }
    static func summaryCountRecords(_ count: Int) -> String { pick("\(count) recordes", "\(count) PRs") }
    static func summaryCountRecordsOne(_ count: Int) -> String { pick("\(count) recorde", "\(count) PR") }
    static var summaryEmptyTitle: String { pick("Nenhuma série registrada", "No sets logged") }
    static var summaryEmptyBody: String { pick("Este treino não tem séries feitas, então não pode ser salvo. Volte ao treino ou descarte.", "This workout has no completed sets, so it can't be saved. Go back to the workout or discard it.") }
    static var summaryDuration: String { pick("Duração", "Duration") }
    static var summaryVolume: String { pick("Volume", "Volume") }
    static var summarySets: String { pick("Séries", "Sets") }
    static var summaryRecords: String { pick("Recordes", "PRs") }
    static var summaryMusclesWorked: String { pick("Músculos trabalhados", "Muscles worked") }
    static var summaryColWeightReps: String { pick("Carga × repetições", "Weight × reps") }
    static var summaryCol1rm: String { pick("1RM est.", "Est. 1RM") }
    static func summaryOneRmOverReps(_ reps: String) -> String { pick("— (mais de \(reps))", "— (over \(reps) reps)") }
    static func summarySwappedToday(_ original: String) -> String { pick("Troca só de hoje: no treino é “\(original)”", "Swapped today: the workout has “\(original)”") }
    static var summaryMusclesNone: String { pick("nenhum músculo trabalhado", "no muscles worked") }
    static func summaryViewOthers(_ count: Int) -> String { pick("Ver os outros \(count) exercícios", "View the other \(count) exercises") }
    static var summaryBeforeSave: String { pick("Antes de salvar", "Before saving") }
    static var summaryNoteLabel: String { pick("Nota do treino", "Workout note") }
    static var summaryNotePlaceholder: String { pick("Ex.: dormi mal, ombro incomodou", "E.g., slept badly, shoulder felt off") }
    static var summaryUpdateWorkout: String { pick("Atualizar o treino com essas mudanças", "Update the workout with these changes") }
    static func summaryUpdateWorkoutHelp(_ original: String, _ replacement: String, _ workout: String) -> String { pick("\(original) vira \(replacement) em “\(workout)”", "\(original) becomes \(replacement) in “\(workout)”") }
    static func summaryChangeAdded(_ exercise: String, _ workout: String) -> String { pick("\(exercise) entra em “\(workout)”", "\(exercise) is added to “\(workout)”") }
    static func summaryChangeSupersetUndone(_ exercises: String) -> String { pick("Superset desfeito · \(exercises)", "Superset undone · \(exercises)") }
    static var summaryChangeOrder: String { pick("Nova ordem dos exercícios", "New exercise order") }
    static var summaryUseTodayWeights: String { pick("Usar as cargas de hoje como alvo", "Use today's weights as targets") }
    static var summarySaveOrDiscard: String { pick("Salvar ou descartar", "Save or discard") }
    static var summaryDiscardWorkout: String { pick("Descartar treino", "Discard workout") }
    static var summarySave: String { pick("Salvar treino", "Save workout") }
    static func summaryIncompleteTitle(_ done: Int, _ total: Int) -> String { pick("Concluir com \(done) de \(total) séries?", "Finish with \(done) of \(total) sets?") }
    static func summaryIncompleteBody(_ exercises: String) -> String { pick("Faltam \(exercises). Você ainda pode voltar e terminar.", "Still to go: \(exercises). You can go back and finish.") }
    static var summaryFinish: String { pick("Concluir", "Finish") }
    static var summaryDiscardTitle: String { pick("Descartar este treino?", "Discard this workout?") }
    static func summaryDiscardBody(_ day: String) -> String { pick("Nada do que você registrou hoje será guardado, e o plano continua no \(day).", "Nothing you logged today will be saved, and your plan stays on \(day).") }
    static func summarySaved(_ next: String) -> String { pick("Treino salvo. Próximo: \(next).", "Workout saved. Up next: \(next).") }
    static var summaryBringToWorkout: String { pick("Levar para o treino", "Take to the workout") }
    static var summaryUpdateAction: String { pick("Atualizar treino", "Update workout") }
    static var summarySaveNewAction: String { pick("Salvar treino novo", "Save new workout") }
    static var summaryWorkoutUpdated: String { pick("Treino atualizado.", "Workout updated.") }
    static var summaryWorkoutChanged: String { pick("O treino mudou depois que esta sessão começou. Nada foi atualizado.", "The workout changed after this session started. Nothing was updated.") }
    static var summarySavedPlain: String { pick("Treino salvo.", "Workout saved.") }
    static var summarySaveAsNew: String { pick("Salvar como treino novo", "Save as a new workout") }
    static var summarySaveAsNewHelp: String { pick("Entra na sua lista de treinos com os exercícios e as séries de hoje", "It's added to your workouts with today's exercises and sets") }
    static var datePickerToday: String { pick("Hoje", "Today") }
    static var datePickerYesterday: String { pick("Ontem", "Yesterday") }
    static var sessionPause: String { pick("Pausar", "Pause") }
    static var sessionResume: String { pick("Retomar", "Resume") }
    static var sessionPauseWorkout: String { pick("Pausar o treino", "Pause workout") }
    static var sessionResumeWorkout: String { pick("Retomar o treino", "Resume workout") }
    static func sessionPausedAt(_ time: String) -> String { pick("Em pausa · \(time)", "Paused · \(time)") }
    static var sessionPaused: String { pick("Treino em pausa", "Workout paused") }
    static var sessionRestPaused: String { pick("Descanso em pausa", "Rest paused") }
    static func sessionRestPausedAt(_ seconds: Int) -> String { pick("Descanso em pausa em \(seconds) segundos", "Rest paused at \(seconds) seconds") }
    static func sessionKeepRest(_ time: String) -> String { pick("Usar \(time) sempre", "Always use \(time)") }
    static var sessionStartWorkout: String { pick("Iniciar treino", "Start workout") }
    static func sessionOverview(_ exercises: Int, _ sets: Int) -> String { pick("\(exercises) exercícios · \(sets) séries", "\(exercises) exercises · \(sets) sets") }
    static func sessionSuggestRaise(_ weight: String) -> String { pick("Sugestão: aumentar para \(weight)", "Suggestion: go up to \(weight)") }
    static func sessionSuggestKeep(_ weight: String) -> String { pick("Sugestão: manter \(weight)", "Suggestion: stay at \(weight)") }
    static func sessionSuggestLower(_ weight: String) -> String { pick("Sugestão: diminuir para \(weight)", "Suggestion: go down to \(weight)") }
    static func sessionSuggestRaiseWhy(_ weight: String) -> String { pick("Você fez todas as séries com \(weight) nos 3 últimos treinos. Não substitui um profissional de educação física.", "You completed every set at \(weight) in your last 3 workouts. This doesn’t replace a fitness professional.") }
    static var sessionSuggestKeepNewLoadWhy: String { pick("Suba depois de 3 treinos com todas as séries nesta carga. Não substitui um profissional de educação física.", "Go up after 3 workouts with every set at this weight. This doesn’t replace a fitness professional.") }
    static var sessionSuggestKeepWhy: String { pick("Nem todas as séries chegaram às repetições alvo. Não substitui um profissional de educação física.", "Not every set reached the target reps yet. This doesn’t replace a fitness professional.") }
    static var sessionSuggestLowerWhy: String { pick("Metade ou mais das séries ficou abaixo do alvo nos 2 últimos treinos. Não substitui um profissional de educação física.", "Half or more of your sets fell short in your last 2 workouts. This doesn’t replace a fitness professional.") }
    static var sessionUseSuggestion: String { pick("Usar", "Use") }
    static var sessionRemoveSet: String { pick("Remover série", "Remove set") }
    static var sessionPreviousExercise: String { pick("Exercício anterior", "Previous exercise") }
    static var sessionNextExercise: String { pick("Próximo exercício", "Next exercise") }
    static var sessionSupersetWithNext: String { pick("Fazer em superset com o próximo", "Superset with the next one") }
    static var sessionSupersetHint: String { pick("Vale agora; ao salvar, você escolhe se o treino muda", "Applies now; when you save, you choose whether the workout changes") }
    static var sessionRestSoundOn: String { pick("Som do fim do descanso: ligado", "Rest end sound: on") }
    static var sessionRestSoundOff: String { pick("Som do fim do descanso: desligado", "Rest end sound: off") }
    static var sessionRestSoundHint: String { pick("Toca no volume de mídia, mesmo no silencioso; a vibração continua", "Plays at media volume, even on silent; vibration stays on") }
    static func sessionStepPartial(_ done: Int, _ total: Int) -> String { pick("\(done) de \(total) séries feitas", "\(done) of \(total) sets done") }
    static var sessionSummaryPage: String { pick("Última página: resumo do treino", "Last page: workout summary") }
    static var sessionTimeColumn: String { pick("Tempo", "Time") }
    static var sessionTimePerSideColumn: String { pick("Tempo por lado", "Time per side") }
    static func sessionTimeOfSet(_ n: Int) -> String { pick("Tempo da série \(n)", "Time of set \(n)") }
    static func sessionSeconds(_ seconds: Int) -> String { pick("\(seconds) s", "\(seconds) s") }
    static func sessionLastTime(_ time: String) -> String { pick("última vez: \(time)", "last time: \(time)") }
    static var sessionStartCountdown: String { pick("Iniciar contagem", "Start countdown") }
    static var sessionStartStopwatch: String { pick("Iniciar cronômetro", "Start stopwatch") }
    static var sessionGetReady: String { pick("Prepare-se", "Get ready") }
    static var sessionStartNow: String { pick("Começar agora", "Start now") }
    static var sessionSwitchSides: String { pick("Troque de lado", "Switch sides") }
    static var sessionSwitchSidesNow: String { pick("Trocar de lado", "Switch now") }
    static func sessionSecondSide(_ name: String, _ time: String) -> String { pick("\(name) · 2º lado · \(time)", "\(name) · 2nd side · \(time)") }
    static var sessionStopAndLog: String { pick("Parar e registrar", "Stop and log") }
    static var sessionFinishSet: String { pick("Concluir série", "Finish set") }
    static var sessionSetPaused: String { pick("Série em pausa", "Set paused") }
    static func sessionSetTarget(_ time: String) -> String { pick("Alvo: \(time)", "Target: \(time)") }
    static func sessionSetTargetReached(_ time: String) -> String { pick("Alvo de \(time) alcançado", "\(time) target reached") }
    static var sessionTimeLeft: String { pick("Faltam", "Left") }
    static func sessionTimeOfTarget(_ time: String, _ target: String) -> String { pick("\(time) de \(target)", "\(time) of \(target)") }
    static func sessionSetTimeUpNotification(_ n: Int, _ name: String) -> String { pick("Tempo! Série \(n) de \(name) registrada.", "Time! Set \(n) of \(name) logged.") }
    static func sessionOtherTimerRunning(_ name: String) -> String { pick("\(name) está contando.", "\(name) is being timed.") }
    static func sessionGoToExercise(_ name: String) -> String { pick("Ir para \(name)", "Go to \(name)") }
    static var sessionTimeInvalid: String { pick("Use de 1 segundo a 6 horas.", "Enter 1 second to 6 hours.") }
    static func sessionCountdownStartedA11y(_ time: String) -> String { pick("Contagem iniciada: \(time)", "Countdown started: \(time)") }
    static var sessionStopwatchStartedA11y: String { pick("Cronômetro iniciado", "Stopwatch started") }
    static func sessionHalfwayA11y(_ time: String) -> String { pick("Metade: faltam \(time)", "Halfway: \(time) left") }
    static var sessionTenSecondsLeftA11y: String { pick("Faltam 10 segundos", "10 seconds left") }
    static var summaryPageLabel: String { pick("Resumo · última página", "Summary · last page") }
    static var summaryTitlePending: String { pick("Resumo do treino", "Workout summary") }
    static func summaryPendingBody(_ exercise: String) -> String { pick("Falta \(exercise). Volte para terminar ou salve assim.", "\(exercise) is left. Go back to finish or save as is.") }
    static var summarySaveAnyway: String { pick("Salvar assim", "Save as is") }
    static func summarySetWeight(_ n: Int) -> String { pick("Série \(n) · kg", "Set \(n) · kg") }
    static var summaryEditDone: String { pick("Pronto", "Done") }
    static func summaryEditSet(_ n: Int) -> String { pick("Corrigir a série \(n)", "Edit set \(n)") }
    static var workoutsModelCycleHelp: String { pick("Treinos e folgas numa sequência que você segue no seu ritmo, sem dia fixo.", "Workouts and rest days in a sequence you follow at your own pace, with no fixed weekday.") }
    static var workoutsModelWeeklyHelp: String { pick("Cada treino num dia fixo da semana, com horário se quiser.", "Each workout on a fixed weekday, with a time if you want.") }
    static var workoutsSaveFailed: String { pick("Não foi possível salvar. Tente de novo.", "Couldn't save. Try again.") }
    static func workoutsSessionBarLabel(_ workout: String, _ time: String, _ step: String) -> String { pick("Treino em andamento: \(workout), \(time), \(step). Continuar", "Workout in progress: \(workout), \(time), \(step). Continue") }
    static func workoutsSessionBarPausedLabel(_ workout: String, _ time: String, _ step: String) -> String { pick("Treino pausado: \(workout), \(time), \(step). Continuar", "Workout paused: \(workout), \(time), \(step). Continue") }
    static var workoutsSessionBarPaused: String { pick("Pausado", "Paused") }
    static func workoutsSessionBarRestSpoken(_ seconds: Int) -> String { pick("descanso de \(seconds) segundos", "\(seconds) seconds of rest") }
    static var workoutsSessionBarMinute: String { pick("1 minuto", "1 minute") }
    static func workoutsSessionBarMinutes(_ minutes: Int) -> String { pick("\(minutes) minutos", "\(minutes) minutes") }
    static var workoutsPlaceRefused: String { pick("O plano de treino mudou e o lugar escolhido não existe mais. Salve de novo para guardar como treino livre.", "The plan changed and the place you chose is gone. Save again to keep this as a free workout.") }
}
