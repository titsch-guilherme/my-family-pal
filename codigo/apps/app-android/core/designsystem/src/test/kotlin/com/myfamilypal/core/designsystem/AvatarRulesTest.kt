package com.myfamilypal.core.designsystem

import com.myfamilypal.core.designsystem.components.avatarInitial
import com.myfamilypal.core.designsystem.components.avatarToneFor
import org.junit.Test
import kotlin.test.assertEquals

/** Avatar rules shared by Android, iOS and web (05-design/design-system/componentes/3-aprovado/Avatar). */
class AvatarRulesTest {
    @Test
    fun `avatar tone is the same as avatarToneFor in @mfp-ui`() {
        // Expected values computed with the web implementation (pacotes/ui-web/src/display.tsx).
        assertEquals(1, avatarToneFor("01JFAM0000000000000000ADM1"))
        assertEquals(1, avatarToneFor(""))
        // Includes ids whose 32-bit hash overflows: the sign handling must match JavaScript's `| 0` + `Math.abs`.
        val web = "43214321433412341234234123412312341234124123412341341234123423412341231234123412412341234134123412343214321432432143214314321432142143214321321432143243214321431432143214214321432132143214324321432143"
        assertEquals(web, (0 until 200).joinToString("") { avatarToneFor("member-$it").toString() })
    }

    @Test
    fun `initial is the first letter of the name in uppercase`() {
        assertEquals("G", avatarInitial("  guilherme"))
        assertEquals("?", avatarInitial(" "))
    }
}
