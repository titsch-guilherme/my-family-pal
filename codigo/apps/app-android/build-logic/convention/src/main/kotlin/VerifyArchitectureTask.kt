import org.gradle.api.DefaultTask
import org.gradle.api.GradleException
import org.gradle.api.provider.MapProperty
import org.gradle.api.tasks.Input
import org.gradle.api.tasks.TaskAction
import org.gradle.work.DisableCachingByDefault
import java.io.File

/**
 * Regras (BRIEF §3.3 / ADR-0031):
 * 1. `domain` não importa Android, Compose, Ktor, Hilt, serialização nem outros módulos core além de `core.common`.
 * 2. `application` depende só de `domain` (+ `core.common`).
 * 3. `feature` depende só de módulos `core`, nunca de outra `feature` (nem no Gradle, nem em imports).
 * 4. `core` nunca depende de `feature`; nenhum módulo (exceto `:app`) depende de `:app`.
 * 5. `adapters.inbound` (UI) não importa `adapters.outbound`; só `di` e o `:app` ligam as pontas.
 */
@DisableCachingByDefault(because = "Verificação leve, sempre executa")
abstract class VerifyArchitectureTask : DefaultTask() {

    @get:Input
    abstract val projectDependencies: MapProperty<String, List<String>>

    @get:Input
    abstract val projectDirs: MapProperty<String, String>

    @TaskAction
    fun verify() {
        val violations = mutableListOf<String>()
        val deps = projectDependencies.get()

        // Regras de dependência entre módulos Gradle
        deps.forEach { (project, targets) ->
            targets.forEach { dep ->
                if (project.startsWith(":feature:") && dep.startsWith(":feature:") && dep != project) {
                    violations += "$project depende de $dep: módulo feature não pode depender de outro feature (use :core:navigation)."
                }
                if (project.startsWith(":core:") && dep.startsWith(":feature:")) {
                    violations += "$project depende de $dep: módulo core não pode depender de feature."
                }
                if (project != ":app" && dep == ":app") {
                    violations += "$project depende de :app: só o :app compõe os módulos."
                }
            }
        }

        // Regras de camadas por imports, nos módulos feature
        projectDirs.get().filterKeys { it.startsWith(":feature:") }.forEach { (project, dir) ->
            val name = project.removePrefix(":feature:")
            val base = File(dir, "src/main/kotlin/com/myfamilypal/feature/$name")
            if (!base.isDirectory) {
                violations += "$project: pacote com.myfamilypal.feature.$name não encontrado em src/main/kotlin."
                return@forEach
            }
            for (layer in listOf("domain", "application")) {
                File(base, layer).walkTopDown().filter { it.extension == "kt" }.forEach { file ->
                    imports(file).forEach { (line, imp) ->
                        checkLayerImport(project, name, layer, file, line, imp)?.let { violations += it }
                    }
                }
            }
            File(base, "adapters/inbound").walkTopDown().filter { it.extension == "kt" }.forEach { file ->
                imports(file).forEach { (line, imp) ->
                    if (imp.startsWith("com.myfamilypal.feature.$name.adapters.outbound")) {
                        violations += "${rel(file)}:$line importa '$imp': adapters.inbound não pode importar adapters.outbound."
                    }
                }
            }
            // Nenhum arquivo do módulo importa outro feature
            base.walkTopDown().filter { it.extension == "kt" }.forEach { file ->
                imports(file).forEach { (line, imp) ->
                    val other = Regex("""^com\.myfamilypal\.feature\.([a-z]+)\.""").find(imp)?.groupValues?.get(1)
                    if (other != null && other != name) {
                        violations += "${rel(file)}:$line importa '$imp': feature não pode importar outro feature."
                    }
                }
            }
        }

        if (violations.isNotEmpty()) {
            throw GradleException(
                "Violações de arquitetura (${violations.size}):\n" + violations.joinToString("\n") { " - $it" },
            )
        }
        logger.lifecycle("verifyArchitecture: ${projectDirs.get().keys.count { it.startsWith(":feature:") && it.count { c -> c == ':' } == 2 }} módulos feature e ${deps.size} projetos Gradle verificados, nenhuma violação.")
    }

    private fun rel(file: File): String = file.absolutePath.substringAfter("/src/main/kotlin/")

    private fun imports(file: File): List<Pair<Int, String>> =
        file.readLines().mapIndexedNotNull { i, l ->
            val t = l.trim()
            if (t.startsWith("import ")) (i + 1) to t.removePrefix("import ").substringBefore(" as ").trim() else null
        }

    private fun checkLayerImport(project: String, feature: String, layer: String, file: File, line: Int, imp: String): String? {
        val forbiddenFramework = listOf(
            "android.", "androidx.", "io.ktor.", "dagger.", "javax.inject.", "okhttp3.", "kotlinx.serialization.",
        )
        forbiddenFramework.firstOrNull { imp.startsWith(it) }?.let {
            return "${rel(file)}:$line ($layer) importa '$imp': $layer não pode importar framework ($it*)."
        }
        if (imp.startsWith("com.myfamilypal.")) {
            val own = "com.myfamilypal.feature.$feature"
            val allowed = buildList {
                add("com.myfamilypal.core.common.")
                add("$own.domain.")
                if (layer == "application") add("$own.application.")
            }
            if (allowed.none { (imp + ".").startsWith(it) || imp.startsWith(it) }) {
                return "${rel(file)}:$line ($layer) importa '$imp': permitido só ${allowed.joinToString { "$it*" }}."
            }
        }
        return null
    }
}
