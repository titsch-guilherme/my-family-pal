plugins {
    id("mfp.android.library")
    id("mfp.android.compose")
}

dependencies {
    // Tokens and components expose Compose/Material 3 types in the public API
    api(platform(libs.androidx.compose.bom))
    api(libs.androidx.compose.ui)
    api(libs.androidx.compose.foundation)
    api(libs.androidx.compose.material3)
    api(libs.androidx.compose.material.icons.core)
    // TabBar / NavigationRail (MfpNavigationSuite)
    api(libs.androidx.compose.material3.adaptive.navigation.suite)
}

android {
    // :core:testing brings the :core:auth manifest, which asks for the scheme (tests only).
    defaultConfig.manifestPlaceholders["authRedirectScheme"] = "com.myfamilypal.app.test"
    // Navigation UI tests (RF-APP-NAV-002, -004, -006) on the JVM, with Robolectric
    testOptions.unitTests.isIncludeAndroidResources = true
}

dependencies {
    // The simulated keyboard of RF-APP-TELA-001 and -002.
    testImplementation(project(":core:testing"))
    testImplementation(platform(libs.androidx.compose.bom))
    testImplementation(libs.androidx.compose.ui.test.junit4)
    debugImplementation(libs.androidx.compose.ui.test.manifest)
    testImplementation(libs.robolectric)
}
