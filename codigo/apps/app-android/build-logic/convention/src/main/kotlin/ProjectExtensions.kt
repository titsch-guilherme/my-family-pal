import org.gradle.api.Project
import org.gradle.api.artifacts.VersionCatalog
import org.gradle.api.artifacts.VersionCatalogsExtension
import org.gradle.api.provider.Provider
import org.gradle.api.tasks.PathSensitivity
import org.gradle.api.tasks.testing.Test
import org.gradle.kotlin.dsl.getByType
import org.gradle.kotlin.dsl.withType

/** Version catalog `libs` (gradle/libs.versions.toml). */
internal val Project.libs: VersionCatalog
    get() = extensions.getByType<VersionCatalogsExtension>().named("libs")

internal fun VersionCatalog.lib(alias: String): Provider<*> =
    findLibrary(alias).orElseThrow { IllegalStateException("Biblioteca '$alias' ausente em libs.versions.toml") }

// Os AARs mais recentes do AndroidX exigem compileSdk 37.1 (API 37, minor 1).
internal const val COMPILE_SDK = 37
internal const val COMPILE_SDK_MINOR = 1
internal const val MIN_SDK = 30
internal const val TARGET_SDK = 37

/** `:core:designsystem` -> `com.myfamilypal.core.designsystem` */
internal fun Project.defaultNamespace(): String = "com.myfamilypal" + path.replace(":", ".").replace("-", "")

/**
 * Files the JVM tests read straight from the repository: the contracts, the catalogs of the requirements, the build file
 * of `:app` and the manifest and resources of the module. Gradle only knows the classpath; without this, a change in one
 * of them alone gives back the old result (UP-TO-DATE or FROM-CACHE) and the tests do not run.
 */
internal fun Project.declareRepositoryTestInputs() {
    val repository = rootDir.resolve("../../..").normalize()
    val files = files(
        fileTree(repository.resolve("codigo/contratos")) { include("**/*.json"); exclude("**/node_modules/**") },
        fileTree(repository.resolve("01-requisitos-funcionais/_artefatos")) { include("**/*.json") },
        rootDir.resolve("app/build.gradle.kts"),
        fileTree(projectDir.resolve("src/main")) { include("**/*.xml") },
    )
    tasks.withType<Test>().configureEach {
        inputs.files(files).withPropertyName("repositoryFiles").withPathSensitivity(PathSensitivity.RELATIVE)
    }
}
