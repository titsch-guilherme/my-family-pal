package com.myfamilypal.core.navigation

import androidx.navigation3.runtime.NavKey
import kotlinx.serialization.Serializable

/** A suggested target on its way to the form: calories and the % of each macro (RN-ALI-MACRO-011). */
@Serializable data class SuggestedTarget(val kcal: Int, val carbs: Int, val protein: Int, val fat: Int)

/**
 * Contrato de rotas entre módulos. Cada `feature` registra a tela do seu destino em
 * [NavEntryInstaller]; quem quer navegar para outro domínio usa só estas rotas, nunca a classe do outro módulo.
 *
 * `sealed` + `@Serializable` permite salvar/restaurar a pilha (processo morto, rotação).
 */
@Serializable
sealed interface MfpRoute : NavKey {
    @Serializable data object Home : MfpRoute

    /** Introdução e login (RF-IDF-AUTH-002/-003), primeira tela sem sessão. */
    @Serializable data object Intro : MfpRoute

    /** E-mail and password account, without a session (RF-IDF-SENHA-001, -002 and -004). What was typed is not in the route. */
    @Serializable data object PasswordCreateAccount : MfpRoute
    @Serializable data object PasswordConfirmEmail : MfpRoute
    @Serializable data object PasswordForgot : MfpRoute
    @Serializable data object PasswordNew : MfpRoute

    /** "Sua conta está bloqueada" (RF-IDF-AUTH-012), in place of the whole app; only the shell opens it. */
    @Serializable data object AccountBlocked : MfpRoute

    /** Destino após o login (RF-IDF-AUTH-005): sem tela própria, decide termos, criar família ou início. */
    @Serializable data object AccountStart : MfpRoute
    @Serializable data object AccountTerms : MfpRoute

    /** Perfil da conta (sem família: sair e excluir conta; com família, o perfil de membro). */
    @Serializable data object Account : MfpRoute

    /** "Trocar senha" (RF-IDF-SENHA-007): over the own profile, without the app navigation. */
    @Serializable data object AccountPassword : MfpRoute
    @Serializable data object Family : MfpRoute
    @Serializable data object FamilyCreate : MfpRoute
    @Serializable data object FamilyAdd : MfpRoute
    @Serializable data class FamilyMember(val memberId: String) : MfpRoute

    /** Sobre o app (RF-IDF-SOBRE-*): telas internas de Família, sem a barra no celular (RF-APP-NAV-005). */
    @Serializable data object FamilyAbout : MfpRoute

    /** Preferências da conta (RF-IDF-MEMBRO-011, -012; Personalizar navegação dentro dela, RF-APP-NAV-010). */
    @Serializable data object FamilyPreferences : MfpRoute
    @Serializable data object FamilyAboutFaq : MfpRoute
    @Serializable data object FamilyAboutLicenses : MfpRoute
    @Serializable data class FamilyAboutLicense(val licenseId: String) : MfpRoute
    @Serializable data object Foods : MfpRoute

    /** Alimentos (módulo 02): detalhe, cadastro, edição, medidas e alérgenos de um alimento. */
    @Serializable data class FoodDetail(val foodId: String) : MfpRoute
    @Serializable data object FoodCreate : MfpRoute

    /** "Cadastrar alimento" from the ingredient search of a recipe: the new food goes back to it (RF-ALI-RECEITA-003 C05). */
    @Serializable data object FoodCreateForRecipe : MfpRoute

    /** "Ler código de barras" of the food list: the reader, then the food found or "Cadastrar com este código" (RF-ALI-ALIMENTO-002). */
    @Serializable data object FoodBarcode : MfpRoute

    /** "Cadastrar com este código" of the barcode reader: the form with the code filled in (RF-ALI-ALIMENTO-008). */
    @Serializable data class FoodCreateWithCode(val barcode: String, val ingredientFor: IngredientFor? = null) : MfpRoute

    /** "Código de barras" of "Escolha o ingrediente": the food found or registered goes back to the form (RN-ALI-ALIMENTO-024). */
    @Serializable data class IngredientBarcode(val ingredientFor: IngredientFor) : MfpRoute

    /** "Abrir leitor" of the assistant: the code read goes back to the conversation (RF-IA-CONVERSA-010). */
    @Serializable data object AssistantBarcode : MfpRoute
    @Serializable data class FoodEdit(val foodId: String) : MfpRoute
    @Serializable data class FoodMeasures(val foodId: String) : MfpRoute
    @Serializable data class FoodAllergens(val foodId: String) : MfpRoute
    /** "Usar no cardápio" of a family or base food (RF-ALI-ALIMENTO-019). */
    @Serializable data class FoodMenuMeals(val foodId: String) : MfpRoute

    /** Diário (módulo 02): o dia de um membro; `memberId` e `date` nulos são o próprio usuário e hoje. */
    @Serializable data class Diary(val memberId: String? = null, val date: String? = null) : MfpRoute

