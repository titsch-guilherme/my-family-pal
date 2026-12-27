package com.myfamilypal.feature.foods.adapters.inbound

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.common.code
import com.myfamilypal.feature.foods.application.FoodsUseCases
import com.myfamilypal.feature.foods.domain.FoodDetail
import com.myfamilypal.feature.foods.domain.FoodSummary
import com.myfamilypal.feature.foods.domain.FoodsContext
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

/**
 * State of choosing a food and its amount in two steps (search, then quantity), over the screen that asked for it. The
 * steps are not destinations: "Voltar" goes to the step before.
 */
class FoodPicker(private val useCases: FoodsUseCases, private val scope: CoroutineScope) {
    data class Search(val text: String = "", val results: Load<List<FoodSummary>>? = null)

    /** [search] is kept while the quantity is open, so going back finds the same results. */
    data class State(val search: Search, val foodId: String? = null, val food: Load<FoodDetail> = Load.Loading)

    private val _state = MutableStateFlow<State?>(null)

    /** null: closed. */
    val state: StateFlow<State?> = _state.asStateFlow()
    private var context: FoodsContext? = null
    private var exclude: String? = null
    private var job: Job? = null

    /** [exclude]: a food that must not be offered (the composite being edited). */
    fun open(context: FoodsContext, exclude: String? = null) {
        this.context = context
        this.exclude = exclude
        _state.value = State(Search())
    }

    fun setText(text: String) {
        val s = _state.value ?: return
        val clean = FoodsUseCases.searchText(text)
        if (clean == FoodsUseCases.searchText(s.search.text)) {
            _state.value = s.copy(search = s.search.copy(text = text))
            return
        }
        job?.cancel()
        if (clean.isEmpty()) {
            _state.value = s.copy(search = Search(text))
            return
        }
        _state.value = s.copy(search = Search(text, s.search.results ?: Load.Loading))
        search(clean, FoodsListViewModel.SEARCH_DEBOUNCE_MS)
    }

    fun retrySearch() {
        val s = _state.value ?: return
        _state.value = s.copy(search = s.search.copy(results = Load.Loading))
        search(FoodsUseCases.searchText(s.search.text), 0)
    }

    private fun search(text: String, wait: Long) {
        val context = context ?: return
        job?.cancel()
        job = scope.launch {
            delay(wait)
            val found = useCases.search(context, text, null).load { page -> page.items.filter { it.foodId != exclude } }
            _state.value = _state.value?.let { it.copy(search = it.search.copy(results = found)) }
        }
    }

    /** [justCreated]: the read may not have the food yet, so "not found" is asked again for about 8 s. */
    fun choose(foodId: String, justCreated: Boolean = false) {
        val s = _state.value ?: return
        val context = context ?: return
        _state.value = s.copy(foodId = foodId, food = Load.Loading)
        scope.launch {
            var read = useCases.food(context, foodId)
            for (wait in if (justCreated) CREATED_DELAYS_MS else emptyList()) {
                if ((read as? MfpResult.Failure)?.error?.code != "food-not-found") break
                delay(wait)
                read = useCases.food(context, foodId)
            }
            val food = read.load { it }
            val now = _state.value
            if (now?.foodId == foodId) _state.value = now.copy(food = food)
        }
    }

    /** From the quantity to the search, and from the search to the screen that opened it. */
    fun back() {
        val s = _state.value ?: return
        if (s.foodId != null) _state.value = s.copy(foodId = null, food = Load.Loading) else close()
    }

    fun close() {
        job?.cancel()
        _state.value = null
    }

    private fun <T, R> MfpResult<T>.load(map: (T) -> R): Load<R> = when (this) {
        is MfpResult.Success -> Load.Ready(map(value))
        is MfpResult.Failure -> Load.Failed(error)
    }

    private companion object {
        val CREATED_DELAYS_MS = listOf(1_000L, 1_000L, 2_000L, 4_000L)
    }
}
