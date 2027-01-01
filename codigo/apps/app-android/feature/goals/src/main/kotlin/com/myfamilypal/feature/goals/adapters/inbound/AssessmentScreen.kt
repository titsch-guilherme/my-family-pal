package com.myfamilypal.feature.goals.adapters.inbound

import android.icu.text.ListFormatter
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.wrapContentHeight
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.myfamilypal.core.designsystem.components.MfpBanner
import com.myfamilypal.core.designsystem.components.MfpCheckboxCard
import com.myfamilypal.core.designsystem.components.MfpChip
import com.myfamilypal.core.designsystem.components.MfpDateField
import com.myfamilypal.core.designsystem.components.MfpDialog
import com.myfamilypal.core.designsystem.components.MfpDividedList
import com.myfamilypal.core.designsystem.components.MfpField
import com.myfamilypal.core.designsystem.components.MfpFieldKind
import com.myfamilypal.core.designsystem.components.MfpFirstLoad
import com.myfamilypal.core.designsystem.components.MfpListItem
import com.myfamilypal.core.designsystem.components.MfpSegmented
import com.myfamilypal.core.designsystem.components.MfpSkeletonList
import com.myfamilypal.core.designsystem.components.MfpTone
import com.myfamilypal.core.designsystem.components.mfpOneColumn
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.designsystem.theme.mfpLineHeight
import com.myfamilypal.feature.goals.R
import com.myfamilypal.feature.goals.domain.BodyAssessmentRules
import com.myfamilypal.feature.goals.domain.CatalogMetric
import com.myfamilypal.feature.goals.domain.EntrySource
import com.myfamilypal.feature.goals.domain.HealthErrors
import com.myfamilypal.feature.goals.domain.HealthSnapshot
import com.myfamilypal.feature.goals.domain.MeasureCatalog
import com.myfamilypal.feature.goals.domain.MeasureGroup
import com.myfamilypal.feature.goals.domain.Sex

