plugins {
    id("mfp.android.library")
    id("mfp.android.compose")
}

dependencies {
    // Tokens e componentes expõem tipos de Compose/Material 3 na API pública
    api(platform(libs.androidx.compose.bom))
    api(libs.androidx.compose.ui)
    api(libs.androidx.compose.foundation)
    api(libs.androidx.compose.material3)
    api(libs.androidx.compose.material.icons.core)
    // TabBar / NavigationRail (MfpNavigationSuite)
    api(libs.androidx.compose.material3.adaptive.navigation.suite)
}
