package com.myfamilypal.app

import com.myfamilypal.app.di.LiveModule
import com.myfamilypal.core.config.AppConfig
import com.myfamilypal.core.config.Environment
import com.myfamilypal.core.networking.ApiClient
import com.myfamilypal.core.networking.MfpHttpClient
import com.myfamilypal.core.storage.LocalCache
import com.myfamilypal.core.testing.FakeSessionProvider
import com.myfamilypal.feature.goals.adapters.outbound.HttpHealthGateway
import com.myfamilypal.feature.workouts.adapters.outbound.HttpHealthStore
import com.myfamilypal.feature.workouts.adapters.outbound.session.HttpSessionArchive
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * B1 of the PR 68 review, on the variants of ADR-0051: dev and prod share the live wiring (`src/live`), which resolves
 * every health port to the health service over HTTP. The health `Fake*` classes live in the `:fake` modules, which only
 * the mock variant has on its classpath.
 */
class HealthAdaptersVariantTest {
    private val api = ApiClient(MfpHttpClient.create(AppConfig(Environment.Dev, "https://dev.my-family-pal.com", "test", debug = true), FakeSessionProvider()))
    private val store = HttpHealthStore(api, com.myfamilypal.core.networking.ReadYourWrites())
    private val cache = object : LocalCache {
        override suspend fun get(key: String): String? = null
        override suspend fun put(key: String, json: String) = Unit
        override suspend fun clear() = Unit
        override suspend fun clearExcept(keep: Set<String>) = Unit
    }

    private fun isFake(o: Any): Boolean {
        var c: Class<*>? = o.javaClass
        while (c != null) {
            if (c.name.substringAfterLast('.').contains("Fake") || c.name.contains(".fake.")) return true
            c = c.enclosingClass
        }
        return false
    }

    @Test
    fun `B1 the live wiring resolves no Fake health class`() {
        val ports = listOf(
            LiveModule.provideHealthGateway(HttpHealthGateway(api, com.myfamilypal.core.networking.ReadYourWrites())),
            LiveModule.provideExerciseRepository(store),
            LiveModule.provideWorkoutRepository(store),
            LiveModule.provideHealthMembers(store),
            LiveModule.provideSessionArchive(store, cache, FakeSessionProvider()),
            LiveModule.provideSavedSessions(store),
        )
        ports.forEach { assertFalse("the live wiring resolved ${it.javaClass.name}", isFake(it)) }
        assertTrue(ports[0] is HttpHealthGateway)
        assertTrue(ports[4] is HttpSessionArchive)
    }

    @Test
    fun `B1 no health fake class on the dev classpath`() {
        val fakes = listOf(
            "com.myfamilypal.feature.goals.fake.FakeHealthGateway",
            "com.myfamilypal.feature.workouts.fake.FakeHealthStore",
            "com.myfamilypal.feature.workouts.fake.FakeSavedSessions",
            "com.myfamilypal.feature.workouts.fake.FakeSessionArchive",
            "com.myfamilypal.feature.workouts.fake.SessionSeed",
        )
        fakes.forEach { name -> assertTrue("$name is on the dev classpath", runCatching { Class.forName(name) }.isFailure) }
    }
}
