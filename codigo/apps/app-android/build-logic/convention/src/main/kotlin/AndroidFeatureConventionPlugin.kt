import org.gradle.api.Plugin
import org.gradle.api.Project
import org.gradle.kotlin.dsl.dependencies

/**
 * Módulo de domínio (`:feature:*`): biblioteca + Compose + Hilt e SOMENTE dependências `core`.
 * Dependência entre módulos `feature` é proibida (verificada por `verifyArchitecture`).
 */
class AndroidFeatureConventionPlugin : Plugin<Project> {
    override fun apply(target: Project) = with(target) {
        pluginManager.apply("mfp.android.library")
        pluginManager.apply("mfp.android.compose")
        pluginManager.apply("mfp.android.hilt")

        dependencies {
            // Módulos core permitidos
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
