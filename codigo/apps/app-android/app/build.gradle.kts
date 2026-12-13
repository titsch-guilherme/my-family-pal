plugins {
    id("mfp.android.application")
}

/** App client do Cognito de prod (pilha mfp-prod-identity, ainda não criada). Ids públicos, sem segredo. */
object prodAuth {
    const val domain = ""
    const val clientId = ""
}

android {
    defaultConfig {
        applicationId = "com.myfamilypal.app"
        versionCode = 1
        versionName = "0.1.0"
    }

    buildFeatures {
        buildConfig = true
        resValues = true
    }

    // Variantes (ADR-0051), nomeadas pelo que o app conversa. `mock`: adaptadores em memória, login simulado e personas
    // (testes, capturas, Maestro, auditoria); `dev`: login Google pelo Cognito de dev e a API de dev; `prod`: loja.
    // Ambiente é parâmetro (AGENTS.md): test/performance-test entram depois como novos flavors ao lado de dev.
    flavorDimensions += "backend"
    productFlavors {
        create("mock") {
            dimension = "backend"
            applicationIdSuffix = ".mock"
            versionNameSuffix = "-mock"
            buildConfigField("String", "ENVIRONMENT", "\"dev\"")
            // Sem rede: a URL só monta links legais e o host do convite de dev.
            buildConfigField("String", "API_BASE_URL", "\"https://dev.my-family-pal.com\"")
            // O convite dos fluxos Maestro abre pelo App Link de dev (no emulador o domínio não é verificado).
            manifestPlaceholders["inviteHost"] = "dev.my-family-pal.com"
            manifestPlaceholders["authRedirectScheme"] = "com.myfamilypal.app.mock"
            buildConfigField("String", "AUTH_DOMAIN", "\"\"")
            buildConfigField("String", "AUTH_CLIENT_ID", "\"\"")
            buildConfigField("String", "AUTH_REDIRECT_URI", "\"\"")
            resValue("string", "app_name", "My Family Pal (mock)")
        }
        create("dev") {
            dimension = "backend"
            applicationIdSuffix = ".dev"
            versionNameSuffix = "-dev"
            buildConfigField("String", "ENVIRONMENT", "\"dev\"")
            // `-Pmfp.apiBaseUrl=...` troca a API em testes locais: a borda local (http://10.0.2.2:4000) ou o API
            // Gateway de dev (codigo/ambiente-local/config/hybrid-dev.json). Sem ela, dev.my-family-pal.com.
            val apiBaseUrl = providers.gradleProperty("mfp.apiBaseUrl").orNull ?: "https://dev.my-family-pal.com"
            buildConfigField("String", "API_BASE_URL", "\"$apiBaseUrl\"")
            manifestPlaceholders["inviteHost"] = "dev.my-family-pal.com"
            manifestPlaceholders["authRedirectScheme"] = "com.myfamilypal.app.dev"
            // Cognito de dev (pilha mfp-dev-identity): ids públicos, sem segredo (app client público + PKCE).
            buildConfigField("String", "AUTH_DOMAIN", "\"https://mfp-dev-auth.auth.us-east-1.amazoncognito.com\"")
            buildConfigField("String", "AUTH_CLIENT_ID", "\"391nk9e2e3cjafobnnuf5kq9tk\"")
            buildConfigField("String", "AUTH_REDIRECT_URI", "\"com.myfamilypal.app.dev:/oauth2redirect\"")
            resValue("string", "app_name", "My Family Pal (dev)")
        }
        create("prod") {
            dimension = "backend"
            buildConfigField("String", "ENVIRONMENT", "\"prod\"")
            buildConfigField("String", "API_BASE_URL", "\"https://my-family-pal.com\"")
            manifestPlaceholders["inviteHost"] = "my-family-pal.com"
            manifestPlaceholders["authRedirectScheme"] = "com.myfamilypal.app"
            // Ids do pool de prod quando a pilha mfp-prod-identity existir. Vazio: o release não compila e o debug
            // abre sem conseguir entrar (falha fechada, ADR-0051); nunca cai na sessão simulada.
            buildConfigField("String", "AUTH_DOMAIN", "\"${prodAuth.domain}\"")
            buildConfigField("String", "AUTH_CLIENT_ID", "\"${prodAuth.clientId}\"")
            buildConfigField("String", "AUTH_REDIRECT_URI", "\"com.myfamilypal.app:/oauth2redirect\"")
            resValue("string", "app_name", "My Family Pal")
        }
    }

    // dev e prod compartilham a ligação real (Cognito, HTTP); mock tem a sua (src/mock).
    sourceSets["dev"].kotlin.srcDir("src/live/kotlin")
    sourceSets["prod"].kotlin.srcDir("src/live/kotlin")

    buildTypes {
        release {
            // TODO(release): ligar R8 + regras quando houver pipeline de publicação (07-devops).
            isMinifyEnabled = false
        }
    }
}

