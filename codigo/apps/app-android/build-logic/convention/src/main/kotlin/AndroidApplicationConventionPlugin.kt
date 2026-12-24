import com.android.build.api.dsl.ApplicationExtension
import org.gradle.api.JavaVersion
import org.gradle.api.Plugin
import org.gradle.api.Project
import org.gradle.kotlin.dsl.configure
import org.gradle.kotlin.dsl.dependencies

/** Android application: Compose + Hilt + SDKs. Flavors and identifiers live in the :app build. */
class AndroidApplicationConventionPlugin : Plugin<Project> {
    override fun apply(target: Project) = with(target) {
        pluginManager.apply("com.android.application")
        pluginManager.apply("org.jetbrains.kotlin.plugin.serialization")
        pluginManager.apply("mfp.android.compose")
        pluginManager.apply("mfp.android.hilt")

        extensions.configure<ApplicationExtension> {
            namespace = "com.myfamilypal.app"
            compileSdk { version = release(COMPILE_SDK) { minorApiLevel = COMPILE_SDK_MINOR } }
            defaultConfig {
                minSdk = MIN_SDK
                targetSdk = TARGET_SDK
            }
            compileOptions.sourceCompatibility = JavaVersion.VERSION_17
            compileOptions.targetCompatibility = JavaVersion.VERSION_17
            testOptions.unitTests.isReturnDefaultValues = true
            // Known errors of the module, if any; a new one fails the build (ci-app-android). The tests stay out: Compose
            // rules such as ViewModelConstructorInComposable do not fit them.
            lint.ignoreTestSources = true
            file("lint-baseline.xml").takeIf { it.exists() }?.let { lint.baseline = it }
        }

        declareRepositoryTestInputs()

        dependencies {
            add("testImplementation", libs.lib("junit"))
            add("testImplementation", libs.lib("kotlin-test"))
            add("testImplementation", libs.lib("kotlinx-coroutines-test"))
        }
    }
}