/** Avaliação corporal (RF-SAU-PROGRESSO-007, -008). */
@Composable
fun AssessmentRoute(memberId: String?, viewModel: AssessmentViewModel = hiltViewModel()) {
    LaunchedEffect(memberId) { viewModel.start(memberId) }
    val snapshot by viewModel.snapshot.collectAsStateWithLifecycle()
    val form by viewModel.form.collectAsStateWithLifecycle()
    val busy by viewModel.busy.collectAsStateWithLifecycle()
    val snackbar = remember { SnackbarHostState() }
    CollectHealthEffects(viewModel.effect, snackbar)
    val s = (snapshot as? Load.Ready)?.value
    if (s == null) {
        HealthFrame(stringResource(R.string.assessment_new), snackbar, overline = stringResource(R.string.health_overline_measurements), onBack = viewModel::back) {
            if (snapshot is Load.Failed) LoadFailed(viewModel::retry)
            else MfpFirstLoad(loading = true) { MfpSkeletonList(stringResource(R.string.common_loading)) }
        }
        return
    }
    val vm = viewModel
    val member = vm.member(s)
    val loc = locale()
    val overline = if (member.id == s.viewerId) stringResource(R.string.health_overline_measurements) else stringResource(R.string.health_overline_member, member.name)

    if (form.step == AssessmentStep.Result) {
        val assessment = form.resultId?.let { s.assessment(it) }
        HealthFrame(
            title = stringResource(R.string.assessment_title, assessment?.let { shortDate(it.date, loc) } ?: ""),
            snackbar = snackbar,
            overline = overline,
            onBack = vm::back,
            dock = {
                HealthDock(
                    stringResource(R.string.assessment_view_measures), vm::viewMeasures,
                    leadingIcon = TrashGlyph, leadingLabel = stringResource(R.string.assessment_delete), onLeading = vm::requestDelete,
                )
            },
        ) {
            if (assessment != null) {
                // The result starts one body gap lower, where the form's step line would be.
                Spacer(Modifier.height(0.dp))
                FormColumn { AssessmentResult(s, assessment.id) }
            }
        }
        if (form.delete && assessment != null) {
            val hasEstimate = assessment.estimatedBodyFatPercent != null
            val entries = assessment.measureCount + if (hasEstimate) 1 else 0
            val skinfolds = s.assessmentMeasures(assessment.id).count { MeasureCatalog.measure(it.metric.key)?.group == MeasureGroup.Skinfold }
            MfpDialog(
                title = stringResource(R.string.assessment_delete_title, shortDate(assessment.date, loc)),
                body = stringResource(
                    R.string.assessment_delete_body,
                    entries.toString(),
                    if (hasEstimate) stringResource(R.string.assessment_delete_items_skinfolds_estimate, skinfolds.toString())
                    else stringResource(R.string.assessment_delete_items_measures, entries.toString()),
                ),
                confirm = stringResource(R.string.common_delete),
                dismiss = stringResource(R.string.common_cancel),
                onConfirm = vm::confirmDeleteAssessment,
                onDismiss = vm::cancelDelete,
                danger = true,
                busy = busy,
            )
        }
        return
    }

    // The system back does what the arrow does: from the second step on, one step, and what was typed stays (DIV-2656).
    BackHandler(enabled = form.step != AssessmentStep.Protocol, onBack = vm::back)
    val dock: @Composable () -> Unit = when (form.step) {
        AssessmentStep.Protocol -> ({ HealthDock(stringResource(R.string.common_continue), vm::next) })
        AssessmentStep.Fields -> ({ HealthDock(stringResource(R.string.assessment_save), vm::requestSave, enabled = vm.canSave(form) && !busy) })
        else -> ({ HealthDock(stringResource(R.string.assessment_calc_and_save), vm::save, enabled = vm.canCalculate(s, form) && !busy) })
    }
    HealthFrame(
        title = stringResource(R.string.assessment_new),
        snackbar = snackbar,
        overline = overline,
        onBack = vm::back,
        dock = dock,
    ) {
        when (form.step) {
            AssessmentStep.Protocol -> {
                StepLabel(stringResource(R.string.health_step, "1", "2", stringResource(R.string.assessment_step_protocol)))
                FormColumn { ProtocolStep(form, vm) }
            }
            AssessmentStep.Fields -> {
                StepLabel(stringResource(R.string.health_step, "2", "2", stepName(form)))
                // proto-form-col sx-opt: the dependent's banner, the measures and the fields 10 apart.
                FormColumn {
                    if (vm.isDependent(s)) MfpBanner(stringResource(R.string.assessment_dependent_banner, member.name), tone = MfpTone.Info, icon = InfoGlyph)
                    FieldsStep(form, vm, s)
                }
            }
            else -> {
                StepLabel(stringResource(R.string.assessment_before_calc))
                FormColumn {
                MfpBanner(stringResource(R.string.assessment_profile_banner), tone = MfpTone.Info, icon = InfoGlyph)
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text(stringResource(R.string.assessment_sex), style = MaterialTheme.typography.labelLarge.copy(fontSize = 14.sp, lineHeight = 18.2.sp), color = MfpTheme.colors.textPrimary)
                    MfpSegmented(
                        items = listOf(stringResource(R.string.assessment_male), stringResource(R.string.assessment_female)),
                        selected = when (form.profileSex) {
                            Sex.Male -> 0
                            Sex.Female -> 1
                            null -> -1
                        },
                        onSelect = { i -> vm.selectProfileSex(if (i == 0) Sex.Male else Sex.Female) },
                        label = stringResource(R.string.assessment_sex),
                    )
                }
                MfpDateField(
                    label = stringResource(R.string.assessment_birth_date),
                    value = form.birthDate,
                    onValueChange = { d -> vm.update { it.copy(birthDate = d) } },
                    error = when (vm.birthDateError(s, form)) {
                        HealthErrors.FUTURE_DATE -> stringResource(R.string.progress_error_future_date)
                        HealthErrors.ESTIMATE_ADULT_ONLY -> stringResource(R.string.assessment_error_under18)
                        else -> null
                    },
                    dismissLabel = stringResource(R.string.common_cancel),
                )
                }
            }
        }
    }
    if (form.confirm) {
        val summary = confirmSummary(form, vm)
        val estimate = BodyAssessmentRules.isSkinfoldProtocol(vm.protocolId(form)) && !vm.isDependent(s)
        MfpDialog(
            title = stringResource(R.string.assessment_confirm_title, form.date?.let { shortDate(it, loc) } ?: ""),
            body = if (estimate) stringResource(R.string.assessment_confirm_body, stepName(form, short = true), summary)
            else stringResource(R.string.assessment_confirm_body_no_estimate, stepName(form, short = true), summary),
            confirm = stringResource(R.string.common_save),
            dismiss = stringResource(R.string.assessment_review),
            onConfirm = vm::confirmSave,
            onDismiss = vm::dismissConfirm,
            busy = busy,
        )
    }
}

