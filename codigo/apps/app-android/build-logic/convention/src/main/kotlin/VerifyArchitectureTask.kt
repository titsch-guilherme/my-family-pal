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
 * 6. Código simulado (ADR-0051): `Fake*` e `InMemory*SessionProvider` só existem em módulos `:fake` e em `:core:testing`;
 *    esses módulos só entram no `:app` por `mockImplementation` e nos outros por `testImplementation`;
 *    nenhum módulo de feature liga a própria porta de saída a um adaptador (quem escolhe é o `:app`, por variante).
 */
@DisableCachingByDefault(because = "Verificação leve, sempre executa")
abstract class VerifyArchitectureTask : DefaultTask() {

    @get:Input
    abstract val projectDependencies: MapProperty<String, List<String>>

    @get:Input
    abstract val projectDirs: MapProperty<String, String>

    /** `projeto -> :modulo:fake` → configurações (ex.: `mockImplementation`) em que o módulo simulado aparece. */
    @get:Input
    abstract val fakeUsages: MapProperty<String, List<String>>

    @TaskAction
    fun verify() {
        val violations = mutableListOf<String>()
        val deps = projectDependencies.get()

        // Regras de dependência entre módulos Gradle
        deps.forEach { (project, targets) ->
            targets.forEach { dep ->
                // O módulo simulado (`:feature:x:fake`) é do mesmo dono que `:feature:x` (ADR-0051).
                if (project.startsWith(":feature:") && dep.startsWith(":feature:") && dep.removeSuffix(":fake") != project.removeSuffix(":fake")) {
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

        // Regra 6: o código simulado fica isolado (ADR-0051)
        violations += fakeViolations()

        // Regras de camadas por imports, nos módulos feature
        projectDirs.get().filterKeys { it.startsWith(":feature:") && !it.endsWith(":fake") }.forEach { (project, dir) ->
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

    /**
     * Fase 2 do plano do ADR-0051: `workouts` e `goals` ganham o módulo `:fake` depois do merge do módulo 03, que está
     * reescrevendo os dois. Até lá ficam fora da regra 6 (e escondidos em dev e prod pela navegação).
     */
    private val pendingModule03 = setOf(":feature:workouts", ":feature:goals")

    private fun fakeViolations(): List<String> {
        val out = mutableListOf<String>()
        fakeUsages.get().forEach { (usage, configurations) ->
            val (project, fake) = usage.split(" -> ")
            if (project == fake) return@forEach
            // Só as configurações declaradas (implementation, testImplementation…); os classpaths derivam delas.
            configurations.filterNot { it.endsWith("Classpath") || it.endsWith("Elements") }.forEach { cfg ->
                val allowed = cfg.startsWith("test") || (project == ":app" && cfg.startsWith("mock")) ||
                    (project.endsWith(":fake") && (cfg == "api" || cfg == "implementation"))
                if (!allowed) out += "$project depende de $fake em '$cfg': módulo simulado só entra em mockImplementation (no :app) ou testImplementation."
            }
        }
        val fakeName = Regex("^(class|object|interface)\\s+(Fake\\w+|InMemory\\w*SessionProvider)\\b")
        val portBinding = Regex("fun\\s+provide\\w*(Gateway|Repository)\\(")
        projectDirs.get().filterKeys { !it.endsWith(":fake") && it != ":core:testing" && it !in pendingModule03 }.forEach { (project, dir) ->
            val main = File(dir, "src/main")
            main.walkTopDown().filter { it.extension == "kt" }.forEach { file ->
                file.readLines().forEachIndexed { i, line ->
                    val decl = line.trim().removePrefix("internal ").removePrefix("private ").removePrefix("data ")
                    fakeName.find(decl)?.let { out += "${rel(file)}:${i + 1} declara ${it.groupValues[2]} em $project: código simulado vai num módulo :fake (ADR-0051)." }
                }
            }
            if (project.startsWith(":feature:")) {
                main.walkTopDown().filter { it.extension == "kt" && it.path.contains("/di/") }.forEach { file ->
                    portBinding.find(file.readText())?.let {
                        out += "${rel(file)}: o módulo de feature liga a própria porta de saída; a escolha do adaptador é do :app, por variante (ADR-0051)."
                    }
                }
            }
        }
        return out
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
