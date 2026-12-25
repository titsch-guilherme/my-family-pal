package com.myfamilypal.feature.menu.adapters.inbound

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.common.code
import com.myfamilypal.core.networking.ConnectivityMonitor
import com.myfamilypal.feature.menu.application.ShoppingUseCases
import com.myfamilypal.feature.menu.domain.ShoppingChange
import com.myfamilypal.feature.menu.domain.ShoppingItem
import com.myfamilypal.feature.menu.domain.ShoppingList
import com.myfamilypal.feature.menu.domain.ShoppingSnapshot
import dagger.hilt.android.lifecycle.HiltViewModel
import java.util.UUID
import javax.inject.Inject
import kotlinx.coroutines.CoroutineStart
import kotlinx.coroutines.Job
import kotlinx.coroutines.NonCancellable
import kotlinx.coroutines.channels.Channel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.drop
import kotlinx.coroutines.flow.filter
import kotlinx.coroutines.flow.receiveAsFlow
import kotlinx.coroutines.launch
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.coroutines.withContext

/** Messages of the shopping list; [undo] are the items "Desfazer" brings back. */
sealed interface ShoppingNotice {
    val undo: List<String> get() = emptyList()

    data class Removed(val name: String, override val undo: List<String>) : ShoppingNotice
    data class Cleared(override val undo: List<String>) : ShoppingNotice

    /** A change the service refused (problem+json `code`, or `network`), or the full list. */
    data class Refused(val code: String) : ShoppingNotice
}

/**
 * The family's shopping list (prototype ListaDeCompras). Each change shows at once and goes to the service one after the
 * other; the list is read again when the last one is answered, so a read in the middle never undoes a later tap. A
 * refused change says why and leaves the screen. RF-ALI-COMPRAS-001 to -007.
 */
@HiltViewModel
class ShoppingViewModel @Inject constructor(private val useCases: ShoppingUseCases, connectivity: ConnectivityMonitor) : ViewModel() {
    data class State(val list: ShoppingList, /** When the list came from the service (epoch ms). */ val savedAt: Long)

    private val _state = MutableStateFlow<Load<State>>(Load.Loading)
    val state: StateFlow<Load<State>> = _state.asStateFlow()
    val online: StateFlow<Boolean> = connectivity.online
    private val _refreshing = MutableStateFlow(false)
    val refreshing: StateFlow<Boolean> = _refreshing.asStateFlow()
    private val _notices = Channel<ShoppingNotice>(Channel.BUFFERED)
    val notices = _notices.receiveAsFlow()

    /** The last list the service gave, with the changes it has accepted since. */
    private var answered: ShoppingSnapshot? = null

    /** The changes on screen that the service has not answered yet, in order. */
    private val pending = mutableListOf<(ShoppingList) -> ShoppingList>()
    private val queue = Mutex()
    private var reading: Job? = null
    private var readings = 0

    /** Local id → the id the service gave, for the changes made before its answer. */
    private val ids = mutableMapOf<String, String>()

    init {
        viewModelScope.launch { online.drop(1).filter { it }.collect { read() } }
    }

    /** On every open and on coming back to the app (RN-ALI-COMPRAS-014). */
    fun open() = read()

    fun retry() {
        _state.value = Load.Loading
        read()
    }

    /** Pull to refresh. */
    fun refresh() {
        if (!online.value || pending.isNotEmpty()) return
        _refreshing.value = true
        read(asked = true)
    }

    private fun read(asked: Boolean = false) {
        if (pending.isNotEmpty()) return // read when the last change is answered
        reading?.cancel()
        val turn = ++readings
        reading = viewModelScope.launch {
            try {
                if (answered == null) useCases.stored()?.let(::show)
                if (!online.value) {
                    if (answered == null) _state.value = Load.Failed(MfpError.Network())
                    return@launch
                }
                when (val r = useCases.read()) {
                    is MfpResult.Success -> show(r.value)
                    is MfpResult.Failure -> if (r.error.code == "family-not-found") {
                        answered = null // the copy on the device is of a family the person has left
                        _state.value = Load.Failed(r.error)
                    } else if (answered == null) _state.value = Load.Failed(r.error) else if (asked) refused(r.error)
                }
            } finally {
                // A read that took this one's place keeps its own indicator.
                if (turn == readings) _refreshing.value = false
            }
        }
    }

