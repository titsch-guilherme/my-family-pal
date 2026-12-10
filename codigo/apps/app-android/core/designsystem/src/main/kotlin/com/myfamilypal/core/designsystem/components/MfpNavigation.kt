package com.myfamilypal.core.designsystem.components

import androidx.compose.material3.Badge
import androidx.compose.material3.Icon
import androidx.compose.material3.NavigationBarItemDefaults
import androidx.compose.material3.NavigationDrawerItemDefaults
import androidx.compose.material3.NavigationRailItemDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.adaptive.currentWindowAdaptiveInfo
import androidx.compose.material3.adaptive.navigationsuite.NavigationSuiteDefaults
import androidx.compose.material3.adaptive.navigationsuite.NavigationSuiteItemColors
import androidx.compose.material3.adaptive.navigationsuite.NavigationSuiteScaffold
import androidx.compose.material3.adaptive.navigationsuite.NavigationSuiteScaffoldDefaults
import androidx.compose.material3.adaptive.navigationsuite.NavigationSuiteType
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import com.myfamilypal.core.designsystem.theme.MfpTheme

// TabBar e NavigationRail (05-design/design-system/componentes/3-aprovado): a troca barra → rail → gaveta é do
// NavigationSuiteScaffold, pela classe de largura da janela.

/**
 * Um destino da navegação principal. `module` pinta a pílula do ícone ativo com o par do módulo (Início e Família não
 * têm módulo: `bg-subtle`). `badge` só para algo que exige ação e é falha (ex.: convite que falhou), com `badgeLabel`
 * dito pelo leitor de tela.
 */
data class MfpNavDestination(
    val key: Any,
    val label: String,
    val icon: ImageVector,
    val module: MfpModule? = null,
    val badge: Int? = null,
    val badgeLabel: String? = null,
)

@Composable
private fun itemColors(module: MfpModule?): NavigationSuiteItemColors {
    val c = MfpTheme.colors
    val (pill, iconOn) = if (module != null) moduleColors(module) else c.bgSubtle to c.textPrimary
    return NavigationSuiteDefaults.itemColors(
        navigationBarItemColors = NavigationBarItemDefaults.colors(
            indicatorColor = pill,
            selectedIconColor = iconOn,
            selectedTextColor = c.textPrimary,
            unselectedIconColor = c.textSecondary,
            unselectedTextColor = c.textSecondary,
        ),
        navigationRailItemColors = NavigationRailItemDefaults.colors(
            indicatorColor = pill,
            selectedIconColor = iconOn,
            selectedTextColor = c.textPrimary,
            unselectedIconColor = c.textSecondary,
            unselectedTextColor = c.textSecondary,
        ),
        navigationDrawerItemColors = NavigationDrawerItemDefaults.colors(
            selectedContainerColor = pill,
            selectedIconColor = iconOn,
            selectedTextColor = c.textPrimary,
            unselectedIconColor = c.textSecondary,
            unselectedTextColor = c.textSecondary,
        ),
    )
}

/**
 * Navegação principal adaptativa: TabBar (`compact`), NavigationRail (`medium`/`expanded`) e rail expandido (`large`+),
 * sobre `bg-surface`. Rótulos sempre visíveis, 700 no ativo. `visible = false` esconde a navegação (fluxos de entrada).
 */
@Composable
fun MfpNavigationSuite(
    destinations: List<MfpNavDestination>,
    selected: Any?,
    onSelect: (MfpNavDestination) -> Unit,
    modifier: Modifier = Modifier,
    visible: Boolean = true,
    content: @Composable () -> Unit,
) {
    val c = MfpTheme.colors
    // Item colors are read in composition here: the `navigationSuiteItems` builder is not composable.
    val colorsByModule = listOf<MfpModule?>(null, *MfpModule.entries.toTypedArray()).associateWith { itemColors(it) }
    NavigationSuiteScaffold(
        modifier = modifier,
        layoutType = if (!visible) NavigationSuiteType.None else NavigationSuiteScaffoldDefaults.calculateFromAdaptiveInfo(currentWindowAdaptiveInfo()),
        navigationSuiteColors = NavigationSuiteDefaults.colors(
            navigationBarContainerColor = c.bgSurface,
            navigationRailContainerColor = c.bgSurface,
            navigationDrawerContainerColor = c.bgSurface,
        ),
        containerColor = c.bgApp,
        navigationSuiteItems = {
            destinations.forEach { d ->
                val active = d.key == selected
                item(
                    selected = active,
                    onClick = { onSelect(d) },
                    icon = { Icon(d.icon, contentDescription = null) },
                    label = { Text(d.label, fontWeight = if (active) FontWeight.Bold else FontWeight.Medium) },
                    badge = d.badge?.let { count ->
                        { Badge(containerColor = c.dangerFg, contentColor = c.bgSurface, modifier = Modifier.semantics { d.badgeLabel?.let { contentDescription = it } }) { Text("$count") } }
                    },
                    colors = colorsByModule.getValue(d.module),
                )
            }
        },
        content = content,
    )
}
