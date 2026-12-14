package com.myfamilypal.feature.foods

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
}
