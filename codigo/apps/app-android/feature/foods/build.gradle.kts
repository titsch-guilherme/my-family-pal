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
    // Barcode reader on the device, no image leaves it (ADR-0048).
    implementation(libs.androidx.camera.camera2)
    implementation(libs.androidx.camera.lifecycle)
    implementation(libs.androidx.camera.view)
    implementation(libs.mlkit.barcode.scanning)
    testImplementation(platform(libs.androidx.compose.bom))
    testImplementation(libs.androidx.compose.ui.test.junit4)
    debugImplementation(libs.androidx.compose.ui.test.manifest)
    testImplementation(libs.robolectric)
    testImplementation(libs.roborazzi)
    testImplementation(libs.roborazzi.compose)
    // In-memory adapters of the tests and captures (ADR-0051).
    testImplementation(project(":feature:foods:fake"))
    testImplementation(libs.ktor.client.mock)
}
