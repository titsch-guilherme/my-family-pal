// GERADO por 01-requisitos-funcionais/_artefatos/_ferramentas/catalogo_de_textos.py a partir de 01-requisitos-funcionais/_artefatos/catalogo-de-textos/catalogo-de-textos.json. Não edite à mão.
// en-US (idioma primário) e pt-BR. O idioma vem do aparelho (`Locale.preferredLanguages`); pt* usa pt-BR, o resto en-US (RNF-I18N-001).
// swiftlint:disable all
import Foundation

enum T {
    /// Idioma dos textos; os testes podem fixar.
    nonisolated(unsafe) static var portuguese: Bool = Locale.preferredLanguages.first?.hasPrefix("pt") ?? false
    private static func pick(_ pt: String, _ en: String) -> String { portuguese ? pt : en }

    static var commonRetry: String { pick("Tentar de novo", "Try again") }
    static var homeError: String { pick("Não foi possível carregar. Tente de novo em instantes.", "Couldn't load. Try again in a moment.") }
    static var homeTitle: String { pick("Início", "Home") }
    static var navMenu: String { pick("Alimentação", "Food") }
    static var navWorkouts: String { pick("Saúde", "Health") }
    static var navAssistant: String { pick("Assistente", "Assistant") }
    static var navFamily: String { pick("Família", "Family") }
    static var homeFoods: String { pick("Alimentos", "Foods") }
    static var homeRecipes: String { pick("Receitas", "Recipes") }
    static var homeGoals: String { pick("Objetivos", "Goals") }
    static var profileTitle: String { pick("Seu perfil", "Your profile") }
    static var homePlaceholderBody: String { pick("Painel do dia da família.", "The family's daily dashboard.") }
    static var navWorkoutsSection: String { pick("Treinos", "Workouts") }
    static var navMeasurements: String { pick("Medidas", "Measurements") }
    static var navMenuSection: String { pick("Cardápio", "Menu") }
    static var dataRefresh: String { pick("Atualizar", "Refresh") }
    static var dataRefreshing: String { pick("Atualizando", "Refreshing") }
    static var dataRefreshed: String { pick("Atualizado", "Updated") }
    static func dataOfflineShowing(_ time: String) -> String { pick("Sem conexão, mostrando dados de \(time)", "Offline, showing data from \(time)") }
    static func dataRefreshFailedShowing(_ time: String) -> String { pick("Não foi possível atualizar, mostrando dados de \(time)", "Couldn't refresh, showing data from \(time)") }
    static func dataOfflinePull(_ time: String) -> String { pick("Sem conexão. Os dados são de \(time)", "Offline. Data is from \(time)") }
    static var dataOfflineAction: String { pick("Sem conexão. Tente quando estiver online", "Offline. Try again when you're online") }
    static var nutritionBreakfast: String { pick("Café da manhã", "Breakfast") }
    static var nutritionLunch: String { pick("Almoço", "Lunch") }
    static var nutritionAfternoonSnack: String { pick("Lanche da tarde", "Afternoon snack") }
    static var nutritionDinner: String { pick("Jantar", "Dinner") }
    static var nutritionLateSnack: String { pick("Lanche da noite", "Late-night snack") }
    static var nutritionCarbs: String { pick("Carboidrato", "Carbs") }
    static var nutritionProtein: String { pick("Proteína", "Protein") }
    static var nutritionFat: String { pick("Gordura", "Fat") }
    static var nutritionToday: String { pick("Hoje", "Today") }
    static var nutritionTomorrow: String { pick("Amanhã", "Tomorrow") }
    static var navDiary: String { pick("Diário", "Diary") }
    static var menuStatusDraft: String { pick("Rascunho", "Draft") }
    static func homeGreetingMorning(_ name: String) -> String { pick("Bom dia, \(name)", "Good morning, \(name)") }
    static func homeGreetingAfternoon(_ name: String) -> String { pick("Boa tarde, \(name)", "Good afternoon, \(name)") }
    static func homeGreetingEvening(_ name: String) -> String { pick("Boa noite, \(name)", "Good evening, \(name)") }
    static var homeLoading: String { pick("Carregando o Início", "Loading Home") }
    static var homeStepsTitle: String { pick("Primeiros passos", "Getting started") }
    static var homeStepAddMembers: String { pick("Adicionar membros", "Add members") }
    static var homeStepFirstRecipe: String { pick("Cadastrar a primeira receita", "Add your first recipe") }
    static var homeStepFirstWorkout: String { pick("Cadastrar o primeiro treino", "Add your first workout") }
    static var homeStepTalkToAssistant: String { pick("Falar com o assistente", "Talk to the assistant") }
    static var homeDismiss: String { pick("Dispensar", "Dismiss") }
    static func homeNoticePosition(_ position: Int, _ total: Int) -> String { pick("\(position) de \(total)", "\(position) of \(total)") }
    static func homeNoticeMenuWeek(_ range: String) -> String { pick("Semana de \(range)", "Week of \(range)") }
    static var homeNoticeDraftMenu: String { pick("O rascunho do cardápio está pronto para você revisar", "The menu draft is ready for you to review") }
    static var homeNoticeDraftMenuAction: String { pick("Revisar cardápio", "Review menu") }
    static var homeNoticeNoMenu: String { pick("Ainda não há cardápio para esta semana", "There's no menu for this week yet") }
    static var homeNoticeNoMenuAction: String { pick("Gerar cardápio", "Generate menu") }
    static func homeNoticeFailedInvite(_ name: String) -> String { pick("O convite para \(name) não foi entregue", "The invite for \(name) wasn't delivered") }
    static var homeNoticeFailedInviteAction: String { pick("Ver convite", "View invite") }
    static func homeNextMeal(_ meal: String) -> String { pick("Próxima refeição · \(meal)", "Next meal · \(meal)") }
    static var homeMealLoadError: String { pick("Não foi possível carregar a refeição", "Couldn't load the meal") }
    static var homeWorkoutLoadError: String { pick("Não foi possível carregar o treino", "Couldn't load the workout") }
    static var homeNoticesLoadError: String { pick("Não foi possível carregar os avisos", "Couldn't load the notices") }
    static var homeStepsLoadError: String { pick("Não foi possível carregar os primeiros passos", "Couldn't load the getting started steps") }
    static var homeShortcutsTitle: String { pick("Atalhos", "Shortcuts") }
    static var homeAssistantEntry: String { pick("Peça algo ao assistente…", "Ask the assistant something…") }
    static var homeWidgetDiary: String { pick("Diário da família", "Family diary") }
    static var homeWidgetMenuToday: String { pick("Cardápio de hoje", "Today's menu") }
    static var homeWidgetWorkoutToday: String { pick("Treino de hoje", "Today's workout") }
    static var homeWidgetFullDay: String { pick("Dia completo", "Full day") }
    static var homeWidgetStreak: String { pick("Sequência", "Streak") }
    static var homeWidgetMenuWeek: String { pick("Cardápio da semana", "Week's menu") }
    static var homeWidgetWorkoutWeek: String { pick("Semana de treinos", "Week of workouts") }
    static var homeWidgetGoals: String { pick("Objetivos", "Goals") }
    static func homeEnergyRemaining(_ kcal: String) -> String { pick("Restam \(kcal) kcal", "\(kcal) kcal left") }
    static func homeEnergyOver(_ kcal: String) -> String { pick("Acima +\(kcal) kcal", "Over +\(kcal) kcal") }
    static func homeEnergyOf(_ consumed: String, _ target: String) -> String { pick("\(consumed) de \(target) kcal", "\(consumed) of \(target) kcal") }
    static func homeEnergyRemainingLabel(_ kcal: String) -> String { pick("Seu resumo do dia: restam \(kcal) kcal. Abrir o diário", "Your day so far: \(kcal) kcal left. Open the diary") }
    static func homeEnergyOverLabel(_ kcal: String) -> String { pick("Seu resumo do dia: \(kcal) kcal acima da meta. Abrir o diário", "Your day so far: \(kcal) kcal over target. Open the diary") }
    static var homeMemberTargetReached: String { pick("meta atingida", "target reached") }
    static var homeMemberMealsOne: String { pick("1 refeição", "1 meal") }
    static func homeMemberMeals(_ n: String) -> String { pick("\(n) refeições", "\(n) meals") }
    static func homeMemberCaloriesLabel(_ name: String, _ consumed: String, _ target: String) -> String { pick("\(name), \(consumed) de \(target) calorias", "\(name), \(consumed) of \(target) calories") }
    static func homeMemberMealsLabel(_ name: String, _ n: String, _ total: String) -> String { pick("\(name), \(n) de \(total) refeições", "\(name), \(n) of \(total) meals") }
    static func homeMemberDayComplete(_ label: String) -> String { pick("\(label), dia completo", "\(label), full day") }
    static var homeDiaryEmpty: String { pick("Registre a primeira refeição", "Log the first meal") }
    static var homeDiaryEmptyBody: String { pick("O anel de cada membro enche com o que ele comeu hoje", "Each member's ring fills up with what they ate today") }
    static var homeDiaryEmptyAction: String { pick("Registrar refeição", "Log a meal") }
    static func homeMenuNext(_ meal: String, _ dish: String) -> String { pick("Próxima · \(meal) · \(dish)", "Next · \(meal) · \(dish)") }
    static var homeMenuBreakfastShort: String { pick("Café", "Breakfast") }
    static var homeMenuSnackShort: String { pick("Lanche", "Snack") }
    static var homeMenuEmpty: String { pick("Sem cardápio esta semana", "No menu this week") }
    static func homeWorkoutsDone(_ done: String, _ total: String) -> String { pick("\(done) de \(total) feitos", "\(done) of \(total) done") }
    static func homeWorkoutsDoneOne(_ done: String) -> String { pick("\(done) de 1 feito", "\(done) of 1 done") }
    static var homeWorkoutStateDone: String { pick("feito", "done") }
    static var homeWorkoutStateRest: String { pick("folga", "rest") }
    static var homeWorkoutStateToday: String { pick("hoje", "today") }
    static var homeWorkoutStateOngoing: String { pick("em andamento", "in progress") }
    static var homeWorkoutOngoing: String { pick("Em andamento", "In progress") }
    static var homeWorkoutResume: String { pick("Voltar ao treino", "Back to workout") }
    static var homeWorkoutNoPlan: String { pick("Nenhum plano de treino", "No workout plan") }
    static var homeWorkoutCreatePlan: String { pick("Criar plano", "Create plan") }
    static func homeFullDayCount(_ done: String, _ total: String) -> String { pick("\(done) de \(total)", "\(done) of \(total)") }
    static var homeFullDayDone: String { pick("Completo", "Complete") }
    static func homeFullDayMissingOne(_ item: String) -> String { pick("Falta \(item)", "\(item) to go") }
    static func homeFullDayMissingTwo(_ first: String, _ second: String) -> String { pick("Falta \(first) e \(second)", "\(first) and \(second) to go") }
    static func homeFullDayMissingMeals(_ n: String) -> String { pick("Faltam \(n) refeições", "\(n) meals to go") }
    static func homeFullDayMissingMealsAndWorkout(_ n: String) -> String { pick("Faltam \(n) refeições e o treino", "\(n) meals and the workout to go") }
    static func homeFullDayLogMeals(_ n: String) -> String { pick("Registre \(n) refeições", "Log \(n) meals") }
    static var homeFullDayItemBreakfast: String { pick("o café da manhã", "breakfast") }
    static var homeFullDayItemLunch: String { pick("o almoço", "lunch") }
    static var homeFullDayItemAfternoonSnack: String { pick("o lanche da tarde", "the afternoon snack") }
    static var homeFullDayItemDinner: String { pick("o jantar", "dinner") }
    static var homeFullDayItemLateSnack: String { pick("o lanche da noite", "the late-night snack") }
    static var homeFullDayItemWorkout: String { pick("o treino", "the workout") }
    static var homeFullDayItemFinishWorkout: String { pick("terminar o treino", "finishing the workout") }
    static var homeCelebrateTitle: String { pick("Dia completo!", "Full day!") }
    static func homeCelebrateBody(_ n: String) -> String { pick("Refeições registradas e treino feito. Sua sequência chegou a \(n) dias.", "Meals logged and workout done. Your streak reached \(n) days.") }
    static var homeCelebrateBodyOne: String { pick("Refeições registradas e treino feito. Sua sequência começou hoje.", "Meals logged and workout done. Your streak starts today.") }
    static func homeCelebrateBodyMeals(_ n: String) -> String { pick("Refeições registradas. Sua sequência chegou a \(n) dias.", "Meals logged. Your streak reached \(n) days.") }
    static func homeStreakDays(_ n: String) -> String { pick("\(n) dias", "\(n) days") }
    static var homeStreakDay: String { pick("1 dia", "1 day") }
    static func homeStreakNext(_ n: String) -> String { pick("Complete hoje para chegar a \(n)", "Complete today to reach \(n)") }
    static var homeStreakFirst: String { pick("Complete o primeiro dia", "Complete your first day") }
    static var homeStreakToday: String { pick("Hoje completo", "Today complete") }
    static func homeStreakRecord(_ n: String) -> String { pick("Recorde: \(n) dias", "Best: \(n) days") }
    static func homeStreakFamily(_ n: String) -> String { pick("Família: \(n) de 7 dias", "Family: \(n) of 7 days") }
    static func homeMenuWeekRange(_ month: String, _ start: String, _ end: String) -> String { pick("\(start) a \(end) de \(month)", "\(month) \(start) to \(end)") }
    static func homeMenuWeekRangeTwoMonths(_ startMonth: String, _ start: String, _ endMonth: String, _ end: String) -> String { pick("\(start) de \(startMonth) a \(end) de \(endMonth)", "\(startMonth) \(start) to \(endMonth) \(end)") }
    static func homeMenuWeekLogged(_ n: String, _ total: String) -> String { pick("\(n) de \(total) refeições registradas", "\(n) of \(total) meals logged") }
    static func homeMenuWeekTomorrow(_ meals: String) -> String { pick("Amanhã · \(meals)", "Tomorrow · \(meals)") }
    static func homeWorkoutWeekCount(_ n: String) -> String { pick("\(n) treinos", "\(n) workouts") }
    static var homeWorkoutWeekCountOne: String { pick("1 treino", "1 workout") }
    static var homeWorkoutWeekThis: String { pick("nesta semana", "this week") }
    static var homeWorkoutWeekEmpty: String { pick("Nenhum treino nesta semana", "No workouts this week") }
    static func homeGoalsMore(_ n: String) -> String { pick("+\(n) da família", "+\(n) from the family") }
    static var homeGoalsEmpty: String { pick("Nenhum objetivo", "No goals") }
    static var homeGoalsCreate: String { pick("Criar objetivo", "Create goal") }
    static var homeWorkoutsLoadError: String { pick("Não foi possível carregar os treinos", "Couldn't load the workouts") }
    static var homeGoalsLoadError: String { pick("Não foi possível carregar os objetivos", "Couldn't load the goals") }
    static var homeFullDayLoadError: String { pick("Não foi possível carregar o dia completo", "Couldn't load the full day") }
    static var homeStreakLoadError: String { pick("Não foi possível carregar a sequência", "Couldn't load the streak") }
    static var homeDiaryLoadError: String { pick("Não foi possível carregar o diário", "Couldn't load the diary") }
    static var homeGuideTabNutrition: String { pick("Alimentação", "Nutrition") }
    static var homeGuideTabHealth: String { pick("Saúde", "Health") }
    static var homeGuideTabFamily: String { pick("Família", "Family") }
    static var homeGuideTitleFamily: String { pick("Prepare a sua família", "Set up your family") }
    static var homeGuideTitleNutrition: String { pick("Prepare a alimentação", "Set up nutrition") }
    static var homeGuideTitleHealth: String { pick("Prepare os treinos e objetivos", "Set up workouts and goals") }
    static func homeGuideProgress(_ done: String, _ total: String) -> String { pick("\(done) de \(total) passos feitos", "\(done) of \(total) steps done") }
    static var homeGuideStepTargets: String { pick("Meta de cada adulto", "Each adult's target") }
    static var homeGuideStepRecipes: String { pick("Receitas por refeição", "Recipes per meal") }
    static var homeGuideStepFirstMenu: String { pick("Gerar o primeiro cardápio", "Generate the first menu") }
    static var homeGuideStepFirstMeal: String { pick("Registrar a primeira refeição no diário", "Log the first meal in the diary") }
    static var homeGuideStepPlan: String { pick("Montar o plano de treino", "Build the workout plan") }
    static var homeGuideStepGoal: String { pick("Criar um objetivo", "Create a goal") }
    static var homeGuideStepProgress: String { pick("Registrar o primeiro progresso", "Log the first progress") }
    static func homeGuideMembers(_ count: String) -> String { pick("\(count) de 1 membro", "\(count) of 1 member") }
    static var homeGuideNoConversation: String { pick("Nenhuma conversa ainda", "No conversations yet") }
    static func homeGuideAdults(_ count: String, _ total: String) -> String { pick("\(count) de \(total) adultos", "\(count) of \(total) adults") }
    static func homeGuideRecipes(_ count: String, _ total: String) -> String { pick("\(count) de \(total) receitas", "\(count) of \(total) recipes") }
    static var homeGuideNoMenu: String { pick("Nenhum cardápio ainda", "No menu yet") }
    static var homeGuideMenuReady: String { pick("Cardápio gerado", "Menu generated") }
    static var homeGuideNoMeal: String { pick("Nenhuma refeição registrada", "No meals logged") }
    static var homeGuideMealLogged: String { pick("1 refeição registrada", "1 meal logged") }
    static var homeGuideNoWorkout: String { pick("Nenhum treino ainda", "No workouts yet") }
    static var homeGuideWorkoutReady: String { pick("1 treino", "1 workout") }
    static var homeGuideNoPlan: String { pick("Nenhum plano ainda", "No plan yet") }
    static var homeGuidePlanReady: String { pick("Plano da semana pronto", "Week plan ready") }
    static var homeGuideNoGoal: String { pick("Nenhum objetivo ainda", "No goals yet") }
    static var homeGuideGoalReady: String { pick("Objetivo criado", "Goal created") }
    static var homeGuideNoProgress: String { pick("Nenhuma medida ainda", "No measurements yet") }
    static var homeGuideProgressReady: String { pick("Medida registrada", "Measurement logged") }
    static var homeGuideActionAdd: String { pick("Adicionar", "Add") }
    static var homeGuideActionCalculate: String { pick("Calcular", "Calculate") }
    static var homeGuideActionGenerate: String { pick("Gerar", "Generate") }
    static var homeGuideActionLog: String { pick("Registrar", "Log") }
    static var homeGuideActionCreate: String { pick("Criar", "Create") }
    static var homeGuideActionBuild: String { pick("Montar", "Build") }
    static var homeGuideActionTalk: String { pick("Conversar", "Chat") }
    static func menuRangeSameMonth(_ start: String, _ end: String, _ month: String) -> String { pick("\(start) a \(end) de \(month)", "\(month) \(start) to \(end)") }
    static func menuRangeTwoMonths(_ start: String, _ startMonth: String, _ end: String, _ endMonth: String) -> String { pick("\(start) de \(startMonth) a \(end) de \(endMonth)", "\(startMonth) \(start) to \(endMonth) \(end)") }
    static var menuGuideDoneStep: String { pick("Feito. ", "Done. ") }
    static func workoutsNextWorkout(_ when: String) -> String { pick("Próximo treino · \(when)", "Next workout · \(when)") }
}
