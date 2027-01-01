package com.myfamilypal.feature.family.adapters.inbound

import com.myfamilypal.core.config.LegalPage
import com.myfamilypal.core.config.AppConfig
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.myfamilypal.core.auth.PasswordConfirmation
import com.myfamilypal.core.auth.PasswordChange
import com.myfamilypal.core.auth.NoPasswordLogin
import com.myfamilypal.core.auth.PasswordLogin
import com.myfamilypal.core.auth.PasswordPrompt
import com.myfamilypal.core.auth.Reauthentication
import com.myfamilypal.core.auth.SessionProvider
import com.myfamilypal.core.auth.SignInOutcome
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.common.NewAccount
import com.myfamilypal.core.common.code
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.networking.ConnectivityMonitor
import com.myfamilypal.feature.family.application.FamilyUseCases
import com.myfamilypal.feature.family.domain.FamilyRules
import com.myfamilypal.feature.family.domain.FamilySnapshot
import com.myfamilypal.feature.family.domain.FamilySnapshots
import com.myfamilypal.feature.family.domain.FamilySummary
import com.myfamilypal.feature.family.domain.InviteLink
import com.myfamilypal.feature.family.domain.InvitePreview
import com.myfamilypal.feature.family.domain.InviteState
import com.myfamilypal.feature.family.domain.MemberItem
import com.myfamilypal.feature.family.domain.MemberKind
import com.myfamilypal.feature.family.domain.MemberStatus
import com.myfamilypal.feature.family.domain.MemberProfile
import com.myfamilypal.feature.family.domain.MemberRole
import com.myfamilypal.feature.family.domain.CURRENT_TERMS_VERSION
import com.myfamilypal.feature.family.domain.MyContext
import com.myfamilypal.feature.family.domain.PendingInvite
import com.myfamilypal.feature.family.domain.Viewer
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.channels.Channel
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.distinctUntilChanged
import kotlinx.coroutines.flow.drop
import kotlinx.coroutines.flow.filter
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.receiveAsFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import javax.inject.Inject

// Estado de tela (UDF) das telas de família. Depois de cada command, recarrega na hora e de novo após ~1 s
// (as projeções têm consistência eventual, 03-cqrs-e-eventos).

/** Efeitos de uma vez só (navegar, abrir a folha de compartilhamento, Snackbar). */
sealed interface FamilyEffect {
    data class Navigate(val route: MfpRoute, val replace: Boolean = false) : FamilyEffect
    data object Back : FamilyEffect
    /**
     * RF-IDF-CONVITE-002: folha nativa. `url` nulo = link criado em outro aparelho (RF-IDF-CONVITE-006).
     * A mensagem traz quem convida e o nome da família (C01, DEC-721).
     */
    data class Share(val name: String, val url: String?, val inviter: String = "", val family: String = "") : FamilyEffect
    data class Snackbar(val message: Message) : FamilyEffect
    /** RF-APP-DADOS-002 C05: puxou sem conexão; a mensagem traz a hora dos dados guardados. */
    data class OfflinePull(val savedAt: Long?) : FamilyEffect
}

/** Texto montado na UI a partir de um recurso (a camada de estado não conhece Context). */
enum class Message(
    /** The screen that sends it leaves right after: the screen that comes next shows it. */
    val leavesScreen: Boolean = false,
) {
    AfterShare(true), DependentCreated(true), DependentRemoved(true), InviteCancelled(true), OfflineAction, AboutOffline
}

/** Tudo o que as telas da família leem de uma vez. */
data class FamilyData(
    val context: MyContext,
    val viewer: Viewer,
    val family: FamilySummary,
    val members: List<MemberItem>,
    val invites: List<PendingInvite>,
)

/** The family and who is looking, known before the members arrive (DadosEConexao · primeiraVez). */
data class FamilyOpening(val viewer: Viewer, val family: FamilySummary)

sealed interface Load<out T> {
    data object Loading : Load<Nothing>
    data class Ready<T>(val value: T) : Load<T>
    data class Failed(val error: MfpError) : Load<Nothing>
}

/** Sem família no contexto (a conta existe). */
internal val NoFamily: MfpError = MfpError.NotFound("no-family")

/** What the service answers to who is no longer in the family. */
internal val NotAMember: MfpError = MfpError.Forbidden("not-a-family-member")

/**
 * The service said that the member is not there (404), or no longer for who is looking (403): only then does a profile
 * say "Membro não encontrado". Any other failure passes, and says nothing about the member (DIV-2490).
 */
internal val MfpError.memberIsGone: Boolean get() = this is MfpError.NotFound || this is MfpError.Forbidden

/** The reauthentication did not confirm who the person is: nothing was deleted (RF-IDF-AUTH-010 C08). */
internal val ReauthenticationRefused: MfpError = MfpError.Forbidden("reauthentication-refused")

/** [opening] gets the family and who is looking as soon as they are known, while the members are still on the way. */
internal suspend fun FamilyUseCases.loadFamily(opening: (FamilyOpening) -> Unit = {}): MfpResult<FamilyData> {
    val context = when (val r = gateway.getMyContext()) {
        is MfpResult.Failure -> return r
        is MfpResult.Success -> r.value ?: return MfpResult.Failure(MfpError.NotFound("account-not-registered"))
    }
    val viewer = FamilyRules.viewerOf(context) ?: return MfpResult.Failure(NoFamily)
    val family = when (val r = gateway.getFamily(viewer.familyId)) {
        is MfpResult.Failure -> return r
        is MfpResult.Success -> r.value
    }
    opening(FamilyOpening(viewer, family))
    val members = when (val r = gateway.listMembers(viewer.familyId)) {
        is MfpResult.Failure -> return r
        is MfpResult.Success -> FamilyRules.ordered(r.value, viewer)
    }
    val invites = if (viewer.isGuardian) {
        when (val r = gateway.listPendingInvites(viewer.familyId)) {
            is MfpResult.Failure -> return r
            is MfpResult.Success -> r.value
        }
    } else {
        emptyList()
    }
    return MfpResult.Success(FamilyData(context, viewer, family, members, invites))
}

/**
 * Dados e conexão das telas da família (00-compartilhado, RF-APP-DADOS-001 a -004; ADR-0042): se há rede e o último
 * estado guardado no aparelho. [now] é o relógio da hora dos dados.
 */
