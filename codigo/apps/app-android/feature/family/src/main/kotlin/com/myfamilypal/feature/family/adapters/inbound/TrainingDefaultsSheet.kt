package com.myfamilypal.feature.family.adapters.inbound

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.em
import androidx.compose.ui.unit.sp
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.designsystem.components.MfpBanner
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpField
import com.myfamilypal.core.designsystem.components.MfpFieldKind
import com.myfamilypal.core.designsystem.components.MfpFieldRow
import com.myfamilypal.core.designsystem.components.MfpProgressBar
import com.myfamilypal.core.designsystem.components.MfpSheet
import com.myfamilypal.core.designsystem.components.MfpTone
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.feature.family.R
import com.myfamilypal.feature.family.application.FamilyUseCases
import com.myfamilypal.feature.family.domain.TrainingDefaults
import com.myfamilypal.feature.family.domain.TrainingDraft
import com.myfamilypal.feature.family.domain.TrainingField
import com.myfamilypal.feature.family.domain.restClock
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Job
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

// "Padrões de treino" (RF-SAU-TREINO-019): the sheet of Preferências (the adult's own) and of the dependent's profile (the
// guardian). Prototypes Preferencias (treinos, treinosErro) and Dependente (padroesTreino) in
// 05-design/telas/3-aprovado/identidade-e-familia.

/** The defaults of one member as the screen knows them; [saved] is null until they are read. */
data class TrainingUi(val saved: TrainingDefaults? = null, val loadFailed: Boolean = false, val saving: Boolean = false, val saveFailed: Boolean = false)

/** Reads and saves the defaults of one member, for the view model of the screen that shows them. */
class TrainingDefaultsEditor(private val useCases: FamilyUseCases, private val scope: CoroutineScope) {
    private val _state = MutableStateFlow(TrainingUi())
    val state: StateFlow<TrainingUi> = _state.asStateFlow()
    private var target: Pair<String, String>? = null
    private var reading: Job? = null

    fun load(familyId: String, memberId: String) {
        if (target != familyId to memberId) {
            target = familyId to memberId
            _state.value = TrainingUi()
        }
        read()
    }

    /** Reads again ("Tentar de novo"). What is on screen stays when the read fails. */
    fun read() {
        val (familyId, memberId) = target ?: return
        if (_state.value.saving) return
        reading?.cancel()
        _state.update { it.copy(loadFailed = false) }
        reading = scope.launch {
            when (val r = useCases.trainingDefaults(familyId, memberId)) {
                is MfpResult.Success -> _state.update { it.copy(saved = r.value) }
                is MfpResult.Failure -> _state.update { it.copy(loadFailed = it.saved == null) }
            }
        }
    }

    fun clearError() = _state.update { it.copy(saveFailed = false) }

    /** The saved values show at once; when saving fails nothing changes and the sheet keeps what was typed. */
    fun save(defaults: TrainingDefaults, onSaved: () -> Unit) {
        val (familyId, memberId) = target ?: return
        if (_state.value.saving) return
        // A read still on its way would bring the values from before.
        reading?.cancel()
        _state.update { it.copy(saving = true, saveFailed = false) }
        scope.launch {
            when (useCases.setTrainingDefaults(familyId, memberId, defaults)) {
                is MfpResult.Success -> {
                    _state.value = TrainingUi(saved = defaults)
                    onSaved()
                }
                is MfpResult.Failure -> _state.update { it.copy(saving = false, saveFailed = true) }
            }
        }
    }
}

/** "3 × 12 · 3 × 60 s por tempo · descanso 1:30"; null while the values are not read. */
@Composable
internal fun trainingMeta(defaults: TrainingDefaults?): String? = defaults?.let {
    stringResource(R.string.preferences_training_meta, it.sets.toString(), it.reps.toString(), it.durationSeconds.toString(), restClock(it.restSeconds))
}

/** [dependentName]: the name in the text when they are a dependent's; null for one's own. */
@Composable
internal fun TrainingDefaultsSheet(ui: TrainingUi, dependentName: String?, onSave: (TrainingDefaults) -> Unit, onRetry: () -> Unit, onDismiss: () -> Unit) {
    val saved = ui.saved
    // Null until something is typed: the values may still be on their way when the sheet opens.
    var typed by rememberSaveable { mutableStateOf<TrainingDraft?>(null) }
    // The limits show after "Salvar", and then follow what is typed.
    var checked by rememberSaveable { mutableStateOf(false) }
    val draft = typed ?: saved?.let(TrainingDraft::of)
    val submit = {
        checked = true
        draft?.defaults()?.let(onSave)
        Unit
    }
    MfpSheet(onDismiss = onDismiss, title = stringResource(R.string.preferences_training), closeLabel = stringResource(R.string.common_close), busy = ui.saving) {
        // mfp-sheet__body: 15/1.5; the sheet already spaces its children by 16.
        Text(
            if (dependentName == null) stringResource(R.string.preferences_training_body) else stringResource(R.string.preferences_training_body_dependent, dependentName),
            style = MaterialTheme.typography.bodyMedium.copy(fontSize = 15.sp, lineHeight = 1.5.em),
            color = MfpTheme.colors.textSecondary,
        )
        when {
            draft != null -> {
                MfpFieldRow(TrainingField.entries.map<TrainingField, @Composable () -> Unit> { field ->
                    {
                        MfpField(
                            label = label(field),
                            value = draft[field],
                            onValueChange = { typed = draft.with(field, it) },
                            error = if (checked && !draft.isValid(field)) invalid(field) else null,
                            // The number keyboard has no colon: the rest ("1:30") keeps the full one.
                            kind = if (field == TrainingField.Rest) MfpFieldKind.Text else MfpFieldKind.Integer,
                            unit = unit(field),
                            onSubmit = submit,
                        )
                    }
                })
                if (ui.saveFailed) MfpBanner(stringResource(R.string.common_network), tone = MfpTone.Danger)
                MfpButton(stringResource(R.string.common_save), submit, Modifier.fillMaxWidth(), busy = ui.saving)
            }
            // No other value stands in for the ones that could not be read.
            ui.loadFailed -> {
                MfpBanner(stringResource(R.string.common_network), tone = MfpTone.Danger)
                MfpButton(stringResource(R.string.common_retry), onRetry, Modifier.fillMaxWidth())
            }
            else -> MfpProgressBar(stringResource(R.string.common_loading))
        }
    }
}

@Composable
private fun label(field: TrainingField): String = stringResource(
    when (field) {
        TrainingField.Sets -> R.string.preferences_training_sets
        TrainingField.Reps -> R.string.preferences_training_reps
        TrainingField.Duration -> R.string.preferences_training_seconds
        TrainingField.Rest -> R.string.preferences_training_rest
    },
)

@Composable
private fun invalid(field: TrainingField): String = stringResource(
    when (field) {
        TrainingField.Sets -> R.string.preferences_training_sets_invalid
        TrainingField.Reps -> R.string.preferences_training_reps_invalid
        TrainingField.Duration -> R.string.preferences_training_seconds_invalid
        TrainingField.Rest -> R.string.preferences_training_rest_invalid
    },
)

@Composable
private fun unit(field: TrainingField): String? = when (field) {
    TrainingField.Sets, TrainingField.Reps -> null
    TrainingField.Duration -> stringResource(R.string.preferences_training_unit_seconds)
    TrainingField.Rest -> stringResource(R.string.preferences_training_unit_minutes)
}
