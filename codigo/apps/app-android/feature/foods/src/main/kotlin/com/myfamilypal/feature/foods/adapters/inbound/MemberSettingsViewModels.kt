package com.myfamilypal.feature.foods.adapters.inbound

import androidx.lifecycle.viewModelScope
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.foods.application.DiaryUseCases
import com.myfamilypal.feature.foods.application.FoodsUseCases
import com.myfamilypal.feature.foods.domain.DailyAmount
import com.myfamilypal.feature.foods.domain.DiaryRules
import com.myfamilypal.feature.foods.domain.DietaryRestrictions
import com.myfamilypal.feature.foods.domain.FoodIngredient
import com.myfamilypal.feature.foods.domain.HealthNoticeSeen
import com.myfamilypal.feature.foods.domain.FoodsContext
import com.myfamilypal.feature.foods.domain.MemberTargets
import com.myfamilypal.feature.foods.domain.PercentSplit
import com.myfamilypal.feature.foods.domain.TargetsInput
import dagger.hilt.android.lifecycle.HiltViewModel
import javax.inject.Inject
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

// Screen state of the member's nutrition settings: the macro target (prototype MetaNutricional) and the diet and
// allergies (prototype Restricoes). Both are per member: an adult opens any member's, a dependent only her own.

/** Whose settings: the member, the user's context and whether it is the user's own. */
data class MemberData<T>(val context: FoodsContext, val memberId: String, val data: T) {
    val self get() = memberId == context.memberId
    val member get() = context.members.firstOrNull { it.memberId == memberId }
    val memberName get() = member?.displayName ?: context.memberNames[memberId].orEmpty()
    val dependent get() = member?.dependent == true

    /** "você" for the user, else the member's name (history and "Última alteração"); none when they left the family. */
    fun who(id: String, you: String): String? = if (id == context.memberId) you else context.authorName(id)
}

/** Loads one member's data and reloads it when another screen changes it. */
abstract class MemberDataViewModel<T>(protected val diary: DiaryUseCases, useCases: FoodsUseCases, changes: FoodsChanges) : FoodsBaseViewModel(useCases, changes) {
    private val _state = MutableStateFlow<Load<MemberData<T>>>(Load.Loading)
    val state: StateFlow<Load<MemberData<T>>> = _state.asStateFlow()
    /** The member of the route, and the one on the screen, which the chips change. */
    private var opened: String? = null
    private var asked: String? = null
    private var loaded = false

    /** The screen has no member selector: without its member it closes, never turning into the user's own (DIV-2148). */
    private var onlyThisMember = false
    private var left = false

    protected abstract suspend fun fetch(context: FoodsContext, memberId: String): MfpResult<T>

    init {
        reloadOnChanges { if (loaded) refresh() }
    }

    /**
     * Runs again when the person comes back to the screen: the member picked in the chips stays. [onlyThisMember]: the screen
     * does not let choose whose data it is.
     */
    fun load(memberId: String, onlyThisMember: Boolean = false) {
        this.onlyThisMember = onlyThisMember
        if (opened == memberId && loaded) return
        if (opened != memberId) asked = memberId
        opened = memberId
        _state.value = Load.Loading
        refresh()
    }

    fun retry() {
        _state.value = Load.Loading
        refresh()
    }

    fun takeNotice() = changes.take()

    /** Back to the screen below, once. */
    protected fun leave() {
        if (left) return
        left = true
        emit(FoodsEffect.Back)
    }

    protected fun current() = (state.value as? Load.Ready)?.value

    /** Another member's data on the same screen (the member chips). */
    fun pick(memberId: String) {
        if (memberId == current()?.memberId) return
        loaded = false
        asked = memberId
        _state.value = Load.Loading
        refresh()
    }

    private fun refresh() {
        val wanted = asked
        viewModelScope.launch {
            val r = useCases.context()
            if (r is MfpResult.Failure) {
                _state.value = Load.Failed(r.error)
                return@launch
            }
            val ctx = (r as MfpResult.Success).value
            val member = when (val m = diary.memberOf(ctx, wanted)) {
                is MfpResult.Failure -> {
                    if (wanted == asked) _state.value = Load.Failed(m.error)
                    return@launch
                }
                is MfpResult.Success -> m.value
            }
            if (onlyThisMember && diary.left(ctx, wanted, member)) {
                // They left the family with the screen open: what is typed in it would be saved to the user (DIV-2148).
                if (wanted == asked && !left) {
                    leave()
                    // The screens below read the family again too.
                    changes.changed()
                }
                return@launch
            }
            val d = fetch(ctx, member)
            // Another member was picked meanwhile: this answer is late.
            if (wanted != asked) return@launch
            _state.value = when (d) {
                is MfpResult.Failure -> Load.Failed(d.error)
                is MfpResult.Success -> Load.Ready(MemberData(ctx, member, d.value)).also { loaded = true }
            }
        }
    }
}

