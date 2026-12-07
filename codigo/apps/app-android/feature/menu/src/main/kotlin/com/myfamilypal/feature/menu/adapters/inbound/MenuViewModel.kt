package com.myfamilypal.feature.menu.adapters.inbound

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.menu.application.ListPlannedMeals
import com.myfamilypal.feature.menu.domain.PlannedMeal
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

sealed interface MenuUiState {
    data object Loading : MenuUiState
    data class Content(val items: List<PlannedMeal>) : MenuUiState
    data class Error(val error: MfpError) : MenuUiState
}

@HiltViewModel
class MenuViewModel @Inject constructor(
    private val listPlannedMeals: ListPlannedMeals,
) : ViewModel() {

    private val _uiState = MutableStateFlow<MenuUiState>(MenuUiState.Loading)
    val uiState: StateFlow<MenuUiState> = _uiState.asStateFlow()

    init {
        refresh()
    }

    fun refresh() {
        viewModelScope.launch {
            _uiState.value = when (val result = listPlannedMeals()) {
                is MfpResult.Success -> MenuUiState.Content(result.value)
                is MfpResult.Failure -> MenuUiState.Error(result.error)
            }
        }
    }
}