    /**
     * Telas do diário: adicionar numa refeição, detalhe da refeição e nutrientes do dia (`date` ISO, `meal` do contrato).
     * Vazios são o próprio usuário, hoje e a refeição da hora; `recipeId` abre o "Quanto?" da receita (Registrar no diário).
     */
    @Serializable data class DiaryAdd(val memberId: String, val date: String, val meal: String, val recipeId: String? = null) : MfpRoute
    @Serializable data class DiaryMeal(val memberId: String, val date: String, val meal: String) : MfpRoute
    @Serializable data class DiaryNutrients(val memberId: String, val date: String) : MfpRoute

    /** "Alterar registro" of one diary entry (RF-ALI-DIARIO-008; prototype Diario `editar`). */
    @Serializable data class DiaryEntryEdit(val memberId: String, val date: String, val entryId: String) : MfpRoute

    /** Meta nutricional de um membro: ver, editar e histórico. */
    @Serializable data class MacroTargets(val memberId: String) : MfpRoute
    /** `suggested`: "Ajustar" opens the form with the suggested target (RF-ALI-MACRO-010 C01). */
    @Serializable data class MacroTargetsEdit(val memberId: String, val suggested: SuggestedTarget? = null) : MfpRoute
    @Serializable data class MacroTargetsSuggest(val memberId: String) : MfpRoute
    @Serializable data class MacroTargetsHistory(val memberId: String) : MfpRoute
    /** Daily foods the menu takes off the target (RF-ALI-MACRO-013). */
    @Serializable data class MacroTargetsDaily(val memberId: String) : MfpRoute

    /** Dieta e alergias de um membro: resumo, dieta e alergias. */
    @Serializable data class Restrictions(val memberId: String) : MfpRoute
    @Serializable data class RestrictionsDiet(val memberId: String) : MfpRoute
    @Serializable data class RestrictionsAllergies(val memberId: String) : MfpRoute
    /**
     * Receitas da família; `meal` abre a lista no grupo de refeições (`breakfast`, `lunchAndDinner`, `snacks`), como o
     * `?meal=` do web (RF-ALI-CARDAPIO-013 C02, o guia do cardápio). Sem `meal` é a seção.
     */
    @Serializable data class Recipes(val meal: String? = null) : MfpRoute

    /** Receitas da família (módulo 02): detalhe, criação e edição. */
    @Serializable data class RecipeDetail(val recipeId: String) : MfpRoute
    /** A recipe of the app, to add to the family (RF-ALI-RECEITA-010). */
    @Serializable data class AppRecipeDetail(val baseRecipeId: String) : MfpRoute
    @Serializable data object RecipeCreate : MfpRoute
    @Serializable data class RecipeEdit(val recipeId: String) : MfpRoute
    @Serializable data object Menu : MfpRoute

    /** The menu of the week of [week] (ISO), as the web's `?week=`: where "Revisar" of the assistant opens. It is still the Cardápio section. */
    @Serializable data class MenuWeek(val week: String) : MfpRoute

    /** Cardápio da família (módulo 02): ajustar uma refeição (`date` ISO, `meal` do contrato) e o cardápio de hoje. */
    @Serializable data class MenuMeal(val date: String, val meal: String) : MfpRoute

    /**
     * The search of the diary for a meal of the menu (RF-ALI-CARDAPIO-021): [room] items still fit, or one goes in the place of
     * [swap]. What is picked comes back in [PickedFoods].
     */
    @Serializable data class MenuFoodSearch(val date: String, val meal: String, val room: Int, val swap: String? = null) : MfpRoute
    @Serializable data object MenuToday : MfpRoute

    /** "Montar passo a passo" of the week that starts on [week] (ISO; RF-ALI-CARDAPIO-016); [resume] opens the first day still to choose. */
    @Serializable data class MenuPlan(val week: String, val resume: Boolean = false) : MfpRoute

    /** The family's shopping list (RF-ALI-COMPRAS-001), opened from the menu. */
    @Serializable data object ShoppingList : MfpRoute
    @Serializable data object Workouts : MfpRoute
    @Serializable data object Goals : MfpRoute

    /** Objetivos with the creation of a goal of whoever is using the app already open (RF-INI-PASSOS-004 C04). */
    @Serializable data object GoalCreate : MfpRoute

    /** Medidas, seção de Saúde (Treinos · Objetivos · Medidas, RN-APP-NAV-008). */
    @Serializable data object Measurements : MfpRoute

