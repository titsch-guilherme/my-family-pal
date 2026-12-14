// Root: no module plugins (they live in the build-logic/ convention plugins).
// Only registers the architecture check (rules of §3.3 of the module catalog).
plugins {
    id("mfp.architecture")
    alias(libs.plugins.roborazzi) apply false
    alias(libs.plugins.google.services) apply false
    alias(libs.plugins.firebase.crashlytics) apply false
    alias(libs.plugins.aboutlibraries.android) apply false
}
