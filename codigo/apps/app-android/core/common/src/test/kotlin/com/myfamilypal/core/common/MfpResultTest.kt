package com.myfamilypal.core.common

import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs

class MfpResultTest {
    @Test
    fun `map transforma sucesso e preserva falha`() {
        val ok: MfpResult<Int> = MfpResult.Success(2)
        assertEquals(MfpResult.Success(4), ok.map { it * 2 })

        val failure: MfpResult<Int> = MfpResult.Failure(MfpError.Unauthorized)
        assertIs<MfpResult.Failure>(failure.map { it * 2 })
    }

    @Test
    fun `getOrElse usa fallback na falha`() {
        val failure: MfpResult<Int> = MfpResult.Failure(MfpError.NotFound())
        assertEquals(-1, failure.getOrElse { -1 })
    }
}
