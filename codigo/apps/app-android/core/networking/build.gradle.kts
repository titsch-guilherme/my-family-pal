plugins {
    id("mfp.android.library")
    id("mfp.android.hilt")
}

dependencies {
    api(libs.ktor.client.core)
    api(project(":core:common"))
    api(project(":core:contracts"))
    api(project(":core:config"))
    api(project(":core:auth"))

    implementation(libs.ktor.client.okhttp)
    implementation(libs.ktor.client.content.negotiation)
    implementation(libs.ktor.serialization.kotlinx.json)

    testImplementation(libs.ktor.client.mock)
    testImplementation(project(":core:testing"))
}
