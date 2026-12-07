package com.myfamilypal.feature.family.adapters.inbound

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.family.application.ListFamilyMembers
import com.myfamilypal.feature.family.domain.FamilyMember
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

/** Estado imutável da tela de família (UDF). */
sealed interface FamilyUiState {
    data object Loading : FamilyUiState
    data class Content(val members: List<FamilyMember>) : FamilyUiState
    data class Error(val error: MfpError) : FamilyUiState
}

@HiltViewModel
class FamilyViewModel @Inject constructor(
    private val listFamilyMembers: ListFamilyMembers,
) : ViewModel() {

    private val _uiState = MutableStateFlow<FamilyUiState>(FamilyUiState.Loading)
    val uiState: StateFlow<FamilyUiState> = _uiState.asStateFlow()

    init {
        refresh()
    }

    /** Evento do usuário (abrir/tentar de novo) vira chamada ao caso de uso. */
    fun refresh() {
        viewModelScope.launch {
            _uiState.value = FamilyUiState.Loading
            _uiState.value = when (val result = listFamilyMembers()) {
                is MfpResult.Success -> FamilyUiState.Content(result.value)
                is MfpResult.Failure -> FamilyUiState.Error(result.error)
            }
        }
    }
}
