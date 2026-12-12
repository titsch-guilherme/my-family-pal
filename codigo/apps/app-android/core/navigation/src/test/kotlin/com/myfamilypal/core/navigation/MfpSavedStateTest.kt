package com.myfamilypal.core.navigation

import androidx.navigation3.runtime.NavKey
import kotlinx.serialization.ExperimentalSerializationApi
import kotlinx.serialization.descriptors.elementDescriptors
import kotlin.test.Test
import kotlin.test.assertEquals

class MfpSavedStateTest {
    @OptIn(ExperimentalSerializationApi::class)
    @Test
    fun `toda rota de MfpRoute esta registrada para salvar a pilha`() {
        // Sealed descriptor: element 1 ("value") lists one descriptor per subclass.
        val routes = MfpRoute.serializer().descriptor.getElementDescriptor(1).elementDescriptors.map { it.serialName }
        val missing = routes.filter { mfpNavKeys.getPolymorphic(NavKey::class, it) == null }
        assertEquals(emptyList(), missing)
    }
}
