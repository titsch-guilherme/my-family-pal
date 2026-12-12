package com.myfamilypal.app.ui

import androidx.annotation.StringRes
import androidx.compose.ui.graphics.vector.ImageVector
import com.myfamilypal.app.R
import com.myfamilypal.core.designsystem.components.MfpModule
import com.myfamilypal.core.designsystem.components.MfpNavGlyphs
import com.myfamilypal.core.designsystem.components.mfpStrokeIcon
import com.myfamilypal.core.navigation.MfpDestination
import com.myfamilypal.core.navigation.MfpRoute

/** Aparência de cada destino: rótulo, ícone de traço do protótipo aprovado (TabBar e NavigationRail) e par do módulo. */
enum class TopLevelDestination(
    val destination: MfpDestination,
    @StringRes val label: Int,
    private val path: String,
    /** Par de cores da pílula ativa (TabBar aprovada); Início e Família não têm módulo. */
    val module: MfpModule? = null,
) {
    Home(MfpDestination.Home, R.string.nav_home, MfpNavGlyphs.HOME),
    Nutrition(MfpDestination.Nutrition, R.string.nav_menu, MfpNavGlyphs.FOOD, MfpModule.Alimentacao),
    Health(MfpDestination.Health, R.string.nav_workouts, MfpNavGlyphs.HEALTH, MfpModule.Saude),
    Assistant(MfpDestination.Assistant, R.string.nav_assistant, MfpNavGlyphs.ASSISTANT, MfpModule.Assistente),
    Family(MfpDestination.Family, R.string.nav_family, MfpNavGlyphs.FAMILY),
    ;

    val icon: ImageVector by lazy { mfpStrokeIcon(name, path, 1.8f) }
    val selectedIcon: ImageVector by lazy { mfpStrokeIcon("$name-on", path, 2.4f) }

    companion object {
        fun of(destination: MfpDestination): TopLevelDestination = entries.first { it.destination == destination }

        /** Rótulo de uma seção (Treinos · Objetivos · Medidas; Cardápio · Receitas · Alimentos). */
        @StringRes
        fun sectionLabel(route: MfpRoute): Int = when (route) {
            MfpRoute.Menu -> R.string.nav_menu_section
            MfpRoute.Recipes -> R.string.nav_recipes
            MfpRoute.Foods -> R.string.nav_foods
            MfpRoute.Workouts -> R.string.nav_workouts_section
            MfpRoute.Goals -> R.string.nav_goals
            else -> R.string.nav_measurements
        }
    }
}

/** Chave do item "Mais" na barra e no rail. */
object MoreKey
