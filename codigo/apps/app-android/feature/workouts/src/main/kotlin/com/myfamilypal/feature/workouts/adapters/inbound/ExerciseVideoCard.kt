package com.myfamilypal.feature.workouts.adapters.inbound

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.LocalMinimumInteractiveComponentSize
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalUriHandler
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.myfamilypal.core.designsystem.components.MfpBanner
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpButtonSize
import com.myfamilypal.core.designsystem.components.MfpButtonStyle
import com.myfamilypal.core.designsystem.components.MfpCard
import com.myfamilypal.core.designsystem.components.MfpCardTitle
import com.myfamilypal.core.designsystem.components.MfpField
import com.myfamilypal.core.designsystem.components.MfpFieldKind
import com.myfamilypal.core.designsystem.components.MfpGlyphs
import com.myfamilypal.core.designsystem.components.MfpSheet
import com.myfamilypal.core.designsystem.components.MfpTone
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.feature.workouts.R
import com.myfamilypal.feature.workouts.application.FamilyVideo
import com.myfamilypal.feature.workouts.domain.VideoLink

/**
 * "Vídeo da família" of the exercise detail (RF-SAU-EXERCICIO-007): the YouTube link the family keeps. It opens outside
 * the app, and nothing of YouTube (player, thumbnail, title) is loaded here (RN-SAU-EXERCICIO-009, RNF-PRIV-004).
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
internal fun ExerciseVideoCard(family: FamilyVideo, busy: Boolean, onEdit: () -> Unit, onRemove: () -> Unit) {
    val c = MfpTheme.colors
    val uriHandler = LocalUriHandler.current
    val video = family.video
    MfpCard(Modifier.fillMaxWidth()) {
        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            MfpCardTitle(stringResource(R.string.exercises_family_video))
            if (video != null) {
                val date = mediumDate(video.addedOn)
                val added = family.addedBy?.let { stringResource(R.string.exercises_video_added_by, it, date) } ?: stringResource(R.string.exercises_video_added_on, date)
                Text(
                    stringResource(R.string.health_join_dot, video.url.removePrefix("https://"), added),
                    style = MaterialTheme.typography.bodySmall.copy(fontSize = 13.sp, lineHeight = 18.2.sp, fontWeight = FontWeight.Normal), color = c.textSecondary,
                )
            } else {
                Text(stringResource(R.string.exercises_video_intro), style = bodySm(), color = c.textSecondary)
            }
            // The Material button reserves 48 dp inside the ones MfpButton already adds; the touch area stays 48 dp.
            CompositionLocalProvider(LocalMinimumInteractiveComponentSize provides 0.dp) {
                FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    if (video == null) {
                        MfpButton(stringResource(R.string.exercises_add_video), onEdit, Modifier.overflowTouchTarget(), style = MfpButtonStyle.Outline, size = MfpButtonSize.Small)
                    } else {
                        MfpButton(stringResource(R.string.exercises_watch_video), { runCatching { uriHandler.openUri(video.url) } }, Modifier.overflowTouchTarget(), size = MfpButtonSize.Small, icon = MfpGlyphs.External)
                        if (family.canChange) {
                            MfpButton(stringResource(R.string.exercises_change_video), onEdit, Modifier.overflowTouchTarget(), style = MfpButtonStyle.Outline, size = MfpButtonSize.Small)
                            MfpButton(stringResource(R.string.exercises_remove_video), onRemove, Modifier.overflowTouchTarget(), style = MfpButtonStyle.Text, size = MfpButtonSize.Small, busy = busy)
                        }
                    }
                }
            }
            if (video != null) Text(stringResource(R.string.exercises_video_outside), style = bodySm(), color = c.textSecondary)
        }
    }
}

/** BibliotecaExercicios · adicionarVideo and videoInvalido: the link, checked before anything is sent. */
@Composable
internal fun ExerciseVideoSheet(sheet: VideoSheetUi, busy: Boolean, onType: (String) -> Unit, onSave: () -> Unit, onDismiss: () -> Unit) {
    MfpSheet(
        onDismiss = onDismiss,
        title = stringResource(R.string.exercises_video_title),
        closeLabel = stringResource(R.string.common_close),
        busy = busy,
        unsaved = sheet.link.isNotEmpty(),
        // bl-panel: 8 below the button, besides the padding of the sheet.
        actions = { MfpButton(stringResource(R.string.common_save), onSave, Modifier.padding(bottom = 8.dp).fillMaxWidth(), busy = busy, large = true) },
    ) {
        // A sheet does not close on an error: it says it inside (MfpSheet).
        if (sheet.failed) MfpBanner(stringResource(R.string.exercises_video_failed), tone = MfpTone.Danger)
        MfpField(
            label = stringResource(R.string.exercises_video_link),
            value = sheet.link,
            onValueChange = onType,
            placeholder = stringResource(R.string.exercises_video_link_placeholder),
            help = stringResource(R.string.exercises_video_link_help),
            error = if (sheet.invalid) stringResource(R.string.exercises_video_link_invalid) else null,
            maxLength = VideoLink.MAX_LENGTH,
            // The plain keyboard, without the capitals of a text field: a link starts in lower case.
            kind = MfpFieldKind.Search,
            onSubmit = onSave,
        )
    }
}
