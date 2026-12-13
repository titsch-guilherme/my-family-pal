// Código simulado (ADR-0051): só a variante `mock` do :app e os testes dependem deste módulo.
plugins {
    id("mfp.android.library")
    id("mfp.android.hilt")
}

android {
    // O manifesto do core:auth espera o esquema de retorno do login (vem do flavor no app).
    defaultConfig.manifestPlaceholders["authRedirectScheme"] = "com.myfamilypal.app.test"
}

dependencies {
    api(project(":core:auth"))
    implementation(project(":core:common"))
    implementation(libs.kotlinx.coroutines.android)

    testImplementation(libs.junit)
    testImplementation(libs.kotlin.test)
    testImplementation(libs.kotlinx.coroutines.test)
}
