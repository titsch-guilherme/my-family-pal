package com.myfamilypal.feature.onboarding

import androidx.datastore.core.DataStore
import androidx.datastore.core.DataStoreFactory
import com.myfamilypal.core.testing.ContractSchemas
import com.myfamilypal.feature.onboarding.adapters.outbound.DataStoreSeenStore
import com.myfamilypal.feature.onboarding.adapters.outbound.PACKAGED_TOUR
import com.myfamilypal.feature.onboarding.adapters.outbound.SeenSerializer
import com.myfamilypal.feature.onboarding.domain.Opening
import com.myfamilypal.feature.onboarding.domain.OpeningSituation
import com.myfamilypal.feature.onboarding.domain.Seen
import com.myfamilypal.feature.onboarding.domain.nextOpening
import com.myfamilypal.feature.onboarding.domain.pendingPages
import com.myfamilypal.feature.onboarding.domain.seenAfterLeaving
import java.io.File
import java.io.IOException
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Job
import kotlinx.coroutines.cancelAndJoin
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.flow
import kotlinx.coroutines.runBlocking
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.rules.TemporaryFolder

private val ALL = mapOf("family" to 1, "nutrition" to 1, "health" to 1, "tasks-calendar" to 1, "assistant" to 1)

/** The record of this installation (ADR-0091 item 3) and when the tour opens. */
class RecordTest {
    @get:Rule val folder = TemporaryFolder()

    private val file by lazy { File(folder.root, DataStoreSeenStore.FILE_NAME) }

    /** One run of the app: the DataStore closes at the end, as when the process dies. */
    private fun <T> appRun(block: suspend (DataStoreSeenStore) -> T): T = runBlocking {
        val job = Job()
        try {
            block(DataStoreSeenStore(DataStoreFactory.create(SeenSerializer, scope = CoroutineScope(coroutineContext + job)) { file }))
        } finally {
            job.cancelAndJoin()
        }
    }

    private suspend fun DataStoreSeenStore.pending() = pendingPages(PACKAGED_TOUR, EVERYTHING, read())

    @Test
    fun `(RF-ONB-REGISTRO-001) C01 Ver até o fim - every module is recorded and the next opening shows nothing`() {
        appRun { store -> store.pending().forEach { store.record(seenAfterLeaving(listOf(it))) } }
        appRun { store ->
            assertEquals(ALL, store.read())
            assertTrue(store.pending().isEmpty())
        }
    }

    // The record has no person in it, and lives outside the cache that signing out erases: whoever signs in next reads it.
    @Test
    fun `(RF-ONB-REGISTRO-001) C02 Sair da conta - signing out leaves the record in its own file`() {
        appRun { it.record(ALL) }
        val cleanup = File(ContractSchemas.root.parentFile, "apps/app-android/app/src/main/kotlin/com/myfamilypal/app/session/SessionDataCleanup.kt").readText()
        assertFalse("the clean-up of the session does not know the record", cleanup.contains("onboarding", ignoreCase = true))
        appRun { assertTrue(it.pending().isEmpty()) }
    }

    @Test
    fun `(RF-ONB-REGISTRO-001) C03 Outra pessoa no mesmo aparelho - the record says nothing about who saw it`() {
        appRun { it.record(ALL) }
        assertEquals("""{"version":1,"seen":{"family":1,"nutrition":1,"health":1,"tasks-calendar":1,"assistant":1}}""", file.readText())
        appRun { assertTrue(it.pending().isEmpty()) }
    }

    @Test
    fun `(RF-ONB-REGISTRO-001) C04 O registro não sai do aparelho - the module has no way to the network`() {
        val main = File(ContractSchemas.root.parentFile, "apps/app-android/feature/onboarding/src/main")
        val sources = main.walkTopDown().filter { it.extension == "kt" }.toList()
        assertTrue(sources.size > 5)
        sources.forEach { source ->
            listOf("core.networking", "core.contracts", "ktor").forEach { assertFalse("${source.name} uses $it", source.readText().contains(it)) }
        }
    }

