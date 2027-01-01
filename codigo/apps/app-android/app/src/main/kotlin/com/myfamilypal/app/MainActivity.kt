package com.myfamilypal.app

import android.content.Intent
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.core.splashscreen.SplashScreen.Companion.installSplashScreen
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.myfamilypal.app.di.LaunchOptions
import com.myfamilypal.app.ui.MfpApp
import com.myfamilypal.core.auth.SessionProvider
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.AvailableDestinations
import com.myfamilypal.core.navigation.MfpDeepLinks
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.navigation.NavEntryInstaller
import com.myfamilypal.core.networking.ConnectivityMonitor
import com.myfamilypal.core.designsystem.components.LocalMfpOnline
import androidx.compose.runtime.CompositionLocalProvider
import com.myfamilypal.core.navigation.NavigationOrderStore
import androidx.lifecycle.lifecycleScope
import dagger.hilt.android.AndroidEntryPoint
import kotlinx.coroutines.launch
import javax.inject.Inject

@AndroidEntryPoint
class MainActivity : ComponentActivity() {

    /** Telas de todos os módulos feature, coletadas por multibinding Hilt. */
    @Inject lateinit var entryInstallers: Set<@JvmSuppressWildcards NavEntryInstaller>

    @Inject lateinit var sessionProvider: SessionProvider

    @Inject lateinit var connectivity: ConnectivityMonitor

    /** Work of the feature modules that follows the session (destination badges, CMP-007 of cr01). */
    @Inject lateinit var sessionObservers: Set<@JvmSuppressWildcards com.myfamilypal.core.navigation.SessionObserver>

    /** What the feature modules keep above the main navigation (the workout in progress, RF-SAU-EXECUCAO-015). */
    @Inject lateinit var notices: com.myfamilypal.core.navigation.AppNotices
    @Inject lateinit var aboveNavigation: Set<@JvmSuppressWildcards com.myfamilypal.core.navigation.AboveNavigation>

    @Inject lateinit var navigationOrderStore: NavigationOrderStore

    @Inject lateinit var memberPreferences: com.myfamilypal.core.navigation.MemberPreferencesStore

    @Inject lateinit var preferencesSync: com.myfamilypal.app.preferences.MemberPreferencesSync

    /** The account's language applied to the app (RN-IDF-MEMBRO-016). */
    @Inject lateinit var languageSync: com.myfamilypal.app.preferences.AppLanguageSync

    @Inject lateinit var sessionDataCleanup: com.myfamilypal.app.session.SessionDataCleanup

    @Inject lateinit var pendingWork: com.myfamilypal.app.session.PendingWorkSync

    /** Destinos da variante (ADR-0051). */
    @Inject lateinit var availableDestinations: AvailableDestinations

    private val launchOptions: LaunchOptions = com.myfamilypal.app.di.VariantLaunchOptions

    private var pendingDeepLink by mutableStateOf<MfpRoute?>(null)

    override fun attachBaseContext(newBase: android.content.Context) {
        super.attachBaseContext(com.myfamilypal.app.preferences.AppLanguageSync.wrap(newBase))
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        installSplashScreen()
        // Antes do super.onCreate (injeção do Hilt): na variante mock, a persona dos testes E2E escolhe a semente dos
        // adaptadores em memória; em dev e prod não há opção nenhuma (ADR-0051).
        launchOptions.read(intent)
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        // The activity recreated by a new language or a rotation gets the same intent: the link it already opened stays closed.
        if (linkIsNew(intent?.dataString, savedInstanceState?.getString(OPENED_LINK))) pendingDeepLink = parseDeepLink(intent)
        // Below Android 13 the app applies its language itself, recreating the activity.
        lifecycleScope.launch { languageSync.recreate.collect { recreate() } }

        setContent {
            val session by sessionProvider.session.collectAsStateWithLifecycle()
            val blocked by sessionProvider.blocked.collectAsStateWithLifecycle()
            // The member's preferences follow the session (ADR-0070): read on sign-in, forgotten on sign-out.
            androidx.compose.runtime.LaunchedEffect(session?.userId, blocked) {
                preferencesSync.onSession(session?.userId)
                // What the device kept belongs to the account signed in (cr01 CMP-001); then what waited is sent.
                sessionDataCleanup.onSession(session?.userId, blocked)
                sessionObservers.forEach { it.onSession(session != null) }
                if (session != null) pendingWork.poke()
            }
            MfpTheme {
                val online by connectivity.online.collectAsStateWithLifecycle()
                CompositionLocalProvider(LocalMfpOnline provides online) {
                    MfpApp(
                        entryInstallers = entryInstallers,
                        userId = session?.userId,
                        blocked = blocked,
                        deepLink = pendingDeepLink,
                        onDeepLinkConsumed = { pendingDeepLink = null },
                        navigationOrderStore = navigationOrderStore,
                        memberPreferences = memberPreferences,
                        available = availableDestinations,
                        aboveNavigation = aboveNavigation,
                        notices = notices,
                        // Voltar no Início fecha o app (RN-APP-NAV-011).
                        onExit = { finish() },
                    )
                }
            }
        }
    }

    override fun onStart() {
        super.onStart()
        // Back in front: send the workouts saved without a connection (cr01 SAU-003).
        if (sessionProvider.session.value != null) pendingWork.poke()
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        // A volta do login (AuthRedirectActivity) reabre o app sem deep link: não apaga o convite pendente.
        parseDeepLink(intent)?.let { pendingDeepLink = it }
    }

    override fun onSaveInstanceState(outState: Bundle) {
        super.onSaveInstanceState(outState)
        // Still pending: not opened yet, so the next activity opens it.
        if (pendingDeepLink == null) outState.putString(OPENED_LINK, intent?.dataString)
    }

    private fun parseDeepLink(intent: Intent?): MfpRoute? =
        if (intent?.action == Intent.ACTION_VIEW) MfpDeepLinks.parse(intent.dataString) else null

    private companion object {
        const val OPENED_LINK = "mfp.openedLink"
    }
}

/** Whether the link of the activity's intent is still to be opened: `opened` is the one the previous activity opened. */
internal fun linkIsNew(link: String?, opened: String?): Boolean = link != null && link != opened
