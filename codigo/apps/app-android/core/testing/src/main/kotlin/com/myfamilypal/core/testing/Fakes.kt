package com.myfamilypal.core.testing

import com.myfamilypal.core.auth.Session
import com.myfamilypal.core.auth.SessionProvider
import com.myfamilypal.core.auth.SignInOutcome
import com.myfamilypal.core.common.IdGenerator
import com.myfamilypal.core.telemetry.Telemetry
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

class FakeSessionProvider(
    session: Session? = Session(userId = "user-1", familyId = "family-1", role = "admin"),
    private var token: String? = "test-token",
) : SessionProvider {
    private val state = MutableStateFlow(session)
    override val session: StateFlow<Session?> = state.asStateFlow()
    override suspend fun accessToken(): String? = token
    var nextSignIn: SignInOutcome = SignInOutcome.Success
    var signOuts = 0
    private val blockedState = MutableStateFlow(false)
    override val blocked: StateFlow<Boolean> = blockedState.asStateFlow()
    override suspend fun signIn(): SignInOutcome {
        blockedState.value = nextSignIn == SignInOutcome.Blocked
        if (nextSignIn == SignInOutcome.Success) {
            token = "test-token"
            state.value = Session(userId = "user-1", familyId = null, role = null)
        }
        return nextSignIn
    }
    var accountChoices = 0
    override suspend fun signInWithAnotherAccount(): SignInOutcome {
        accountChoices++
        return signIn()
    }
    var reauthentications = 0
    override suspend fun reauthenticate(): SignInOutcome {
        reauthentications++
        return nextSignIn
    }
    override suspend fun signOut() {
        signOuts++
        token = null
        blockedState.value = false
        state.value = null
    }
    override suspend fun block() {
        if (state.value == null) return
        token = null
        blockedState.value = true
        state.value = null
    }
}

/** Telemetria que só grava o que recebeu, para asserções. */
class FakeTelemetry : Telemetry {
    val events = mutableListOf<Pair<String, Map<String, String>>>()
    val errors = mutableListOf<Throwable>()
    override fun event(name: String, params: Map<String, String>) {
        events += name to params
    }

    override fun recordError(throwable: Throwable, correlationId: String?) {
        errors += throwable
    }

    val traceIds = mutableListOf<String>()
    override fun setLastTraceId(traceId: String) {
        traceIds += traceId
    }
}

/** Gera `id-1`, `id-2`, ... (determinístico). */
class SequentialIdGenerator(private val prefix: String = "id") : IdGenerator {
    private var n = 0
    override fun newId(): String = "$prefix-${++n}"
}
