package com.myfamilypal.core.navigation

import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import java.time.Instant
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json

// The member's own preferences, the same model as the web-app (`@mfp/web-navigation`, member-preferences.ts) and the
// service (ADR-0070, DEC-311): navigation order (RN-APP-NAV-013), Home shortcuts (RN-INI-ATALHO-002), first steps
// (RN-INI-PASSOS-003) and dismissed Home notices (RN-INI-RESUMO-010). ADR-0042 preference pattern: a change applies at
// once and is sent to the service; without a connection it waits and goes when the app retries. The latest change wins
// per field, by the time it was made on the device. Changes the service has not accepted yet also wait on the device, per
// member, until it accepts them: closing the app right after "Salvar" neither loses the change nor shows the old order
// (RF-APP-NAV-010 C01).

/** A value and the moment it was chosen on a device (ISO 8601 UTC). */
@Serializable
data class Timed<T>(val value: T, val updatedAt: String)

data class DismissedNotice(val key: String, val dismissedAt: String)

/** App language of the account (RF-IDF-MEMBRO-011, ADR-0082): `en-US` or `pt-BR`; `null` follows the system. */
@Serializable
enum class AppLanguage(val tag: String) {
    @kotlinx.serialization.SerialName("en-US") English("en-US"),
    @kotlinx.serialization.SerialName("pt-BR") Portuguese("pt-BR");

    companion object {
        fun of(tag: String?): AppLanguage? = entries.firstOrNull { it.tag == tag }

        /** The language the system gives the app: pt* is pt-BR, anything else en-US (RN-IDF-MEMBRO-015, RNF-I18N-001). */
        fun ofSystem(languageTag: String): AppLanguage = if (languageTag.startsWith("pt")) Portuguese else English
    }
}

/**
 * Units of the account (RF-IDF-MEMBRO-012, RN-IDF-MEMBRO-017 and -018, ADR-0082): one unit per group; `null` follows the
 * language. Values stay in SI everywhere; the choice only changes how they are shown and typed (RN-IDF-MEMBRO-019).
 */
@Serializable
data class UnitChoice(val bodyWeight: Mass, val bodyMeasures: Length, val trainingLoad: Mass, val food: Food) {
    @Serializable enum class Mass { @kotlinx.serialization.SerialName("kg") Kg, @kotlinx.serialization.SerialName("lb") Lb }
    @Serializable enum class Length { @kotlinx.serialization.SerialName("cm") Cm, @kotlinx.serialization.SerialName("in") In }
    @Serializable enum class Food { @kotlinx.serialization.SerialName("metric") Metric, @kotlinx.serialization.SerialName("us") Us }
    enum class System { International, Imperial }

    /** The simple mode these units match, or `null` when the groups mix systems (granular mode, C03). */
    val system: System? get() = when (this) { International -> System.International; Imperial -> System.Imperial; else -> null }

    companion object {
        val International = UnitChoice(Mass.Kg, Length.Cm, Mass.Kg, Food.Metric)
        val Imperial = UnitChoice(Mass.Lb, Length.In, Mass.Lb, Food.Us)

        /** The units in use: the account's choice, else the default of the language (RF-IDF-MEMBRO-012 C01). */
        fun effective(choice: UnitChoice?, language: AppLanguage): UnitChoice =
            choice ?: if (language == AppLanguage.English) Imperial else International
    }
}

/** Rest end sound of the account (RF-SAU-EXECUCAO-014, RN-SAU-EXECUCAO-013); `null` is the default, Classic. */
@Serializable
enum class RestSound(val wire: String) {
    @kotlinx.serialization.SerialName("classic") Classic("classic"),
    @kotlinx.serialization.SerialName("low") Low("low");

    companion object {
        fun of(wire: String?): RestSound? = entries.firstOrNull { it.wire == wire }
    }
}

/** The rest end sound in use now (the account's choice, else Classic); the app keeps it current, tests set it. */
object RestSoundInUse {
    @Volatile var current: RestSound = RestSound.Classic
        private set

    fun set(sound: RestSound) {
        current = sound
    }
}

