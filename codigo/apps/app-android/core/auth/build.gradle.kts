plugins {
    id("mfp.android.library")
    id("mfp.android.hilt")
}

dependencies {
    implementation(project(":core:common"))
    implementation(libs.androidx.browser)
    implementation(libs.kotlinx.serialization.json)
    implementation(libs.kotlinx.coroutines.android)

    testImplementation(libs.junit)
    testImplementation(libs.kotlin.test)
    testImplementation(libs.kotlinx.coroutines.test)
}
