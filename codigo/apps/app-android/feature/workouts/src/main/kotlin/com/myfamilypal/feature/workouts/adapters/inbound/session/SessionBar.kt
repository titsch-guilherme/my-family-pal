package com.myfamilypal.feature.workouts.adapters.inbound.session

import androidx.compose.runtime.Composable
import androidx.compose.runtime.derivedStateOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.res.stringResource
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.ViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewModelScope
import androidx.navigation3.runtime.NavKey
import com.myfamilypal.core.designsystem.components.MfpSessionBar
import com.myfamilypal.core.designsystem.components.MfpSessionBarStyle
import com.myfamilypal.core.navigation.AboveNavigation
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.workouts.R
import com.myfamilypal.feature.workouts.adapters.inbound.appLocale
import com.myfamilypal.feature.workouts.application.session.SessionUseCases
import com.myfamilypal.feature.workouts.domain.session.SessionGlance
import dagger.hilt.android.lifecycle.HiltViewModel
import javax.inject.Inject
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.flatMapLatest
import kotlinx.coroutines.flow.flow
import kotlinx.coroutines.flow.stateIn

/** The spoken rest goes down in steps, so the name of the card does not change every second. */
private const val SPOKEN_REST_STEP = 15

/**
 * The card "Continuar" of the workout in progress, above the main navigation (RF-SAU-EXECUCAO-015). The session is the
 * one on the device (ADR-0038): it needs no network, and signing out erases it.
 */
@HiltViewModel
class SessionBarViewModel @Inject constructor(sessions: SessionUseCases) : ViewModel() {
    /** Nothing is kept while no main screen shows the card, so an old session is never drawn when one comes back. */
    @OptIn(ExperimentalCoroutinesApi::class)
    val glance: StateFlow<SessionGlance?> = sessions.changes.flatMapLatest {
        flow {
            val session = sessions.openOnDevice()
            while (true) {
                val now = session?.let { SessionGlance.of(it, sessions.clock.instant()) }
                emit(now)
                if (now == null || now.paused) break
                delay(1_000 - now.elapsedMillis % 1_000)
            }
        }
    }.stateIn(viewModelScope, SharingStarted.WhileSubscribed(stopTimeoutMillis = 0, replayExpirationMillis = 0), null)
}

/** Treinos already shows the workout in progress in its banner (C02), and the assistant in its own panel. */
internal class WorkoutAboveNavigation(
    private val model: @Composable () -> SessionBarViewModel = { hiltViewModel() },
) : AboveNavigation {
    @Composable
    override fun shows(route: NavKey?): Boolean {
        if (route == null || route == MfpRoute.Workouts || route == MfpRoute.Assistant) return false
        val glance = model().glance.collectAsStateWithLifecycle()
        // The app only follows whether there is a workout, not each second of it.
        val showing by remember(glance) { derivedStateOf { glance.value != null } }
        return showing
    }

    @Composable
    override fun Content() {
        val glance by model().glance.collectAsStateWithLifecycle()
        val navigator = LocalMfpNavigator.current
        glance?.let { g -> WorkoutInProgressBar(g) { navigator.navigate(MfpRoute.WorkoutSession(memberId = g.memberId)) } }
    }
}

@Composable
internal fun WorkoutInProgressBar(g: SessionGlance, onContinue: () -> Unit) {
    val workout = g.workoutName.ifBlank { stringResource(R.string.workouts_free_workout) }
    val step = g.step?.let { stringResource(R.string.session_step, it, g.steps) } ?: stringResource(R.string.session_no_exercises_yet)
    val minutes = (g.elapsedMillis / 60_000).toInt()
    val spokenTime = when {
        g.restSeconds != null -> stringResource(R.string.workouts_session_bar_rest_spoken, (g.restSeconds + SPOKEN_REST_STEP - 1) / SPOKEN_REST_STEP * SPOKEN_REST_STEP)
        minutes == 1 -> stringResource(R.string.workouts_session_bar_minute)
        else -> stringResource(R.string.workouts_session_bar_minutes, minutes)
    }
    val spokenLabel = if (g.paused) R.string.workouts_session_bar_paused_label else R.string.workouts_session_bar_label
    MfpSessionBar(
        title = g.memberName?.let { stringResource(R.string.health_join_dot, it, workout) } ?: workout,
        time = when {
            g.paused -> stringResource(R.string.workouts_session_bar_paused)
            g.restSeconds != null -> stringResource(R.string.session_rest_chip, elapsed(g.restSeconds * 1_000L))
            else -> elapsed(g.elapsedMillis)
        },
        meta = if (g.paused) stringResource(R.string.health_join_dot, elapsed(g.elapsedMillis), step) else step,
        action = stringResource(R.string.common_continue),
        label = stringResource(spokenLabel, g.memberName?.let { "$it, $workout" } ?: workout, spokenTime, step.lowercase(appLocale())),
        onClick = onContinue,
        style = when {
            g.paused -> MfpSessionBarStyle.Paused
            g.restSeconds != null -> MfpSessionBarStyle.Rest
            else -> MfpSessionBarStyle.Running
        },
    )
}
