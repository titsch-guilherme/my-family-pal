package com.myfamilypal.app.preferences

import com.myfamilypal.core.contracts.MyPreferencesDto
import com.myfamilypal.core.navigation.AppLanguage
import com.myfamilypal.core.navigation.MemberPreferences
import com.myfamilypal.core.navigation.MemberPreferencesStore
import com.myfamilypal.core.navigation.PreferencesBackend
import com.myfamilypal.core.navigation.PreferencesUpdate
import com.myfamilypal.core.navigation.RestSound
import com.myfamilypal.core.navigation.apply
import com.myfamilypal.core.networking.FixedConnectivity
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.test.TestScope
import kotlinx.coroutines.test.advanceUntilIdle
import kotlinx.coroutines.test.runTest
import kotlinx.serialization.json.Json
import kotlin.test.Test
import kotlin.test.assertEquals

/** The service of the test: it answers with what it had before the last save reached it (a read that comes too soon). */
private class LaggingBackend : PreferencesBackend {
    var stored = MemberPreferences()
    var loads = 0
    override suspend fun load(): MemberPreferences {
        loads++
        return MemberPreferences()
    }
    override suspend fun save(update: PreferencesUpdate) {
        stored = stored.apply(update)
    }
}

@OptIn(ExperimentalCoroutinesApi::class)
class MemberPreferencesSyncTest {
    @Test
    fun `(RF-IDF-MEMBRO-011) C02 the activity recreated by the new language keeps the language just chosen`() = runTest {
        val backend = LaggingBackend()
        val store = MemberPreferencesStore()
        val scope = TestScope(testScheduler)
        val sync = MemberPreferencesSync(store, backend, FixedConnectivity(true), scope)

        sync.onSession("u-guilherme")
        scope.advanceUntilIdle()
        store.update(language = MemberPreferencesStore.Change.Set(AppLanguage.English))
        // Applying the language recreates the activity, which gives the same session again.
        sync.onSession("u-guilherme")
        scope.advanceUntilIdle()

        assertEquals(AppLanguage.English, store.state.value.preferences.language?.value)
        assertEquals(1, backend.loads)
    }

    @Test
    fun `(RF-IDF-MEMBRO-011) another account signing in reads its own preferences`() = runTest {
        val backend = LaggingBackend()
        val store = MemberPreferencesStore()
        val scope = TestScope(testScheduler)
        val sync = MemberPreferencesSync(store, backend, FixedConnectivity(true), scope)

        sync.onSession("u-guilherme")
        scope.advanceUntilIdle()
        store.update(language = MemberPreferencesStore.Change.Set(AppLanguage.English))
        sync.onSession(null)
        sync.onSession("u-marina")
        scope.advanceUntilIdle()

        assertEquals(null, store.state.value.preferences.language?.value)
        assertEquals(2, backend.loads)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-014) C03 the sound chosen on another device is the one of this device`() = runTest {
        val read = Json.decodeFromString<MyPreferencesDto>("""{"restSound":{"value":"low","updatedAt":"2026-12-26T12:00:00Z"}}""")
        val backend = object : PreferencesBackend {
            override suspend fun load() = read.toDomain()
            override suspend fun save(update: PreferencesUpdate) = Unit
        }
        val store = MemberPreferencesStore()
        val scope = TestScope(testScheduler)
        MemberPreferencesSync(store, backend, FixedConnectivity(true), scope).onSession("u-guilherme")
        scope.advanceUntilIdle()

        assertEquals(RestSound.Low, store.state.value.preferences.restSound?.value)
    }
}
