package com.myfamilypal.core.designsystem.components

import androidx.compose.material3.VerticalDivider
import androidx.compose.foundation.layout.plus
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.layout.systemBars
import androidx.compose.foundation.layout.only
import androidx.compose.foundation.layout.WindowInsetsSides
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.imePadding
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
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.NavigationDrawerItem
import androidx.compose.material3.PermanentDrawerSheet
import androidx.compose.material3.NavigationRailItemDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.adaptive.navigationsuite.NavigationSuiteDefaults
import androidx.compose.material3.adaptive.navigationsuite.NavigationSuiteItemColors
import androidx.compose.material3.adaptive.navigationsuite.NavigationSuiteScaffold
import androidx.compose.material3.adaptive.navigationsuite.NavigationSuiteScaffoldLayout
import androidx.compose.material3.adaptive.navigationsuite.NavigationSuiteType
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.movableContentOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.layout.Layout
import androidx.compose.ui.unit.Constraints
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalWindowInfo
import androidx.compose.ui.platform.testTag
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

/** A section row of the drawer (`mfp-nav-rail__section`, RF-APP-NAV-007): "Treinos" under Saúde. */
data class MfpNavSection(val key: Any, val label: String, val current: Boolean)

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

/** Tags de teste das formas da navegação (RF-APP-NAV-002); a gaveta é a que não tem barra nem rail. */
object MfpNavTags {
    const val TAB_BAR = "mfp-tab-bar"
    const val RAIL = "mfp-nav-rail"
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
    /** Gaveta (`large`/`xlarge`): todos os destinos, sem "Mais" (APP-P-08). Barra e rail usam [destinations]. */
    drawerDestinations: List<MfpNavDestination> = destinations,
    /** Destino selecionado na gaveta (o "Mais" não existe nela). */
    drawerSelected: Any? = selected,
    /** Seções do destino selecionado, em linhas abaixo dele na gaveta (RF-APP-NAV-007). */
    drawerSections: List<MfpNavSection> = emptyList(),
    onSelectSection: (MfpNavSection) -> Unit = {},
    content: @Composable () -> Unit,
) {
    val c = MfpTheme.colors
    // The branches below place the content in different slots. Movable content keeps the screen (and what it
    // remembers, like an open dialog) when the form changes: the keyboard opening hides the TabBar.
    val latestContent by rememberUpdatedState(content)
    // RN-APP-TELA-002: the screen ends at the keyboard, so its ActionDock goes up with it. Not while the TabBar shows
    // (the keyboard is closing behind it); as `showTabBar` goes away with the keyboard, the modifier changes, not the tree.
    val barBelow = rememberUpdatedState(visible && showTabBar && mfpCompactWindow())
    val screen = remember {
        movableContentOf {
            Box(Modifier.fillMaxSize().then(if (barBelow.value) Modifier else Modifier.imePadding()), propagateMinConstraints = true) { latestContent() }
        }
    }
    // Item colors are read in composition here: the `navigationSuiteItems` builder is not composable.
    val colorsByModule = listOf<MfpModule?>(null, *MfpModule.entries.toTypedArray()).associateWith { itemColors(it) }
    // ADR-0028 / RN-APP-NAV-003: barra < 600, rail 600–1199, gaveta permanente ≥ 1200 (pela largura da janela).
    val windowWidth = with(LocalDensity.current) { LocalWindowInfo.current.containerSize.width.toDp() }
    // Só a largura decide (RF-APP-NAV-002 C02/C04): celular em paisagem, com altura compact, também usa o rail.
    val adaptive = when {
        windowWidth >= 1200.dp -> NavigationSuiteType.NavigationDrawer
        windowWidth >= 600.dp -> NavigationSuiteType.NavigationRail
        else -> NavigationSuiteType.NavigationBar
    }
    // The TabBar shows only at the main destinations (detail screens take the whole height); the rail stays.
    val layoutType = if (!visible || (adaptive == NavigationSuiteType.NavigationBar && !showTabBar)) NavigationSuiteType.None else adaptive
    // Large without section rows keeps Material's drawer below. Every other form goes through ONE layout call, so
    // the screen never moves to another parent when only the navigation changes: moving it (movable content) while
    // the keyboard opened on a root screen with a search field hid the TabBar crashed with "LayoutNode should be
    // attached to an owner" (the screens measure through Scaffold and BoxWithConstraints, subcompositions).
    val suite: (@Composable () -> Unit)? = when {
        layoutType == NavigationSuiteType.NavigationBar -> {
            // Compact: the approved TabBar (52 dp items, 56 x 30 pill, 12 sp labels) instead of Material's 80 dp bar.
            { MfpTabBar(destinations, selected, onSelect) }
        }
        layoutType == NavigationSuiteType.NavigationDrawer && drawerSections.isNotEmpty() -> {
            // Large: the drawer with the section rows of the current destination (mfp-nav-rail__section).
            { MfpNavDrawer(drawerDestinations, drawerSelected, onSelect, drawerSections, onSelectSection, colorsByModule) }
        }
        // Medium and expanded: the approved rail (mfp-nav-rail) instead of Material's.
        layoutType == NavigationSuiteType.NavigationRail -> { { MfpNavRail(destinations, selected, onSelect) } }
        // No navigation (entry flows, detail screens and the open keyboard on the phone).
        layoutType == NavigationSuiteType.None -> { {} }
        else -> null
    }
    if (suite != null) {
        NavigationSuiteScaffoldLayout(
            navigationSuite = suite,
            layoutType = layoutType,
            content = { Box(modifier.fillMaxSize().background(c.bgApp)) { screen() } },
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
            val drawer = layoutType == NavigationSuiteType.NavigationDrawer
            (if (drawer) drawerDestinations else destinations).forEach { d ->
                val active = d.key == (if (drawer) drawerSelected else selected)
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
        content = screen,
    )
}

/**
 * TabBar (mfp-tab-bar): `bg-surface` with a 1 dp top line, padding 6/4 plus the system bar, items of 52 dp with the
 * icon in a 56 x 30 pill (module pair when active, `bg-subtle` for Início and Família), label 12 sp (700 when active).
 */
@Composable
fun MfpTabBar(destinations: List<MfpNavDestination>, selected: Any?, onSelect: (MfpNavDestination) -> Unit, modifier: Modifier = Modifier) {
    val c = MfpTheme.colors
    Column(modifier.fillMaxWidth().background(c.bgSurface).testTag(MfpNavTags.TAB_BAR)) {
        HorizontalDivider(color = c.borderDefault)
        Row(
            Modifier.fillMaxWidth().selectableGroup().navigationBarsPadding().padding(start = 4.dp, end = 4.dp, top = 6.dp, bottom = 6.dp),
        ) {
            destinations.forEach { d -> NavItem(d, d.key == selected, onSelect, Modifier.weight(1f).heightIn(min = 52.dp)) }
        }
    }
}

/**
 * NavigationRail (mfp-nav-rail): 80 dp of `bg-surface` with a 1 dp line on the right, padding 12 plus the system bars,
 * items of 60 dp 4 apart, each with the icon in a 56 x 30 pill (module pair when active) and the label 12 sp below.
 */
@Composable
fun MfpNavRail(destinations: List<MfpNavDestination>, selected: Any?, onSelect: (MfpNavDestination) -> Unit, modifier: Modifier = Modifier) {
    val c = MfpTheme.colors
    Row(modifier.fillMaxHeight().background(c.bgSurface).testTag(MfpNavTags.RAIL)) {
        Column(
            Modifier
                .width(79.dp)
                .fillMaxHeight()
                .selectableGroup()
                .windowInsetsPadding(WindowInsets.systemBars.only(WindowInsetsSides.Vertical + WindowInsetsSides.Start))
                .padding(vertical = 12.dp),
            verticalArrangement = Arrangement.spacedBy(4.dp),
        ) {
            destinations.forEach { d -> NavItem(d, d.key == selected, onSelect, Modifier.fillMaxWidth().heightIn(min = 60.dp)) }
        }
        VerticalDivider(color = c.borderDefault)
    }
}

/** One TabBar or rail item: 56 x 30 pill with the icon (and badge), 3 dp, label 12/14.4 (700 when active). */
@Composable
private fun NavItem(d: MfpNavDestination, active: Boolean, onSelect: (MfpNavDestination) -> Unit, modifier: Modifier) {
    val c = MfpTheme.colors
    val (pill, iconOn) = if (d.module != null) moduleColors(d.module) else c.bgSubtle to c.textPrimary
    Column(
        modifier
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

/**
 * SegmentedControl, variante navegação (mfp-segmented): seções de um destino no topo da tela raiz (RN-APP-NAV-008).
 * Trilha `bg-subtle` em pílula com 4 dp de respiro; segmento de 40 dp (alvo de 48 dp), 14 sp 500; o selecionado em
 * `action-secondary-bg/-fg`, 700. O leitor de tela ouve o nome do seletor e "selecionado" no atual.
 */
@Composable
fun MfpSectionNav(label: String, sections: List<Pair<String, Boolean>>, onSelect: (Int) -> Unit, modifier: Modifier = Modifier) {
    val c = MfpTheme.colors
    Layout(
        content = {
            sections.forEachIndexed { index, (text, selected) ->
                Box(
                    Modifier
                        .heightIn(min = 40.dp)
                        .clip(CircleShape)
                        .background(if (selected) c.actionSecondaryBg else Color.Transparent)
                        .selectable(selected = selected, onClick = { onSelect(index) }, role = Role.Tab)
                        .padding(horizontal = 8.dp),
                    contentAlignment = Alignment.Center,
                ) {
                    Text(
                        text,
                        color = if (selected) c.actionSecondaryFg else c.textSecondary,
                        fontSize = 14.sp,
                        lineHeight = 16.8.sp,
                        fontWeight = if (selected) FontWeight.Bold else FontWeight.Medium,
                        maxLines = 1,
                    )
                }
            }
        },
        modifier = modifier
            .fillMaxWidth()
            .background(c.bgSubtle, CircleShape)
            .padding(4.dp)
            .semantics { contentDescription = label }
            .selectableGroup(),
    ) { measurables, constraints ->
        val gap = 4.dp.roundToPx()
        val widths = segmentWidths(measurables.map { it.maxIntrinsicWidth(Constraints.Infinity) }, constraints.maxWidth - gap * (measurables.size - 1).coerceAtLeast(0))
        val placeables = measurables.mapIndexed { i, m -> m.measure(Constraints.fixedWidth(widths[i])) }
        val height = placeables.maxOfOrNull { it.height } ?: 0
        layout(constraints.maxWidth, height) {
            var x = 0
            placeables.forEach { p ->
                p.placeRelative(x, (height - p.height) / 2)
                x += p.width + gap
            }
        }
    }
}

/**
 * Widths of the segments as the CSS `flex: 1` of `.mfp-segmented__item` gives them: equal shares of [available], but
 * never narrower than the label ([mins], min-content). Labels that need more keep their width and the others share
 * what is left; when even the minimums do not fit, they shrink in proportion.
 */
internal fun segmentWidths(mins: List<Int>, available: Int): IntArray {
    val n = mins.size
    val widths = IntArray(n)
    if (n == 0) return widths
    val total = mins.sum()
    if (total >= available) {
        mins.forEachIndexed { i, m -> widths[i] = (m.toLong() * available / total.coerceAtLeast(1)).toInt() }
        return widths
    }
    var free = available
    val rest = (0 until n).toMutableList()
    while (rest.isNotEmpty()) {
        val share = free / rest.size
        val wide = rest.filter { mins[it] > share }
        if (wide.isEmpty()) {
            rest.forEachIndexed { k, i -> widths[i] = share + if (k < free - share * rest.size) 1 else 0 }
            break
        }
        wide.forEach { widths[it] = mins[it]; free -= mins[it] }
        rest -= wide.toSet()
    }
    return widths
}

/**
 * The permanent drawer (`mfp-nav-rail--expanded`) with section rows: Material's drawer items, and under the selected
 * one its sections, 48 dp high, 52 dp indent, 14 sp 500 secondary; the current one primary and 700.
 */
@Composable
private fun MfpNavDrawer(
    destinations: List<MfpNavDestination>,
    selected: Any?,
    onSelect: (MfpNavDestination) -> Unit,
    sections: List<MfpNavSection>,
    onSelectSection: (MfpNavSection) -> Unit,
    colorsByModule: Map<MfpModule?, NavigationSuiteItemColors>,
) {
    val c = MfpTheme.colors
    PermanentDrawerSheet(drawerContainerColor = c.bgSurface) {
        Column(
            Modifier
                .fillMaxHeight()
                .verticalScroll(rememberScrollState())
                .windowInsetsPadding(WindowInsets.systemBars.only(WindowInsetsSides.Vertical + WindowInsetsSides.Start))
                .padding(12.dp),
            verticalArrangement = Arrangement.spacedBy(4.dp),
        ) {
            destinations.forEach { d ->
                val active = d.key == selected
                NavigationDrawerItem(
                    label = { Text(d.label, fontWeight = if (active) FontWeight.Bold else FontWeight.Medium) },
                    selected = active,
                    onClick = { onSelect(d) },
                    icon = { Icon(if (active) d.selectedIcon else d.icon, contentDescription = null) },
                    badge = d.badge?.let { count -> { Badge(containerColor = c.dangerFg, contentColor = c.bgSurface) { Text("$count") } } },
                    colors = colorsByModule.getValue(d.module).navigationDrawerItemColors,
                )
                if (active) sections.forEach { section ->
                    Box(
                        Modifier
                            .fillMaxWidth()
                            .heightIn(min = 48.dp)
                            .clip(CircleShape)
                            .selectable(selected = section.current, onClick = { onSelectSection(section) }, role = Role.Tab)
                            .padding(start = 52.dp, end = 16.dp),
                        contentAlignment = Alignment.CenterStart,
                    ) {
                        Text(
                            section.label,
                            color = if (section.current) c.textPrimary else c.textSecondary,
                            fontSize = 14.sp,
                            lineHeight = 16.8.sp,
                            fontWeight = if (section.current) FontWeight.Bold else FontWeight.Medium,
                        )
                    }
                }
            }
        }
    }
}
