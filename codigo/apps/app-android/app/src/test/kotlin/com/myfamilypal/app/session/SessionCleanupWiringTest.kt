package com.myfamilypal.app.session

import com.myfamilypal.app.di.AppModule
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.networking.ReadYourWrites
import com.myfamilypal.core.storage.LocalCache
import com.myfamilypal.feature.goals.application.HealthUseCases
import com.myfamilypal.feature.goals.domain.HealthGateway
import com.myfamilypal.feature.workouts.application.session.SessionUseCases
import com.myfamilypal.feature.workouts.domain.HealthMembers
import com.myfamilypal.feature.workouts.domain.HealthViewer
import java.lang.reflect.Proxy
import java.time.Clock
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlinx.coroutines.test.runTest

/** DIV-2090: the cleanup the app builds reaches what each health adapter keeps in memory for the account. */
class SessionCleanupWiringTest {
    private val cache = object : LocalCache {
        val map = mutableMapOf<String, String>()
        override suspend fun get(key: String) = map[key]
        override suspend fun put(key: String, json: String) { map[key] = json }
        override suspend fun clear() = map.clear()
        override suspend fun clearExcept(keep: Set<String>) { map.keys.retainAll(keep) }
    }
    private val signedOut = mutableListOf<String>()

    private val members = object : HealthMembers {
        override fun signedOut() { signedOut += "workouts" }
        override suspend fun viewer(refresh: Boolean): MfpResult<HealthViewer> = MfpResult.Failure(MfpError.Network())
    }
    private val goals = port<HealthGateway> { if (it == "signedOut") signedOut += "goals" }

    /** A port whose calls only reach [called]: nothing here reads an answer. */
    private inline fun <reified T : Any> port(crossinline called: (String) -> Unit = {}): T =
        Proxy.newProxyInstance(T::class.java.classLoader, arrayOf(T::class.java)) { _, method, _ -> called(method.name) } as T

    @Test
    fun `DIV-2090 signing out reaches the workouts and the goals kept in memory`() = runTest {
        val cleanup = AppModule.provideSessionDataCleanup(
            cache,
            HealthUseCases(goals),
            SessionUseCases(port(), port(), members, port(), port(), port(), Clock.systemUTC()) { "id" },
            ReadYourWrites(),
        )
        cleanup.onSession("u-a")
        signedOut.clear()
        cleanup.onSession(null)
        assertEquals(setOf("workouts", "goals"), signedOut.toSet())
    }
}