class FamilyDataEnvironment(val connectivity: ConnectivityMonitor, val snapshots: FamilySnapshots, val now: () -> Long) {
    @Inject constructor(connectivity: ConnectivityMonitor, snapshots: FamilySnapshots) : this(connectivity, snapshots, System::currentTimeMillis)
}

internal fun FamilyData.toSnapshot(profiles: Map<String, MemberProfile>, savedAt: Long) =
    FamilySnapshot(context, family, members, invites, profiles, savedAt)

internal fun FamilySnapshot.toData(): FamilyData? {
    val viewer = FamilyRules.viewerOf(context) ?: return null
    return FamilyData(context, viewer, family, members, invites)
}

/**
 * The person has just entered a family, by creating it or by an invite (DIV-2213): what was stored is of the family
 * before, and the app opens offline with the new one from now on, unless there are new terms to accept.
 */
private suspend fun FamilySnapshots.enterFamily(newTerms: Boolean) {
    clear()
    markFamily(mayOpen = !newTerms)
}

/** What the family list shows once the read has a command's effect on [subject] (a member, an invite, the family). */
class ListEffect(val subject: String, val shows: (FamilyData) -> Boolean)

/** Base com efeitos, carregamento e o padrão "command → recarrega agora e de novo em seguida". */
abstract class FamilyBaseViewModel(protected val useCases: FamilyUseCases, protected val env: FamilyDataEnvironment? = null) : ViewModel() {
    private val effects = Channel<FamilyEffect>(Channel.BUFFERED)
    val effect = effects.receiveAsFlow()

    protected val _busy = MutableStateFlow(false)
    val busy: StateFlow<Boolean> = _busy.asStateFlow()

    /** Erro da última ação (mostrado num Banner); `null` limpa. */
    protected val _actionError = MutableStateFlow<MfpError?>(null)
    val actionError: StateFlow<MfpError?> = _actionError.asStateFlow()

    protected fun emit(effect: FamilyEffect) {
        effects.trySend(effect)
    }

    /** Há conexão (RF-APP-DADOS-003/-004); sem [env], sempre. */
    val online: StateFlow<Boolean> = env?.connectivity?.online ?: MutableStateFlow(true).asStateFlow()

    /** Atualização pedida pela pessoa (puxar ou "Atualizar") em andamento: só o indicador discreto (APP-P-10). */
    private val _refreshing = MutableStateFlow(false)
    val refreshing: StateFlow<Boolean> = _refreshing.asStateFlow()

    /** Hora (epoch ms) dos dados na tela: a do aviso "Sem conexão, mostrando dados de {hora}". */
    protected val _savedAt = MutableStateFlow<Long?>(null)
    val savedAt: StateFlow<Long?> = _savedAt.asStateFlow()

    /** Uma atualização pedida terminou: a tela anuncia "Atualizado", ou a falha (RF-APP-DADOS-002 C04). */
    private val _refreshed = MutableStateFlow(0)
    val refreshed: StateFlow<Int> = _refreshed.asStateFlow()

    /**
     * A última atualização falhou (servidor fora, 5xx, rede sem internet) e a tela continua com os dados que tinha: o
     * aviso com a hora deles (APP-P-10). Some na próxima leitura que der certo (CMP-003 do cr01).
     */
    protected val _refreshFailed = MutableStateFlow(false)
    val refreshFailed: StateFlow<Boolean> = _refreshFailed.asStateFlow()

    init {
        // RF-APP-DADOS-003 C02: a conexão voltou → atualiza sozinha (o aviso some com `online`).
        env?.let { e -> viewModelScope.launch { e.connectivity.online.drop(1).filter { it }.collect { refresh() } } }
    }

    /** Busca de novo e guarda; termina quando os dados chegaram (`true`) ou falharam (`false`). */
    protected open suspend fun reload(): Boolean = true

    open fun refresh() {
        viewModelScope.launch { if (reload()) _refreshFailed.value = false }
    }

    /** Puxar para atualizar ou "Atualizar" (RF-APP-DADOS-002): uma de cada vez; sem conexão, avisa com a hora dos dados. */
    fun userRefresh() {
        if (!online.value) return emit(FamilyEffect.OfflinePull(savedAt.value))
        if (_refreshing.value) return
        _refreshing.value = true
        viewModelScope.launch {
            try {
                // "Atualizado" only when it worked; a failure is announced as such and keeps the notice on.
                _refreshFailed.value = !reload()
                _refreshed.value += 1
            } finally {
                _refreshing.value = false
            }
        }
    }

    /** RF-APP-DADOS-004: ações que mudam dados da família exigem conexão; sem ela, avisa e nada é enfileirado. */
    fun requireOnline(): Boolean = online.value.also { if (!it) emit(FamilyEffect.Snackbar(Message.OfflineAction)) }

    fun clearError() {
        _actionError.value = null
    }

    /** What the screen shows, to tell a read that brought the change from one that is still behind; `null` when it keeps none. */
    protected open fun shown(): Any? = null

    /** Puts back what the screen showed: an optimistic write over a read that is still behind. */
    protected open fun show(value: Any) = Unit

    /**
     * Reads again while the projection catches up (DEC-372 of the app do iOS, brought here on the review of PR 141 and
     * PR 146; no fixed waits). [before] is what the screen showed before the command.
     * - No optimistic write ([written] null): one read now; while the read has not shown the command's own effect
     *   ([confirmed] says so), another after each wait. With the projection up to date it is one read. Without
     *   [confirmed] the sign is "the screen no longer shows [before]", which a late effect of an earlier command also
     *   satisfies (E2E journey 03 against dev, 2026-12-14: demoting right after promoting stopped at the first read,
     *   which only brought the promotion to the list), so a command whose effect can be read passes [confirmed].
     * - Optimistic write: the first read comes after the first wait. A read that still brings [before] is shown with
     *   the write applied again and the next wait follows; the first read that brings something else is the
     *   projection, and it stays. After the last wait the read stays whatever it is.
     * A screen that keeps no state ([before] null) is read now and once more after the first wait.
     */
    protected suspend fun settle(before: Any?, written: Any?, delays: List<Long> = SETTLE_DELAYS_MS, confirmed: ((Any?) -> Boolean)? = null) {
        if (before == null) {
            refresh()
            delay(delays.first())
            refresh()
            return
        }
        if (written == null) {
            reload()
            for (wait in delays) {
                if (confirmed?.invoke(shown()) ?: (shown() != before)) return
                delay(wait)
                reload()
            }
            return
        }
        for ((index, wait) in delays.withIndex()) {
            delay(wait)
            reload()
            if (shown() != before || written == before || index == delays.lastIndex) return
            show(written)
        }
    }