/** Conversion of RN-IDF-MEMBRO-019: values are stored in SI with two decimals and shown with up to two. */
object UnitConversion {
    enum class Shown(val factor: Double) { Kg(1.0), Lb(0.45359237), Cm(1.0), In(2.54), G(1.0), Oz(28.349523125), Ml(1.0), FlOz(29.5735295625) }

    private fun round2(v: Double) = Math.round(v * 100) / 100.0

    /** A value stored in SI, as shown in `unit`. The stored value never changes (C04). */
    fun fromSi(value: Double, unit: Shown): Double = round2(value / unit.factor)

    /** A value typed in `unit`, as stored in SI (C05: it shows again as typed). */
    fun toSi(value: Double, unit: Shown): Double = round2(value * unit.factor)

    /**
     * A value stored in SI, as a screen of the app shows it (DEC-647): up to two decimals in kg, cm, g and ml, up to one in
     * lb, in, oz and fl oz, so a value typed in them comes back the same (135 lb is stored as 61,23 kg and shows as 135).
     */
    fun shown(value: Double, unit: Shown): Double =
        if (unit in ONE_DECIMAL) Math.round(value / unit.factor * 10) / 10.0 else round2(value / unit.factor)

    private val ONE_DECIMAL = setOf(Shown.Lb, Shown.In, Shown.Oz, Shown.FlOz)
}

/**
 * The units in use now (the account's choice, else the default of the app language), for the screens of every feature
 * (RN-SAU-EXECUCAO-016, RN-SAU-PROGRESSO-012). The app keeps it current; tests set it. International until then.
 */
object UnitsInUse {
    private val _state = kotlinx.coroutines.flow.MutableStateFlow(UnitChoice.International)
    val state: kotlinx.coroutines.flow.StateFlow<UnitChoice> = _state

    /** Read while composing, it recomposes the screen when the units change (the account's choice read after it opened). */
    var current: UnitChoice by mutableStateOf(UnitChoice.International)
        private set

    fun set(units: UnitChoice) {
        _state.value = units
        current = units
    }
}

data class MemberPreferences(
    /** Destination ids (`nutrition`), Home left out; `null` value = default order. */
    val navigationOrder: Timed<List<String>?>? = null,
    /** Shortcut ids (`assistant`, `health/measurements`); `null` value = never chosen. */
    val homeShortcuts: Timed<List<String>?>? = null,
    val firstStepsDismissed: Timed<Boolean>? = null,
    /** App language of the account (RF-IDF-MEMBRO-011); `null` value = the system's. */
    val language: Timed<AppLanguage?>? = null,
    /** Units of the account (RF-IDF-MEMBRO-012); `null` value = the default of the language. */
    val units: Timed<UnitChoice?>? = null,
    /** Rest end sound of the account (RF-SAU-EXECUCAO-014); `null` value = Classic. */
    val restSound: Timed<RestSound?>? = null,
    /** Record of the Home's streak, in days (RN-INI-PAINEL-009): the largest value stays, not the latest (INI-P-21). */
    val homeBestStreak: Timed<Int>? = null,
    /** Dismissed notice keys (`failed-invite:<id>`, `draft-menu:<menuId>`, `no-menu:<weekStart>`). */
    val dismissedNotices: List<DismissedNotice> = emptyList(),
) {
    fun isDismissed(key: String): Boolean = dismissedNotices.any { it.key == key }
}

@Serializable
data class NoticeChange(val key: String, val dismissed: Boolean, val updatedAt: String)

@Serializable
data class PreferencesUpdate(
    val navigationOrder: Timed<List<String>?>? = null,
    val homeShortcuts: Timed<List<String>?>? = null,
    val firstStepsDismissed: Timed<Boolean>? = null,
    val language: Timed<AppLanguage?>? = null,
    val units: Timed<UnitChoice?>? = null,
    val restSound: Timed<RestSound?>? = null,
    val homeBestStreak: Timed<Int>? = null,
    val notices: List<NoticeChange> = emptyList(),
) {
    /** The later update wins per field and per notice key. */
    operator fun plus(later: PreferencesUpdate) = PreferencesUpdate(
        navigationOrder = later.navigationOrder ?: navigationOrder,
        homeShortcuts = later.homeShortcuts ?: homeShortcuts,
        firstStepsDismissed = later.firstStepsDismissed ?: firstStepsDismissed,
        language = later.language ?: language,
        units = later.units ?: units,
        restSound = later.restSound ?: restSound,
        homeBestStreak = largest(homeBestStreak, later.homeBestStreak),
        notices = (notices.associateBy { it.key } + later.notices.associateBy { it.key }).values.toList(),
    )
}

