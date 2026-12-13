// Simulated code (ADR-0051): in-memory adapters and seeds of the `goals` module. Only the `mock` variant of :app and the
// tests depend on this module; `dev` and `prod` never have it on the classpath.
plugins {
    id("mfp.android.library")
}

dependencies {
    api(project(":feature:goals"))
    implementation(project(":core:common"))
}
