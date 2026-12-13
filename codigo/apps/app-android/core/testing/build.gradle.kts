plugins {
    id("mfp.android.library")
}

// Fakes of the core ports and coroutine test rules. Only comes in as testImplementation.
dependencies {
    api(project(":core:common"))
    api(project(":core:auth"))
    api(project(":core:telemetry"))
    api(libs.kotlinx.coroutines.test)
    api(libs.junit)
    api(libs.turbine)
    // JSON of the contracts (codigo/contratos), read by ContractSchemas in the adapter tests.
    api(libs.kotlinx.serialization.json)
}