    private fun show(snapshot: ShoppingSnapshot) {
        answered = snapshot
        _state.value = Load.Ready(State(pending.fold(snapshot.list) { list, apply -> apply(list) }, snapshot.savedAt))
    }

    private fun refused(error: MfpError) {
        _notices.trySend(ShoppingNotice.Refused(if (error is MfpError.Network) "network" else error.code ?: "unknown"))
    }

    /**
     * Shows the change and sends it after the ones before it. It is not cancelled when the screen closes: what the person
     * saw checked is checked. A change to an item ([itemId]) that was added here and refused has nothing to change: it is
     * dropped, as the refusal already said why the item left.
     */
    private fun <T> change(
        apply: (ShoppingList) -> ShoppingList,
        send: suspend (familyId: String) -> MfpResult<T>,
        itemId: String? = null,
        onDone: (T) -> Unit = {},
    ) {
        val current = answered ?: return
        reading?.cancel()
        pending += apply
        show(current)
        viewModelScope.launch(start = CoroutineStart.UNDISPATCHED) {
            withContext(NonCancellable) {
                queue.withLock {
                    if (itemId != null && idOf(itemId).startsWith(LOCAL_ID)) {
                        pending.remove(apply)
                        show(answered ?: current)
                        return@withLock
                    }
                    val answer = send(current.familyId)
                    pending.remove(apply)
                    val before = answered ?: current
                    show(if (answer is MfpResult.Success) before.copy(list = apply(before.list)) else before)
                    when (answer) {
                        is MfpResult.Success -> onDone(answer.value)
                        is MfpResult.Failure -> refused(answer.error)
                    }
                }
            }
            read()
        }
    }

    /** The id of the service for an item added here, or [itemId] itself. */
    fun idOf(itemId: String): String = ids[itemId] ?: itemId

    /** What names a row on screen: the same before and after the service's id arrives, so an item opened right after it was added stays open. */
    fun keyOf(itemId: String): String = ids.entries.firstOrNull { it.value == itemId }?.key ?: itemId

    /** False, with the reason on screen, when no other item fits (RN-ALI-COMPRAS-016). */
    fun canAdd(): Boolean {
        val full = ((_state.value as? Load.Ready)?.value?.list?.toBuy?.size ?: 0) >= ShoppingList.MAX_TO_BUY
        if (full) _notices.trySend(ShoppingNotice.Refused(LIST_FULL))
        return !full
    }

    fun add(text: String) {
        if (!canAdd()) return
        val itemId = LOCAL_ID + UUID.randomUUID()
        change({ it.withAdded(listOf(ShoppingItem.Written(itemId, text))) }, { useCases.add(it, text) }) { created -> created.firstOrNull()?.let { ids[itemId] = it } }
    }

    fun edit(itemId: String, text: String) = change({ it.withText(itemId, text) }, { useCases.change(it, idOf(itemId), ShoppingChange.Text(text)) }, itemId)

    fun check(itemId: String, checked: Boolean) {
        val at = useCases.now()
        change({ it.withChecked(itemId, checked, at) }, { useCases.check(it, idOf(itemId), checked) }, itemId)
    }

    fun move(itemId: String, beforeItemId: String?) =
        change({ it.withMoved(itemId, beforeItemId) }, { useCases.change(it, idOf(itemId), ShoppingChange.Place(beforeItemId?.let(::idOf))) }, itemId)

    fun remove(item: ShoppingItem) =
        change({ it.without(item.itemId) }, { useCases.remove(it, idOf(item.itemId)) }, item.itemId) { _notices.trySend(ShoppingNotice.Removed(item.name, listOf(idOf(item.itemId)))) }

    fun clear() = change({ it.copy(checked = emptyList()) }, { useCases.clear(it) }) { cleared -> if (cleared.isNotEmpty()) _notices.trySend(ShoppingNotice.Cleared(cleared)) }

    /** "Desfazer": the service puts each item back in its place (RF-ALI-COMPRAS-004 C05, -007 C01). */
    fun undo(itemIds: List<String>) = change({ it }, { useCases.restore(it, itemIds) })

    companion object {
        const val LIST_FULL = "shopping-list-full"
        private const val LOCAL_ID = "local-"
    }
}
