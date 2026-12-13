package com.myfamilypal.feature.recipes.adapters.inbound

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
import com.myfamilypal.core.designsystem.components.MfpSectionNav
import com.myfamilypal.core.navigation.LocalDestinationSections
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.feature.recipes.R
import com.myfamilypal.feature.recipes.domain.Recipe

/** Placeholder screen of the `recipes` module: shows the ViewModel state (UDF). */
@Composable
fun RecipesRoute(viewModel: RecipesViewModel = hiltViewModel()) {
    val state by viewModel.uiState.collectAsStateWithLifecycle()
    RecipesScreen(state)
}

@Composable
internal fun RecipesScreen(state: RecipesUiState, modifier: Modifier = Modifier) {
    Column(modifier = modifier.fillMaxSize().padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Text(stringResource(R.string.recipes_title), style = MaterialTheme.typography.headlineLarge)
        SectionNav()
        when (state) {
            RecipesUiState.Loading -> CircularProgressIndicator()
            is RecipesUiState.Content -> LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                items(state.items, key = { it.id }) { item ->
                    MfpCard(modifier = Modifier.fillMaxWidth()) {
                        Text(item.title, style = MaterialTheme.typography.titleMedium)
                        Text(item.subtitle, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }
            }
            is RecipesUiState.Error -> Text(stringResource(R.string.recipes_error), color = MaterialTheme.colorScheme.error)
        }
    }
}

@Preview(showBackground = true)
@Composable
private fun RecipesScreenPreview() {
    MfpTheme {
        RecipesScreen(RecipesUiState.Content(listOf(Recipe("1", "Exemplo", "Texto de exemplo"))))
    }
}

/** Destination section selector (RN-APP-NAV-008), provided by the shell; changing section pushes onto the destination. */
@Composable
private fun SectionNav() {
    val sections = LocalDestinationSections.current ?: return
    val navigator = LocalMfpNavigator.current
    MfpSectionNav(sections.label, sections.items.map { it.label to it.selected }, { navigator.navigate(sections.items[it].route) })
}
