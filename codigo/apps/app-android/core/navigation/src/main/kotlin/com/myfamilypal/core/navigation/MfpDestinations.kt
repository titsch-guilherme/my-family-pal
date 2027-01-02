package com.myfamilypal.core.navigation

import androidx.navigation3.runtime.NavKey

/**
 * Destinos da navegação principal (01-requisitos-funcionais/00-compartilhado, navegacao-principal, RF-APP-NAV-*).
 * Mesmas regras do `web-app` (`@mfp/web-navigation`, destinations.ts): ordem padrão e do membro, barra com "Mais",
 * destino dono de uma rota e seções.
 */
enum class MfpDestination {
    Home,
    Nutrition,
    Health,
    Assistant,
    Family,
    ;

    /** Seções, na ordem do seletor (vazio: o destino é uma tela só). APP-P-03 para Alimentação; Diário primeiro (DEC-526). */
    val sections: List<MfpRoute>
        get() = when (this) {
            Nutrition -> listOf(MfpRoute.Diary(), MfpRoute.Menu, MfpRoute.Recipes(), MfpRoute.Foods)
            Health -> listOf(MfpRoute.Workouts, MfpRoute.Goals, MfpRoute.Measurements)
            else -> emptyList()
        }

    /** Tela raiz: a primeira seção, quando há seções (RN-APP-NAV-010). */
    val root: MfpRoute
        get() = when (this) {
            Home -> MfpRoute.Home
            Nutrition -> MfpRoute.Diary()
            Health -> MfpRoute.Workouts
            Assistant -> MfpRoute.Assistant
            Family -> MfpRoute.Family
        }

