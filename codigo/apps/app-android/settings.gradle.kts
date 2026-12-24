pluginManagement {
    includeBuild("build-logic")
    repositories {
        google {
            content {
                includeGroupByRegex("com\\.android.*")
                includeGroupByRegex("com\\.google.*")
                includeGroupByRegex("androidx.*")
            }
        }
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google {
            content {
                includeGroupByRegex("com\\.android.*")
                includeGroupByRegex("com\\.google.*")
                includeGroupByRegex("androidx.*")
            }
        }
        mavenCentral()
    }
}

rootProject.name = "app-android"

// Composition root: conhece todos os módulos (regra 4 do §3.3 do catálogo de módulos).
include(":app")

// Módulos técnicos compartilhados (core)
include(
    ":core:designsystem",
    ":core:networking",
    ":core:navigation",
    ":core:auth",
    ":core:contracts",
    ":core:storage",
    ":core:telemetry",
    ":core:config",
    ":core:common",
    ":core:testing",
)

// Módulos de domínio (feature)
include(
    ":feature:account",
    ":feature:family",
    ":feature:home",
    ":feature:foods",
    ":feature:recipes",
    ":feature:menu",
    ":feature:workouts",
    ":feature:goals",
    ":feature:assistant",
    ":feature:onboarding",
)

// Código simulado (ADR-0051): adaptadores em memória, sementes e personas dos testes. Só a variante `mock` do :app
// (`mockImplementation`) e os testes (`testImplementation`) dependem destes módulos.
include(
    ":core:auth:fake",
    ":feature:account:fake",
    ":feature:family:fake",
    ":feature:home:fake",
    ":feature:foods:fake",
    ":feature:recipes:fake",
    ":feature:menu:fake",
    ":feature:workouts:fake",
    ":feature:goals:fake",
    ":feature:assistant:fake",
)
