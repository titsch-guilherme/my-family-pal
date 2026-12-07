import org.gradle.api.Plugin
import org.gradle.api.Project
import org.gradle.api.artifacts.ProjectDependency
import org.gradle.kotlin.dsl.register

/**
 * Aplicado só na raiz. Registra `verifyArchitecture` (ligado ao `check`), que garante as regras
 * obrigatórias do §3.3 de `03-arquitetura/01-sistema/09-modulos-e-camadas`:
 * dependências entre módulos e imports proibidos por camada.
 */
class ArchitectureConventionPlugin : Plugin<Project> {
    override fun apply(target: Project) = with(target) {
        pluginManager.apply("base")

        val verify = tasks.register<VerifyArchitectureTask>("verifyArchitecture") {
            group = "verification"
            description = "Verifica as regras de dependência entre módulos e as camadas hexagonais."
        }
        tasks.named("check") { dependsOn(verify) }

        // Captura o grafo de dependências entre projetos depois que todos foram avaliados.
        gradle.projectsEvaluated {
            val deps = linkedMapOf<String, List<String>>()
            val dirs = linkedMapOf<String, String>()
            rootProject.subprojects.forEach { p ->
                val targets = p.configurations
                    .flatMap { cfg -> cfg.dependencies.withType(ProjectDependency::class.java).map { it.path } }
                    .distinct()
                    .sorted()
                deps[p.path] = targets
                dirs[p.path] = p.projectDir.absolutePath
            }
            verify.configure {
                projectDependencies.set(deps)
                projectDirs.set(dirs)
            }
        }
    }
}
