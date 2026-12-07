import org.gradle.api.Plugin
import org.gradle.api.Project
import org.gradle.kotlin.dsl.dependencies

/** Hilt com KSP. */
class AndroidHiltConventionPlugin : Plugin<Project> {
    override fun apply(target: Project) = with(target) {
        pluginManager.apply("com.google.devtools.ksp")
        pluginManager.apply("com.google.dagger.hilt.android")

        // Dagger/Hilt 2.61 embute um kotlin-metadata-jvm que só lê metadados até o Kotlin 2.4;
        // forçamos a versão do Kotlin do projeto (2.5.0) em todas as configurações (inclui os processadores).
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
