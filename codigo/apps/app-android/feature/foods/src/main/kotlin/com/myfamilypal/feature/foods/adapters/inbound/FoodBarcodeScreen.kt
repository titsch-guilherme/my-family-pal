package com.myfamilypal.feature.foods.adapters.inbound

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.material3.SnackbarHostState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewModelScope
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.designsystem.components.MfpActionDock
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.navigation.CreatedFood
import com.myfamilypal.core.navigation.IngredientFor
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.foods.R
import com.myfamilypal.feature.foods.application.DiaryUseCases
import com.myfamilypal.feature.foods.application.FoodsUseCases
import com.myfamilypal.feature.foods.domain.BarcodeFormat
import com.myfamilypal.feature.foods.domain.Barcodes
import com.myfamilypal.feature.foods.domain.FoodsContext
import dagger.hilt.android.lifecycle.HiltViewModel
import javax.inject.Inject
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

// "Ler código de barras" of the food list (RF-ALI-ALIMENTO-002, -008; prototype Alimentos): the same reader as
// "Adicionar alimento", without a meal. A food found opens its detail; a code not found offers the form with it.
// Opened from the assistant (RF-IA-CONVERSA-010), it only reads the code.
// Opened from "Escolha o ingrediente" (RF-ALI-RECEITA-013, RF-ALI-ALIMENTO-022), the food goes back to the form that asked.

@HiltViewModel
class FoodBarcodeViewModel @Inject constructor(private val diary: DiaryUseCases, useCases: FoodsUseCases, changes: FoodsChanges, private val createdFood: CreatedFood) :
    FoodsBaseViewModel(useCases, changes), BarcodeScanner {
    data class State(val context: FoodsContext, val scan: Scan = Scan.Camera, val found: String? = null)

    private val _state = MutableStateFlow<Load<State>>(Load.Loading)
    val state: StateFlow<Load<State>> = _state.asStateFlow()

    /** Counts the steps opened: an answer asked in an earlier one is late. */
    private var step = 0

    /** Opened from the conversation with the assistant: the code goes back to it, and the assistant looks for the food. */
    var givesCode = false

    init {
        load()
    }

    fun retry() = load()

    private fun load() {
        _state.value = Load.Loading
        viewModelScope.launch {
            _state.value = when (val r = useCases.context()) {
                is MfpResult.Failure -> Load.Failed(r.error)
                is MfpResult.Success -> Load.Ready(State(r.value))
            }
        }
    }

    private fun current() = (state.value as? Load.Ready)?.value
    private fun update(f: (State) -> State) = _state.update { s -> if (s is Load.Ready) Load.Ready(f(s.value)) else s }

    fun openScanner() {
        step++
        clearError()
        update { it.copy(scan = Scan.Camera) }
    }

    override fun typeCode() {
        step++
        clearError()
        update { it.copy(scan = Scan.Typing()) }
    }

    override fun setCode(text: String) = update { it.copy(scan = Scan.Typing(text, (it.scan as? Scan.Typing)?.tried == true)) }

    /** "Buscar por nome" goes back to the list, where the search field is. */
    override fun closeScanner() = update { it.copy(found = LIST) }

    fun searchTyped() {
        val typing = current()?.scan as? Scan.Typing ?: return
        val code = typing.code ?: return update { it.copy(scan = typing.copy(tried = true)) }
        lookup(code)
    }

    override fun scanned(raw: String, format: BarcodeFormat) {
        if (current()?.scan != Scan.Camera || busy.value) return
        Barcodes.scanned(raw, format)?.let { lookup(it) }
    }

    /** Where to go once: the food found, or [LIST]. */
    fun takeFound(): String? = current()?.found?.also { update { s -> s.copy(found = null) } }

    /** The food found is the ingredient the form waits for. */
    fun give(foodId: String, to: IngredientFor) = createdFood.give(foodId, to)

    private fun lookup(code: String) {
        val s = current() ?: return
        if (givesCode) {
            createdFood.giveCode(code)
            return closeScanner()
        }
        val asked = step
        // "Voltar" before the answer: the step it belongs to is gone, even if the same one was opened again.
        run({ diary.gateway.lookupFoodByBarcode(s.context.familyId, code) }, handled = { step != asked }) { r ->
            if (step != asked) return@run
            val foodId = r.foodId
            update { if (foodId != null) it.copy(found = foodId) else it.copy(scan = Scan.NotFound(code, r.canCreate)) }
        }
    }

    companion object {
        const val LIST = ""
    }
}

@Composable
fun FoodBarcodeRoute(vm: FoodBarcodeViewModel = hiltViewModel(), ingredientFor: IngredientFor? = null, givesCode: Boolean = false) {
    LaunchedEffect(vm, givesCode) { vm.givesCode = givesCode }
    val state by vm.state.collectAsStateWithLifecycle()
    val busy by vm.busy.collectAsStateWithLifecycle()
    val error by vm.error.collectAsStateWithLifecycle()
    val snackbar = remember { SnackbarHostState() }
    CollectEffects(vm.effects, snackbar)
    val navigator = LocalMfpNavigator.current
    val s = (state as? Load.Ready)?.value
    LaunchedEffect(s?.found) {
        when (val found = vm.takeFound()) {
            null -> Unit
            FoodBarcodeViewModel.LIST -> navigator.back()
            else -> if (ingredientFor != null) {
                vm.give(found, ingredientFor)
                navigator.back()
            } else {
                navigator.replace(MfpRoute.FoodDetail(found))
            }
        }
    }
    val scan = s?.scan
    // The typed code and "not found" go back to the camera; the camera back to the list (prototype `leitor`).
    val back = { if (scan != null && scan != Scan.Camera) vm.openScanner() else navigator.back() }
    BackHandler(enabled = scan != null && scan != Scan.Camera) { back() }
    FoodsFrame(
        title = stringResource(if (scan is Scan.Typing) R.string.add_food_type_code else R.string.add_food_scan_title),
        overline = if (givesCode) null else stringResource(R.string.nav_nutrition),
        snackbar = snackbar,
        onBack = back,
        dock = if (scan is Scan.Typing) ({ MfpActionDock(nutri = true) { MfpButton(stringResource(R.string.add_food_search), vm::searchTyped, Modifier.fillMaxWidth(), large = true, busy = busy) } }) else null,
    ) {
        when (val st = state) {
            Load.Loading -> FoodsLoading()
            is Load.Failed -> FoodsLoadError(vm::retry)
            is Load.Ready -> ScanContent(st.value.scan, busy, error, vm, onCreateWithCode = { navigator.replace(MfpRoute.FoodCreateWithCode(it, ingredientFor)) })
        }
    }
}
