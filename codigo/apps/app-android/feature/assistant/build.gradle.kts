plugins {
    id("mfp.android.feature")
    // Native captures (ADR-0044): `-Proborazzi.test.record=true` writes to build/outputs/roborazzi
    alias(libs.plugins.roborazzi)
}

android {
    // Robolectric needs the resources (Portuguese strings, themes) to draw the screens on the JVM
    testOptions.unitTests.isIncludeAndroidResources = true
    // The test manifest merges the one of core:auth, which expects the return scheme of the sign-in (from the flavor in the app)
    defaultConfig.manifestPlaceholders["authRedirectScheme"] = "com.myfamilypal.app.test"
}

dependencies {
    testImplementation(platform(libs.androidx.compose.bom))
    testImplementation(libs.androidx.compose.ui.test.junit4)
    debugImplementation(libs.androidx.compose.ui.test.manifest)
    testImplementation(libs.robolectric)
    // In-memory adapters (ADR-0051): tests only, never the app's dev or prod classpath
    testImplementation(project(":feature:assistant:fake"))
    // HTTP adapter against canned answers (contract tests)
    testImplementation(libs.ktor.client.mock)
    testImplementation(libs.roborazzi)
    testImplementation(libs.roborazzi.compose)
}