    /**
     * Roda um command; sucesso → [onSuccess] e novas leituras ([settle]); falha → [actionError] (e o resultado volta).
     * [optimistic]: the screen already shows what the command guarantees, so a read that is still behind does not
     * undo it. [leavesScreen]: the action closes the screen and what it showed no longer exists, so nothing is
     * reloaded. [confirmed]: what this screen shows once the read has the command's effect (see [settle]).
     * [onList]: what the family list shows once it has it; the list waits for it when it is shown again
     * ([FamilyViewModel.refreshOnReturn]).
     */
    protected fun <T> act(
        block: suspend () -> MfpResult<T>,
        onFailure: (MfpError) -> Boolean = { false },
        optimistic: Boolean = false,
        leavesScreen: Boolean = false,
        confirmed: ((Any?) -> Boolean)? = null,
        onList: ListEffect? = null,
        onSuccess: (T) -> Unit = {},
    ) {
        if (_busy.value || !requireOnline()) return
        viewModelScope.launch {
            _busy.value = true
            _actionError.value = null
            val before = shown()
            val versionedBefore = useCases.gateway.versionedCommands()
            val result = block()
            _busy.value = false
            when (result) {
                is MfpResult.Success -> {
                    commandDone()
                    onList?.let(::expectOnList)
                    onSuccess(result.value)
                    if (leavesScreen) {
                        // The screen is gone for good (left the family, member removed): reading it again would only
                        // queue a late "go to Criar sua família" that replaces whatever the person opens next.
                    } else if (useCases.gateway.versionedCommands() > versionedBefore) {
                        // ADR-0078: the command said which versions it wrote, and the gateway's reads wait for them. One
                        // read is exact, whatever else changed meanwhile; nothing is guessed by time.
                        if (before == null) refresh() else reload()
                    } else {
                        settle(before, if (optimistic) shown() else null, confirmed = confirmed)
                    }
                }
                is MfpResult.Failure -> {
                    if (!onFailure(result.error)) _actionError.value = result.error
                    // Removed by an administrator while the screen was open: reading again finds no family, and the
                    // person goes to "Criar sua família", which says which one it was (RF-IDF-FAMILIA-006 C01).
                    if (result.error == NotAMember) refresh()
                }
            }
        }
    }

    companion object {
        /** After a command, the waits before each new read while no read has shown the change. */
        val SETTLE_DELAYS_MS = listOf(1_000L, 2_000L, 4_000L, 8_000L)

        private val commands = java.util.concurrent.atomic.AtomicInteger()

        /** A command of the module succeeded: a list shown again after it may still be read behind (see `refreshOnReturn`). */
        internal fun commandDone() = commands.incrementAndGet()

        internal fun commandCount() = commands.get()

        private val expectedOnList = LinkedHashMap<String, (FamilyData) -> Boolean>()

        /**
         * A command succeeded and the family list, when shown again, has to bring this before it stops reading. A later
         * command on the same subject replaces the earlier one (promoted, then removed: only "gone" is waited for).
         */
        internal fun expectOnList(effect: ListEffect) = synchronized(expectedOnList) {
            expectedOnList.remove(effect.subject)
            expectedOnList[effect.subject] = effect.shows
        }

        /** How long a member added here waits for the read model (the settle of DEC-372 takes up to 15 s). */
        const val SAVED_MEMBER_MS = 60_000L

        /** A member added here; [since] = the first read that did not bring it (the wait counts from there). */
        private class Added(val member: MemberItem, val invite: PendingInvite?, var since: Long? = null)

        private val savedMembers = LinkedHashMap<String, Added>()

        /**
         * A member was just added (dependent, or adult invited): the family list shows it on the way back even while the
         * read model does not have it yet (RN-APP-DADOS-008, FL-APP-DADOS-03), and keeps reading until a read brings it.
         */
        internal fun rememberAdded(member: MemberItem, invite: PendingInvite?) {
            synchronized(savedMembers) { savedMembers[member.memberId] = Added(member, invite) }
            expectOnList(ListEffect("member:${member.memberId}") { !isAddedPending(member.memberId) })
        }

        /** The member is still shown from what was saved here: no read has brought it. */
        internal fun isAddedPending(memberId: String): Boolean = synchronized(savedMembers) { memberId in savedMembers }

        /** The read, plus the members added here that it does not bring yet; a member the read brings is forgotten. */
        internal fun withAdded(data: FamilyData, now: Long): FamilyData = synchronized(savedMembers) {
            savedMembers.entries.removeAll { (id, saved) ->
                data.members.any { it.memberId == id } || now - (saved.since ?: now.also { saved.since = it }) > SAVED_MEMBER_MS
            }
            if (savedMembers.isEmpty()) return data
            data.copy(
                members = data.members + savedMembers.values.map { it.member },
                invites = data.invites + savedMembers.values.mapNotNull { it.invite }.filter { i -> data.invites.none { it.inviteId == i.inviteId } },
            )
        }

        /** Forgets every member added here: the session ended or another account signed in (they are this account's). */
        fun forgetAdded() = synchronized(savedMembers) { savedMembers.clear() }

        /** What the list still has to bring; taken once, by the list that is shown again. */
        internal fun takeExpectedOnList(): List<(FamilyData) -> Boolean> = synchronized(expectedOnList) {
            expectedOnList.values.toList().also { expectedOnList.clear() }
        }
    }
}

/** Tela Família (RF-IDF-FAMILIA-002/-003, RF-IDF-CONVITE-003). */
@HiltViewModel
class FamilyViewModel @Inject constructor(useCases: FamilyUseCases, env: FamilyDataEnvironment) : FamilyBaseViewModel(useCases, env) {
    private val _state = MutableStateFlow<Load<FamilyData>>(Load.Loading)
    val state: StateFlow<Load<FamilyData>> = _state.asStateFlow()

