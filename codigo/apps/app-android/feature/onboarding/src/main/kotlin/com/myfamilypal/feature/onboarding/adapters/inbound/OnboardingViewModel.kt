package com.myfamilypal.feature.onboarding.adapters.inbound

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.myfamilypal.feature.onboarding.domain.Opening
import com.myfamilypal.feature.onboarding.domain.OpeningSituation
import com.myfamilypal.feature.onboarding.domain.SeenStore
import com.myfamilypal.feature.onboarding.domain.TourDefinition
import com.myfamilypal.feature.onboarding.domain.TourPage
import com.myfamilypal.feature.onboarding.domain.nextOpening
import com.myfamilypal.feature.onboarding.domain.pendingPages
import com.myfamilypal.feature.onboarding.domain.seenAfterLeaving
import dagger.hilt.android.lifecycle.HiltViewModel
import javax.inject.Inject
import kotlinx.coroutines.Job
import kotlinx.coroutines.NonCancellable
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

/** The pages are fixed when the tour opens: recording one while the person advances does not take it out from under them. */
data class OnboardingUiState(val opening: Opening = Opening.Waiting, val pages: List<TourPage> = emptyList(), val index: Int = 0)

/** Lives as long as the activity, rotation included: the tour opens once and keeps its page (RF-ONB-REGISTRO-003 C03). */
@HiltViewModel
class OnboardingViewModel @Inject constructor(private val tour: TourDefinition, private val store: SeenStore) : ViewModel() {
    private val state = MutableStateFlow(OnboardingUiState())
    val uiState: StateFlow<OnboardingUiState> = state.asStateFlow()
    private var deciding: Job? = null

    /** The Home changed: decides whether the tour opens now. [launched]: ids of the navigation destinations. */
    fun onSituation(situation: OpeningSituation, launched: Set<String>) {
        deciding?.cancel()
        if (state.value.opening != Opening.Waiting) return
        deciding = viewModelScope.launch {
            val pages = pendingPages(tour, launched, store.read())
            state.update { it.copy(opening = nextOpening(it.opening, situation, pages.isNotEmpty()), pages = pages) }
        }
    }

    fun next() {
        val (_, pages, index) = state.value
        if (index >= pages.lastIndex) return
        record(pages.subList(index, index + 1))
        state.update { it.copy(index = index + 1) }
    }

    /** Going back does not undo what was recorded. */
    fun back() = state.update { it.copy(index = maxOf(0, it.index - 1)) }

    /** "Pular" and the button of the last page: the pages left are seen too (RN-ONB-REGISTRO-002). */
    fun close() {
        val (opening, pages, index) = state.value
        if (opening != Opening.Open) return
        record(pages.drop(index))
        state.update { it.copy(opening = Opening.Done) }
    }

    private fun record(left: List<TourPage>) {
        viewModelScope.launch { withContext(NonCancellable) { store.record(seenAfterLeaving(left)) } }
    }
}
