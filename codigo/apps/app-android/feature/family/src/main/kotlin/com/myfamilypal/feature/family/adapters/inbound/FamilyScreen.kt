package com.myfamilypal.feature.family.adapters.inbound

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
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
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpButtonStyle
import com.myfamilypal.core.designsystem.components.MfpCard
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.feature.family.R
import com.myfamilypal.feature.family.domain.FamilyMember
import com.myfamilypal.feature.family.domain.MemberKind
import com.myfamilypal.feature.family.domain.MemberRole
import com.myfamilypal.feature.family.domain.MemberStatus

/** Ponto de entrada da navegação: liga o ViewModel (Hilt) à tela sem estado. */
@Composable
fun FamilyRoute(viewModel: FamilyViewModel = hiltViewModel()) {
    val state by viewModel.uiState.collectAsStateWithLifecycle()
    FamilyScreen(state = state, onRetry = viewModel::refresh)
}

@Composable
internal fun FamilyScreen(state: FamilyUiState, onRetry: () -> Unit, modifier: Modifier = Modifier) {
    Column(modifier = modifier.fillMaxSize().padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Text(stringResource(R.string.family_title), style = MaterialTheme.typography.headlineLarge)
        when (state) {
            FamilyUiState.Loading -> Box(Modifier.fillMaxWidth().padding(24.dp), contentAlignment = Alignment.Center) {
                CircularProgressIndicator()
            }

            is FamilyUiState.Content -> LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                items(state.members, key = { it.id }) { MemberCard(it) }
            }

            is FamilyUiState.Error -> Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(stringResource(errorMessage(state.error)), color = MaterialTheme.colorScheme.error)
                MfpButton(stringResource(R.string.family_retry), onClick = onRetry, style = MfpButtonStyle.Secondary)
            }
        }
    }
}

@Composable
private fun MemberCard(member: FamilyMember) {
    MfpCard(modifier = Modifier.fillMaxWidth()) {
        Text(member.displayName, style = MaterialTheme.typography.titleMedium)
        val role = stringResource(if (member.role == MemberRole.Admin) R.string.family_role_admin else R.string.family_role_member)
        val detail = buildList {
            add(role)
            if (member.kind == MemberKind.Dependent) add(stringResource(R.string.family_kind_dependent))
            if (member.status == MemberStatus.Pending) add(stringResource(R.string.family_status_pending))
        }.joinToString(" · ")
        Text(detail, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
    }
}

private fun errorMessage(error: MfpError): Int = when (error) {
    is MfpError.Network -> R.string.family_error_network
    MfpError.Unauthorized -> R.string.family_error_unauthorized
    is MfpError.Forbidden -> R.string.family_error_forbidden
    else -> R.string.family_error_generic
}

// Dados locais: adapters.inbound não importa adapters.outbound (regra verificada por verifyArchitecture).
private val previewMembers = listOf(
    FamilyMember("m-1", "Marina", MemberKind.Adult, MemberRole.Admin, MemberStatus.Active),
    FamilyMember("m-2", "Caio", MemberKind.Adult, MemberRole.Member, MemberStatus.Pending),
)

@Preview(showBackground = true)
@Composable
private fun FamilyScreenPreview() {
    MfpTheme {
        FamilyScreen(state = FamilyUiState.Content(previewMembers), onRetry = {})
    }
}
