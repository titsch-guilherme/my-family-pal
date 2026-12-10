package com.myfamilypal.core.designsystem.components

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Badge
import androidx.compose.material3.HorizontalDivider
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
import androidx.compose.material3.adaptive.navigationsuite.NavigationSuiteScaffoldLayout
import androidx.compose.material3.adaptive.navigationsuite.NavigationSuiteType
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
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
    /** Glyph of the active item (the approved TabBar draws it with a 2.4 stroke instead of 1.8). */
    val selectedIcon: ImageVector = icon,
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
 * sobre `bg-surface`. Rótulos sempre visíveis, 700 no ativo. `visible = false` esconde a navegação (fluxos de entrada);
 * `showTabBar = false` esconde só a TabBar (telas de detalhe no celular).
 */
@Composable
fun MfpNavigationSuite(
    destinations: List<MfpNavDestination>,
    selected: Any?,
    onSelect: (MfpNavDestination) -> Unit,
    modifier: Modifier = Modifier,
    visible: Boolean = true,
    showTabBar: Boolean = true,
    content: @Composable () -> Unit,
) {
    val c = MfpTheme.colors
    // Item colors are read in composition here: the `navigationSuiteItems` builder is not composable.
    val colorsByModule = listOf<MfpModule?>(null, *MfpModule.entries.toTypedArray()).associateWith { itemColors(it) }
    val adaptive = NavigationSuiteScaffoldDefaults.calculateFromAdaptiveInfo(currentWindowAdaptiveInfo())
    // The TabBar shows only at the main destinations (detail screens take the whole height); the rail stays.
    val layoutType = if (!visible || (adaptive == NavigationSuiteType.NavigationBar && !showTabBar)) NavigationSuiteType.None else adaptive
    if (layoutType == NavigationSuiteType.NavigationBar) {
        // Compact: the approved TabBar (52 dp items, 56 x 30 pill, 12 sp labels) instead of Material's 80 dp bar.
        NavigationSuiteScaffoldLayout(
            navigationSuite = { MfpTabBar(destinations, selected, onSelect) },
            layoutType = layoutType,
            content = { Box(modifier.fillMaxSize().background(c.bgApp)) { content() } },
        )
        return
    }
    NavigationSuiteScaffold(
        modifier = modifier,
        layoutType = layoutType,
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
                    icon = { Icon(if (active) d.selectedIcon else d.icon, contentDescription = null) },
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

/**
 * TabBar (mfp-tab-bar): `bg-surface` with a 1 dp top line, padding 6/4 plus the system bar, items of 52 dp with the
 * icon in a 56 x 30 pill (module pair when active, `bg-subtle` for Início and Família), label 12 sp (700 when active).
 */
@Composable
fun MfpTabBar(destinations: List<MfpNavDestination>, selected: Any?, onSelect: (MfpNavDestination) -> Unit, modifier: Modifier = Modifier) {
    val c = MfpTheme.colors
    Column(modifier.fillMaxWidth().background(c.bgSurface)) {
        HorizontalDivider(color = c.borderDefault)
        Row(
            Modifier.fillMaxWidth().selectableGroup().navigationBarsPadding().padding(start = 4.dp, end = 4.dp, top = 6.dp, bottom = 6.dp),
        ) {
            destinations.forEach { d ->
                val active = d.key == selected
                val (pill, iconOn) = if (d.module != null) moduleColors(d.module) else c.bgSubtle to c.textPrimary
                Column(
                    Modifier
                        .weight(1f)
                        .heightIn(min = 52.dp)
                        .clip(RoundedCornerShape(12.dp))
                        .selectable(selected = active, onClick = { onSelect(d) }, role = Role.Tab)
                        .padding(horizontal = 2.dp, vertical = 4.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(3.dp, Alignment.CenterVertically),
                ) {
                    Box(
                        Modifier.size(width = 56.dp, height = 30.dp).background(if (active) pill else Color.Transparent, CircleShape),
                        contentAlignment = Alignment.Center,
                    ) {
                        Icon(if (active) d.selectedIcon else d.icon, contentDescription = null, tint = if (active) iconOn else c.textSecondary, modifier = Modifier.size(24.dp))
                        if (d.badge != null) {
                            Badge(
                                containerColor = c.dangerFg,
                                contentColor = c.bgSurface,
                                modifier = Modifier.align(Alignment.TopEnd).semantics { d.badgeLabel?.let { contentDescription = it } },
                            ) { Text("${d.badge}") }
                        }
                    }
                    Text(
                        d.label,
                        color = if (active) c.textPrimary else c.textSecondary,
                        fontSize = 12.sp,
                        lineHeight = 14.4.sp,
                        fontWeight = if (active) FontWeight.Bold else FontWeight.Medium,
                        maxLines = 1,
                    )
                }
            }
        }
    }
}
