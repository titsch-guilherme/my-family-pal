package com.myfamilypal.core.navigation

import java.time.Instant
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock

// The member's own preferences, the same model as the web-app (`@mfp/web-navigation`, member-preferences.ts) and the
// service (ADR-0070, DEC-311): navigation order (RN-APP-NAV-013), Home shortcuts (RN-INI-ATALHO-002), first steps
// (RN-INI-PASSOS-003) and dismissed Home notices (RN-INI-RESUMO-010). ADR-0042 preference pattern: a change applies at
// once and is sent to the service; without a connection it waits and goes when the app retries. The latest change wins
// per field, by the time it was made on the device.

/** A value and the moment it was chosen on a device (ISO 8601 UTC). */
data class Timed<T>(val value: T, val updatedAt: String)

data class DismissedNotice(val key: String, val dismissedAt: String)

data class MemberPreferences(
    /** Destination ids (`nutrition`), Home left out; `null` value = default order. */
    val navigationOrder: Timed<List<String>?>? = null,
    /** Shortcut ids (`assistant`, `health/measurements`); `null` value = never chosen. */
    val homeShortcuts: Timed<List<String>?>? = null,
    val firstStepsDismissed: Timed<Boolean>? = null,
    /** Dismissed notice keys (`failed-invite:<id>`, `draft-menu:<menuId>`, `no-menu:<weekStart>`). */
    val dismissedNotices: List<DismissedNotice> = emptyList(),
) {
    fun isDismissed(key: String): Boolean = dismissedNotices.any { it.key == key }
}

data class NoticeChange(val key: String, val dismissed: Boolean, val updatedAt: String)

data class PreferencesUpdate(
    val navigationOrder: Timed<List<String>?>? = null,
    val homeShortcuts: Timed<List<String>?>? = null,
    val firstStepsDismissed: Timed<Boolean>? = null,
    val notices: List<NoticeChange> = emptyList(),
) {
    /** The later update wins per field and per notice key. */
    operator fun plus(later: PreferencesUpdate) = PreferencesUpdate(
        navigationOrder = later.navigationOrder ?: navigationOrder,
        homeShortcuts = later.homeShortcuts ?: homeShortcuts,
        firstStepsDismissed = later.firstStepsDismissed ?: firstStepsDismissed,
        notices = (notices.associateBy { it.key } + later.notices.associateBy { it.key }).values.toList(),
    )
}

/** Where the preferences live (QRY-GetMyPreferences / CMD-UpdateMyPreferences). */
interface PreferencesBackend {
    suspend fun load(): MemberPreferences
    suspend fun save(update: PreferencesUpdate)
}

data class PreferencesState(
    val preferences: MemberPreferences = MemberPreferences(),
    /** Changes not yet accepted by the service (offline or failed). */
    val pending: Boolean = false,
    /** The service answered at least once. */
    val loaded: Boolean = false,
)

private fun millis(iso: String?): Long = iso?.let { runCatching { Instant.parse(it).toEpochMilli() }.getOrNull() } ?: 0L

private fun <T> newer(a: Timed<T>?, b: Timed<T>?): Timed<T>? = when {
    a == null -> b
    b == null -> a
    millis(b.updatedAt) > millis(a.updatedAt) -> b
    else -> a
}

/** Applies an update on top of preferences, the latest per field (same rule as the service). */
fun MemberPreferences.apply(update: PreferencesUpdate): MemberPreferences {
    var dismissed = dismissedNotices
    for (notice in update.notices) {
        val current = dismissed.firstOrNull { it.key == notice.key }
        if (current != null && millis(current.dismissedAt) >= millis(notice.updatedAt)) continue
        dismissed = dismissed.filter { it.key != notice.key }
        if (notice.dismissed) dismissed = listOf(DismissedNotice(notice.key, notice.updatedAt)) + dismissed
    }
    return MemberPreferences(
        navigationOrder = newer(navigationOrder, update.navigationOrder),
        homeShortcuts = newer(homeShortcuts, update.homeShortcuts),
        firstStepsDismissed = newer(firstStepsDismissed, update.firstStepsDismissed),
        dismissedNotices = dismissed,
    )
}

