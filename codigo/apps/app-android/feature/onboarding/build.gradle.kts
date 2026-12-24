plugins {
    id("mfp.android.feature")
    // Native capture tests (ADR-0044): `-Proborazzi.test.record=true` writes to build/outputs/roborazzi
    alias(libs.plugins.roborazzi)
}

android {
    // Robolectric needs the resources (pt strings, themes) to render the screens on the JVM
    testOptions.unitTests.isIncludeAndroidResources = true
    // The test manifest merges the one of core:auth, which expects the sign-in return scheme (it comes from the flavor in the app)
    defaultConfig.manifestPlaceholders["authRedirectScheme"] = "com.myfamilypal.app.test"
}

dependencies {
    // The record of this installation has its own DataStore (ADR-0091 item 3)
    implementation(libs.androidx.datastore.preferences)

    testImplementation(platform(libs.androidx.compose.bom))
    testImplementation(libs.androidx.compose.ui.test.junit4)
    debugImplementation(libs.androidx.compose.ui.test.manifest)
    testImplementation(libs.robolectric)
    testImplementation(libs.roborazzi)
    testImplementation(libs.roborazzi.compose)
}