    companion object {
        /** Ordem padrão (RN-APP-NAV-001); módulo novo entra no fim, na ordem de lançamento. */
        val defaultOrder: List<MfpDestination> = entries.toList()

        /** O Início fica fixo na primeira posição (APP-P-07). */
        val fixedFirst = Home

        /** A barra mostra no máximo cinco itens (RN-APP-NAV-002). */
        const val MAX_BAR_ITEMS = 5

        /** Destino dono de uma rota; `null` nos fluxos de entrada e no convite. Perfil, conta e preferências ficam em Família (APP-P-06). */
        fun of(route: NavKey?): MfpDestination? = when (route) {
            MfpRoute.Home -> Home
            MfpRoute.Menu, is MfpRoute.MenuWeek, is MfpRoute.MenuMeal, is MfpRoute.MenuFoodSearch, MfpRoute.MenuToday, is MfpRoute.MenuPlan, MfpRoute.ShoppingList, is MfpRoute.Recipes, is MfpRoute.RecipeDetail, is MfpRoute.AppRecipeDetail, MfpRoute.RecipeCreate, is MfpRoute.RecipeEdit, MfpRoute.Foods, MfpRoute.FoodCreate, MfpRoute.FoodCreateForRecipe, is MfpRoute.FoodCreateWithCode, MfpRoute.FoodBarcode, is MfpRoute.IngredientBarcode, is MfpRoute.FoodDetail, is MfpRoute.FoodEdit, is MfpRoute.FoodMeasures, is MfpRoute.FoodAllergens, is MfpRoute.FoodMenuMeals,
            is MfpRoute.Diary, is MfpRoute.DiaryAdd, is MfpRoute.DiaryMeal, is MfpRoute.DiaryNutrients, is MfpRoute.DiaryEntryEdit, is MfpRoute.MacroTargets, is MfpRoute.MacroTargetsEdit,
            is MfpRoute.MacroTargetsSuggest, is MfpRoute.MacroTargetsHistory, is MfpRoute.MacroTargetsDaily, is MfpRoute.Restrictions, is MfpRoute.RestrictionsDiet, is MfpRoute.RestrictionsAllergies -> Nutrition
            MfpRoute.Workouts, MfpRoute.Goals, MfpRoute.GoalCreate, MfpRoute.Measurements, is MfpRoute.ExerciseLibrary, is MfpRoute.ExerciseDetail,
            is MfpRoute.ExerciseHistory, is MfpRoute.ExerciseCreate, is MfpRoute.WorkoutPlans, is MfpRoute.WorkoutEdit, is MfpRoute.WorkoutSession, is MfpRoute.WorkoutSummary, is MfpRoute.SavedWorkoutSummary,
            is MfpRoute.MemberGoals, is MfpRoute.GoalDetail, is MfpRoute.MeasureDetail, is MfpRoute.BodyAssessment -> Health
            MfpRoute.Assistant, MfpRoute.AssistantBarcode, MfpRoute.AssistantConversations, MfpRoute.AssistantActions, MfpRoute.AssistantMcp -> Assistant
            MfpRoute.Family, MfpRoute.FamilyAdd, is MfpRoute.FamilyMember, MfpRoute.Account, MfpRoute.NavigationSettings, MfpRoute.FamilyPreferences,
            MfpRoute.FamilyAbout, MfpRoute.FamilyAboutFaq, MfpRoute.FamilyAboutLicenses, is MfpRoute.FamilyAboutLicense -> Family
            else -> null
        }

        /** Tela raiz de um destino ou de uma das suas seções (a barra aparece; o voltar segue RN-APP-NAV-011). */
        fun isRoot(route: NavKey?): Boolean = entries.any { it.root == route || sectionOf(route) in it.sections }

        /**
         * The section a route opens: Receitas with a meal group (the menu guide's "Adicionar") is still the Receitas section,
         * the diary of another member or day ("Ver diário") is still the Diário section (DIV-1628), so is the menu of another week, and Objetivos with the
         * creation open is still Objetivos.
         */
        fun sectionOf(route: NavKey?): NavKey? = when (route) {
            is MfpRoute.Recipes -> MfpRoute.Recipes()
            is MfpRoute.Diary -> MfpRoute.Diary()
            is MfpRoute.MenuWeek -> MfpRoute.Menu
            MfpRoute.GoalCreate -> MfpRoute.Goals
            else -> route
        }

        /**
         * Ordem do membro, válida contra os destinos lançados: tira nomes desconhecidos ou repetidos, põe o Início em
         * primeiro e acrescenta no fim, na ordem padrão, os destinos que a ordem salva não conhecia.
         */
        fun normalize(saved: List<String>?, available: List<MfpDestination> = defaultOrder): List<MfpDestination> {
            val seen = LinkedHashSet<MfpDestination>()
            saved.orEmpty().forEach { name ->
                val d = available.firstOrNull { it.name == name }
                if (d != null && d != fixedFirst) seen += d
            }
            available.forEach { if (it != fixedFirst) seen += it }
            return if (fixedFirst in available) listOf(fixedFirst) + seen else seen.toList()
        }

        /** Move uma posição (alternativa ao arrastar); o Início não sai do primeiro lugar. */
        fun move(order: List<MfpDestination>, d: MfpDestination, delta: Int): List<MfpDestination> {
            val from = order.indexOf(d)
            val to = from + delta
            if (from < 0 || d == fixedFirst || to !in order.indices || order[to] == fixedFirst) return order
            return order.toMutableList().apply { removeAt(from); add(to, d) }
        }

        /** RN-APP-NAV-002: até cinco itens mostram todos; com mais, os quatro primeiros e "Mais". A gaveta lista todos. */
        /** RF-APP-NAV-010 C05: destino aberto pelo "Mais" marca o "Mais" como atual na barra (`null` = "Mais"). */
        fun <T> barCurrent(current: T, ordered: List<T>, max: Int = MAX_BAR_ITEMS): T? = if (current in arrange(ordered, max).more) null else current

        fun <T> arrange(ordered: List<T>, max: Int = MAX_BAR_ITEMS): Arranged<T> =
            if (ordered.size <= max) Arranged(ordered, emptyList(), ordered) else Arranged(ordered.take(max - 1), ordered.drop(max - 1), ordered)
    }
}

data class Arranged<T>(val bar: List<T>, val more: List<T>, val drawer: List<T>)