/** Reads the service's preferences as an update (each field with its own time). */
private fun MemberPreferences.asUpdate() = PreferencesUpdate(
    navigationOrder = navigationOrder,
    homeShortcuts = homeShortcuts,
    firstStepsDismissed = firstStepsDismissed,
    notices = dismissedNotices.map { NoticeChange(it.key, true, it.dismissedAt) },
)

/**
 * The member's preferences on this device: one per signed-in member (the app sets the backend on sign-in and clears it
 * on sign-out, so nobody inherits another member's). `now` is the device clock.
 */
class MemberPreferencesStore(private val now: () -> Instant = Instant::now) {
    private val _state = MutableStateFlow(PreferencesState())
    val state: StateFlow<PreferencesState> = _state.asStateFlow()

    private val mutex = Mutex()
    private var backend: PreferencesBackend? = null
    private var queued: PreferencesUpdate? = null
    /** One per session: the backend instance can be the same for every account, so a read compares this instead. */
    private var generation = 0L

    /** A new session (or none): forgets everything and, with a backend, reads the member's preferences. */
    suspend fun configure(backend: PreferencesBackend?) {
        mutex.withLock {
            this.backend = backend
            generation++
            queued = null
            _state.value = PreferencesState()
        }
        refresh()
    }

    /** Changes preferences now and sends them; each field gets the current time. */
    suspend fun update(
        navigationOrder: Change<List<String>?> = Change.Keep,
        homeShortcuts: Change<List<String>?> = Change.Keep,
        firstStepsDismissed: Boolean? = null,
        dismissNotice: String? = null,
        restoreNotice: String? = null,
    ) {
        val at = now().toString()
        val update = PreferencesUpdate(
            navigationOrder = (navigationOrder as? Change.Set)?.let { Timed(it.value, at) },
            homeShortcuts = (homeShortcuts as? Change.Set)?.let { Timed(it.value, at) },
            firstStepsDismissed = firstStepsDismissed?.let { Timed(it, at) },
            notices = listOfNotNull(
                dismissNotice?.let { NoticeChange(it, true, at) },
                restoreNotice?.let { NoticeChange(it, false, at) },
            ),
        )
        mutex.withLock {
            queued = queued?.plus(update) ?: update
            _state.update { it.copy(preferences = it.preferences.apply(update), pending = true) }
        }
        flush()
    }

    /** Reads the service and keeps, per field, what is newer than this device's (unsent changes stay on top). */
    suspend fun refresh() {
        val (source, session) = mutex.withLock { backend?.let { it to generation } } ?: return
        val remote = runCatching { source.load() }.getOrNull() ?: return
        mutex.withLock {
            // Another session started while reading (A signs out and B signs in): A's preferences never reach B.
            if (generation != session) return
            _state.update { s ->
                val merged = remote.apply(s.preferences.asUpdate())
                s.copy(preferences = queued?.let { merged.apply(it) } ?: merged, loaded = true)
            }
        }
        flush()
    }

    /** Sends what is waiting (call when the connection returns). */
    suspend fun retry() = flush()

    private suspend fun flush() {
        mutex.withLock {
            val source = backend ?: return
            while (true) {
                val sending = queued ?: break
                queued = null
                val sent = runCatching { source.save(sending) }.isSuccess
                if (!sent) {
                    queued = queued?.let { sending + it } ?: sending
                    _state.update { it.copy(pending = true) }
                    return
                }
            }
            _state.update { it.copy(pending = false) }
        }
    }

    sealed interface Change<out T> {
        data object Keep : Change<Nothing>
        data class Set<T>(val value: T) : Change<T>
    }
}
