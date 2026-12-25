package com.myfamilypal.feature.foods.adapters.inbound

import androidx.lifecycle.viewModelScope
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.common.map
import com.myfamilypal.core.common.typedNumber
import com.myfamilypal.feature.foods.application.DiaryUseCases
import com.myfamilypal.feature.foods.application.FoodsUseCases
import com.myfamilypal.feature.foods.domain.FoodsContext
import com.myfamilypal.feature.foods.domain.NewWeightGoal
import com.myfamilypal.feature.foods.domain.ProfileField
import com.myfamilypal.feature.foods.domain.ProfileWrites
import com.myfamilypal.feature.foods.domain.Sex
import com.myfamilypal.feature.foods.domain.Suggestion
import com.myfamilypal.feature.foods.domain.SuggestionHealthWrites
import com.myfamilypal.feature.foods.domain.SuggestionParams
import com.myfamilypal.feature.foods.domain.SuggestionPrefill
import com.myfamilypal.feature.foods.domain.TargetsInput
import com.myfamilypal.feature.foods.domain.TargetsOrigin
import com.myfamilypal.feature.foods.domain.WeightGoal
import dagger.hilt.android.lifecycle.HiltViewModel
import java.time.LocalDate
import javax.inject.Inject
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

/** What the health area knows, and the member's name for the weight goal; null prefill for a dependent (RN-ALI-MACRO-004). */
data class SuggestionStart(val prefill: SuggestionPrefill?, val goalTitle: String? = null)

/** What the person chose and typed; null and empty follow the prefill. Weights as typed, in the unit of the preferences. */
data class SuggestionForm(
    val goal: WeightGoal? = null,
    val pace: Double? = null,
    val activityLevel: String? = null,
    val informResting: Boolean? = null,
    val resting: String? = null,
    val weight: String = "",
    val targetWeight: String = "",
    val height: String = "",
    val sex: Sex? = null,
    val birthDate: LocalDate? = null,
)

/** The form over the prefill: the choices in force and the values the contract takes. */
class SuggestionChoices(val prefill: SuggestionPrefill, val form: SuggestionForm) {
    val goal = form.goal ?: prefill.goal ?: WeightGoal.Lose
    val activityLevel = form.activityLevel ?: prefill.activityLevel ?: "moderate"
    val recommendedPace = goal.catalog.recommendedPace
    val pace = if (goal == WeightGoal.Maintain) null else form.pace ?: recommendedPace
    val informResting = form.informResting ?: (prefill.restingKcal != null)
    val restingText = form.resting ?: prefill.restingKcal?.toString().orEmpty()
    val asksWeight = prefill.currentWeightKg == null
    val asksTarget = goal != WeightGoal.Maintain && !prefill.hasWeightGoal
    val weightKg = prefill.currentWeightKg ?: number(form.weight, WEIGHT_KG, WeightFormat::stored)
    val targetKg = if (prefill.hasWeightGoal) prefill.targetWeightKg else number(form.targetWeight, WEIGHT_KG, WeightFormat::stored)
    private val restingKcal = if (informResting) number(restingText, RESTING_KCAL)?.toInt() else null
    private val heightCm = number(form.height, HEIGHT_CM)

    val params = SuggestionParams(
        goal = goal,
        activityLevel = activityLevel,
        pacePercentPerWeek = pace,
        restingKcal = restingKcal,
        weightKg = weightKg.takeIf { asksWeight },
        targetWeightKg = targetKg.takeIf { asksTarget },
        heightCm = heightCm,
        sex = form.sex,
        birthDate = form.birthDate,
    )

    /** "Informar meu gasto em repouso" without a value yet: nothing to calculate. */
    val waitingResting = informResting && restingKcal == null

    /** RN-ALI-MACRO-015: [field] is asked when the account misses it, and stays while the person fills it. */
    fun asks(field: ProfileField, missing: List<ProfileField>) = !informResting && (field in missing || when (field) {
        ProfileField.Height -> form.height.isNotEmpty()
        ProfileField.Sex -> form.sex != null
        ProfileField.BirthDate -> form.birthDate != null
        ProfileField.Weight -> false
    })

    /** Only what the health area did not have, or what the person changed (RN-ALI-MACRO-014, -015). */
    fun writes(goalTitle: String) = SuggestionHealthWrites(
        profile = ProfileWrites(
            heightCm = heightCm,
            sex = form.sex,
            birthDate = form.birthDate,
            activityLevel = activityLevel.takeIf { it != prefill.activityLevel },
            restingKcal = restingKcal.takeIf { it != prefill.restingKcal },
        ),
        weightGoal = if (asksTarget && weightKg != null && targetKg != null) NewWeightGoal(weightKg, targetKg, goalTitle) else null,
        weightKg = weightKg.takeIf { asksWeight && !(asksTarget && targetKg != null) },
    )

