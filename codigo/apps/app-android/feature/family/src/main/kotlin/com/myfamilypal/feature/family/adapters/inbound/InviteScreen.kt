package com.myfamilypal.feature.family.adapters.inbound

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
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.feature.family.R

/** PLACEHOLDER: destino do deep link `/invite/{token}`. O caso de uso AcceptInvite entra com o serviço. */
@Composable
fun InviteRoute(token: String) {
    val navigator = LocalMfpNavigator.current
    Column(Modifier.fillMaxSize().padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Text(stringResource(R.string.family_invite_title), style = MaterialTheme.typography.headlineLarge)
        // Não exibir o token inteiro: é um segredo de curta duração.
        Text(stringResource(R.string.family_invite_body, token.take(4) + "…"), style = MaterialTheme.typography.bodyLarge)
        MfpButton(stringResource(R.string.family_invite_close), onClick = navigator::back)
    }
}
