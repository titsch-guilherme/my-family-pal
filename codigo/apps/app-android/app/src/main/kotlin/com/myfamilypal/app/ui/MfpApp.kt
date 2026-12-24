package com.myfamilypal.app.ui

import androidx.compose.ui.platform.LocalDensity
import com.myfamilypal.core.designsystem.components.MfpDocks
import com.myfamilypal.core.designsystem.components.LocalMfpDocks
import com.myfamilypal.core.designsystem.components.LocalMfpSheetTexts
import com.myfamilypal.core.designsystem.components.MfpSheetTexts
import androidx.compose.foundation.layout.Box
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
import androidx.compose.material3.SnackbarHostState
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.lifecycle.compose.collectAsStateWithLifecycle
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
import com.myfamilypal.core.navigation.AvailableDestinations
import com.myfamilypal.core.navigation.DestinationSections
import com.myfamilypal.core.navigation.LocalAvailableDestinations
import com.myfamilypal.core.navigation.LocalDestinationReselections
import com.myfamilypal.core.navigation.LocalDestinationSections
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.LocalNavigationOrderStore
import com.myfamilypal.core.navigation.MfpDestination
import com.myfamilypal.core.navigation.MfpDestinationBadges
import com.myfamilypal.core.navigation.MfpHomeAnswer
import com.myfamilypal.core.navigation.MfpNavState
import com.myfamilypal.core.navigation.MfpNavigator
import com.myfamilypal.core.navigation.MfpLaunch
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.navigation.NavEntryInstaller
import com.myfamilypal.core.navigation.NavigationOrderStore
import com.myfamilypal.core.navigation.MfpDestinationMember
import com.myfamilypal.core.navigation.onSessionChange
import com.myfamilypal.feature.onboarding.adapters.inbound.OnboardingOverlay
import com.myfamilypal.feature.onboarding.domain.OpeningSituation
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
    signedIn: Boolean,
    deepLink: MfpRoute?,
    onDeepLinkConsumed: () -> Unit,
    navigationOrderStore: NavigationOrderStore? = null,
    /** Member preferences (ADR-0070): Home shortcuts in Personalizar navegação. */
    memberPreferences: com.myfamilypal.core.navigation.MemberPreferencesStore? = null,
    /** Destinos da variante (ADR-0051): em dev e prod só os implementados. */
    available: AvailableDestinations = AvailableDestinations.All,
    onExit: () -> Unit = {},
    /** A workout was left open on this device: the module tour stays out of the way (RN-ONB-MODULOS-002). */
    workoutInProgress: suspend () -> Boolean = { false },
) {
    // Introdução, "AccountStart" ou a tela do convite (MfpLaunch; RF-IDF-AUTH-001/-005/-006, RF-IDF-CONVITE-009).
    val start = MfpLaunch.start(signedIn, deepLink)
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
    LaunchedEffect(signedIn) {
        MfpLaunch.afterSessionChange(signedIn, nav.top)?.let(nav::reset)
        navigationOrderStore?.onSessionChange(signedIn)
        if (!signedIn) MfpDestinationMember.select(null)
    }

    // Deep link (ex.: /invite/{token}) entra por cima da pilha atual.
    LaunchedEffect(deepLink) {
        if (deepLink != null) {
            if (nav.top != deepLink) nav.navigate(deepLink)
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
    val homeShortcuts = com.myfamilypal.core.navigation.HomeShortcuts.resolve(preferences.preferences.homeShortcuts?.value, order)
    val badges by MfpDestinationBadges.badges.collectAsStateWithLifecycle()
    var moreOpen by remember { mutableStateOf(false) }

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
    val savedText = stringResource(R.string.navigation_saved)
    val provider = entryProvider<NavKey> {
        entryInstallers.forEach { it.install(this) }
        entry<MfpRoute.NavigationSettings> { 
            CustomizeNavigationScreen(
                navigationOrderStore, available, memberPreferences,
                onSaved = { scope.launch { snackbars.showSnackbar(MfpSnackbarVisuals(savedText)) } },
                onBack = navigator::back,
            )
        }
    }

    // The module tour over the Home (09-onboarding, ADR-0091): decided once the Home answers, and drawn after the navigation.
    var tourOpen by remember { mutableStateOf(false) }
    val homeAnswered by MfpHomeAnswer.answered.collectAsStateWithLifecycle()
    val atHome = signedIn && nav.top == MfpRoute.Home
    val training by produceState<Boolean?>(null, atHome, homeAnswered) { value = if (atHome && homeAnswered) workoutInProgress() else null }

    // RN-APP-NAV-006: fluxos de entrada sem navegação; barra só nas telas raiz e escondida com o teclado aberto.
    MfpNavigationSuite(
        destinations = barItems,
        selected = MfpDestination.barCurrent(current, order) ?: MoreKey,
        // Below the tour the app is not there for the screen reader (RF-ONB-MODULOS-005 C01).
        modifier = if (tourOpen) Modifier.clearAndSetSemantics {} else Modifier,
        onSelect = { destination ->
            if (destination.key == MoreKey) moreOpen = true else nav.select(destination.key as MfpDestination)
        },
        visible = !nav.inEntryFlow,
        showTabBar = nav.showsTabBar(imeVisible = WindowInsets.isImeVisible),
        drawerDestinations = drawerItems,
        drawerSelected = current,
        // RF-APP-NAV-007: in the drawer, the destination's sections are rows under it (Treinos · Objetivos · Medidas).
        drawerSections = sections?.items.orEmpty().map { MfpNavSection(it.route, it.label, it.selected) },
        onSelectSection = { section -> navigator.navigate(section.key as MfpRoute) },
        label = stringResource(R.string.shell_main_navigation),
    ) {
        CompositionLocalProvider(
            LocalMfpNavigator provides navigator,
            LocalMfpSheetTexts provides MfpSheetTexts(stringResource(R.string.sheet_discard_title), stringResource(R.string.sheet_keep_editing), stringResource(R.string.sheet_discard)),
            LocalMfpDocks provides docks,
            LocalDestinationSections provides sections,
            LocalDestinationReselections provides nav.reselectionsOf(current),
            LocalNavigationOrderStore provides navigationOrderStore,
            LocalAvailableDestinations provides available,
            com.myfamilypal.core.navigation.LocalHomeShortcuts provides homeShortcuts,
        ) {
            // Edge-to-edge: o conteúdo respeita a status bar e o recorte de câmera.
            Box(Modifier.windowInsetsPadding(WindowInsets.statusBars.union(WindowInsets.displayCutout))) {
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
                MfpSnackbarHost(snackbars, Modifier.align(Alignment.BottomCenter).padding(bottom = if (dock > 0.dp) dock + 12.dp else 16.dp))
            }
        }
    }

    OnboardingOverlay(
        situation = OpeningSituation(atHome = atHome, free = !moreOpen, workoutInProgress = training),
        available = available,
        onExit = onExit,
        onOpenChange = { tourOpen = it },
    )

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
