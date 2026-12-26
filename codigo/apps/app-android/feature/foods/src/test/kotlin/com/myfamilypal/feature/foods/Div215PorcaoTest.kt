package com.myfamilypal.feature.foods

import androidx.test.core.app.ApplicationProvider
import androidx.test.ext.junit.runners.AndroidJUnit4
import android.content.Context
import com.myfamilypal.feature.foods.adapters.inbound.DiaryFormat
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.annotation.Config
import java.util.Locale

/** DIV-215: a fractional serving between 1 and 2 stays singular in pt-BR (RF-ALI-DIARIO-005 C01, RF-ALI-DIARIO-006 C01). */
@RunWith(AndroidJUnit4::class)
class Div215PorcaoTest {
    private val saved = Locale.getDefault()

    @After fun restore() = Locale.setDefault(saved)

    private fun res(tag: String) = ApplicationProvider.getApplicationContext<Context>().let {
        Locale.setDefault(Locale.forLanguageTag(tag))
        val conf = android.content.res.Configuration(it.resources.configuration).apply { setLocale(Locale.forLanguageTag(tag)) }
        it.createConfigurationContext(conf).resources
    }

    @Test @Config(qualifiers = "pt-rBR")
    fun `RF-ALI-DIARIO-005 C01 - 1,5 porcao fica no singular em pt-BR`() {
        val r = res("pt-BR")
        assertEquals("porção", DiaryFormat.measureLabel(r, "serving", 1.5))
        assertEquals("porção", DiaryFormat.measureLabel(r, "serving", 1.25))
        assertEquals("porções", DiaryFormat.measureLabel(r, "serving", 2.0))
    }

    @Test @Config(qualifiers = "en-rUS")
    fun `RF-ALI-DIARIO-006 C01 - 1,5 servings in en-US`() {
        val r = res("en-US")
        assertEquals("serving", DiaryFormat.measureLabel(r, "serving", 1.0).lowercase())
        assertEquals("servings", DiaryFormat.measureLabel(r, "serving", 1.5))
    }

    @Test @Config(qualifiers = "pt-rBR")
    fun `(RF-ALI-ALIMENTO-021) DIV-2032 a medida do alimento com o nome de uma medida conhecida vai para o plural`() {
        val r = res("pt-BR")
        assertEquals("colher de chá", DiaryFormat.measureLabel(r, "colher de chá", 1.5))
        assertEquals("colheres de chá", DiaryFormat.measureLabel(r, "colher de chá", 2.0))
        assertEquals("colheres de chá", DiaryFormat.measureLabel(r, "teaspoon", 2.0))
        // A name the family made up stays as written.
        assertEquals("pote da vó", DiaryFormat.measureLabel(r, "pote da vó", 2.0))
        // A whole word takes the plural and an abbreviation does not (DIV-2035).
        assertEquals(listOf("escumadeiras", "un"), listOf("escumadeira", "un").map { DiaryFormat.measureLabel(r, it, 2.0) })
    }

    @Test @Config(qualifiers = "pt-rBR")
    fun `(RF-ALI-ALIMENTO-010) DIV-2033 a onca fluida vai para o plural`() {
        val r = res("pt-BR")
        assertEquals("onça fluida", DiaryFormat.measureLabel(r, "fluid-ounce", 1.5))
        assertEquals("onças fluidas", DiaryFormat.measureLabel(r, "fluid-ounce", 2.0))
        assertEquals("grandes", DiaryFormat.measureLabel(r, "large", 2.0))
    }

    @Test @Config(qualifiers = "en-rUS")
    fun `(RF-ALI-ALIMENTO-010) DIV-2033 fluid ounces and sizes in en-US`() {
        val r = res("en-US")
        assertEquals("fluid ounces", DiaryFormat.measureLabel(r, "fluid-ounce", 2.0))
        assertEquals("large", DiaryFormat.measureLabel(r, "large", 2.0))
    }
}
