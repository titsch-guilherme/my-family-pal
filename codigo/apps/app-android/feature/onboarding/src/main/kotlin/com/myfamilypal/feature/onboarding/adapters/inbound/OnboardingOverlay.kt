package com.myfamilypal.feature.onboarding.adapters.inbound

import androidx.activity.compose.BackHandler
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.myfamilypal.core.navigation.AvailableDestinations
import com.myfamilypal.core.navigation.MfpDestination
import com.myfamilypal.feature.onboarding.domain.Opening
import com.myfamilypal.feature.onboarding.domain.OpeningSituation

/** Id of a destination in the artifact `apresentacoes.json`. */
internal val MfpDestination.tourId: String get() = name.lowercase()

/**
 * The module tour over the Home (09-onboarding, ADR-0091 item 6), drawn by `:app` after the navigation. [onOpenChange]
 * lets it hide what is below from the screen reader. On the first page the system's back leaves the app, as on the Home,
 * and records nothing (RF-ONB-MODULOS-002 C03).
 */
@Composable
fun OnboardingOverlay(
    situation: OpeningSituation,
    available: AvailableDestinations,
    onExit: () -> Unit,
    onOpenChange: (Boolean) -> Unit,
    viewModel: OnboardingViewModel = hiltViewModel(),
) {
    val state by viewModel.uiState.collectAsStateWithLifecycle()
    LaunchedEffect(situation, available) { viewModel.onSituation(situation, available.destinations.map { it.tourId }.toSet()) }
    val open = state.opening == Opening.Open && situation.atHome
    LaunchedEffect(open) { onOpenChange(open) }
    if (!open) return
    BackHandler { if (state.index > 0) viewModel.back() else onExit() }
    ModuleTour(state.pages.map { pageView(it) }, state.index, viewModel::next, viewModel::back, viewModel::close)
}
