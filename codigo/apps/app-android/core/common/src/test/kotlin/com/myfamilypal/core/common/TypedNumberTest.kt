package com.myfamilypal.core.common

import java.util.Locale
import kotlin.test.Test
import kotlin.test.assertEquals

/** DEC-2011: how the number fields read the point. */
class TypedNumberTest {
    private val pt = Locale.forLanguageTag("pt-BR")

    private fun assertRead(expected: String, vararg typed: String, locale: Locale = pt) = typed.forEach { assertEquals(expected, typedNumber(it, locale), it) }

    @Test
    fun `em português o ponto seguido de exatamente três algarismos separa o milhar`() {
        assertRead("1500", "1.500", " 1.500 ", "1500")
        assertRead("12000", "12.000")
        assertRead("1250000", "1.250.000")
        assertRead("1500.5", "1.500,5")
    }

    @Test
    fun `os outros pontos e a vírgula seguem decimais`() {
        assertRead("1.5", "1.5", "1,5")
        assertRead("1.50", "1.50")
        assertRead("1.500", "1,500")
        assertRead("0.125", "0.125")
        assertRead("0.500", "0.500")
        assertRead("1500.5", "1500.5")
        assertRead("1500.250", "1500.250")
        assertRead("", " ")
    }

    @Test
    fun `em inglês a vírgula seguida de exatamente três algarismos separa o milhar, e o ponto é decimal`() {
        assertRead("1500", "1,500", locale = Locale.US)
        assertRead("1500.5", "1,500.5", locale = Locale.US)
        assertRead("1.500", "1.500", locale = Locale.US)
        assertRead("1.5", "1,5", "1.5", locale = Locale.US)
        assertRead("0.500", "0,500", locale = Locale.US)
    }
}
