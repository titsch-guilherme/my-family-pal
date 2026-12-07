package com.myfamilypal.feature.account.adapters.inbound

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.myfamilypal.core.designsystem.components.MfpCard
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.feature.account.R
import com.myfamilypal.feature.account.domain.ProfileField

/** Tela placeholder do módulo `account`: mostra o estado do ViewModel (UDF). */
@Composable
fun AccountRoute(viewModel: AccountViewModel = hiltViewModel()) {
    val state by viewModel.uiState.collectAsStateWithLifecycle()
    AccountScreen(state)
}

@Composable
internal fun AccountScreen(state: AccountUiState, modifier: Modifier = Modifier) {
    Column(modifier = modifier.fillMaxSize().padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Text(stringResource(R.string.account_title), style = MaterialTheme.typography.headlineLarge)
        when (state) {
            AccountUiState.Loading -> CircularProgressIndicator()
            is AccountUiState.Content -> LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                items(state.items, key = { it.id }) { item ->
                    MfpCard(modifier = Modifier.fillMaxWidth()) {
                        Text(item.title, style = MaterialTheme.typography.titleMedium)
                        Text(item.subtitle, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }
            }
            is AccountUiState.Error -> Text(stringResource(R.string.account_error), color = MaterialTheme.colorScheme.error)
        }
    }
}

@Preview(showBackground = true)
@Composable
private fun AccountScreenPreview() {
    MfpTheme {
        AccountScreen(AccountUiState.Content(listOf(ProfileField("1", "Exemplo", "Texto de exemplo"))))
    }
}
