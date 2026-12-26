package com.myfamilypal.feature.family.adapters.inbound

import android.content.res.Resources
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.em
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewModelScope
import com.myfamilypal.core.designsystem.components.MfpCheckboxCard
import com.myfamilypal.core.designsystem.components.MfpDividedList
import com.myfamilypal.core.designsystem.components.MfpListItem
import com.myfamilypal.core.designsystem.components.MfpSegmented
import com.myfamilypal.core.designsystem.components.MfpSheet
import com.myfamilypal.core.designsystem.sound.MfpRestSound
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.AppLanguage
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MemberPreferencesStore
import com.myfamilypal.core.navigation.MemberPreferencesStore.Change
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.navigation.RestSound
import com.myfamilypal.core.navigation.UnitChoice
import com.myfamilypal.feature.family.R
import com.myfamilypal.feature.family.application.FamilyUseCases
import com.myfamilypal.feature.family.domain.TrainingDefaults
import com.myfamilypal.core.common.MfpResult
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

// Preferências (TELA-IDF-PREFERENCIAS, r27 and r28 of module 01; IDF-P-25, -26 and -28): the preferences of the account
// that uses the app, valid on all its devices and for everything it sees. The adult opens it from the own profile; the
// dependent with a linked account, from the Family tab. Prototype 05-design/telas/3-aprovado/identidade-e-familia/Preferencias,
// state `adulto`: Idioma, Unidades, Som do fim do descanso (RF-SAU-EXECUCAO-014, r31) and Personalizar navegação, with no
// save button. Each choice applies at once and goes to
// the account (ADR-0042 preference pattern, ADR-0070, ADR-0082). On Android the language is applied with the system's
// per-app language (RN-IDF-MEMBRO-016): the app does that when the account's language changes.

/** Who sees Preferências: the adult, the dependent (a note, back to Família) or someone without a family. */
@HiltViewModel
class PreferencesViewModel @Inject constructor(
    useCases: FamilyUseCases,
    env: FamilyDataEnvironment,
    val preferences: MemberPreferencesStore,
) : FamilyBaseViewModel(useCases, env) {
    private val _family = MutableStateFlow<FamilyData?>(null)
    val family: StateFlow<FamilyData?> = _family.asStateFlow()
    private val _hasFamily = MutableStateFlow(true)
    val hasFamily: StateFlow<Boolean> = _hasFamily.asStateFlow()

    /** The adult's own training defaults (RF-SAU-TREINO-019); the dependent's are the guardian's to change. */
    val training = TrainingDefaultsEditor(useCases, viewModelScope)

    init {
        viewModelScope.launch {
            env.snapshots.read()?.toData()?.let { _family.value = it }
            reload()
        }
    }

    override suspend fun reload(): Boolean {
        val r = useCases.loadFamily()
        if (r is MfpResult.Success) {
            _family.value = r.value
            r.value.viewer.let { if (!it.isDependent) training.load(it.familyId, it.memberId) }
        }
        // Without a family (the service says the person has none): only Idioma and Unidades.
        if (r is MfpResult.Failure && r.error is com.myfamilypal.core.common.MfpError.NotFound) _hasFamily.value = false
        return r is MfpResult.Success
    }

    fun pickLanguage(language: AppLanguage?) = viewModelScope.launch { preferences.update(language = Change.Set(language)) }
    fun pickUnits(units: UnitChoice) = viewModelScope.launch { preferences.update(units = Change.Set(units)) }
    fun pickRestSound(sound: RestSound) = viewModelScope.launch { preferences.update(restSound = Change.Set(sound)) }
}

internal enum class PreferencesSheet { Language, Units, Training, RestSound }

/** Name of a language in its own language (the catalog keeps them so). */
@Composable
internal fun languageName(language: AppLanguage): String =
    stringResource(if (language == AppLanguage.Portuguese) R.string.preferences_language_portuguese else R.string.preferences_language_english)

/** The language of the device (Settings > System > Languages), not the app's own. */
internal fun systemLanguage(): AppLanguage = AppLanguage.ofSystem(Resources.getSystem().configuration.locales[0].toLanguageTag())

@Composable
fun PreferencesRoute(vm: PreferencesViewModel = hiltViewModel()) {
    val state by vm.preferences.state.collectAsStateWithLifecycle()
    val family by vm.family.collectAsStateWithLifecycle()
    val hasFamily by vm.hasFamily.collectAsStateWithLifecycle()
    val training by vm.training.state.collectAsStateWithLifecycle()
    PreferencesContent(
        language = state.preferences.language?.value,
        units = state.preferences.units?.value,
        restSound = state.preferences.restSound?.value,
        family = family,
        hasFamily = hasFamily,
        onLanguage = { vm.pickLanguage(it) },
        onUnits = { vm.pickUnits(it) },
        training = training,
        onTrainingOpen = vm.training::clearError,
        onTrainingSave = vm.training::save,
        onTrainingRetry = vm.training::read,
        onRestSound = { vm.pickRestSound(it) },
    )
}

