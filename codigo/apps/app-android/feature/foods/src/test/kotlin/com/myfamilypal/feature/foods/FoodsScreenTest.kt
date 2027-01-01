package com.myfamilypal.feature.foods

import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.isHeading
import androidx.compose.ui.test.junit4.createComposeRule
import org.junit.Rule
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config

/** Food screens rendered on the JVM with Robolectric, in pt-BR and compact, over the example family. */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h844dp-port-notnight-xhdpi")
abstract class FoodsScreenTest {
    @get:Rule val compose = createComposeRule()
    protected open fun world() = FoodsWorld()
    protected val s by lazy { FoodsScreens(compose, world()) }

    /** The rows of the nutrition facts under [heading], from top to bottom: the label (with its " *") and the value. */
    protected fun factsUnder(heading: String): List<Pair<String, String>> {
        // The screen's title may say the same as the panel's: the panel is the lower one.
        val top = compose.onAllNodes(hasText(heading) and isHeading()).fetchSemanticsNodes().maxOf { it.positionInRoot.y }
        return compose.onAllNodes(SemanticsMatcher.keyIsDefined(SemanticsProperties.Text)).fetchSemanticsNodes()
            .filter { it.positionInRoot.y > top }
            .sortedBy { it.positionInRoot.y }
            .map { node -> node.config[SemanticsProperties.Text].map { it.text } }
            .filter { it.size == 2 }
            .map { (label, value) -> label to value }
    }
}
