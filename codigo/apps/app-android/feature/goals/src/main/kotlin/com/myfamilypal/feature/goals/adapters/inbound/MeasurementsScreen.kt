package com.myfamilypal.feature.goals.adapters.inbound

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.myfamilypal.core.designsystem.components.MfpSectionNav
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalDestinationSections
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.feature.goals.R

/** Esqueleto da seção Medidas de Saúde (tela Progresso e medidas do módulo 03, a implementar). */
@Composable
fun MeasurementsRoute() {
    Column(Modifier.fillMaxSize().padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Text(stringResource(R.string.nav_measurements), style = MaterialTheme.typography.headlineLarge)
        LocalDestinationSections.current?.let { sections ->
            val navigator = LocalMfpNavigator.current
            MfpSectionNav(sections.label, sections.items.map { it.label to it.selected }, { navigator.navigate(sections.items[it].route) })
        }
        Text(stringResource(R.string.goals_measurements_empty), style = MaterialTheme.typography.bodyMedium, color = MfpTheme.colors.textSecondary)
    }
}