    /** The header and the action of the first load, known before the members. */
    private val _opening = MutableStateFlow<FamilyOpening?>(null)
    val opening: StateFlow<FamilyOpening?> = _opening.asStateFlow()

    init {
        // RF-APP-DADOS-001: abre com o que está guardado e atualiza em segundo plano.
        viewModelScope.launch {
            env.snapshots.read()?.let { snap ->
                snap.toData()?.let { if (_state.value is Load.Loading) _state.value = Load.Ready(it).also { _savedAt.value = snap.savedAt } }
            }
            reload()
        }
    }

    override suspend fun reload(): Boolean {
        when (val r = useCases.loadFamily(opening = { _opening.value = it })) {
            is MfpResult.Success -> {
                // What the person just added shows even while the read is behind (RN-APP-DADOS-008); the device keeps
                // only what the service read.
                _state.value = Load.Ready(withAdded(r.value, env?.now?.invoke() ?: System.currentTimeMillis()))
                env?.let { e ->
                    val at = e.now()
                    _savedAt.value = at
                    e.snapshots.write(r.value.toSnapshot(e.snapshots.read()?.profiles.orEmpty(), at))
                }
                return true
            }
            is MfpResult.Failure -> if (r.error === NoFamily) {
                env?.snapshots?.clear()
                emit(FamilyEffect.Navigate(MfpRoute.FamilyCreate, replace = true))
            } else if (_state.value !is Load.Ready) {
                _state.value = Load.Failed(r.error)
            }
        }
        return false
    }

    /**
     * The list is shown again (first time, or back from a profile). A profile may have just changed the family
     * (member removed, invite cancelled) and the projection may still hold the old list for a moment, so the list is
     * read now and, while it still comes as it was, again after 1 and 2 s. With no command since the list was last
     * shown there is nothing to wait for, and it is one read (review of PR 147).
     *
     * A command that said what the list shows once the read has it (`onList` of `act`) is waited for by that effect,
     * with every wait: "the list changed" was also true when the read only brought an earlier command (E2E journey 03
     * against dev, 2026-12-14: a member promoted and then removed stayed on the list, now as administrator).
     */
    fun refreshOnReturn() {
        val changed = commandCount() != seenCommands
        seenCommands = commandCount()
        // ADR-0078: the commands since then answered with their versions, which the reads already waited for.
        val versioned = useCases.gateway.versionedCommands() - seenVersioned >= commandCount() - seenCommandsVersioned
        seenVersioned = useCases.gateway.versionedCommands()
        seenCommandsVersioned = commandCount()
        val expected = takeExpectedOnList()
        viewModelScope.launch {
            val before = shown()
            when {
                before == null || !changed || versioned -> reload()
                expected.isEmpty() -> settle(before, null, SETTLE_DELAYS_MS.take(2))
                else -> settle(before, null) { now -> (now as? FamilyData)?.let { data -> expected.all { it(data) } } == true }
            }
        }
    }

    private var seenCommands = commandCount()
    private var seenVersioned = useCases.gateway.versionedCommands()
    private var seenCommandsVersioned = commandCount()

    override fun shown(): Any? = (_state.value as? Load.Ready)?.value

    /** "Nome da família" open. Here, and not on the screen, so that a save that ends after the phone turned still closes it. */
    val renaming = MutableStateFlow(false)

    fun rename(name: String, onDone: () -> Unit = {}) {
        // Before the members arrive, from the header: the pencil is there too (DadosEConexao · primeiraVez).
        val familyId = ((state.value as? Load.Ready)?.value?.viewer ?: opening.value?.viewer)?.familyId ?: return
        val renamed = FamilyRules.normalizeName(name)
        act({ useCases.renameFamily(familyId, name) }, confirmed = { (it as? FamilyData)?.family?.name == renamed }) {
            renaming.value = false
            onDone()
        }
    }
}

