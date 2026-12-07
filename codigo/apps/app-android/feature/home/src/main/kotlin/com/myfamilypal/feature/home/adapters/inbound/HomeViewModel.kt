package com.myfamilypal.feature.home.adapters.inbound

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.home.application.ListDayHighlights
import com.myfamilypal.feature.home.domain.DayHighlight
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

sealed interface HomeUiState {
    data object Loading : HomeUiState
    data class Content(val items: List<DayHighlight>) : HomeUiState
    data class Error(val error: MfpError) : HomeUiState
}

@HiltViewModel
class HomeViewModel @Inject constructor(
    private val listDayHighlights: ListDayHighlights,
) : ViewModel() {

    private val _uiState = MutableStateFlow<HomeUiState>(HomeUiState.Loading)
    val uiState: StateFlow<HomeUiState> = _uiState.asStateFlow()

    init {
        refresh()
    }

    fun refresh() {
        viewModelScope.launch {
            _uiState.value = when (val result = listDayHighlights()) {
                is MfpResult.Success -> HomeUiState.Content(result.value)
                is MfpResult.Failure -> HomeUiState.Error(result.error)
            }
        }
    }
}
