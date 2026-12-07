package com.myfamilypal.feature.workouts.adapters.inbound

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.workouts.application.ListWorkouts
import com.myfamilypal.feature.workouts.domain.Workout
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

sealed interface WorkoutsUiState {
    data object Loading : WorkoutsUiState
    data class Content(val items: List<Workout>) : WorkoutsUiState
    data class Error(val error: MfpError) : WorkoutsUiState
}

@HiltViewModel
class WorkoutsViewModel @Inject constructor(
    private val listWorkouts: ListWorkouts,
) : ViewModel() {

    private val _uiState = MutableStateFlow<WorkoutsUiState>(WorkoutsUiState.Loading)
    val uiState: StateFlow<WorkoutsUiState> = _uiState.asStateFlow()

    init {
        refresh()
    }

    fun refresh() {
        viewModelScope.launch {
            _uiState.value = when (val result = listWorkouts()) {
                is MfpResult.Success -> WorkoutsUiState.Content(result.value)
                is MfpResult.Failure -> WorkoutsUiState.Error(result.error)
            }
        }
    }
}
