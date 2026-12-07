package com.myfamilypal.feature.foods.adapters.inbound

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.foods.application.ListFoods
import com.myfamilypal.feature.foods.domain.Food
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

sealed interface FoodsUiState {
    data object Loading : FoodsUiState
    data class Content(val items: List<Food>) : FoodsUiState
    data class Error(val error: MfpError) : FoodsUiState
}

@HiltViewModel
class FoodsViewModel @Inject constructor(
    private val listFoods: ListFoods,
) : ViewModel() {

    private val _uiState = MutableStateFlow<FoodsUiState>(FoodsUiState.Loading)
    val uiState: StateFlow<FoodsUiState> = _uiState.asStateFlow()

    init {
        refresh()
    }

    fun refresh() {
        viewModelScope.launch {
            _uiState.value = when (val result = listFoods()) {
                is MfpResult.Success -> FoodsUiState.Content(result.value)
                is MfpResult.Failure -> FoodsUiState.Error(result.error)
            }
        }
    }
}
