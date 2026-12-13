package com.myfamilypal.core.navigation

import androidx.navigation3.runtime.NavKey
import kotlinx.serialization.Serializable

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

    /** Destino após o login (RF-IDF-AUTH-005): sem tela própria, decide termos, criar família ou início. */
    @Serializable data object AccountStart : MfpRoute
    @Serializable data object AccountTerms : MfpRoute

    /** Perfil da conta (sem família: sair e excluir conta; com família, o perfil de membro). */
    @Serializable data object Account : MfpRoute
    @Serializable data object Family : MfpRoute
    @Serializable data object FamilyCreate : MfpRoute
    @Serializable data object FamilyAdd : MfpRoute
    @Serializable data class FamilyMember(val memberId: String) : MfpRoute
    @Serializable data object Foods : MfpRoute

    /** Alimentos (módulo 02): detalhe, cadastro, edição, medidas e alérgenos de um alimento. */
    @Serializable data class FoodDetail(val foodId: String) : MfpRoute
    @Serializable data object FoodCreate : MfpRoute

    /** "Cadastrar com este código" of the barcode reader: the form with the code filled in (RF-ALI-ALIMENTO-008). */
    @Serializable data class FoodCreateWithCode(val barcode: String) : MfpRoute
    @Serializable data class FoodEdit(val foodId: String) : MfpRoute
    @Serializable data class FoodMeasures(val foodId: String) : MfpRoute
    @Serializable data class FoodAllergens(val foodId: String) : MfpRoute

    /** Diário (módulo 02): o dia de um membro; `memberId` e `date` nulos são o próprio usuário e hoje. */
    @Serializable data class Diary(val memberId: String? = null, val date: String? = null) : MfpRoute

    /**
     * Telas do diário: adicionar numa refeição, detalhe da refeição e nutrientes do dia (`date` ISO, `meal` do contrato).
     * Vazios são o próprio usuário, hoje e a refeição da hora; `recipeId` abre o "Quanto?" da receita (Registrar no diário).
     */
    @Serializable data class DiaryAdd(val memberId: String, val date: String, val meal: String, val recipeId: String? = null) : MfpRoute
    @Serializable data class DiaryMeal(val memberId: String, val date: String, val meal: String) : MfpRoute
    @Serializable data class DiaryNutrients(val memberId: String, val date: String) : MfpRoute

    /** Meta nutricional de um membro: ver, editar e histórico. */
    @Serializable data class MacroTargets(val memberId: String) : MfpRoute
    @Serializable data class MacroTargetsEdit(val memberId: String) : MfpRoute
    @Serializable data class MacroTargetsHistory(val memberId: String) : MfpRoute

    /** Dieta e alergias de um membro: resumo, dieta e alergias. */
    @Serializable data class Restrictions(val memberId: String) : MfpRoute
    @Serializable data class RestrictionsDiet(val memberId: String) : MfpRoute
    @Serializable data class RestrictionsAllergies(val memberId: String) : MfpRoute
    @Serializable data object Recipes : MfpRoute

    /** Receitas da família (módulo 02): detalhe, criação e edição. */
    @Serializable data class RecipeDetail(val recipeId: String) : MfpRoute
    @Serializable data object RecipeCreate : MfpRoute
    @Serializable data class RecipeEdit(val recipeId: String) : MfpRoute
    @Serializable data object Menu : MfpRoute

    /** Cardápio da família (módulo 02): ajustar uma refeição (`date` ISO, `meal` do contrato) e o cardápio de hoje. */
    @Serializable data class MenuMeal(val date: String, val meal: String) : MfpRoute
    @Serializable data object MenuToday : MfpRoute
    @Serializable data object Workouts : MfpRoute
    @Serializable data object Goals : MfpRoute

    /** Medidas, seção de Saúde (Treinos · Objetivos · Medidas, RN-APP-NAV-008). */
    @Serializable data object Measurements : MfpRoute

    /** Personalizar navegação (RF-APP-NAV-010), em Família junto das preferências do perfil. */
    @Serializable data object NavigationSettings : MfpRoute
    @Serializable data object Assistant : MfpRoute

    /** Aceitar convite (deep link `https://my-family-pal.com/invite/{token}`, ADR-0023). */
    @Serializable data class Invite(val token: String) : MfpRoute

    companion object {
        /** Fluxos de entrada, sem a navegação do app (a pessoa ainda não tem família). */
        val bare: Set<MfpRoute> get() = setOf(Intro, AccountStart, AccountTerms, FamilyCreate)
        fun isBare(route: Any?): Boolean = route in bare || route is Invite
    }
}
