package com.myfamilypal.feature.recipes.adapters.inbound

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.recipes.application.ListRecipes
import com.myfamilypal.feature.recipes.domain.Recipe
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

sealed interface RecipesUiState {
    data object Loading : RecipesUiState
    data class Content(val items: List<Recipe>) : RecipesUiState
    data class Error(val error: MfpError) : RecipesUiState
}

@HiltViewModel
class RecipesViewModel @Inject constructor(
    private val listRecipes: ListRecipes,
) : ViewModel() {

    private val _uiState = MutableStateFlow<RecipesUiState>(RecipesUiState.Loading)
    val uiState: StateFlow<RecipesUiState> = _uiState.asStateFlow()

    init {
        refresh()
    }

    fun refresh() {
        viewModelScope.launch {
            _uiState.value = when (val result = listRecipes()) {
                is MfpResult.Success -> RecipesUiState.Content(result.value)
                is MfpResult.Failure -> RecipesUiState.Error(result.error)
            }
        }
    }
}