/** Perfil de adulto, dependente ou pendente (RF-IDF-FAMILIA-004 a -008, RF-IDF-MEMBRO-*, RF-IDF-CONVITE-005 a -008). */
@HiltViewModel
class MemberViewModel @Inject constructor(
    useCases: FamilyUseCases,
    private val session: SessionProvider,
    env: FamilyDataEnvironment,
    private val reauthentication: Reauthentication = Reauthentication(session),
    val passwordChange: PasswordChange = PasswordChange(session),
) : FamilyBaseViewModel(useCases, env) {
    data class Content(val data: FamilyData, val profile: MemberProfile) {
        val member get() = profile.member
        val own get() = member.memberId == data.viewer.memberId
    }

    private var memberId: String? = null

    /** The dependent's training defaults, read when the guardian opens them (RF-SAU-TREINO-019 C05). */
    val training = TrainingDefaultsEditor(useCases, viewModelScope)

    fun openTraining() {
        val c = content ?: return
        training.clearError()
        training.load(c.data.viewer.familyId, c.member.memberId)
    }

    private val _state = MutableStateFlow<Load<Content>>(Load.Loading)
    val state: StateFlow<Load<Content>> = _state.asStateFlow()

    /** Pede login de novo para excluir a conta (RF-IDF-AUTH-010 C04). */
    private val _needsReauth = MutableStateFlow(false)
    val needsReauth: StateFlow<Boolean> = _needsReauth.asStateFlow()

    /** The current password being asked before the account is deleted (RF-IDF-AUTH-010 C05); `null` when it is not. */
    private val _passwordPrompt = MutableStateFlow<PasswordPrompt?>(null)
    val passwordPrompt: StateFlow<PasswordPrompt?> = _passwordPrompt.asStateFlow()

    /** The signed-in account has a password: "E-mail e senha" in the header of the own profile. */
    val hasPassword: Boolean get() = passwordChange.hasPassword

    override fun onCleared() = passwordChange.seen()

    fun load(memberId: String) {
        if (this.memberId == memberId) return
        this.memberId = memberId
        _state.value = Load.Loading
        viewModelScope.launch {
            // RF-APP-DADOS-001: o perfil guardado aparece na hora; a atualização vem em seguida.
            env?.snapshots?.read()?.let { snap ->
                val data = snap.toData()
                val profile = snap.profiles[memberId]
                if (data != null && profile != null && _state.value is Load.Loading) {
                    _state.value = Load.Ready(Content(data, profile))
                    _savedAt.value = snap.savedAt
                }
            }
            reload()
        }
    }

    override suspend fun reload(): Boolean {
        val id = memberId ?: return true
        val keep = _state.value is Load.Ready
        val data = when (val r = useCases.loadFamily()) {
            is MfpResult.Failure -> {
                if (r.error === NoFamily) {
                    env?.snapshots?.clear()
                    emit(FamilyEffect.Navigate(MfpRoute.FamilyCreate, replace = true))
                } else {
                    readFailed(r.error)
                }
                return false
            }
            is MfpResult.Success -> r.value
        }
        // A member that was just created opens before the read model has it (E2E journey 02 against dev, 2026-12-13):
        // with nothing on screen yet, "not found" is asked again a few times before it is taken as the answer.
        var profile = useCases.gateway.getMemberProfile(data.viewer.familyId, id)
        var left = if (keep) 0 else NOT_FOUND_RETRIES
        while (left-- > 0 && (profile as? MfpResult.Failure)?.error is MfpError.NotFound) {
            delay(NOT_FOUND_RETRY_DELAY_MS)
            profile = useCases.gateway.getMemberProfile(data.viewer.familyId, id)
        }
        when (val p = profile) {
            is MfpResult.Success -> {
                _state.value = Load.Ready(Content(data, p.value))
                _refreshFailed.value = false
                env?.let { e ->
                    val at = e.now()
                    _savedAt.value = at
                    e.snapshots.write(data.toSnapshot(e.snapshots.read()?.profiles.orEmpty() + (id to p.value), at))
                }
                return true
            }
            is MfpResult.Failure -> {
                readFailed(p.error)
                return false
            }
        }
    }

    /**
     * A failure that passes (no connection, 429, 5xx) keeps the profile on screen, with the notice and the time of its
     * data (RF-APP-DADOS-003, APP-P-10); the error takes the screen when there is no profile yet or the member is gone.
     * A profile that was refused also leaves the device: opened again while the service is busy, it would come back.
     */
    private suspend fun readFailed(error: MfpError) {
        if (error.memberIsGone) env?.snapshots?.let { stored ->
            stored.read()?.takeIf { memberId in it.profiles }?.let { stored.write(it.copy(profiles = it.profiles - memberId.orEmpty())) }
        }
        if (_state.value !is Load.Ready || error.memberIsGone) _state.value = Load.Failed(error) else _refreshFailed.value = true
    }

    private val content get() = (state.value as? Load.Ready)?.value
    private val familyId get() = content?.data?.viewer?.familyId

    override fun shown(): Any? = content

    override fun show(value: Any) {
        if (value is Content) _state.value = Load.Ready(value)
    }

    /** "Editar nome" or "Corrigir nome", and "Nome da família", open (see [FamilyViewModel.renaming]). */
    val renaming = MutableStateFlow(false)
    val renamingFamily = MutableStateFlow(false)

    fun rename(name: String, onDone: () -> Unit = {}) {
        val c = content ?: return
        // RF-IDF-MEMBRO-009: the new name shows at once, even while the projection still holds the old one
        // (manual test of 2026-12-13, B4).
        act({ useCases.rename(c.data.viewer.familyId, c.member.memberId, name) }, optimistic = true) {
            val renamed = FamilyRules.normalizeName(name)
            (state.value as? Load.Ready)?.value?.let { now ->
                val member = now.member.copy(displayName = renamed)
                val members = now.data.members.map { if (it.memberId == member.memberId) it.copy(displayName = renamed) else it }
                _state.value = Load.Ready(now.copy(data = now.data.copy(members = members), profile = now.profile.copy(member = member)))
            }
            renaming.value = false
            onDone()
        }
    }

    /** Renomear a família pelo lápis da TopBar da lista-detalhe (FamiliaAdaptativa · renomear, RF-IDF-FAMILIA-003). */
    fun renameFamily(name: String, onDone: () -> Unit = {}) {
        val c = content ?: return
        val renamed = FamilyRules.normalizeName(name)
        act(
            { useCases.renameFamily(c.data.viewer.familyId, name) },
            confirmed = { (it as? Content)?.data?.family?.name == renamed },
            onList = ListEffect("family") { it.family.name == renamed },
        ) {
            renamingFamily.value = false
            onDone()
        }
    }

    fun changeRole(role: MemberRole) {
        val c = content ?: return
        val id = c.member.memberId
        act(
            { useCases.changeRole(c.data.viewer.familyId, id, role) },
            confirmed = { (it as? Content)?.member?.role == role },
            onList = ListEffect("member:$id") { data -> data.members.firstOrNull { it.memberId == id }?.role == role },
        ) {
            if (c.own) emit(FamilyEffect.Back)
        }
    }

    fun remove() {
        val c = content ?: return
        val id = c.member.memberId
        act({ useCases.removeMember(c.data.viewer.familyId, id) }, leavesScreen = true, onList = ListEffect("member:$id") { data -> data.members.none { it.memberId == id } }) {
            if (c.member.kind == com.myfamilypal.feature.family.domain.MemberKind.Dependent) emit(FamilyEffect.Snackbar(Message.DependentRemoved))
            emit(FamilyEffect.Back)
        }
    }

    /** RF-IDF-FAMILIA-008: depois de sair, "Criar sua família" mostra de qual família saiu. */
    fun leave() {
        val c = content ?: return
        act({ useCases.leaveFamily(c.data.viewer.familyId).also { if (it is MfpResult.Success) env?.snapshots?.clear() } }, leavesScreen = true) {
            LeftFamily.name = c.data.family.name
            LeftFamily.familyId = c.data.family.familyId
            emit(FamilyEffect.Navigate(MfpRoute.FamilyCreate, replace = true))
        }
    }

    fun signOut() {
        viewModelScope.launch { session.signOut() }
    }

    fun deleteAccount() {
        act(
            { useCases.deleteAccount() },
            onFailure = { error ->
                (error.code == REAUTH).also { asked ->
                    if (asked) reauthentication.passwordPrompt().let { if (it != null) _passwordPrompt.value = it else _needsReauth.value = true }
                }
            },
        ) { viewModelScope.launch { session.signOut() } }
    }

    fun reauthenticate() {
        _needsReauth.value = false
        viewModelScope.launch {
            // FL-IDF-AUTH-05 E1: refused, or with another account (DIV-2140), is not the same as without a connection.
            when (reauthentication.withGoogle()) {
                SignInOutcome.Refused -> _actionError.value = ReauthenticationRefused
                SignInOutcome.Failed -> _actionError.value = MfpError.Unknown()
                else -> Unit
            }
        }
    }

    /** The right password deletes the account at once, without repeating the steps (RF-IDF-AUTH-010 C05). */
    fun deleteWithPassword(password: String) {
        val prompt = _passwordPrompt.value ?: return
        if (prompt.busy) return
        // The notice comes up on the profile, which the dialog covers.
        if (!requireOnline()) return dismissPassword()
        _passwordPrompt.value = prompt.copy(problem = null, busy = true)
        viewModelScope.launch {
            when (val answer = reauthentication.confirm(password)) {
                PasswordConfirmation.Wrong, PasswordConfirmation.TooManyAttempts -> _passwordPrompt.value = prompt.copy(problem = answer)
                PasswordConfirmation.Confirmed -> {
                    val result = useCases.deleteAccount()
                    _passwordPrompt.value = null
                    when (result) {
                        is MfpResult.Success -> session.signOut()
                        is MfpResult.Failure -> _actionError.value = result.error
                    }
                }
                else -> {
                    _passwordPrompt.value = null
                    _actionError.value = if (answer == PasswordConfirmation.Refused) ReauthenticationRefused else MfpError.Network()
                }
            }
        }
    }

    /** What was said about the last password is gone once it is edited. */
    fun editPassword() {
        _passwordPrompt.update { it?.copy(problem = null) }
    }

    fun dismissPassword() {
        _passwordPrompt.value = null
    }

    /** RF-IDF-AUTH-010 C07: an account with both chooses Google instead. */
    fun confirmWithGoogle() {
        _passwordPrompt.value = null
        _needsReauth.value = true
    }

    fun dismissReauth() {
        _needsReauth.value = false
    }

    private val inviter get() = FamilyRules.firstName(content?.data?.context?.displayName.orEmpty())

    private val familyName get() = content?.data?.family?.name.orEmpty()

    private fun share(link: InviteLink) = emit(FamilyEffect.Share(content?.member?.displayName.orEmpty(), link.url, inviter, familyName))

    /** Pede ao serviço o mesmo link (RF-IDF-CONVITE-006); se não vier, a folha mostra "link indisponível". */
    fun shareAgain(invite: PendingInvite) {
        val id = familyId ?: return
        if (!requireOnline()) return
        viewModelScope.launch {
            val url = (useCases.gateway.getInviteShareLink(id, invite.inviteId) as? MfpResult.Success)?.value
            emit(FamilyEffect.Share(content?.member?.displayName.orEmpty(), url, inviter, familyName))
        }
    }

    fun renewInvite() {
        val c = content ?: return
        // A new link invite replaces the expired one; RenewInvite is only for a pending member (RN-IDF-CONVITE-009).
        if (c.member.kind == MemberKind.Dependent) return inviteAccountLink()
        sendInvite { useCases.renewInvite(c.data.viewer.familyId, c.member.memberId) }
    }

    fun inviteAccountLink() {
        val c = content ?: return
        sendInvite { useCases.inviteAccountLink(c.data.viewer.familyId, c.member.memberId) }
    }

    /**
     * Shares the new link and reads until the invite is on the screen. "Something changed" is not enough: the late
     * effect of unlinking ended the reads, and the profile kept "Sem conta" (E2E journey 03 against dev, 2026-12-16).
     */
    private fun sendInvite(command: suspend () -> MfpResult<InviteLink>) {
        var sent: String? = null
        val pending = { shown: Any? -> (shown as? Content)?.data?.invites.orEmpty().any { it.inviteId == sent && it.state == InviteState.Open } }
        act(command, confirmed = pending) {
            sent = it.inviteId
            share(it)
        }
    }

    fun revokeInvite(invite: PendingInvite, leaveScreen: Boolean) {
        val id = familyId ?: return
        val gone = { data: FamilyData -> data.invites.none { it.inviteId == invite.inviteId } }
        act({ useCases.revokeInvite(id, invite.inviteId) }, confirmed = { it !is Content || gone(it.data) }, onList = ListEffect("invite:${invite.inviteId}", gone)) {
            if (leaveScreen) {
                emit(FamilyEffect.Snackbar(Message.InviteCancelled))
                emit(FamilyEffect.Back)
            }
        }
    }

    fun unlink() {
        val c = content ?: return
        act({ useCases.unlinkAccount(c.data.viewer.familyId, c.member.memberId) }, confirmed = { (it as? Content)?.member?.hasLinkedAccount == false })
    }

    fun convertToAdult() {
        val c = content ?: return
        act(
            { useCases.convertToAdult(c.data.viewer.familyId, c.member.memberId) },
            confirmed = { (it as? Content)?.member?.kind == com.myfamilypal.feature.family.domain.MemberKind.Adult },
        )
    }

    companion object {
        const val REAUTH = "reauthentication-required"
        private const val NOT_FOUND_RETRIES = 4
        private const val NOT_FOUND_RETRY_DELAY_MS = 700L
    }
}

