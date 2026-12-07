plugins {
    id("mfp.android.library")
}

// Fakes das portas core e regras de teste de coroutines. Só entra como testImplementation.
dependencies {
    api(project(":core:common"))
    api(project(":core:auth"))
    api(project(":core:telemetry"))
    api(libs.kotlinx.coroutines.test)
    api(libs.junit)
    api(libs.turbine)
}