/** "3 dobras (homens)", "7 dobras (Jackson e Pollock)", "Circunferências completas", "Escolher as medidas" ("3 dobras" short). */
@Composable
private fun stepName(form: AssessmentForm, short: Boolean = false): String = when (form.choice) {
    AssessmentChoice.Skinfold3 -> if (short) stringResource(R.string.assessment_skinfold_short, "3")
    else stringResource(if (form.sex == Sex.Male) R.string.assessment_skinfold3_male else R.string.assessment_skinfold3_female)
    AssessmentChoice.Skinfold7 -> if (short) stringResource(R.string.assessment_skinfold_short, "7") else protocolName(BodyAssessmentRules.skinfold7)
    AssessmentChoice.Circumferences -> protocolName(BodyAssessmentRules.circumferences)
    AssessmentChoice.Custom -> if (short) stringResource(R.string.assessment_protocol_custom_name) else stringResource(R.string.assessment_protocol_custom)
}

/** "peitoral 12,0 mm, abdominal 22,5 mm e coxa 15,0 mm". */
@Composable
private fun confirmSummary(form: AssessmentForm, vm: AssessmentViewModel): String {
    val loc = locale()
    val items = vm.parsed(form).mapNotNull { (id, v) -> v?.let { "${measureName(id).lowerFirst(loc)} ${formatValue(CatalogMetric(id), it, loc)}" } }
    return ListFormatter.getInstance(loc).format(items)
}

