package com.myfamilypal.app

import com.myfamilypal.app.di.AppModule
import com.myfamilypal.core.config.AppConfig
import com.myfamilypal.core.config.Environment
import com.myfamilypal.core.config.StaticFeatureFlags
import com.myfamilypal.core.networking.ApiClient
import com.myfamilypal.core.networking.MfpHttpClient
import com.myfamilypal.core.storage.LocalCache
import com.myfamilypal.core.testing.FakeSessionProvider
import com.myfamilypal.feature.goals.adapters.outbound.FakeHealthGateway
import com.myfamilypal.feature.goals.adapters.outbound.HttpHealthGateway
import com.myfamilypal.feature.goals.di.GoalsModule
import com.myfamilypal.feature.workouts.adapters.outbound.FakeHealthStore
import com.myfamilypal.feature.workouts.adapters.outbound.HttpHealthStore
import com.myfamilypal.feature.workouts.di.WorkoutSessionModule
import com.myfamilypal.feature.workouts.di.WorkoutsModule
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test
import java.time.Clock
import javax.inject.Provider

/**
 * B1 of the PR 68 review: the health `Fake*` classes only exist with the in-memory adapters (devDebug with
 * `-Pmfp.fakeAdapters`). devRelease, prodRelease and devDebug without the flag resolve every health port to HTTP, and
 * building a fake there fails the test.
 */
class HealthAdaptersVariantTest {
    private val api = ApiClient(MfpHttpClient.create(AppConfig(Environment.Dev, "https://dev.my-family-pal.com", "test", debug = true), FakeSessionProvider()))
    private val httpGateway = Provider { HttpHealthGateway(api, Clock.systemDefaultZone()) }
    private val httpStore = HttpHealthStore(api)
    private val cache = object : LocalCache {
        override suspend fun get(key: String): String? = null
        override suspend fun put(key: String, json: String) = Unit
        override suspend fun clear() = Unit
    }

    private class Variant(val name: String, val debug: Boolean, val environment: String, val fakeAdapters: Boolean)

    private val real = listOf(
        Variant("devRelease", debug = false, environment = "dev", fakeAdapters = true),
        Variant("prodRelease", debug = false, environment = "prod", fakeAdapters = true),
        Variant("prodDebug", debug = true, environment = "prod", fakeAdapters = true),
        Variant("devDebug -Pmfp.fakeAdapters=false", debug = true, environment = "dev", fakeAdapters = false),
    )

    private fun <T> noFake(what: String) = Provider<T> { throw AssertionError("a real variant built $what") }

    /** Every health port, as the Hilt modules resolve them, with the flags of the variant. */
    private fun resolved(useFakes: Boolean, fakeGateway: Provider<FakeHealthGateway>, fakeStore: Provider<FakeHealthStore>): List<Any> {
        val flags = StaticFeatureFlags(mapOf(AppModule.FAKE_ADAPTERS to useFakes))
        val store = Provider { httpStore }
        return listOf(
            GoalsModule.provideHealthGateway(flags, httpGateway, fakeGateway),
            WorkoutsModule.provideExerciseRepository(flags, store, fakeStore),
            WorkoutsModule.provideWorkoutRepository(flags, store, fakeStore),
            WorkoutsModule.provideHealthMembers(flags, store, fakeStore),
            WorkoutSessionModule.provideSessionArchive(flags, store, fakeStore, cache),
        )
    }

    private fun isFake(o: Any): Boolean {
        if (o.javaClass.name.substringAfterLast('.').contains("Fake")) return true
        var c: Class<*>? = o.javaClass
        while (c != null) {
            if (c.simpleName.startsWith("Fake") || c.enclosingClass?.simpleName?.startsWith("Fake") == true) return true
            c = c.enclosingClass
        }
        return false
    }

    @Test
    fun `B1 real variants resolve no Fake health class`() {
        for (v in real) {
            val useFakes = AppModule.useFakes(v.debug, v.environment, v.fakeAdapters)
            assertFalse("${v.name} must talk to the services", useFakes)
            val ports = resolved(useFakes, noFake("FakeHealthGateway"), noFake("FakeHealthStore"))
            ports.forEach { assertFalse("${v.name} resolved ${it.javaClass.name}", isFake(it)) }
        }
    }

    @Test
    fun `devDebug with the fake adapters flag keeps the in-memory health adapters`() {
        assertTrue(AppModule.useFakes(debug = true, environment = "dev", fakeAdaptersDefault = true))
        val ports = resolved(true, Provider { FakeHealthGateway() }, Provider { FakeHealthStore.prototype() })
        assertEquals(ports.size, ports.count(::isFake))
    }

    @Test
    fun `the module flag keys are the app's`() {
        assertEquals(AppModule.FAKE_ADAPTERS, GoalsModule.FAKE_ADAPTERS)
        assertEquals(AppModule.FAKE_ADAPTERS, WorkoutsModule.FAKE_ADAPTERS)
    }
}
