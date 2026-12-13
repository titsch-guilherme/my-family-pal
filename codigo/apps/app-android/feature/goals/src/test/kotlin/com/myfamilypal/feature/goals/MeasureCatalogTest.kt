package com.myfamilypal.feature.goals

import com.myfamilypal.feature.goals.domain.MeasureCatalog
import org.json.JSONObject
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import java.io.File
import kotlin.test.Test
import kotlin.test.assertEquals

/** The Kotlin copy of ART-MEDIDAS matches the catalog JSON (ids, units, names, how-to, sides, protocols). */
// Robolectric for the real org.json (the JVM android.jar only has stubs).
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36])
class MeasureCatalogTest {
    private val json: JSONObject by lazy {
        var dir: File? = File("").absoluteFile
        while (dir != null && !File(dir, "01-requisitos-funcionais").isDirectory) dir = dir.parentFile
        JSONObject(File(dir!!, "01-requisitos-funcionais/_artefatos/catalogo-de-medidas/catalogo-de-medidas.json").readText())
    }

    @Test
    fun `measures match the catalog`() {
        val measures = json.getJSONArray("measures")
        assertEquals(measures.length(), MeasureCatalog.measures.size)
        for (i in 0 until measures.length()) {
            val m = measures.getJSONObject(i)
            val k = MeasureCatalog.measures[i]
            assertEquals(m.getString("id"), k.id)
            assertEquals(m.getString("unit"), k.unit.id, k.id)
            assertEquals(m.getJSONObject("name").getString("pt-BR"), k.names["pt-BR"], k.id)
            assertEquals(m.getJSONObject("name").getString("en-US"), k.names["en-US"], k.id)
            assertEquals(m.getJSONObject("howTo").getString("pt-BR"), k.howTo["pt-BR"], k.id)
            assertEquals(m.getString("status") == "active", k.active, k.id)
            assertEquals(if (m.isNull("side")) null else m.getString("side"), k.side?.name?.lowercase(), k.id)
        }
    }

    @Test
    fun `protocols match the catalog`() {
        val protocols = json.getJSONArray("protocols")
        assertEquals(protocols.length(), MeasureCatalog.protocols.size)
        for (i in 0 until protocols.length()) {
            val p = protocols.getJSONObject(i)
            val k = MeasureCatalog.protocol(p.getString("id"))!!
            val ids = p.getJSONArray("measures")
            assertEquals((0 until ids.length()).map { ids.getString(it) }, k.measureIds, k.id)
        }
    }
}
