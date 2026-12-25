plugins {
    id("mfp.android.feature")
    // Native capture tests (ADR-0044): `-Proborazzi.test.record=true` records into build/outputs/roborazzi
    alias(libs.plugins.roborazzi)
}

android {
    // Robolectric needs the resources (pt strings, themes) to render the screens on the JVM
    testOptions.unitTests.isIncludeAndroidResources = true
    // The test manifest merges core:auth's, which expects the login return scheme (comes from the app flavor)
    defaultConfig.manifestPlaceholders["authRedirectScheme"] = "com.myfamilypal.app.test"
}

dependencies {
    testImplementation(platform(libs.androidx.compose.bom))
    testImplementation(libs.androidx.compose.ui.test.junit4)
    debugImplementation(libs.androidx.compose.ui.test.manifest)
    testImplementation(libs.robolectric)
    testImplementation(libs.roborazzi)
    testImplementation(libs.roborazzi.compose)
    // The HTTP adapter against canned answers (contract tests)
    testImplementation(libs.ktor.client.mock)
    // In-memory adapters of the tests and captures (ADR-0051).
    testImplementation(project(":feature:menu:fake"))
    testImplementation(libs.ktor.client.mock)
}