/** RF-ALI-MACRO-001 to -005, -008, -009, -011. */
@HiltViewModel
class TargetsViewModel @Inject constructor(diary: DiaryUseCases, useCases: FoodsUseCases, changes: FoodsChanges) : MemberDataViewModel<MemberTargets>(diary, useCases, changes) {
    override suspend fun fetch(context: FoodsContext, memberId: String) = diary.gateway.getMemberMacroTargets(context.familyId, memberId, includeHistory = true)

    private val _goalSplit = MutableStateFlow<PercentSplit?>(null)

    /** The split "Restaurar" goes back to; `null` while it loads ([loadGoalSplit]). */
    val goalSplit: StateFlow<PercentSplit?> = _goalSplit.asStateFlow()

    /**
     * RN-ALI-MACRO-012: the split of the member's weight goal, or the one of "Manter peso" without a goal, for a dependent
     * (no suggestion, RN-ALI-MACRO-004) and when the goal cannot be read.
     */
    fun loadGoalSplit(s: MemberData<MemberTargets>) {
        _goalSplit.value = null
        viewModelScope.launch {
            val goal = if (s.dependent) null else (diary.gateway.calculateSuggestedMacroTargets(s.context.familyId, s.memberId, null) as? MfpResult.Success)?.value?.prefill?.goal
            _goalSplit.value = goal?.split ?: DiaryRules.DEFAULT_SPLIT
        }
    }

    /** CMD-SetMemberMacroTargets; back to the target, which says it was saved. */
    fun save(input: TargetsInput) {
        val s = current() ?: return
        run({ diary.gateway.setMemberMacroTargets(s.context.familyId, s.memberId, input) }) {
            changes.changed(FoodsNotice.TargetsSaved)
            leave()
        }
    }

    val keptStale get() = changes.keptStale

    /** "Manter" (RF-ALI-MACRO-012): the notice comes back only when the weight changes again. */
    fun keepStale(s: MemberData<MemberTargets>) = changes.keepStale(staleKey(s))

    /** CMD-DeleteMemberMacroTargets (RF-ALI-MACRO-005). */
    fun remove() {
        val s = current() ?: return
        run({ diary.gateway.deleteMemberMacroTargets(s.context.familyId, s.memberId) }) {
            changes.changed()
            emit(FoodsEffect.Snackbar(FoodsNotice.TargetsRemoved))
        }
    }
}

internal fun staleKey(s: MemberData<MemberTargets>) = "${s.context.familyId}|${s.memberId}|${s.data.currentWeightKg}"

/** RF-ALI-MACRO-013: the list and its commands; "Adicionar alimento" chooses the food in the two steps of [picker]. */
@HiltViewModel
class DailyFoodsViewModel @Inject constructor(diary: DiaryUseCases, useCases: FoodsUseCases, changes: FoodsChanges) : MemberDataViewModel<MemberTargets>(diary, useCases, changes) {
    val picker = FoodPicker(useCases, viewModelScope)

    override suspend fun fetch(context: FoodsContext, memberId: String) = diary.gateway.getMemberMacroTargets(context.familyId, memberId, includeHistory = false)

    fun add() {
        val s = current() ?: return
        clearError()
        picker.open(s.context)
    }

    /** A food already in the list has its amount replaced (RN-ALI-MACRO-017). A refusal stays on the quantity step. */
    fun chosen(food: FoodIngredient) = set(food.foodId, DailyAmount(food.measureId, food.quantity)) { picker.close() }

    fun remove(foodId: String) = set(foodId, null) {}

    private fun set(foodId: String, amount: DailyAmount?, onDone: () -> Unit) {
        val s = current() ?: return
        run({ diary.gateway.setDailyFood(s.context.familyId, s.memberId, foodId, amount) }) {
            changes.changed()
            onDone()
        }
    }
}

/** RF-ALI-RESTRICAO-001, -002, -003. */
@HiltViewModel
class RestrictionsViewModel @Inject constructor(
    diary: DiaryUseCases,
    useCases: FoodsUseCases,
    changes: FoodsChanges,
    private val healthNotice: HealthNoticeSeen,
) : MemberDataViewModel<DietaryRestrictions>(diary, useCases, changes) {
    private val _firstOpening = MutableStateFlow(false)

    /** The health notice shows only on the first opening on this device (prototype Restricoes, state `ver`). */
    val firstOpening: StateFlow<Boolean> = _firstOpening.asStateFlow()

    init {
        viewModelScope.launch { _firstOpening.value = healthNotice.firstOpening() }
    }

    override suspend fun fetch(context: FoodsContext, memberId: String) = diary.gateway.getDietaryRestrictions(context.familyId, memberId)

    fun save(diet: String?, restrictions: List<String>) {
        val s = current() ?: return
        run({ diary.gateway.setDietaryRestrictions(s.context.familyId, s.memberId, diet, restrictions) }) {
            changes.changed(FoodsNotice.RestrictionsSaved)
            leave()
        }
    }
}
