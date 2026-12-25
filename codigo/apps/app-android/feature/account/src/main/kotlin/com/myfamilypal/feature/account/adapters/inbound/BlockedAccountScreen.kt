package com.myfamilypal.feature.account.adapters.inbound

import android.content.ClipData
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.text.selection.SelectionContainer
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.ClipEntry
import androidx.compose.ui.platform.LocalClipboard
import androidx.compose.ui.platform.LocalUriHandler
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import com.myfamilypal.core.designsystem.components.MfpBrandLogo
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpButtonStyle
import com.myfamilypal.core.designsystem.components.MfpEmptyState
import com.myfamilypal.core.designsystem.components.MfpEmptyStateText
import com.myfamilypal.core.designsystem.components.MfpEntryScreen
import com.myfamilypal.core.designsystem.components.MfpIconButton
import com.myfamilypal.core.designsystem.components.MfpGlyphs
import com.myfamilypal.core.designsystem.components.MfpSnackbarHost
import com.myfamilypal.core.designsystem.components.MfpSnackbarVisuals
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.feature.account.R
import kotlinx.coroutines.launch

/**
 * "Sua conta está bloqueada" (TELA-IDF-CONTA-BLOQUEADA, RF-IDF-AUTH-012): the same screen for a blocked account and a
 * blocked family, without saying which nor why (RN-IDF-AUTH-014). The only ways out are the support and the login.
 */
@Composable
fun BlockedAccountRoute(viewModel: BlockedAccountViewModel = hiltViewModel()) {
    CollectNavigation(viewModel.navigation)
    val email = stringResource(R.string.blocked_email)
    val copied = stringResource(R.string.blocked_copied)
    val clipboard = LocalClipboard.current
    val uriHandler = LocalUriHandler.current
    val snackbars = remember { SnackbarHostState() }
    val scope = rememberCoroutineScope()
    val copy: () -> Unit = {
        scope.launch {
            clipboard.setClipEntry(ClipEntry(ClipData.newPlainText(email, email)))
            snackbars.currentSnackbarData?.dismiss()
            snackbars.showSnackbar(MfpSnackbarVisuals(copied))
        }
    }
    MfpEntryScreen(
        top = { MfpBrandLogo(name = stringResource(R.string.brand)) },
        middle = {
            MfpEmptyState(
                stringResource(R.string.blocked_title),
                body = stringResource(R.string.blocked_body),
                icon = MfpGlyphs.Lock,
                contentPadding = PaddingValues(vertical = 32.dp),
                heading = true,
                details = {
                    MfpEmptyStateText(stringResource(R.string.blocked_help))
                    Row(horizontalArrangement = Arrangement.spacedBy(4.dp), verticalAlignment = Alignment.CenterVertically) {
                        SelectionContainer(Modifier.weight(1f, fill = false)) {
                            Text(email, style = MaterialTheme.typography.labelLarge, color = MfpTheme.colors.textPrimary)
                        }
                        MfpIconButton(MfpGlyphs.Copy, stringResource(R.string.blocked_copy), copy)
                    }
                },
            )
        },
        bottom = {
            MfpButton(
                stringResource(R.string.blocked_write),
                // Without an e-mail app on the device, the address is copied instead.
                { runCatching { uriHandler.openUri("mailto:$email") }.onFailure { copy() } },
                Modifier.fillMaxWidth(),
                large = true,
            )
            MfpButton(stringResource(R.string.blocked_back), viewModel::backToSignIn, Modifier.fillMaxWidth(), MfpButtonStyle.Text)
        },
        overlay = { MfpSnackbarHost(snackbars, Modifier.align(Alignment.BottomCenter).padding(bottom = 24.dp)) },
    )
}
