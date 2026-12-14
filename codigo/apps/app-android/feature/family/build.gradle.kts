plugins {
    id("mfp.android.feature")
    // Testes de captura nativos (ADR-0044): `-Proborazzi.test.record=true` grava em build/outputs/roborazzi
    alias(libs.plugins.roborazzi)
}

android {
    // Robolectric precisa dos recursos (strings em pt, temas) para renderizar as telas na JVM
    testOptions.unitTests.isIncludeAndroidResources = true
    // O manifesto de teste junta o do core:auth, que espera o esquema de retorno do login (vem do flavor no app)
    defaultConfig.manifestPlaceholders["authRedirectScheme"] = "com.myfamilypal.app.test"
}

dependencies {
    // Lê o JSON de licenças gerado no :app (ADR-0068); a tela é do design system, não a do AboutLibraries.
    implementation(libs.aboutlibraries.core)
    // Termos, política e fontes abrem na aba do navegador dentro do app (RF-IDF-SOBRE-003 C02).
    implementation(libs.androidx.browser)
    testImplementation(platform(libs.androidx.compose.bom))
    testImplementation(libs.androidx.compose.ui.test.junit4)
    debugImplementation(libs.androidx.compose.ui.test.manifest)
    testImplementation(libs.robolectric)
    testImplementation(libs.roborazzi)
    testImplementation(libs.roborazzi.compose)
}

dependencies {
    // Adaptadores em memória dos testes e das capturas (ADR-0051).
    testImplementation(project(":feature:family:fake"))
    testImplementation(libs.ktor.client.mock)
}
