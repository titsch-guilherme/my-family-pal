import org.gradle.api.Plugin
import org.gradle.api.Project
import org.gradle.kotlin.dsl.dependencies

/** Hilt with KSP. */
class AndroidHiltConventionPlugin : Plugin<Project> {
    override fun apply(target: Project) = with(target) {
        pluginManager.apply("com.google.devtools.ksp")
        pluginManager.apply("com.google.dagger.hilt.android")

        // Dagger/Hilt 2.61 bundles a kotlin-metadata-jvm that only reads metadata up to Kotlin 2.4;
        // we force the project Kotlin version (2.5.0) in every configuration (processors included).
        val kotlinVersion = libs.findVersion("kotlin").get().requiredVersion
        configurations.configureEach {
            resolutionStrategy.force("org.jetbrains.kotlin:kotlin-metadata-jvm:$kotlinVersion")
        }

        dependencies {
            add("implementation", libs.lib("hilt-android"))
            add("ksp", libs.lib("hilt-compiler"))
        }
    }
}
