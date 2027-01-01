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
    // DayTurnEffect follows the screen that is in front (RN-ALI-CARDAPIO-028).
    implementation(libs.androidx.lifecycle.runtime.compose)
    implementation(libs.kotlinx.coroutines.core)
}
