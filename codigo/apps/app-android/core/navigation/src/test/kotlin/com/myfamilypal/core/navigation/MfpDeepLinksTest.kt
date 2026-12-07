package com.myfamilypal.core.navigation

import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertNull

class MfpDeepLinksTest {
    @Test
    fun `convite em prod e dev`() {
        assertEquals(MfpRoute.Invite("abc12345"), MfpDeepLinks.parse("https://my-family-pal.com/invite/abc12345"))
        assertEquals(MfpRoute.Invite("abc12345"), MfpDeepLinks.parse("https://dev.my-family-pal.com/invite/abc12345?x=1"))
    }

    @Test
    fun `ignora links que nao sao de convite ou de outro host`() {
        assertNull(MfpDeepLinks.parse(null))
        assertNull(MfpDeepLinks.parse("http://my-family-pal.com/invite/abc12345"))
        assertNull(MfpDeepLinks.parse("https://evil.com/invite/abc12345"))
        assertNull(MfpDeepLinks.parse("https://my-family-pal.com/app"))
        assertNull(MfpDeepLinks.parse("https://my-family-pal.com/invite/curto"))
    }
}