    private companion object {
        // Limits of QRY-CalculateSuggestedMacroTargets; the resting energy has the range of the health profile (DEC-1951).
        val WEIGHT_KG = 20.0..500.0
        val RESTING_KCAL = 500.0..10_000.0
        val HEIGHT_CM = 50.0..272.0

        fun number(text: String, range: ClosedFloatingPointRange<Double>, toStored: (Double) -> Double = { it }): Double? =
            typedNumber(text).toDoubleOrNull()?.let(toStored)?.takeIf { it in range }
    }
}

/** RF-ALI-MACRO-010: the suggested target of an adult, recalculated by the service at each change. */
@HiltViewModel
class TargetsSuggestViewModel @Inject constructor(diary: DiaryUseCases, useCases: FoodsUseCases, changes: FoodsChanges) : MemberDataViewModel<SuggestionStart>(diary, useCases, changes) {
    private val _form = MutableStateFlow(SuggestionForm())
    val form: StateFlow<SuggestionForm> = _form.asStateFlow()

    /** The last answer; it stays on the screen while the next one comes ([calculating]). */
    private val _result = MutableStateFlow<Suggestion?>(null)
    val result: StateFlow<Suggestion?> = _result.asStateFlow()
    private val _calculating = MutableStateFlow(false)
    val calculating: StateFlow<Boolean> = _calculating.asStateFlow()
    private var calculation: Job? = null

    /** What already reached the health area, so a retry after a failed target does not create the goal twice. */
    private var written: SuggestionHealthWrites? = null

    val today: LocalDate get() = diary.today()

    /** Set by this screen or by "Ajustar": the target was saved, back to it. */
    val notice get() = changes.notice

    override suspend fun fetch(context: FoodsContext, memberId: String): MfpResult<SuggestionStart> {
        if (context.members.any { it.memberId == memberId && it.dependent }) return MfpResult.Success(SuggestionStart(null))
        val start = diary.gateway.calculateSuggestedMacroTargets(context.familyId, memberId, null)
        if (start !is MfpResult.Success) return start.map { SuggestionStart(it.prefill) }
        val prefill = start.value.prefill
        calculate(context, memberId, prefill)
        // Without the saved name the screen shows the default one, "Chegar a 78 kg".
        val title = if (prefill.hasWeightGoal) (diary.gateway.getActiveWeightGoalTitle(context.familyId, memberId) as? MfpResult.Success)?.value else null
        return MfpResult.Success(SuggestionStart(prefill, title))
    }

    fun choose(change: (SuggestionForm) -> SuggestionForm) = change(0, change)

    /** A typed field: calculates when the person pauses. */
    fun type(change: (SuggestionForm) -> SuggestionForm) = change(300, change)

    private fun change(wait: Long, change: (SuggestionForm) -> SuggestionForm) {
        _form.update(change)
        val s = current() ?: return
        calculate(s.context, s.memberId, s.data.prefill ?: return, wait)
    }

    private fun calculate(context: FoodsContext, memberId: String, prefill: SuggestionPrefill, wait: Long = 0) {
        calculation?.cancel()
        val choices = SuggestionChoices(prefill, form.value)
        clearError()
        if (choices.waitingResting) {
            _calculating.value = false
            _result.value = null
            return
        }
        _calculating.value = true
        calculation = viewModelScope.launch {
            delay(wait)
            when (val r = diary.gateway.calculateSuggestedMacroTargets(context.familyId, memberId, choices.params)) {
                is MfpResult.Success -> _result.value = r.value
                is MfpResult.Failure -> {
                    _result.value = null
                    fail(r.error.toAction())
                }
            }
            _calculating.value = false
        }
    }

    /** "Usar esta meta" (C02): the health area first, then the target with origin `suggested`. */
    fun use(goalTitle: String) {
        val s = current() ?: return
        val t = result.value?.suggested ?: return
        if (calculating.value) return
        val writes = SuggestionChoices(s.data.prefill ?: return, form.value).writes(goalTitle)
        val input = TargetsInput(percentMode = true, kcal = t.kcal, proteinG = t.proteinG, carbsG = t.carbsG, fatG = t.fatG, percent = t.percent, origin = TargetsOrigin.Suggested)
        run({ save(s, writes, input) }) { changes.changed(FoodsNotice.TargetsSaved) }
    }

    private suspend fun save(s: MemberData<SuggestionStart>, writes: SuggestionHealthWrites, input: TargetsInput): MfpResult<Unit> {
        if (!writes.isEmpty && writes != written) {
            val sent = diary.gateway.writeSuggestionHealth(s.context.familyId, s.memberId, writes, diary.today())
            if (sent is MfpResult.Failure) return sent
            written = writes
        }
        return diary.gateway.setMemberMacroTargets(s.context.familyId, s.memberId, input)
    }
}