// Simulado nunca vai para a loja nem para um APK de distribuição (ADR-0051).
androidComponents {
    beforeVariants { variant ->
        if (variant.flavorName == "mock" && variant.buildType == "release") variant.enable = false
    }
}

// Falha fechada (ADR-0051): release de dev ou prod sem o Cognito do ambiente não compila.
val releaseAuth = mapOf("devRelease" to "391nk9e2e3cjafobnnuf5kq9tk", "prodRelease" to prodAuth.clientId)
releaseAuth.forEach { (variant, clientId) ->
    tasks.matching { it.name == "pre${variant.replaceFirstChar(Char::uppercase)}Build" }.configureEach {
        doFirst {
            if (clientId.isBlank()) throw GradleException("$variant sem Cognito configurado (AUTH_CLIENT_ID vazio): o app não pode cair na sessão simulada (ADR-0051).")
        }
    }
}

dependencies {
    // O :app é o composition root: único módulo que conhece todos os outros.
    implementation(project(":core:designsystem"))
    implementation(project(":core:navigation"))
    implementation(project(":core:networking"))
    implementation(project(":core:auth"))
    implementation(project(":core:config"))
    implementation(project(":core:storage"))
    implementation(project(":core:telemetry"))
    implementation(project(":core:common"))
    implementation(project(":core:contracts"))

    implementation(project(":feature:account"))
    implementation(project(":feature:family"))
    implementation(project(":feature:home"))
    implementation(project(":feature:foods"))
    implementation(project(":feature:recipes"))
    implementation(project(":feature:menu"))
    implementation(project(":feature:workouts"))
    implementation(project(":feature:goals"))
    implementation(project(":feature:assistant"))

    implementation(libs.androidx.core.ktx)
    implementation(libs.androidx.core.splashscreen)
    implementation(libs.androidx.activity.compose)
    implementation(libs.androidx.lifecycle.runtime.compose)
    implementation(libs.androidx.lifecycle.viewmodel.compose)
    implementation(libs.androidx.lifecycle.viewmodel.navigation3)
    implementation(libs.androidx.navigation3.ui)
    implementation(libs.androidx.compose.material3.adaptive.navigation.suite)
    implementation(libs.androidx.compose.material.icons.core)
    implementation(libs.hilt.navigation.compose)
    implementation(libs.kotlinx.coroutines.android)

    // Código simulado só na variante mock (ADR-0051).
    "mockImplementation"(project(":core:auth:fake"))
    "mockImplementation"(project(":feature:account:fake"))
    "mockImplementation"(project(":feature:family:fake"))
    "mockImplementation"(project(":feature:home:fake"))
    "mockImplementation"(project(":feature:foods:fake"))
    "mockImplementation"(project(":feature:recipes:fake"))
    "mockImplementation"(project(":feature:menu:fake"))
    "mockImplementation"(project(":feature:assistant:fake"))

    testImplementation(project(":core:testing"))
}
