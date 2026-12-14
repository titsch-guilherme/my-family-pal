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

    /** Sobre o app (RF-IDF-SOBRE-*): telas internas de Família, sem a barra no celular (RF-APP-NAV-005). */
    @Serializable data object FamilyAbout : MfpRoute
    @Serializable data object FamilyAboutFaq : MfpRoute
    @Serializable data object FamilyAboutLicenses : MfpRoute
    @Serializable data class FamilyAboutLicense(val licenseId: String) : MfpRoute
    @Serializable data object Foods : MfpRoute
    @Serializable data object Recipes : MfpRoute
    @Serializable data object Menu : MfpRoute
    @Serializable data object Workouts : MfpRoute
    @Serializable data object Goals : MfpRoute

    /** Medidas, seção de Saúde (Treinos · Objetivos · Medidas, RN-APP-NAV-008). */
    @Serializable data object Measurements : MfpRoute

    /**
     * Telas de detalhe de Saúde (módulo 03). `memberId` nulo = o próprio membro; com o id de um dependente ou de outro
     * adulto, a tela é a daquele membro (RN-SAU-TREINO-002). `mode` da biblioteca: `browse`, `pick` (escolher para um
     * treino) ou `swap` (trocar um exercício do treino), com o treino e o exercício de origem; `plan` (o primeiro treino
     * de um plano novo, com o nome e o modelo do diálogo "Criar plano").
     */
    @Serializable data class ExerciseLibrary(
        val mode: String = "browse",
        val workoutId: String? = null,
        val workoutExerciseId: String? = null,
        val memberId: String? = null,
        val planName: String? = null,
        val planWeekly: Boolean = false,
    ) : MfpRoute
    @Serializable data class ExerciseDetail(val exerciseId: String, val memberId: String? = null) : MfpRoute
    @Serializable data class ExerciseHistory(val exerciseId: String, val memberId: String? = null) : MfpRoute
    @Serializable data class ExerciseCreate(val name: String? = null, val copyOf: String? = null, val workoutId: String? = null) : MfpRoute

    /** Editar treino (RF-SAU-TREINO-004/-005): nome, exercícios e excluir. */
    @Serializable data class WorkoutEdit(val workoutId: String) : MfpRoute

    /** Execução guiada (RF-SAU-EXECUCAO-*): `workoutId` nulo = treino livre ou a sessão aberta. */
    @Serializable data class WorkoutSession(val workoutId: String? = null, val memberId: String? = null, val free: Boolean = false) : MfpRoute
    @Serializable data class WorkoutSummary(val sessionId: String) : MfpRoute

    /** Objetivos e medidas de outro membro, criar objetivo, andamento e avaliação corporal (RF-SAU-OBJETIVO-*, -PROGRESSO-*). */
    @Serializable data class MemberGoals(val memberId: String) : MfpRoute
    @Serializable data class GoalDetail(val goalId: String, val memberId: String? = null) : MfpRoute
    @Serializable data class MeasureDetail(val measureId: String, val memberId: String? = null) : MfpRoute
    @Serializable data class BodyAssessment(val memberId: String? = null) : MfpRoute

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
