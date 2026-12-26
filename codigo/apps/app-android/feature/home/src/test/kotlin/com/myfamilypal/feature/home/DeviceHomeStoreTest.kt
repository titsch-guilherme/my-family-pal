package com.myfamilypal.feature.home

import android.app.Application
import androidx.test.core.app.ApplicationProvider
import com.myfamilypal.core.storage.LocalCache
import com.myfamilypal.feature.home.adapters.outbound.DeviceHomeStore
import com.myfamilypal.feature.home.domain.FailedInvite
import com.myfamilypal.feature.home.domain.HomeContext
import com.myfamilypal.feature.home.domain.HomeSnapshot
import com.myfamilypal.feature.home.domain.SummaryPeriod
import com.myfamilypal.feature.home.fake.FakePanel
import java.time.LocalDate
import kotlin.test.assertEquals
import kotlin.test.assertNull
import kotlinx.coroutines.runBlocking
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config

/** What the Home keeps on the device, written and read by two instances, as after the app is closed. */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], application = Application::class)
class DeviceHomeStoreTest {
    private val entries = mutableMapOf<String, String>()
    private val cache = object : LocalCache {
        override suspend fun get(key: String) = entries[key]
        override suspend fun put(key: String, json: String) {
            entries[key] = json
        }
        override suspend fun clear() = entries.clear()
        override suspend fun clearExcept(keep: Set<String>) {
            entries.keys.retainAll(keep)
        }
    }
    private val today = LocalDate.of(2026, 12, 8)
    private val panel = FakePanel("andamento")
    private val period = SummaryPeriod.of(today)
    private val snapshot = HomeSnapshot(
        HomeContext("Guilherme", "F-SILVA", "M-GUILHERME", isAdmin = true),
        panel.members, listOfNotNull(panel.menu), panel.nutrition(period), panel.health(period), listOf(FailedInvite("I-ANA", "Ana", "m-ana3")), earlierDays = 6, savedAt = 1_765_229_520_000,
    )

    private fun store() = DeviceHomeStore(cache, ApplicationProvider.getApplicationContext())

    @Test fun `RF-INI-RESUMO-007 C03 o que o aparelho guarda volta igual`() = runBlocking {
        assertNull(store().snapshot())
        store().keep(snapshot)
        assertEquals(snapshot, store().snapshot())
    }

    @Test fun `RF-INI-RESUMO-007 C03 uma leitura que não respondeu continua sem dado`() = runBlocking {
        val partial = snapshot.copy(members = null, menus = null, nutrition = null, health = null, invites = null, earlierDays = null)
        store().keep(partial)
        assertEquals(partial, store().snapshot())
    }

    @Test fun `o que outra versão gravou em outro formato vale como nada guardado`() = runBlocking {
        store().keep(snapshot)
        entries.keys.toList().forEach { entries[it] = """{"context":"older"}""" }
        assertNull(store().snapshot())
    }

    @Test fun `RF-INI-PAINEL-007 a comemoração do dia é lembrada por membro`() = runBlocking {
        assertNull(store().lastCelebrated("M-GUILHERME"))
        store().celebrated("M-GUILHERME", today)
        assertEquals(today, store().lastCelebrated("M-GUILHERME"))
        assertNull(store().lastCelebrated("M-MARINA"))
    }
}
