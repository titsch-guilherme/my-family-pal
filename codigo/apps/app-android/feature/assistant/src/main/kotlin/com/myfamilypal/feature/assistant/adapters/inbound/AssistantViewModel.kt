package com.myfamilypal.feature.assistant.adapters.inbound

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.assistant.application.ListAssistantMessages
import com.myfamilypal.feature.assistant.domain.AssistantMessage
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

sealed interface AssistantUiState {
    data object Loading : AssistantUiState
    data class Content(val items: List<AssistantMessage>) : AssistantUiState
    data class Error(val error: MfpError) : AssistantUiState
}

@HiltViewModel
class AssistantViewModel @Inject constructor(
    private val listAssistantMessages: ListAssistantMessages,
) : ViewModel() {

    private val _uiState = MutableStateFlow<AssistantUiState>(AssistantUiState.Loading)
    val uiState: StateFlow<AssistantUiState> = _uiState.asStateFlow()

    init {
        refresh()
    }

    fun refresh() {
        viewModelScope.launch {
            _uiState.value = when (val result = listAssistantMessages()) {
                is MfpResult.Success -> AssistantUiState.Content(result.value)
                is MfpResult.Failure -> AssistantUiState.Error(result.error)
            }
        }
    }
}
