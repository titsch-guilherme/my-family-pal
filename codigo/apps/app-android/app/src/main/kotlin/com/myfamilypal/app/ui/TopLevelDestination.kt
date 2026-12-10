package com.myfamilypal.app.ui

import androidx.annotation.StringRes
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Face
import androidx.compose.material.icons.filled.Favorite
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.Menu
import androidx.compose.material.icons.filled.Person
import androidx.compose.ui.graphics.vector.ImageVector
import com.myfamilypal.app.R
import com.myfamilypal.core.designsystem.components.MfpModule
import com.myfamilypal.core.navigation.MfpRoute

/** Destinos da barra/rail/gaveta. Ícones provisórios (Lucide entra com ADR-0029). */
enum class TopLevelDestination(
    val route: MfpRoute,
    @StringRes val label: Int,
    val icon: ImageVector,
    /** Par de cores da pílula ativa (TabBar aprovada); Início e Família não têm módulo. */
    val module: MfpModule? = null,
) {
    Home(MfpRoute.Home, R.string.nav_home, Icons.Filled.Home),
    Menu(MfpRoute.Menu, R.string.nav_menu, Icons.Filled.Menu, MfpModule.Alimentacao),
    Workouts(MfpRoute.Workouts, R.string.nav_workouts, Icons.Filled.Favorite, MfpModule.Saude),
    Assistant(MfpRoute.Assistant, R.string.nav_assistant, Icons.Filled.Face, MfpModule.Assistente),
    Family(MfpRoute.Family, R.string.nav_family, Icons.Filled.Person),
}