    /**
     * Telas de detalhe de Saúde (módulo 03). `memberId` nulo = o próprio membro; com o id de um dependente ou de outro
     * adulto, a tela é a daquele membro (RN-SAU-TREINO-002). `mode` da biblioteca: `browse`, `pick` (escolher para um
     * treino) ou `swap` (trocar um exercício do treino), com o treino e o exercício de origem. Um treino novo leva o nome
     * escolhido (`newName`) e o lugar no plano de treino (`placement`: `end` ou o dia da semana, como `tue`; nulo é treino
     * livre); com `planName`, ele é o primeiro treino de um plano de treino novo com esse nome.
     */
    @Serializable data class ExerciseLibrary(
        val mode: String = "browse",
        val workoutId: String? = null,
        val workoutExerciseId: String? = null,
        val memberId: String? = null,
        val newName: String? = null,
        val placement: String? = null,
        val planName: String? = null,
    ) : MfpRoute
    /** [adding]: opened from the choice of exercises for a workout, so it offers "Adicionar ao treino". */
    @Serializable data class ExerciseDetail(val exerciseId: String, val memberId: String? = null, val adding: Boolean = false) : MfpRoute
    @Serializable data class ExerciseHistory(val exerciseId: String, val memberId: String? = null) : MfpRoute
    @Serializable data class ExerciseCreate(val name: String? = null, val copyOf: String? = null, val workoutId: String? = null) : MfpRoute

    /** Planos de treino do membro: o ativo, os guardados da família e os treinos livres (RF-SAU-TREINO-018). */
    @Serializable data class WorkoutPlans(val memberId: String? = null) : MfpRoute

    /** Editar treino (RF-SAU-TREINO-004/-005): nome, exercícios e excluir. */
    @Serializable data class WorkoutEdit(val workoutId: String) : MfpRoute

    /**
     * Execução guiada (RF-SAU-EXECUCAO-*): `workoutId` nulo = treino livre ou a sessão aberta. Com `exercise` (posição no
     * treino, a partir de 0): o exercício tocado no treino, na sessão em andamento dele ou, sem ela, parado, sem iniciar.
     */
    @Serializable data class WorkoutSession(val workoutId: String? = null, val memberId: String? = null, val free: Boolean = false, val exercise: Int? = null) : MfpRoute
    @Serializable data class WorkoutSummary(val sessionId: String) : MfpRoute

    /** ResumoTreino de um treino já salvo, só para leitura (RF-SAU-EXECUCAO-017): aberto por "Abrir resumo", do assistente. */
    @Serializable data class SavedWorkoutSummary(val sessionId: String) : MfpRoute

    /** Objetivos e medidas de outro membro, criar objetivo, andamento e avaliação corporal (RF-SAU-OBJETIVO-*, -PROGRESSO-*). */
    @Serializable data class MemberGoals(val memberId: String) : MfpRoute
    @Serializable data class GoalDetail(val goalId: String, val memberId: String? = null) : MfpRoute
    @Serializable data class MeasureDetail(val measureId: String, val memberId: String? = null) : MfpRoute
    /**
     * `attempt`: how many assessments of the member were saved before this one. A saved assessment still open in the
     * stack is then another screen, and "Registrar medida" does not bring it back (DIV-1974).
     */
    @Serializable data class BodyAssessment(val memberId: String? = null, val attempt: Int = 0) : MfpRoute

    /** Personalizar navegação (RF-APP-NAV-010), em Família junto das preferências do perfil. */
    @Serializable data object NavigationSettings : MfpRoute
    @Serializable data object Assistant : MfpRoute

    /** Conversas (RF-IA-CONVERSA-009) and, from there, Ações do assistente (RF-IA-LIMITES-013). */
    @Serializable data object AssistantConversations : MfpRoute
    @Serializable data object AssistantActions : MfpRoute

    /** Conectar outra IA (RF-IA-MCP-002, -003, -007, -010): from Conversas, and from the notice of a request on the Início. */
    @Serializable data object AssistantMcp : MfpRoute

    /** Aceitar convite (deep link `https://my-family-pal.com/invite/{token}`, ADR-0023). */
    /** `accepts`: the person has just signed in from it, so it is accepted without a second tap (RF-IDF-CONVITE-010). */
    @Serializable data class Invite(val token: String, val accepts: Boolean = false) : MfpRoute

    /** The entry screen opened from an invite, over it, to sign in with e-mail and password (RF-IDF-SENHA-003 C07). */
    @Serializable data class InviteSignIn(val token: String, val inviter: String) : MfpRoute

    companion object {
        /** Fluxos de entrada, sem a navegação do app (a pessoa ainda não tem família). */
        val bare: Set<MfpRoute> get() = setOf(AccountBlocked, AccountStart, AccountTerms, AccountPassword, FamilyCreate) + signedOut

        /** Screens of who has no session yet: signing out, or opening the app again, does not leave them. */
        val signedOut: Set<MfpRoute> get() = setOf(Intro, PasswordCreateAccount, PasswordConfirmEmail, PasswordForgot, PasswordNew)
        fun isBare(route: Any?): Boolean = route in bare || route is Invite || route is InviteSignIn
    }
}
