package com.myfamilypal.feature.workouts

import com.myfamilypal.feature.workouts.adapters.inbound.typedLoad
import java.util.Locale
import kotlin.test.Test
import kotlin.test.assertEquals

/** The load in a field has the decimal mark of the table beside it (RN-SAU-EXECUCAO-016, DIV-2637). */
class TypedLoadTest {
    @Test
    fun `(RF-SAU-EXECUCAO-003) Carga no campo com a virgula ou o ponto do idioma`() {
        val pt = Locale.forLanguageTag("pt-BR")
        assertEquals("50,5", typedLoad(50.5, pt))
        assertEquals("50.5", typedLoad(50.5, Locale.US))
        // Persian writes "50٫5", which is not read back.
        assertEquals("50.5", typedLoad(50.5, Locale.forLanguageTag("fa")))
        assertEquals("1288", typedLoad(1288.0, pt))
    }
}