/** Nome da família que a pessoa acabou de deixar (para o aviso em "Criar sua família"). */
object LeftFamily {
    @Volatile var name: String? = null

    /** Id of that family: while the read model still shows it (projection lag), "Criar sua família" stays put. */
    @Volatile var familyId: String? = null

    fun clear() {
        name = null
        familyId = null
    }
}

/** Adicionar membro (RF-IDF-CONVITE-001/-002, RF-IDF-MEMBRO-001). */
@HiltViewModel
class AddMemberViewModel @Inject constructor(useCases: FamilyUseCases, config: AppConfig) : FamilyBaseViewModel(useCases) {
    /** Link do aviso ao marcar "É dependente": seção sobre dependentes da política (RF-LND-LEGAL-001). */
    val dependentsPolicyUrl: String = config.legalUrl(LegalPage.Privacy, "dependents")

    data class Form(val name: String = "", val dependent: Boolean = false) {
        val valid get() = FamilyRules.isValidName(name)
    }

    private val _form = MutableStateFlow(Form())
    val form: StateFlow<Form> = _form.asStateFlow()

    /** The family beside the form in expanded windows (list-detail, Convite); null while loading or on failure. */
    private val _family = MutableStateFlow<FamilyData?>(null)
    val family: StateFlow<FamilyData?> = _family.asStateFlow()

