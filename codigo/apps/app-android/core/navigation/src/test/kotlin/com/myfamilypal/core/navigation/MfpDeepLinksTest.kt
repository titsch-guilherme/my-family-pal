package com.myfamilypal.core.navigation

import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertNull

class MfpDeepLinksTest {
    @Test
    fun `invite in prod and dev`() {
        assertEquals(MfpRoute.Invite("abc12345"), MfpDeepLinks.parse("https://my-family-pal.com/invite/abc12345"))
        assertEquals(MfpRoute.Invite("abc12345"), MfpDeepLinks.parse("https://dev.my-family-pal.com/invite/abc12345?x=1"))
    }

    @Test
    fun `ignores links that are not invites or are from another host`() {
        assertNull(MfpDeepLinks.parse(null))
        assertNull(MfpDeepLinks.parse("http://my-family-pal.com/invite/abc12345"))
        assertNull(MfpDeepLinks.parse("https://evil.com/invite/abc12345"))
        assertNull(MfpDeepLinks.parse("https://my-family-pal.com/app"))
        assertNull(MfpDeepLinks.parse("https://my-family-pal.com/invite/"))
        assertNull(MfpDeepLinks.parse("https://my-family-pal.com/invite/a/b"))
    }

    @Test
    fun `(RF-IDF-CONVITE-011) C01 a link with a token that is not of an invite still opens the invite`() {
        assertEquals(MfpRoute.Invite("curto"), MfpDeepLinks.parse("https://my-family-pal.com/invite/curto"))
    }
}
