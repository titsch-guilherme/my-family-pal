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
    // Worker em primeiro plano da sessão (notificação fixa, ADR-0039) e NotificationCompat
    implementation(libs.androidx.work.runtime.ktx)
    implementation(libs.androidx.core.ktx)
    implementation(libs.androidx.activity.compose)
    testImplementation(platform(libs.androidx.compose.bom))
    testImplementation(libs.androidx.compose.ui.test.junit4)
    debugImplementation(libs.androidx.compose.ui.test.manifest)
    testImplementation(libs.robolectric)
    // Runs the real worker of the workout notification (RF-SAU-EXECUCAO-004)
    testImplementation(libs.androidx.work.testing)
    // In-memory adapters and seeds (ADR-0051): tests only, never the app's dev or prod classpath
    testImplementation(project(":feature:workouts:fake"))
    // HTTP adapters against canned answers (contract tests of the health gateway)
    testImplementation(libs.ktor.client.mock)
    testImplementation(libs.roborazzi)
    testImplementation(libs.roborazzi.compose)
}