    init {
        refresh()
    }

    override fun refresh() {
        viewModelScope.launch { (useCases.loadFamily() as? MfpResult.Success)?.let { _family.value = it.value } }
    }

    fun setName(value: String) = _form.update { it.copy(name = value) }
    fun setDependent(value: Boolean) = _form.update { it.copy(dependent = value) }

    fun submit() {
        val f = form.value
        if (!f.valid) return
        viewModelScope.launch {
            val context = (useCases.gateway.getMyContext() as? MfpResult.Success)?.value
            val viewer = context?.let(FamilyRules::viewerOf) ?: return@launch
            val name = FamilyRules.normalizeName(f.name)
            // A member without the admin role adds only dependents (Convite `membro`, DIV-015).
            if (f.dependent || !viewer.isAdmin) {
                act({ useCases.addDependent(viewer.familyId, name) }) { memberId ->
                    rememberAdded(
                        MemberItem(memberId, name, MemberKind.Dependent, role = null, status = MemberStatus.Active, isGuardianOf = true),
                        invite = null,
                    )
                    emit(FamilyEffect.Snackbar(Message.DependentCreated))
                    emit(FamilyEffect.Navigate(MfpRoute.FamilyMember(memberId), replace = true))
                }
            } else {
                act({ useCases.inviteAdult(viewer.familyId, name) }) { link ->
                    rememberAdded(
                        MemberItem(link.memberId, name, MemberKind.Adult, MemberRole.Member, MemberStatus.Pending),
                        PendingInvite(link.inviteId, link.type, link.memberId, name, InviteState.Open, link.expiresAt),
                    )
                    emit(FamilyEffect.Share(name, link.url, FamilyRules.firstName(context.displayName), context.family?.name.orEmpty()))
                    emit(FamilyEffect.Snackbar(Message.AfterShare))
                    emit(FamilyEffect.Back)
                }
            }
        }
    }
}

/** Criar sua família (RF-IDF-FAMILIA-001, RF-IDF-AUTH-005/-008). */
@HiltViewModel
class CreateFamilyViewModel @Inject constructor(
    useCases: FamilyUseCases,
    private val session: SessionProvider,
    private val snapshots: FamilySnapshots? = null,
) : FamilyBaseViewModel(useCases) {
    data class Content(val displayName: String, val leftFamily: String?)

    private var newTerms = false

    private val _state = MutableStateFlow<Load<Content>>(Load.Loading)
    val state: StateFlow<Load<Content>> = _state.asStateFlow()
    private val _name = MutableStateFlow<String?>(null)
    val name: StateFlow<String?> = _name.asStateFlow()

    init {
        refresh()
    }

    override fun refresh() {
        viewModelScope.launch {
            // Right after the terms were accepted the read model may not have the account yet ([NewAccount]). Going back
            // to the terms then left the person there with the account created and no notice (E2E journey 01 against
            // dev, 2026-12-14: the projection took 9.5 s). So "no account" is asked again with the settle waits, the
            // screen loading, and after the last one it is a failed load, with "Tentar de novo". Without a new
            // account, no account goes to the terms as before.
            // Only for the person who accepted them: someone else on the same device goes to the terms.
            val awaited = NewAccount.awaitingReadFor(session.session.value?.userId)
            var r = useCases.gateway.getMyContext()
            for (wait in SETTLE_DELAYS_MS) {
                if (!awaited || r !is MfpResult.Success || r.value != null) break
                _state.value = Load.Loading
                delay(wait)
                r = useCases.gateway.getMyContext()
            }
            when (r) {
                is MfpResult.Failure -> _state.value = Load.Failed(r.error)
                is MfpResult.Success -> {
                    val context = r.value
                    newTerms = context != null && FamilyRules.hasNewTerms(context)
                    if (context != null && awaited) NewAccount.awaitingRead = false
                    when {
                        context == null && awaited -> _state.value = Load.Failed(MfpError.NotFound("account-not-registered"))
                        context == null -> emit(FamilyEffect.Navigate(MfpRoute.AccountTerms, replace = true))
                        // Right after leaving, the read model may still show the old family (the projection lags the
                        // command): the person has just left it, so the screen stays. Any other family (an invite
                        // accepted since) goes to the start as usual.
                        context.family != null && !_busy.value && context.family.familyId != LeftFamily.familyId -> emit(FamilyEffect.Navigate(MfpRoute.Home, replace = true))
                        else -> _state.value = Load.Ready(Content(context.displayName, LeftFamily.name ?: context.removedFromFamilyName))
                    }
                }
            }
        }
    }

    /** O campo vem preenchido com "Família de {primeiro nome}" (o texto é montado na UI). */
    fun suggest(defaultName: String) {
        if (_name.value == null) _name.value = defaultName
    }

    fun setName(value: String) {
        _name.value = value
    }

    fun create() {
        val value = name.value.orEmpty()
        if (!FamilyRules.isValidName(value)) return
        act({ useCases.createFamily(value).also { if (it is MfpResult.Success) snapshots?.enterFamily(newTerms) } }) {
            LeftFamily.clear()
            emit(FamilyEffect.Navigate(MfpRoute.Home, replace = true))
        }
    }

    fun signOut() {
        viewModelScope.launch { session.signOut() }
    }
}