/**
 * What of [this] the service's read does not show yet: each field (and notice) newer than in [remote]; `null` when the
 * read shows all of it.
 */
internal fun PreferencesUpdate.notYetRead(remote: MemberPreferences): PreferencesUpdate? {
    fun <T> ahead(mine: Timed<T>?, theirs: Timed<T>?): Timed<T>? =
        mine?.takeIf { theirs == null || millis(theirs.updatedAt) < millis(it.updatedAt) }
    val left = notices.filter { n ->
        val there = remote.dismissedNotices.firstOrNull { it.key == n.key }
        if (n.dismissed) there == null || millis(there.dismissedAt) < millis(n.updatedAt)
        else there != null && millis(there.dismissedAt) < millis(n.updatedAt)
    }
    val rest = PreferencesUpdate(
        navigationOrder = ahead(navigationOrder, remote.navigationOrder),
        homeShortcuts = ahead(homeShortcuts, remote.homeShortcuts),
        firstStepsDismissed = ahead(firstStepsDismissed, remote.firstStepsDismissed),
        language = ahead(language, remote.language),
        units = ahead(units, remote.units),
        restSound = ahead(restSound, remote.restSound),
        homeBestStreak = homeBestStreak?.takeIf { it.value > (remote.homeBestStreak?.value ?: 0) },
        notices = left,
    )
    return rest.takeIf { it != PreferencesUpdate() }
}

/**
 * Where a member's unsent changes wait on the device (one entry per member; `null` clears it). The changes the service
 * accepted and its read does not show yet use the entry [MemberPreferencesStore.sentEntry].
 */
interface PendingPreferencesStorage {
    fun read(member: String): String?
    fun write(member: String, value: String?)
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

private fun largest(a: Timed<Int>?, b: Timed<Int>?): Timed<Int>? = if (a == null || (b != null && b.value > a.value)) b else a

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
        language = newer(language, update.language),
        units = newer(units, update.units),
        restSound = newer(restSound, update.restSound),
        homeBestStreak = largest(homeBestStreak, update.homeBestStreak),
        dismissedNotices = dismissed,
    )
}

/** Reads the service's preferences as an update (each field with its own time). */
private fun MemberPreferences.asUpdate() = PreferencesUpdate(
    navigationOrder = navigationOrder,
    homeShortcuts = homeShortcuts,
    firstStepsDismissed = firstStepsDismissed,
    language = language,
    units = units,
    restSound = restSound,
    homeBestStreak = homeBestStreak,
    notices = dismissedNotices.map { NoticeChange(it.key, true, it.dismissedAt) },
)

/**
 * The member's preferences on this device: one per signed-in member (the app sets the backend on sign-in and clears it
 * on sign-out, so nobody inherits another member's). `now` is the device clock.
 */
