package com.myfamilypal.feature.goals.adapters.inbound

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.goals.application.ListGoals
import com.myfamilypal.feature.goals.domain.Goal
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

sealed interface GoalsUiState {
    data object Loading : GoalsUiState
    data class Content(val items: List<Goal>) : GoalsUiState
    data class Error(val error: MfpError) : GoalsUiState
}

@HiltViewModel
class GoalsViewModel @Inject constructor(
    private val listGoals: ListGoals,
) : ViewModel() {

    private val _uiState = MutableStateFlow<GoalsUiState>(GoalsUiState.Loading)
    val uiState: StateFlow<GoalsUiState> = _uiState.asStateFlow()

    init {
        refresh()
    }

    fun refresh() {
        viewModelScope.launch {
            _uiState.value = when (val result = listGoals()) {
                is MfpResult.Success -> GoalsUiState.Content(result.value)
                is MfpResult.Failure -> GoalsUiState.Error(result.error)
            }
        }
    }
}
