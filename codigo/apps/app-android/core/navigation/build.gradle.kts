plugins {
    id("mfp.android.library")
    // ScrollToTopOnReselect and rememberDestinationScrollState are composables (CMP-008 of cr01).
    id("mfp.android.compose")
}

dependencies {
    api(libs.androidx.navigation3.runtime)
    api(libs.kotlinx.serialization.json)
    implementation(platform(libs.androidx.compose.bom))
    implementation(libs.androidx.compose.ui)
    implementation(libs.kotlinx.coroutines.core)
}