@Composable
private fun ColumnScope.ProtocolStep(form: AssessmentForm, vm: AssessmentViewModel) {
    val choose: (AssessmentChoice) -> Unit = { c -> vm.update { it.copy(choice = c) } }
    run {
        MfpCheckboxCard(stringResource(R.string.assessment_protocol_skinfold3), form.choice == AssessmentChoice.Skinfold3, { choose(AssessmentChoice.Skinfold3) }, description = stringResource(R.string.assessment_protocol_skinfold3_help))
        MfpCheckboxCard(protocolName(BodyAssessmentRules.skinfold7), form.choice == AssessmentChoice.Skinfold7, { choose(AssessmentChoice.Skinfold7) }, description = stringResource(R.string.assessment_protocol_skinfold7_help))
        MfpCheckboxCard(protocolName(BodyAssessmentRules.circumferences), form.choice == AssessmentChoice.Circumferences, { choose(AssessmentChoice.Circumferences) }, description = stringResource(R.string.assessment_protocol_circumferences_help))
        MfpCheckboxCard(
            stringResource(R.string.assessment_protocol_custom),
            form.choice == AssessmentChoice.Custom,
            { choose(AssessmentChoice.Custom) },
            description = stringResource(R.string.assessment_protocol_custom_help, MeasureCatalog.measures.count { it.active }.toString()),
        )
    }
    Text(stringResource(R.string.assessment_skinfold_hint), style = MaterialTheme.typography.bodyMedium.copy(lineHeight = 21.sp), color = MfpTheme.colors.textSecondary)
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun ColumnScope.FieldsStep(form: AssessmentForm, vm: AssessmentViewModel, s: HealthSnapshot) {
    val errors = vm.errors(form)
    val ids = vm.fieldIds(form)
    when (form.choice) {
        AssessmentChoice.Circumferences -> {
            GroupLabel(stringResource(R.string.assessment_group_torso))
            MeasureFields(ids.filter { AssessmentViewModel.isTorso(it) }, form, errors, vm)
            GroupLabel(stringResource(R.string.assessment_group_limbs))
            MeasureFields(ids.filter { !AssessmentViewModel.isTorso(it) && (form.showMore || !AssessmentViewModel.isExtraCircumference(it)) }, form, errors, vm)
            if (!form.showMore) {
                val extra = ids.count { AssessmentViewModel.isExtraCircumference(it) }
                StartTextButton(
                    stringResource(R.string.assessment_more_measures, extra.toString(), stringResource(R.string.assessment_more_measures_forearms_calves)),
                    { vm.update { it.copy(showMore = true) } },
                    small = false,
                )
            }
        }
        AssessmentChoice.Custom -> {
            // "Medidas da avaliação": the shortlist as chips plus "Ver as 25 medidas" (RF-SAU-PROGRESSO-007 C03, DIV-029).
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text(stringResource(R.string.assessment_measures_label), style = MaterialTheme.typography.labelLarge.copy(fontSize = 13.sp, lineHeight = 16.9.sp, fontWeight = FontWeight.Bold), color = MfpTheme.colors.textPrimary)
                val label = stringResource(R.string.assessment_measures_label)
                FlowRow(
                    Modifier.semantics { contentDescription = label },
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    (AssessmentViewModel.CUSTOM_SHORTLIST + form.customIds.filterNot { it in AssessmentViewModel.CUSTOM_SHORTLIST }).forEach { id ->
                        MfpChip(measureName(id), selected = id in form.customIds, onClick = { vm.toggleCustom(id) })
                    }
                }
                if (!form.pickerOpen) {
                    StartTextButton(stringResource(R.string.goals_view_all_measures, MeasureCatalog.measures.count { it.active }.toString()), { vm.update { it.copy(pickerOpen = true) } })
                }
            }
            MeasureFields(ids, form, errors, vm)
            if (form.pickerOpen) {
                MeasureCatalog.measures.filter { it.active }.groupBy { it.group }.forEach { (g, list) ->
                    GroupLabel(groupName(g))
                    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        list.forEach { m -> MfpCheckboxCard(measureName(m.id), m.id in form.customIds, { vm.toggleCustom(m.id) }) }
                    }
                }
            }
        }
        else -> MeasureFields(ids, form, errors, vm)
    }
    MfpDateField(
        label = stringResource(R.string.assessment_date),
        value = form.date,
        onValueChange = { d -> vm.update { it.copy(date = d) } },
        error = form.date?.takeIf { it.isAfter(s.today) }?.let { stringResource(R.string.progress_error_future_date) },
        dismissLabel = stringResource(R.string.common_cancel),
        modifier = Modifier.then(if (windowWidth() >= 600 && !mfpOneColumn()) Modifier.fillMaxWidth(0.5f) else Modifier),
        today = s.today,
        todayLabel = stringResource(R.string.goals_date_today),
        yesterdayLabel = stringResource(R.string.goals_date_yesterday),
    )
    if (form.required.isNotEmpty()) {
        StartTextButton(stringResource(R.string.assessment_save_as_free), vm::saveAsFree, small = false)
    }
}

/** Fields with the unit and how to measure, in 2 columns from 600 dp (.sx-fields). */
@Composable
private fun MeasureFields(ids: List<String>, form: AssessmentForm, errors: Map<String, String>, vm: AssessmentViewModel) {
    val columns = if (windowWidth() >= 600 && !mfpOneColumn()) 2 else 1
    Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
        ids.chunked(columns).forEach { row ->
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                row.forEach { id -> Column(Modifier.weight(1f)) { MeasureField(id, form, errors[id], vm) } }
                if (row.size < columns) Column(Modifier.weight(1f)) {}
            }
        }
    }
}