class MemberPreferencesStore(
    private val storage: PendingPreferencesStorage? = null,
    private val now: () -> Instant = Instant::now,
) {
    private val _state = MutableStateFlow(PreferencesState())
    val state: StateFlow<PreferencesState> = _state.asStateFlow()

    private val mutex = Mutex()
    private var backend: PreferencesBackend? = null
    private var queued: PreferencesUpdate? = null
    /**
     * Changes the service accepted and its read has not shown yet: the read model follows the command a moment later
     * (CQRS), so opening the app right after would show the old order (RF-APP-NAV-010 C01). Kept on the device.
     */
    private var sent: PreferencesUpdate? = null
    /** One per session: the backend instance can be the same for every account, so a read compares this instead. */
    private var generation = 0L
    /** The signed-in member: their unsent changes wait on the device under this id. */
    private var member: String? = null

    /**
     * A new session (or none): forgets everything and, with a backend, reads the member's preferences. The member's
     * changes that closing the app interrupted show at once and are sent again; signing out clears them from the device.
     */
    suspend fun configure(backend: PreferencesBackend?, member: String? = null) {
        mutex.withLock {
            if (backend == null) this.member?.let { storage?.write(it, null); storage?.write(sentEntry(it), null) }
            this.backend = backend
            this.member = member.takeIf { backend != null }
            generation++
            queued = read(this.member)
            sent = read(this.member?.let(::sentEntry))
            val accepted = sent?.let { MemberPreferences().apply(it) } ?: MemberPreferences()
            _state.value = PreferencesState(preferences = queued?.let { accepted.apply(it) } ?: accepted, pending = queued != null)
        }
        refresh()
    }

    private fun read(entry: String?): PreferencesUpdate? {
        val id = entry ?: return null
        return storage?.read(id)?.let { runCatching { json.decodeFromString(PreferencesUpdate.serializer(), it) }.getOrNull() }
    }

    private fun persistSent() {
        val id = member ?: return
        runCatching { storage?.write(sentEntry(id), sent?.let { json.encodeToString(PreferencesUpdate.serializer(), it) }) }
    }

    /** Writes what this member still has to send (the update on its way and the queued one), or clears it. */
    private fun persist(unsent: PreferencesUpdate?) {
        val id = member ?: return
        runCatching { storage?.write(id, unsent?.let { json.encodeToString(PreferencesUpdate.serializer(), it) }) }
    }

    /** Changes preferences now and sends them; each field gets the current time. */
    suspend fun update(
        navigationOrder: Change<List<String>?> = Change.Keep,
        homeShortcuts: Change<List<String>?> = Change.Keep,
        firstStepsDismissed: Boolean? = null,
        language: Change<AppLanguage?> = Change.Keep,
        units: Change<UnitChoice?> = Change.Keep,
        restSound: Change<RestSound?> = Change.Keep,
        homeBestStreak: Int? = null,
        dismissNotice: String? = null,
        restoreNotice: String? = null,
    ) {
        val at = now().toString()
        val update = PreferencesUpdate(
            navigationOrder = (navigationOrder as? Change.Set)?.let { Timed(it.value, at) },
            homeShortcuts = (homeShortcuts as? Change.Set)?.let { Timed(it.value, at) },
            firstStepsDismissed = firstStepsDismissed?.let { Timed(it, at) },
            language = (language as? Change.Set)?.let { Timed(it.value, at) },
            units = (units as? Change.Set)?.let { Timed(it.value, at) },
            restSound = (restSound as? Change.Set)?.let { Timed(it.value, at) },
            homeBestStreak = homeBestStreak?.let { Timed(it, at) },
            notices = listOfNotNull(
                dismissNotice?.let { NoticeChange(it, true, at) },
                restoreNotice?.let { NoticeChange(it, false, at) },
            ),
        )
        mutex.withLock {
            queued = queued?.plus(update) ?: update
            // On the device before sending: closing the app now still keeps the change (RF-APP-NAV-010 C01).
            persist(queued)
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
            // What the service accepted stays until its read shows it.
            sent?.let { sent = it.notYetRead(remote); persistSent() }
            val accepted = sent
            _state.update { s ->
                val merged = remote.apply(s.preferences.asUpdate()).let { m -> accepted?.let { m.apply(it) } ?: m }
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
                val accepted = runCatching { source.save(sending) }.isSuccess
                if (!accepted) {
                    queued = queued?.let { sending + it } ?: sending
                    persist(queued)
                    _state.update { it.copy(pending = true) }
                    return
                }
                sent = sent?.plus(sending) ?: sending
                persistSent()
                persist(queued)
            }
            _state.update { it.copy(pending = false) }
        }
    }

    companion object {
        private val json = Json { ignoreUnknownKeys = true }

        /** The storage entry of the accepted changes the service's read has not shown yet. */
        fun sentEntry(member: String) = "sent.$member"
    }

    sealed interface Change<out T> {
        data object Keep : Change<Nothing>
        data class Set<T>(val value: T) : Change<T>
    }
}
