package com.myfamilypal.app.ui

import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalResources
import com.myfamilypal.core.designsystem.components.MfpDocks
import com.myfamilypal.core.designsystem.components.LocalMfpAboveNavigation
import com.myfamilypal.core.designsystem.components.LocalMfpDocks
import com.myfamilypal.core.designsystem.components.LocalMfpReaderReturn
import com.myfamilypal.core.designsystem.components.MfpReaderReturn
import com.myfamilypal.core.designsystem.components.mfpCompactWindow
import com.myfamilypal.core.designsystem.components.LocalMfpSheetTexts
import com.myfamilypal.core.designsystem.components.MfpSheetTexts
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.consumeWindowInsets
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.displayCutout
import androidx.compose.foundation.layout.isImeVisible
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.layout.union
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import com.myfamilypal.core.designsystem.components.MfpSnackbarVisuals
import com.myfamilypal.core.designsystem.components.MfpSnackbarHost
import kotlinx.coroutines.launch
import androidx.compose.ui.unit.dp
import androidx.compose.foundation.layout.padding
import androidx.compose.ui.Alignment
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.SnackbarResult
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.lifecycle.ViewModelStoreOwner
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.LocalViewModelStoreOwner
import androidx.lifecycle.viewmodel.navigation3.rememberViewModelStoreNavEntryDecorator
import androidx.navigation3.runtime.NavKey
import androidx.navigation3.runtime.entryProvider
import androidx.navigation3.runtime.rememberSaveableStateHolderNavEntryDecorator
import androidx.navigation3.ui.NavDisplay
import com.myfamilypal.app.R
import com.myfamilypal.core.designsystem.components.MfpNavDestination
import com.myfamilypal.core.designsystem.components.MfpNavSection
import com.myfamilypal.core.designsystem.components.MfpNavGlyphs
import com.myfamilypal.core.designsystem.components.MfpNavigationSuite
import com.myfamilypal.core.designsystem.components.mfpStrokeIcon
import com.myfamilypal.core.navigation.AboveNavigation
import com.myfamilypal.core.navigation.AppNotices
import com.myfamilypal.core.navigation.AvailableDestinations
import com.myfamilypal.core.navigation.DestinationSections
import com.myfamilypal.core.navigation.LocalAvailableDestinations
import com.myfamilypal.core.navigation.LocalDestinationReselections
import com.myfamilypal.core.navigation.LocalDestinationSections
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.LocalMfpNotice
import com.myfamilypal.core.navigation.LocalNavigationOrderStore
import com.myfamilypal.core.navigation.MfpDestination
import com.myfamilypal.core.navigation.MfpDestinationBadges
import com.myfamilypal.core.navigation.MfpNavState
import com.myfamilypal.core.navigation.MfpNavigator
import com.myfamilypal.core.navigation.MfpLaunch
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.navigation.NavEntryInstaller
import com.myfamilypal.core.navigation.NavigationOrderStore
import com.myfamilypal.core.navigation.MfpDestinationMember
import com.myfamilypal.core.navigation.onSessionChange
import kotlinx.coroutines.flow.MutableStateFlow

private val moreIcon = mfpStrokeIcon("More", MfpNavGlyphs.MORE, 1.8f)
private val moreIconOn = mfpStrokeIcon("More-on", MfpNavGlyphs.MORE, 2.4f)

