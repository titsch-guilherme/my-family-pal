import org.gradle.api.Plugin
import org.gradle.api.Project
import org.gradle.kotlin.dsl.dependencies

/**
 * Domain module (`:feature:*`): library + Compose + Hilt and ONLY `core` dependencies.
 * A dependency between `feature` modules is forbidden (checked by `verifyArchitecture`).
 */
class AndroidFeatureConventionPlugin : Plugin<Project> {
    override fun apply(target: Project) = with(target) {
        pluginManager.apply("mfp.android.library")
        pluginManager.apply("mfp.android.compose")
        pluginManager.apply("mfp.android.hilt")

        dependencies {
            // Allowed core modules
            for (core in listOf("common", "contracts", "designsystem", "networking", "navigation", "storage", "telemetry", "config", "auth")) {
                add("implementation", project(":core:$core"))
            }
            add("testImplementation", project(":core:testing"))

            add("implementation", libs.lib("androidx-lifecycle-runtime-compose"))
            add("implementation", libs.lib("androidx-lifecycle-viewmodel-compose"))
            add("implementation", libs.lib("hilt-navigation-compose"))
            add("implementation", libs.lib("androidx-navigation3-runtime"))
            add("implementation", libs.lib("kotlinx-coroutines-android"))
        }
    }
}