/** Aceitar convite (RF-IDF-CONVITE-004 e -009 a -014). */
@HiltViewModel
class InviteViewModel @Inject constructor(
    useCases: FamilyUseCases,
    private val session: SessionProvider,
    config: AppConfig,
    private val snapshots: FamilySnapshots? = null,
    passwords: PasswordLogin = NoPasswordLogin,
) : FamilyBaseViewModel(useCases) {
    /** "Entrar com e-mail e aceitar", while that sign-in is on (RF-IDF-SENHA-003 C07). */
    val passwordAvailable: StateFlow<Boolean> = passwords.available

    /** Termos e política citados no aceite de quem ainda não tem conta (RF-LND-LEGAL-002). */
    val termsUrl: String = config.legalUrl(LegalPage.Terms)
    val policyUrl: String = config.legalUrl(LegalPage.Privacy)

    sealed interface State {
        data object Loading : State
        data object NetworkError : State
        data object Unavailable : State
        data object AlreadyMember : State
        /** Sem sessão: "Entrar com Google e aceitar". */
        data class SignedOut(val preview: InvitePreview.Valid) : State
        /** Com sessão e sem família (ou ainda sem conta: `registered = false`). */
        data class Ready(val preview: InvitePreview.Valid, val registered: Boolean) : State
        /** Já está em outra família (RF-IDF-CONVITE-013). */
        data class OtherFamily(val preview: InvitePreview.Valid, val data: FamilyData, val blocked: Boolean, val onlyAdult: Boolean) : State
        /** Convite de vínculo aberto por uma conta que já tem família. */
        data class LinkInFamily(val preview: InvitePreview.Valid) : State
    }

    private var token: String? = null
    private var mustSwitch = false
    private var autoAccept = false
    private var newTerms = false
    /** The version in force when this screen was read: its links open that text, and it is the one [accept] sends. */
    private var terms = CURRENT_TERMS_VERSION
    private val _state = MutableStateFlow<State>(State.Loading)
    val state: StateFlow<State> = _state.asStateFlow()

    private var reading: Job? = null

    init {
        // The session ended under the invite, asked for here or not: what it says of the family and of the account is no longer
        // for who is here, who may still sign in and accept (RN-IDF-AUTH-007, DIV-2773). Signing in reads it again by itself.
        viewModelScope.launch {
            session.session.map { it?.userId }.distinctUntilChanged().drop(1).filter { it == null }.collect {
                mustSwitch = false
                autoAccept = false
                clearError()
                _state.value = State.Loading
                refresh()
            }
        }
    }

    /** `accepts`: the person has just signed in from this invite. */
    fun load(token: String, accepts: Boolean = false) {
        if (this.token == token) return
        this.token = token
        autoAccept = accepts
        refresh()
    }

    override fun refresh() {
        val t = token ?: return
        // A read of the account that left does not answer over the one of who is here now.
        reading?.cancel()
        reading = viewModelScope.launch {
            val preview = when (val r = useCases.invitePreview(t)) {
                is MfpResult.Failure -> return@launch run { _state.value = State.NetworkError }
                is MfpResult.Success -> r.value
            }
            if (preview !is InvitePreview.Valid) return@launch run { _state.value = State.Unavailable }
            if (session.session.value == null) return@launch run { _state.value = State.SignedOut(preview) }
            val context = when (val r = useCases.gateway.readContext()) {
                is MfpResult.Failure -> return@launch run { _state.value = State.NetworkError }
                is MfpResult.Success -> r.value.also { terms = FamilyRules.termsInForce(it) }.context
            }
            newTerms = context != null && FamilyRules.hasNewTerms(context)
            if (context?.family == null) {
                _state.value = State.Ready(preview, registered = context != null)
                if (autoAccept) {
                    autoAccept = false
                    // The account may have been started in this invite a day ago (the code of "Criar conta"): a version other
                    // than this build's is not accepted for the person, who reads it from here and taps "Aceitar" (DIV-2765).
                    if (context != null || terms == CURRENT_TERMS_VERSION) accept()
                }
                return@launch
            }
            if (preview.type == com.myfamilypal.feature.family.domain.InviteType.Link) return@launch run { _state.value = State.LinkInFamily(preview) }
            // A prévia pública não traz o id da família: com o mesmo nome, tenta aceitar e o serviço responde.
            if (!mustSwitch && preview.familyName == context.family.name) return@launch run { _state.value = State.Ready(preview, registered = true) }
            val data = (useCases.loadFamily() as? MfpResult.Success)?.value ?: return@launch run { _state.value = State.NetworkError }
            val onlyAdult = FamilyRules.isOnlyActiveAdult(data.members, data.viewer.memberId)
            val blocked = FamilyRules.isOnlyAdmin(data.family, data.viewer.memberId) && !onlyAdult
            _state.value = State.OtherFamily(preview, data, blocked, onlyAdult)
        }
    }

    /** "Entrar com Google e aceitar": depois do login, aceita sem segundo toque (RF-IDF-CONVITE-010). */
    fun signInAndAccept() {
        viewModelScope.launch {
            if (session.signIn() == SignInOutcome.Success) {
                autoAccept = true
                refresh()
            }
        }
    }

    fun signInWithOtherAccount() {
        viewModelScope.launch {
            session.signOut()
            if (session.signInWithAnotherAccount() == SignInOutcome.Success) refresh()
        }
    }

    fun accept() {
        val t = token ?: return
        val registered = (state.value as? State.Ready)?.registered ?: true
        act({ useCases.acceptInvite(t, newAccountTerms = terms.takeUnless { registered }).also { if (it is MfpResult.Success) snapshots?.enterFamily(newTerms) } }, onFailure = ::handle) {
            emit(FamilyEffect.Navigate(MfpRoute.Home, replace = true))
        }
    }

    fun switchAndAccept() {
        val t = token ?: return
        if (state.value !is State.OtherFamily) return
        act({ useCases.switchFamilyAndAccept(t).also { if (it is MfpResult.Success) snapshots?.enterFamily(newTerms) } }, onFailure = ::handle) {
            emit(FamilyEffect.Navigate(MfpRoute.Home, replace = true))
        }
    }

    private fun handle(error: MfpError): Boolean = when (error.code) {
        "already-member-of-this-family" -> true.also { _state.value = State.AlreadyMember }
        "invite-unavailable", "invite-already-used" -> true.also { _state.value = State.Unavailable }
        "already-in-family" -> true.also {
            mustSwitch = true
            refresh()
        }
        // Another version came into force with the screen open: nothing was accepted, and the next tap sends the new one.
        "terms-version-outdated" -> false.also { refresh() }
        else -> false
    }
}
