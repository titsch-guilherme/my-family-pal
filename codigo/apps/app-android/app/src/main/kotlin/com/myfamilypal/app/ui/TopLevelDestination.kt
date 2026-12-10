package com.myfamilypal.app.ui

import androidx.annotation.StringRes
import androidx.compose.ui.graphics.vector.ImageVector
import com.myfamilypal.app.R
import com.myfamilypal.core.designsystem.components.MfpModule
import com.myfamilypal.core.designsystem.components.MfpNavGlyphs
import com.myfamilypal.core.designsystem.components.mfpStrokeIcon
import com.myfamilypal.core.navigation.MfpRoute

/** Destinos da barra/rail/gaveta, com os ícones de traço do protótipo aprovado (TabBar e NavigationRail). */
enum class TopLevelDestination(
    val route: MfpRoute,
    @StringRes val label: Int,
    private val path: String,
    /** Par de cores da pílula ativa (TabBar aprovada); Início e Família não têm módulo. */
    val module: MfpModule? = null,
) {
    Home(MfpRoute.Home, R.string.nav_home, MfpNavGlyphs.HOME),
    Menu(MfpRoute.Menu, R.string.nav_menu, MfpNavGlyphs.FOOD, MfpModule.Alimentacao),
    Workouts(MfpRoute.Workouts, R.string.nav_workouts, MfpNavGlyphs.HEALTH, MfpModule.Saude),
    Assistant(MfpRoute.Assistant, R.string.nav_assistant, MfpNavGlyphs.ASSISTANT, MfpModule.Assistente),
    Family(MfpRoute.Family, R.string.nav_family, MfpNavGlyphs.FAMILY),
    ;

    val icon: ImageVector by lazy { mfpStrokeIcon(name, path, 1.8f) }
    val selectedIcon: ImageVector by lazy { mfpStrokeIcon("$name-on", path, 2.4f) }
}
