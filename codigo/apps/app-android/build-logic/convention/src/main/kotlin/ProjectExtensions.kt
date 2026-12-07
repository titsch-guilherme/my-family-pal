import org.gradle.api.Project
import org.gradle.api.artifacts.VersionCatalog
import org.gradle.api.artifacts.VersionCatalogsExtension
import org.gradle.api.provider.Provider
import org.gradle.kotlin.dsl.getByType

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