@Composable
private fun MeasureField(id: String, form: AssessmentForm, error: String?, vm: AssessmentViewModel) {
    val measure = MeasureCatalog.measure(id) ?: return
    val range = BodyAssessmentRules.range(measure)
    val message = when (error) {
        null -> null
        HealthErrors.PROTOCOL_INCOMPLETE -> stringResource(R.string.assessment_required_in_protocol)
        else -> if (measure.group == MeasureGroup.Skinfold && range != null) {
            stringResource(R.string.assessment_range_error, range.start.toInt().toString(), range.endInclusive.toInt().toString())
        } else {
            stringResource(R.string.progress_error_positive)
        }
    }
    MfpField(
        label = measureName(id),
        value = form.values[id] ?: "",
        onValueChange = { v -> vm.update { it.copy(values = it.values + (id to v)) } },
        kind = MfpFieldKind.Decimal,
        unit = measure.unit.symbol,
        help = howTo(id),
        error = message,
    )
}

/** Result: the estimate (when there is one) and the entries the assessment created. */
@Composable
private fun AssessmentResult(s: HealthSnapshot, assessmentId: String) {
    val loc = locale()
    val c = MfpTheme.colors
    val a = s.assessment(assessmentId) ?: return
    val estimate = s.assessmentEstimate(a.id)
    if (estimate != null) {
        val count = a.measureCount
        Column(Modifier.fillMaxWidth().background(c.moduleSaudeBg, RoundedCornerShape(20.dp)).padding(20.dp)) {
            Text(
                stringResource(R.string.assessment_result_label, measureName(BodyAssessmentRules.BODY_FAT_MEASURE).withoutUnitSuffix()).uppercase(loc),
                style = MaterialTheme.typography.labelSmall.copy(letterSpacing = 0.72.sp, lineHeight = mfpLineHeight(15.6f)),
                color = c.moduleSaudeFg,
                modifier = Modifier.height(15.6.dp).wrapContentHeight(Alignment.CenterVertically, unbounded = true),
            )
            Text(
                formatValue(estimate.metric, estimate.value, loc),
                style = MaterialTheme.typography.headlineLarge.copy(fontSize = 40.sp, lineHeight = 44.sp, fontFeatureSettings = "tnum"),
                color = c.moduleSaudeFg,
                // sx-result__value: one 44 line box (40 × 1.1).
                modifier = Modifier.height(44.dp).wrapContentHeight(Alignment.CenterVertically, unbounded = true),
            )
            Text(
                stringResource(R.string.assessment_result_note, count.toString()),
                style = MaterialTheme.typography.bodyMedium.copy(lineHeight = 21.sp),
                color = c.moduleSaudeFg,
                modifier = Modifier.padding(top = 4.dp),
            )
        }
    }
    SectionTitle(stringResource(R.string.assessment_recorded_on, shortDate(a.date, loc)))
    val entries = s.assessmentMeasures(a.id) + listOfNotNull(s.assessmentEstimate(a.id))
    MfpDividedList(
        items = entries.map { e ->
            {
                val measure = (e.metric as? CatalogMetric)?.measure
                val skinfold = measure?.group == MeasureGroup.Skinfold
                val title = if (skinfold) skinfoldName(measure!!.id) else metricName(e.metric)
                val meta = when {
                    e.source == EntrySource.EstimatedFromSkinfolds -> stringResource(R.string.progress_estimated_from_skinfolds)
                    skinfold -> stringResource(R.string.assessment_kind_skinfold)
                    else -> null
                }.let { kind ->
                    val goal = s.activeGoals(e.memberId, e.metric).firstOrNull()
                    listOfNotNull(kind, goal?.let { stringResource(R.string.progress_counts_for_lower, it.title) }).joinToString(" · ").ifEmpty { null }
                }
                MfpListItem(
                    title = title,
                    meta = meta,
                    trailing = {
                        Text(
                            formatValue(e.metric, e.value, loc),
                            style = MaterialTheme.typography.bodyLarge.copy(fontWeight = FontWeight.SemiBold, lineHeight = 16.sp, fontFeatureSettings = "tnum"),
                            color = c.textPrimary,
                        )
                    },
                    divided = true,
                )
            }
        },
    )
}
