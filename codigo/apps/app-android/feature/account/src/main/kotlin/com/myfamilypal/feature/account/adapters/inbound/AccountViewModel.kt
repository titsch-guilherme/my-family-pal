package com.myfamilypal.feature.account.adapters.inbound

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.account.application.ListProfileFields
import com.myfamilypal.feature.account.domain.ProfileField
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

sealed interface AccountUiState {
    data object Loading : AccountUiState
    data class Content(val items: List<ProfileField>) : AccountUiState
    data class Error(val error: MfpError) : AccountUiState
}

@HiltViewModel
class AccountViewModel @Inject constructor(
    private val listProfileFields: ListProfileFields,
) : ViewModel() {

    private val _uiState = MutableStateFlow<AccountUiState>(AccountUiState.Loading)
    val uiState: StateFlow<AccountUiState> = _uiState.asStateFlow()

    init {
        refresh()
    }

    fun refresh() {
        viewModelScope.launch {
            _uiState.value = when (val result = listProfileFields()) {
                is MfpResult.Success -> AccountUiState.Content(result.value)
                is MfpResult.Failure -> AccountUiState.Error(result.error)
            }
        }
    }
}