    @Test
    fun `(RF-ONB-REGISTRO-002) C03 Celular novo com backup restaurado - the files of the app stay out of the backup and of the transfer`() {
        val main = File(ContractSchemas.root.parentFile, "apps/app-android/app/src/main")
        val manifest = File(main, "AndroidManifest.xml").readText()
        listOf("""android:allowBackup="false"""", """android:fullBackupContent="false"""", """android:dataExtractionRules="@xml/data_extraction_rules"""").forEach { assertTrue(it, manifest.contains(it)) }
        val rules = File(main, "res/xml/data_extraction_rules.xml").readText()
        listOf("cloud-backup", "device-transfer").forEach { section ->
            val body = rules.substringAfter("<$section>").substringBefore("</$section>")
            assertTrue("$section keeps the files out", body.contains("""<exclude domain="file" />"""))
            assertFalse(body.contains("<include"))
        }
    }

    @Test
    fun `(RF-ONB-REGISTRO-003) C01 Fechar no meio - the next opening goes on at the first page left`() {
        appRun { store -> store.record(seenAfterLeaving(store.pending().take(3))) }
        appRun { assertEquals(listOf("new:health", "new:tasks-calendar", "new:assistant"), it.pending().map(::label)) }
    }

    @Test
    fun `(RF-ONB-REGISTRO-003) C02 Fechar nas boas-vindas - nothing is recorded and it starts over`() {
        appRun { store -> store.record(seenAfterLeaving(store.pending().take(1))) }
        assertFalse(file.exists())
        appRun { assertEquals("welcome", label(it.pending().first())) }
    }

    @Test
    fun `(RF-ONB-MODULOS-003) C02 Pular não traz de volta - skipping records every page left`() {
        appRun { store -> store.record(seenAfterLeaving(store.pending())) }
        appRun { assertTrue(it.pending().isEmpty()) }
    }

    @Test
    fun `(RN-ONB-REGISTRO-007) a revision never goes down and an unknown module stays`() {
        file.writeText("""{"version":1,"seen":{"nutrition":3,"garden":2}}""")
        appRun { it.record(mapOf("nutrition" to 1, "family" to 1)) }
        appRun { assertEquals(mapOf("nutrition" to 3, "garden" to 2, "family" to 1), it.read()) }
    }

    @Test
    fun `a damaged record, or one of another format, reads as nothing seen`() {
        for (raw in listOf("", "{", "null", "[]", """{"version":2,"seen":{"family":1}}""", """{"version":1,"seen":null}""")) {
            file.writeText(raw)
            appRun { assertEquals(raw, emptyMap<String, Int>(), it.read()) }
        }
        file.writeText("""{"version":1,"seen":{"family":1,"health":"2","menu":-1,"assistant":0,"tasks":1.5}}""")
        appRun { assertEquals(mapOf("family" to 1), it.read()) }
    }

    @Test
    fun `what cannot be written still counts until the app closes`() = runBlocking {
        val store = DataStoreSeenStore(BrokenFile)
        store.record(mapOf("family" to 1))
        store.record(mapOf("health" to 1))
        assertEquals(mapOf("family" to 1, "health" to 1), store.read())
    }

    @Test
    fun `(RF-ONB-MODULOS-007) C03 Uma vez por abertura - once closed, coming back to the Home does not open it again`() {
        val home = OpeningSituation(atHome = true, free = true, workoutInProgress = false)
        assertEquals(Opening.Open, nextOpening(Opening.Waiting, home, hasPages = true))
        assertEquals(Opening.Done, nextOpening(Opening.Done, home.copy(atHome = false), hasPages = true))
        assertEquals(Opening.Done, nextOpening(Opening.Done, home, hasPages = true))
        // Waits away from the Home, behind something else and while the workout is not known.
        for (other in listOf(home.copy(atHome = false), home.copy(free = false), home.copy(workoutInProgress = null))) {
            assertEquals(Opening.Waiting, nextOpening(Opening.Waiting, other, hasPages = true))
        }
        assertEquals(Opening.Done, nextOpening(Opening.Waiting, home.copy(workoutInProgress = true), hasPages = true))
        assertEquals(Opening.Done, nextOpening(Opening.Waiting, home, hasPages = false))
    }
}

/** A device that neither reads nor writes the file. */
internal object BrokenFile : DataStore<Seen> {
    override val data: Flow<Seen> = flow { throw IOException("no space left") }
    override suspend fun updateData(transform: suspend (t: Seen) -> Seen): Seen = throw IOException("no space left")
}