/** The screen without the view model (capture tests): [language] and [units] are the account's choices. */
@Composable
internal fun PreferencesContent(
    language: AppLanguage?,
    units: UnitChoice?,
    family: FamilyData?,
    hasFamily: Boolean = true,
    system: AppLanguage = systemLanguage(),
    initialSheet: PreferencesSheet? = null,
    initialGranular: Boolean = false,
    restSound: RestSound? = null,
    onLanguage: (AppLanguage?) -> Unit,
    onUnits: (UnitChoice) -> Unit,
    training: TrainingUi = TrainingUi(),
    onTrainingOpen: () -> Unit = {},
    onTrainingSave: (TrainingDefaults, onSaved: () -> Unit) -> Unit = { _, _ -> },
    onTrainingRetry: () -> Unit = {},
    onRestSound: (RestSound) -> Unit = {},
    /** Plays the sound just picked (RF-SAU-EXECUCAO-014 C02); tests record it instead. */
    playRestSound: ((RestSound) -> Unit)? = null,
) {
    val navigator = LocalMfpNavigator.current
    val snackbar = remember { SnackbarHostState() }
    var sheet by rememberSaveable { mutableStateOf(initialSheet) }
    var granular by rememberSaveable { mutableStateOf(initialGranular) }
    val dependent = family?.viewer?.isDependent == true
    // The language the app shows now: the default of units follows it (RN-IDF-MEMBRO-018).
    val shown = AppLanguage.ofSystem(LocalConfiguration.current.locales[0].toLanguageTag())
    val effective = UnitChoice.effective(units, shown)
    val languageMeta = language?.let { languageName(it) } ?: stringResource(R.string.preferences_language_system_summary, languageName(system))
    val unitsMeta = stringResource(
        when (effective.system) {
            UnitChoice.System.International -> R.string.preferences_units_international_summary
            UnitChoice.System.Imperial -> R.string.preferences_units_imperial_summary
            null -> R.string.preferences_units_custom_summary
        },
    )
    val context = LocalContext.current
    val sound = restSound ?: RestSound.Classic
    val soundName: @Composable (RestSound) -> String = { stringResource(if (it == RestSound.Low) R.string.preferences_rest_sound_low else R.string.preferences_rest_sound_classic) }
    val play = playRestSound ?: { s: RestSound -> MfpRestSound.play(context, low = s == RestSound.Low) }
    val wide = familyListDetail() && family != null
    FamilyFrame(
        title = stringResource(R.string.preferences_title),
        snackbar = snackbar,
        back = true,
        maxWidth = 720.dp,
        snackbarBottom = 24.dp,
        side = if (wide) ({ FamilyListPane(family!!, selected = family.viewer.memberId.takeIf { !dependent }) }) else null,
    ) {
        Text(stringResource(R.string.preferences_subtitle), style = MaterialTheme.typography.bodyMedium, color = MfpTheme.colors.textSecondary)
        MfpDividedList(
            items = buildList<@Composable () -> Unit> {
                add { MfpListItem(stringResource(R.string.preferences_language), meta = languageMeta, chevron = true, divided = true, onClick = { sheet = PreferencesSheet.Language }) }
                add {
                    MfpListItem(stringResource(R.string.preferences_units), meta = unitsMeta, chevron = true, divided = true, onClick = {
                        granular = effective.system == null
                        sheet = PreferencesSheet.Units
                    })
                }
                add { MfpListItem(stringResource(R.string.preferences_rest_sound), meta = soundName(sound), chevron = true, divided = true, onClick = { sheet = PreferencesSheet.RestSound }) }
                if (hasFamily) add {
                    MfpListItem(stringResource(R.string.navigation_customize), meta = stringResource(R.string.preferences_navigation_meta), chevron = true, divided = true, onClick = { navigator.navigate(MfpRoute.NavigationSettings) })
                }
                // Only the adult: a dependent's defaults are changed by the guardian, in the dependent's profile (C07).
                if (hasFamily && family != null && !dependent) add {
                    MfpListItem(stringResource(R.string.preferences_training), meta = trainingMeta(training.saved), chevron = true, divided = true, onClick = {
                        onTrainingOpen()
                        sheet = PreferencesSheet.Training
                    })
                }
            },
        )
        if (dependent) Text(stringResource(R.string.preferences_dependent_note), style = MaterialTheme.typography.bodySmall.copy(lineHeight = 1.5.em), color = MfpTheme.colors.textSecondary)
    }
    // Language and units: each pick is saved at once (no Salvar), so closing never asks to discard (RN-APP-TELA-006 does not apply).
    when (sheet) {
        PreferencesSheet.Language -> MfpSheet(onDismiss = { sheet = null }, title = stringResource(R.string.preferences_language), closeLabel = stringResource(R.string.common_close), unsaved = false) {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                MfpCheckboxCard(stringResource(R.string.preferences_language_system), language == null, { onLanguage(null) }, description = stringResource(R.string.preferences_language_system_now, languageName(system)), radio = true)
                AppLanguage.entries.forEach { l -> MfpCheckboxCard(languageName(l), language == l, { onLanguage(l) }, radio = true) }
            }
        }
        PreferencesSheet.Units -> MfpSheet(onDismiss = { sheet = null }, title = stringResource(R.string.preferences_units), closeLabel = stringResource(R.string.common_close), unsaved = false) {
            val showGranular = granular || effective.system == null
            // mfp-sheet__body: 15/1.5; the sheet already spaces its children by 16.
            Text(stringResource(R.string.preferences_units_body), style = MaterialTheme.typography.bodyMedium.copy(fontSize = 15.sp, lineHeight = 1.5.em), color = MfpTheme.colors.textSecondary)
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                MfpCheckboxCard(stringResource(R.string.preferences_units_international), !showGranular && effective.system == UnitChoice.System.International, {
                    granular = false
                    onUnits(UnitChoice.International)
                }, description = stringResource(R.string.preferences_units_international_detail), radio = true)
                MfpCheckboxCard(stringResource(R.string.preferences_units_imperial), !showGranular && effective.system == UnitChoice.System.Imperial, {
                    granular = false
                    onUnits(UnitChoice.Imperial)
                }, description = stringResource(R.string.preferences_units_imperial_detail), radio = true)
                MfpCheckboxCard(stringResource(R.string.preferences_units_custom), showGranular, { granular = true }, description = stringResource(R.string.preferences_units_custom_detail), radio = true)
            }
            if (showGranular) Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                UnitGroup(stringResource(R.string.preferences_units_body_weight), listOf("kg", "lb"), effective.bodyWeight.ordinal) { onUnits(effective.copy(bodyWeight = UnitChoice.Mass.entries[it])) }
                UnitGroup(stringResource(R.string.preferences_units_body_measures), listOf("cm", "in"), effective.bodyMeasures.ordinal) { onUnits(effective.copy(bodyMeasures = UnitChoice.Length.entries[it])) }
                UnitGroup(stringResource(R.string.preferences_units_training_load), listOf("kg", "lb"), effective.trainingLoad.ordinal) { onUnits(effective.copy(trainingLoad = UnitChoice.Mass.entries[it])) }
                UnitGroup(stringResource(R.string.preferences_units_food), listOf("g, ml", "oz, fl oz"), effective.food.ordinal) { onUnits(effective.copy(food = UnitChoice.Food.entries[it])) }
                Text(stringResource(R.string.preferences_units_fixed_note), style = MaterialTheme.typography.bodySmall.copy(lineHeight = 1.5.em), color = MfpTheme.colors.textSecondary)
            }
        }
        // The four values are saved together, with Salvar.
        PreferencesSheet.Training -> TrainingDefaultsSheet(training, dependentName = null, onSave = { onTrainingSave(it) { sheet = null } }, onRetry = onTrainingRetry, onDismiss = { sheet = null })
        PreferencesSheet.RestSound -> MfpSheet(onDismiss = { sheet = null }, title = stringResource(R.string.preferences_rest_sound), closeLabel = stringResource(R.string.common_close), unsaved = false) {
            Text(stringResource(R.string.preferences_rest_sound_body), style = MaterialTheme.typography.bodyMedium.copy(fontSize = 15.sp, lineHeight = 1.5.em), color = MfpTheme.colors.textSecondary)
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                listOf(RestSound.Classic to R.string.preferences_rest_sound_classic_detail, RestSound.Low to R.string.preferences_rest_sound_low_detail).forEach { (s, detail) ->
                    MfpCheckboxCard(soundName(s), sound == s, {
                        play(s)
                        onRestSound(s)
                    }, description = stringResource(detail), radio = true)
                }
            }
        }
        null -> Unit
    }
}

/** One group of the granular mode: its label and the two units as a segmented control (RF-IDF-MEMBRO-012 C03). */
@Composable
private fun UnitGroup(label: String, options: List<String>, selected: Int, onSelect: (Int) -> Unit) {
    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
        Text(label, style = MaterialTheme.typography.labelLarge)
        MfpSegmented(options, selected, onSelect, label = label)
    }
}

/** "Preferências": on the own profile (adult) and, for the dependent with a linked account, in the Family tab. */
@Composable
internal fun PreferencesEntry(modifier: Modifier = Modifier) {
    val navigator = LocalMfpNavigator.current
    MfpListItem(
        title = stringResource(R.string.preferences_title),
        modifier = modifier,
        meta = stringResource(R.string.preferences_entry_meta),
        chevron = true,
        onClick = { navigator.navigate(MfpRoute.FamilyPreferences) },
    )
}
