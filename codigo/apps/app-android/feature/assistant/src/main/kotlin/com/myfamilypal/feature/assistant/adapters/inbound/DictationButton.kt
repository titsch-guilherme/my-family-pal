package com.myfamilypal.feature.assistant.adapters.inbound

import android.Manifest
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.provider.Settings
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts.RequestPermission
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.core.content.ContextCompat
import com.myfamilypal.core.designsystem.components.MfpBanner
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpButtonSize
import com.myfamilypal.core.designsystem.components.MfpButtonStyle
import com.myfamilypal.core.designsystem.components.MfpIconButton
import com.myfamilypal.core.designsystem.components.MfpIconButtonStyle
import com.myfamilypal.core.designsystem.components.MfpTone
import com.myfamilypal.core.designsystem.components.mfpStrokeIcon
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.feature.assistant.R

internal val MICROPHONE: ImageVector by lazy { mfpStrokeIcon("Microphone", "M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3") }

/** The microphone of the device, which the person allows; the tests provide another. */
fun interface MicrophoneAccess {
    /** What to call on a touch: [onAnswer] says whether the app can hear, after asking the person when it has to. */
    @Composable
    fun request(onAnswer: (allowed: Boolean) -> Unit): () -> Unit
}

val LocalMicrophoneAccess = staticCompositionLocalOf<MicrophoneAccess> {
    MicrophoneAccess { onAnswer ->
        val context = LocalContext.current
        val launcher = rememberLauncherForActivityResult(RequestPermission()) { onAnswer(it) }
        return@MicrophoneAccess {
            if (ContextCompat.checkSelfPermission(context, Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) onAnswer(true)
            else launcher.launch(Manifest.permission.RECORD_AUDIO)
        }
    }
}

/** "Ditar", and "Parar de ouvir" while it hears (RF-IA-CONVERSA-015). */
@Composable
internal fun DictationButton(isListening: Boolean, enabled: Boolean, /** Between two sets, talking is the easiest way. */ isProminent: Boolean, onStart: (allowed: Boolean) -> Unit, onStop: () -> Unit) {
    val start = LocalMicrophoneAccess.current.request(onStart)
    if (!isListening) return MfpIconButton(MICROPHONE, stringResource(R.string.assistant_voice_start), start, style = if (isProminent) MfpIconButtonStyle.Tonal else MfpIconButtonStyle.Standard, enabled = enabled)
    val halo = MfpTheme.colors.actionPrimaryBg
    // Still when the person turned the animations of the device off.
    val pulse by rememberInfiniteTransition(label = "listening").animateFloat(0f, 1f, infiniteRepeatable(tween(700), RepeatMode.Reverse), label = "halo")
    MfpIconButton(
        MICROPHONE, stringResource(R.string.assistant_voice_stop), onStop,
        Modifier.drawBehind { if (pulse > 0f) drawCircle(halo.copy(alpha = .22f * pulse), radius = size.minDimension / 2 + 8.dp.toPx() * pulse) },
        style = MfpIconButtonStyle.Filled,
    )
}

/** The microphone was not allowed: only the settings of the device change that. */
@Composable
internal fun MicrophoneDenied() {
    val context = LocalContext.current
    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        MfpBanner(stringResource(R.string.assistant_voice_denied), tone = MfpTone.Warning, icon = MICROPHONE)
        MfpButton(stringResource(R.string.assistant_voice_open_settings), { context.openAppSettings() }, style = MfpButtonStyle.Outline, size = MfpButtonSize.Small)
    }
}

private fun Context.openAppSettings() = startActivity(
    Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.fromParts("package", packageName, null)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK),
)