/**
 * Shell do app: navegação principal adaptativa (00-compartilhado, navegacao-principal, RF-APP-NAV-*): barra no celular,
 * rail em janelas médias, gaveta em janelas largas (ADR-0028), na ordem do membro com "Mais"; uma pilha por destino
 * ([MfpNavState]) mostrada pelo `NavDisplay` (Navigation 3) com as telas que cada módulo feature registrou.
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
fun MfpApp(
    entryInstallers: Set<NavEntryInstaller>,
    /** Who is signed in, `null` with no session. */
    userId: String?,
    deepLink: MfpRoute?,
    onDeepLinkConsumed: () -> Unit,
    /** The account is blocked: its screen takes the place of the whole app (RF-IDF-AUTH-012). */
    blocked: Boolean = false,
    navigationOrderStore: NavigationOrderStore? = null,
    /** Member preferences (ADR-0070): Home shortcuts in Personalizar navegação. */
    memberPreferences: com.myfamilypal.core.navigation.MemberPreferencesStore? = null,
    /** Destinos da variante (ADR-0051): em dev e prod só os implementados. */
    available: AvailableDestinations = AvailableDestinations.All,
    /** What the modules keep above the navigation on the main screens (RF-SAU-EXECUCAO-015). */
    aboveNavigation: Set<AboveNavigation> = emptySet(),
    /** What ended after its screen was left, told on the screen now open (RF-ALI-DIARIO-021). */
    notices: AppNotices? = null,
    onExit: () -> Unit = {},
) {
    val signedIn = userId != null
    // Introdução, "AccountStart" ou a tela do convite (MfpLaunch; RF-IDF-AUTH-001/-005/-006, RF-IDF-CONVITE-009).
    val start = MfpLaunch.start(signedIn, deepLink, blocked)
    val nav = rememberSaveable(saver = MfpNavState.Saver) { MfpNavState(start) }

    val navigator = remember(nav) {
        object : MfpNavigator {
            override fun navigate(route: MfpRoute) = nav.navigate(route)
            override fun back() {
                nav.back()
            }
            override fun replace(route: MfpRoute) = nav.replace(route)
            override fun reset(route: MfpRoute) = nav.reset(route)
        }
    }

    // Sessão encerrada (sair, excluir conta, token inválido): volta à introdução, exceto na tela de convite.
    // Conta bloqueada: a tela dela, inclusive por cima do convite.
    // By the person and not by "signed in": leaving and entering with another account on the invite may reach this screen as
    // a single change, with the app behind the sign-in page. Kept with the stacks, it also covers the app closed meanwhile.
    var shownTo by rememberSaveable { mutableStateOf(userId) }
    LaunchedEffect(userId, blocked) {
        val changed = shownTo != null && shownTo != userId
        shownTo = userId
        if (changed && (signedIn || nav.inEntryFlow)) nav.accountChanged()
        MfpLaunch.afterSessionChange(signedIn, nav.backStack, blocked)?.let(nav::reset)
        navigationOrderStore?.onSessionChange(signedIn)
        if (!signedIn || changed) MfpDestinationMember.select(null)
    }

    // Deep link (ex.: /invite/{token}) entra por cima da pilha atual.
    LaunchedEffect(deepLink) {
        if (deepLink != null) {
            if (nav.top != deepLink && !blocked) nav.navigate(deepLink)
            onDeepLinkConsumed()
        }
    }

    val defaultOrder = remember { MutableStateFlow<List<String>?>(null) }
    val savedOrder by (navigationOrderStore?.order ?: defaultOrder).collectAsStateWithLifecycle()
    val order = MfpDestination.normalize(savedOrder, available.ordered)
    val arranged = MfpDestination.arrange(order)
    val noPreferences = remember { MutableStateFlow(com.myfamilypal.core.navigation.PreferencesState()) }
    val preferences by (memberPreferences?.state ?: noPreferences).collectAsStateWithLifecycle()
    // Units of the account, else of the app language, for the screens of every feature (RN-IDF-MEMBRO-018).
    val unitsLanguage = com.myfamilypal.core.navigation.AppLanguage.ofSystem(androidx.compose.ui.platform.LocalConfiguration.current.locales[0].toLanguageTag())
    val unitsInUse = com.myfamilypal.core.navigation.UnitChoice.effective(preferences.preferences.units?.value, unitsLanguage)
    androidx.compose.runtime.SideEffect { com.myfamilypal.core.navigation.UnitsInUse.set(unitsInUse) }
    // Rest end sound of the account, Classic when never chosen (RF-SAU-EXECUCAO-014).
    val restSoundInUse = preferences.preferences.restSound?.value ?: com.myfamilypal.core.navigation.RestSound.Classic
    androidx.compose.runtime.SideEffect { com.myfamilypal.core.navigation.RestSoundInUse.set(restSoundInUse) }
    val homeShortcuts = com.myfamilypal.core.navigation.HomeShortcuts.resolve(preferences.preferences.homeShortcuts?.value, order)
    val badges by MfpDestinationBadges.badges.collectAsStateWithLifecycle()
    var moreOpen by remember { mutableStateOf(false) }
    LaunchedEffect(blocked) { if (blocked) moreOpen = false }

    @Composable
    fun item(d: MfpDestination): MfpNavDestination {
        val look = TopLevelDestination.of(d)
        val badge = badges[d]
        return MfpNavDestination(key = d, label = stringResource(look.label), icon = look.icon, module = look.module, selectedIcon = look.selectedIcon, badge = badge?.count, badgeLabel = badge?.label)
    }

    val moreBadge = arranged.more.sumOf { badges[it]?.count ?: 0 }
    val barItems = arranged.bar.map { item(it) } + if (arranged.more.isEmpty()) emptyList() else listOf(
        MfpNavDestination(
            key = MoreKey,
            label = stringResource(R.string.nav_more),
            icon = moreIcon,
            selectedIcon = moreIconOn,
            badge = moreBadge.takeIf { it > 0 },
            badgeLabel = arranged.more.mapNotNull { badges[it]?.label }.joinToString(", ").ifEmpty { null },
        ),
    )
    val drawerItems = arranged.drawer.map { item(it) }

    val top: NavKey? = nav.top
    val current = nav.current
    val sections = current.sections.takeIf { it.size > 1 }?.let { routes ->
        val selectedSection = nav.stackOf(current).map { MfpDestination.sectionOf(it) }.lastOrNull { it in routes }
        DestinationSections(
            label = stringResource(if (current == MfpDestination.Health) R.string.navigation_health_sections else R.string.navigation_nutrition_sections),
            items = routes.map { DestinationSections.Item(stringResource(TopLevelDestination.sectionLabel(it)), it, it == selectedSection) },
        )
    }

    val snackbars = remember { SnackbarHostState() }
    val docks = remember { MfpDocks() }
    val scope = rememberCoroutineScope()
    val readerReturn = remember { MfpReaderReturn() }
    val say: (String) -> Unit = { text -> scope.launch { snackbars.showSnackbar(MfpSnackbarVisuals(text)) } }
    val notice: (String) -> Unit = remember(scope) { { text -> readerReturn.expect(); say(text) } }
    val savedText = stringResource(R.string.navigation_saved)
    val resources = LocalResources.current
    val inLanguage by rememberUpdatedState(resources)
    LaunchedEffect(notices) {
        notices?.notices?.collect { notice ->
            val result = snackbars.showSnackbar(MfpSnackbarVisuals(notice.text(inLanguage), actionLabel = notice.action?.label?.invoke(inLanguage)))
            if (result == SnackbarResult.ActionPerformed) notice.action?.onTap?.invoke(navigator)
        }
    }
    val provider = entryProvider<NavKey> {
        entryInstallers.forEach { it.install(this) }
        entry<MfpRoute.NavigationSettings> { 
            CustomizeNavigationScreen(
                navigationOrderStore, available, memberPreferences,
                onSaved = { say(savedText) },
                onBack = navigator::back,
            )
        }
    }

    // Only on the main screens, with the keyboard closed, in every size of window (RF-SAU-EXECUCAO-015 C01 and C02).
    val showsTabBar = nav.showsTabBar(imeVisible = WindowInsets.isImeVisible) && !docks.hidesTabBar
    val above = if (showsTabBar) aboveNavigation.firstOrNull { it.shows(top) } else null
    // The dock of a screen may draw it, inside the screen's own ViewModel store: it keeps the one of the activity.
    val owner = LocalViewModelStoreOwner.current
    val aboveContent: (@Composable () -> Unit)? = remember(above, owner) {
        if (above == null) null else aboveSlot(above, owner)
    }

    // RN-APP-NAV-006: fluxos de entrada sem navegação; barra só nas telas raiz e escondida com o teclado aberto.
    MfpNavigationSuite(
        destinations = barItems,
        selected = MfpDestination.barCurrent(current, order) ?: MoreKey,
        onSelect = { destination ->
            if (destination.key == MoreKey) moreOpen = true else nav.select(destination.key as MfpDestination)
        },
        visible = !nav.inEntryFlow,
        showTabBar = showsTabBar,
        drawerDestinations = drawerItems,
        drawerSelected = current,
        // RF-APP-NAV-007: in the drawer, the destination's sections are rows under it (Treinos · Objetivos · Medidas).
        drawerSections = sections?.items.orEmpty().map { MfpNavSection(it.route, it.label, it.selected) },
        onSelectSection = { section -> navigator.navigate(section.key as MfpRoute) },
        label = stringResource(R.string.shell_main_navigation),
    ) {
        CompositionLocalProvider(
            LocalMfpNavigator provides navigator,
            LocalMfpNotice provides notice,
            LocalMfpReaderReturn provides readerReturn,
            LocalMfpSheetTexts provides MfpSheetTexts(stringResource(R.string.sheet_discard_title), stringResource(R.string.sheet_keep_editing), stringResource(R.string.sheet_discard)),
            LocalMfpDocks provides docks,
            LocalMfpAboveNavigation provides aboveContent,
            LocalDestinationSections provides sections,
            LocalDestinationReselections provides nav.reselectionsOf(current),
            LocalNavigationOrderStore provides navigationOrderStore,
            LocalAvailableDestinations provides available,
            com.myfamilypal.core.navigation.LocalHomeShortcuts provides homeShortcuts,
        ) {
            // Edge-to-edge: o conteúdo respeita a status bar e o recorte de câmera.
            val drawsAbove = aboveContent != null && !docks.carriesAboveNavigation
            // Beside the rail or the drawer nothing below takes the system bar: the card does, instead of the content.
            val ownsBottom = drawsAbove && !mfpCompactWindow()
            Column(Modifier.windowInsetsPadding(WindowInsets.statusBars.union(WindowInsets.displayCutout))) {
                Box(Modifier.weight(1f).fillMaxWidth().then(if (ownsBottom) Modifier.consumeWindowInsets(WindowInsets.navigationBars) else Modifier)) {
                    NavDisplay(
                        backStack = nav.backStack,
                        onBack = { if (!nav.back()) onExit() },
                        entryDecorators = listOf(
                            rememberSaveableStateHolderNavEntryDecorator(),
                            rememberViewModelStoreNavEntryDecorator(),
                        ),
                        entryProvider = provider,
                    )
                    val dock = with(LocalDensity.current) { docks.height.toDp() }
                    // 12 above what stays at the foot: the dock, or the workout in progress on a screen without one (SAU-P-54).
                    MfpSnackbarHost(snackbars, Modifier.align(Alignment.BottomCenter).padding(bottom = if (dock > 0.dp || drawsAbove) dock + 12.dp else 16.dp))
                }
                if (drawsAbove) Box(if (ownsBottom) Modifier.navigationBarsPadding() else Modifier) { aboveContent?.invoke() }
            }
        }
    }

    if (moreOpen) {
        MoreSheet(
            destinations = arranged.more.map { item(it) },
            current = current,
            onSelect = { d ->
                moreOpen = false
                nav.select(d)
            },
            onCustomize = {
                moreOpen = false
                nav.navigate(MfpRoute.NavigationSettings)
            },
            onDismiss = { moreOpen = false },
        )
    }
}

private fun aboveSlot(above: AboveNavigation, owner: ViewModelStoreOwner?): @Composable () -> Unit = {
    if (owner == null) above.Content() else CompositionLocalProvider(LocalViewModelStoreOwner provides owner) { above.Content() }
}
