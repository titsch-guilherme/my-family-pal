package com.myfamilypal.feature.goals.adapters.inbound

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.padding
import androidx.compose.ui.Modifier
import androidx.compose.ui.test.getUnclippedBoundsInRoot
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.unit.dp
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.feature.goals.domain.HealthMember
import com.myfamilypal.feature.goals.domain.MemberKind
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/** The initial stays inside its 22 dp circle in the person filter of Goals, also with the font at 200% (DIV-2673). */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h844dp-xhdpi", fontScale = 2f)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
class MemberFilterLargeFontTest {
    @get:Rule
    val compose = createComposeRule()

    @Test
    fun `(RNF-USAB-005) fonte em 200% - a inicial não passa da borda do círculo no filtro de pessoas`() {
        compose.setContent { MfpTheme { Box(Modifier.padding(16.dp)) { MemberChips(listOf(HealthMember("marina", "Marina", tone = 2, kind = MemberKind.Adult)), "marina", "guilherme") {} } } }
        val initial = compose.onNodeWithText("M", useUnmergedTree = true).getUnclippedBoundsInRoot()
        val name = compose.onNodeWithText("Marina", useUnmergedTree = true).getUnclippedBoundsInRoot()
        assertTrue("${initial.bottom - initial.top} tall", initial.bottom - initial.top <= 22.dp)
        assertTrue("${initial.right - initial.left} wide", initial.right - initial.left <= 22.dp * 0.85f)
        assertTrue("in the middle of the chip, like the name", kotlin.math.abs(((initial.top + initial.bottom) / 2 - (name.top + name.bottom) / 2).value) <= 1f)
    }
}
