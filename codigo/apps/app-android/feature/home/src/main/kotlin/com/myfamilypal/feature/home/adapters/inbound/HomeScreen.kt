package com.myfamilypal.feature.home.adapters.inbound

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import com.myfamilypal.core.navigation.LocalDestinationReselections
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.foundation.lazy.rememberLazyListState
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
import com.myfamilypal.feature.home.R
import com.myfamilypal.feature.home.domain.DayHighlight
import androidx.compose.foundation.layout.Row
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpButtonStyle
import com.myfamilypal.core.navigation.LocalAvailableDestinations
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpRoute

/** Tela placeholder do módulo `home`: mostra o estado do ViewModel (UDF). */
@Composable
fun HomeRoute(viewModel: HomeViewModel = hiltViewModel()) {
    val state by viewModel.uiState.collectAsStateWithLifecycle()
    HomeScreen(state)
}

@Composable
internal fun HomeScreen(state: HomeUiState, modifier: Modifier = Modifier) {
    Column(modifier = modifier.fillMaxSize().padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Text(stringResource(R.string.home_title), style = MaterialTheme.typography.headlineLarge)
        when (state) {
            HomeUiState.Loading -> CircularProgressIndicator()
            is HomeUiState.Content -> {
              // Tocar no Início já na raiz rola até o topo (RN-APP-NAV-005, APP-P-01).
              val listState = rememberLazyListState()
              val reselections = LocalDestinationReselections.current
              LaunchedEffect(reselections) { if (reselections > 0) listState.animateScrollToItem(0) }
              LazyColumn(state = listState, verticalArrangement = Arrangement.spacedBy(8.dp)) {
                items(state.items, key = { it.id }) { item ->
                    MfpCard(modifier = Modifier.fillMaxWidth()) {
                        Text(item.title, style = MaterialTheme.typography.titleMedium)
                        Text(item.subtitle, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }
              }
            }
            is HomeUiState.Error -> Text(stringResource(R.string.home_error), color = MaterialTheme.colorScheme.error)
        }
        // Navegação entre domínios só por rotas de :core:navigation (nunca importando outro feature).
        val navigator = LocalMfpNavigator.current
        // Em dev e prod só os atalhos para o que está implementado (ADR-0051); na variante mock, todos.
        val available = LocalAvailableDestinations.current
        val shortcuts = listOf(
            R.string.home_foods to MfpRoute.Foods,
            R.string.home_recipes to MfpRoute.Recipes,
            R.string.home_goals to MfpRoute.Goals,
            R.string.home_account to MfpRoute.Account,
        ).filter { available.allows(it.second) }
        Text(stringResource(R.string.home_explore), style = MaterialTheme.typography.titleMedium)
        shortcuts.chunked(2).forEach { row ->
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                row.forEach { (label, route) ->
                    MfpButton(stringResource(label), onClick = { navigator.navigate(route) }, style = MfpButtonStyle.Secondary)
                }
            }
        }
    }
}

@Preview(showBackground = true)
@Composable
private fun HomeScreenPreview() {
    MfpTheme {
        HomeScreen(HomeUiState.Content(listOf(DayHighlight("1", "Exemplo", "Texto de exemplo"))))
    }
}
