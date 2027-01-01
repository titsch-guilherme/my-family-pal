import com.google.gms.googleservices.GoogleServicesPlugin.MissingGoogleServicesStrategy

plugins {
    id("mfp.android.application")
    // Firebase (ADR-0012, ADR-0057): google-services.json só existe em src/dev e src/prod; mock fica sem Firebase.
    alias(libs.plugins.google.services)
    alias(libs.plugins.firebase.crashlytics)
    // Licenças de terceiros por variante, em res/raw/aboutlibraries.json (ADR-0068, RF-IDF-SOBRE-004)
    alias(libs.plugins.aboutlibraries.android)
    // Testes de captura nativos da navegação (ADR-0044, 00-compartilhado): `-Proborazzi.test.record=true` grava em
    // build/outputs/roborazzi
    alias(libs.plugins.roborazzi)
}

/** App client Android do Cognito de prod (pilha mfp-prod-identity, saída androidClientId). Ids públicos, sem segredo. */
object prodAuth {
    const val domain = "https://mfp-prod-auth.auth.us-east-1.amazoncognito.com"
    const val clientId = "17bs8upniqnmpcl98ia0trp7uj"
}

android {
    // Robolectric needs the resources (pt strings, themes) to render screens on the JVM.
    testOptions.unitTests.isIncludeAndroidResources = true
    // One copy of Android per version tested stays in memory (11, 12, 13, 15 and 16): they do not fit in Gradle's 512 MB.
    testOptions.unitTests.all { it.maxHeapSize = "1g" }
    defaultConfig {
        applicationId = "com.myfamilypal.app"
        // A CI passa -Pmfp.versionCode (número da execução) para cada build distribuído ser maior que o anterior.
        versionCode = providers.gradleProperty("mfp.versionCode").orNull?.toInt() ?: 1
        versionName = "0.1.0"
    }

    // Assinatura de release (ADR-0057): uma chave de upload por ambiente, fora do repositório. A CI (android-release.yml)
    // monta o keystore a partir dos segredos do GitHub Environment e passa estas variáveis; localmente, sem elas, o
    // release sai sem assinatura (serve para conferir o build, não para distribuir).
    signingConfigs {
        listOf("dev", "prod").forEach { env ->
            val prefix = "MFP_${env.uppercase()}_SIGNING"
            val storeFile = providers.environmentVariable("${prefix}_STORE_FILE").orNull
            if (storeFile != null) {
                create(env) {
                    this.storeFile = file(storeFile)
                    storePassword = providers.environmentVariable("${prefix}_STORE_PASSWORD").get()
                    keyAlias = providers.environmentVariable("${prefix}_KEY_ALIAS").get()
                    keyPassword = providers.environmentVariable("${prefix}_KEY_PASSWORD").get()
                }
            }
        }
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
            buildConfigField("String", "AGENT_BASE_URL", "\"https://dev.my-family-pal.com\"")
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
            val localApiBaseUrl = providers.gradleProperty("mfp.apiBaseUrl").orNull
            val apiBaseUrl = localApiBaseUrl ?: "https://dev.my-family-pal.com"
            buildConfigField("String", "API_BASE_URL", "\"$apiBaseUrl\"")
            // O assistente (`/agent`) de dev responde na origem da própria API enquanto não há CloudFront: o endereço
            // público é o `agentBaseUrl` de https://dev.my-family-pal.com/app/config.json, que muda se a API for recriada.
            // Com a API trocada, o assistente vai junto, para a credencial local não sair da máquina; só
            // `-Pmfp.agentBaseUrl=...` escolhe outro endereço.
            val agentBaseUrl = providers.gradleProperty("mfp.agentBaseUrl").orNull
                ?: localApiBaseUrl
                ?: "https://186k4xd9p6.execute-api.us-east-1.amazonaws.com"
            buildConfigField("String", "AGENT_BASE_URL", "\"$agentBaseUrl\"")
            manifestPlaceholders["inviteHost"] = "dev.my-family-pal.com"
            manifestPlaceholders["authRedirectScheme"] = "com.myfamilypal.app.dev"
            // Cognito de dev (pilha mfp-dev-identity): ids públicos, sem segredo (app client público + PKCE).
            buildConfigField("String", "AUTH_DOMAIN", "\"https://mfp-dev-auth.auth.us-east-1.amazoncognito.com\"")
            buildConfigField("String", "AUTH_CLIENT_ID", "\"391nk9e2e3cjafobnnuf5kq9tk\"")
            buildConfigField("String", "AUTH_REDIRECT_URI", "\"com.myfamilypal.app.dev:/oauth2redirect\"")
            resValue("string", "app_name", "My Family Pal (dev)")
            signingConfigs.findByName("dev")?.let { signingConfig = it }
        }
        create("prod") {
            dimension = "backend"
            buildConfigField("String", "ENVIRONMENT", "\"prod\"")
            buildConfigField("String", "API_BASE_URL", "\"https://my-family-pal.com\"")
            // Como em dev, o assistente (`/agent`) responde na origem da própria API enquanto não há CloudFront: o
            // endereço público é o `agentBaseUrl` de https://my-family-pal.com/app/config.json, que muda se a API for
            // recriada.
            buildConfigField("String", "AGENT_BASE_URL", "\"https://20if86gg37.execute-api.us-east-1.amazonaws.com\"")
            manifestPlaceholders["inviteHost"] = "my-family-pal.com"
            manifestPlaceholders["authRedirectScheme"] = "com.myfamilypal.app"
            // Cognito de prod (pilha mfp-prod-identity). Se os ids ficarem vazios, o release não compila e o debug abre
            // sem conseguir entrar (falha fechada, ADR-0051); nunca cai na sessão simulada.
            buildConfigField("String", "AUTH_DOMAIN", "\"${prodAuth.domain}\"")
            buildConfigField("String", "AUTH_CLIENT_ID", "\"${prodAuth.clientId}\"")
            buildConfigField("String", "AUTH_REDIRECT_URI", "\"com.myfamilypal.app:/oauth2redirect\"")
            resValue("string", "app_name", "My Family Pal")
            signingConfigs.findByName("prod")?.let { signingConfig = it }
        }
    }

    // dev e prod compartilham a ligação real (Cognito, HTTP); mock tem a sua (src/mock). O que só dev tem (login de
    // teste por e-mail e senha atrás do Remote Config, ADR-0066) fica em src/dev; src/prod traz a versão vazia.
    sourceSets["dev"].kotlin.srcDir("src/live/kotlin")
    sourceSets["prod"].kotlin.srcDir("src/live/kotlin")

    buildTypes {
        release {
            // TODO(release): ligar R8 + regras quando houver pipeline de publicação (07-devops).
            isMinifyEnabled = false
        }
    }
}

// mock não tem google-services.json (nem SDK do Firebase): o plugin ignora a variante em vez de falhar.
googleServices {
    missingGoogleServicesStrategy = MissingGoogleServicesStrategy.IGNORE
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
    "mockImplementation"(project(":feature:workouts:fake"))
    "mockImplementation"(project(":feature:goals:fake"))
    "mockImplementation"(project(":feature:assistant:fake"))

    // Firebase só onde há backend real (ADR-0012, ADR-0057): Crashlytics em dev e prod. Analytics fica de fora até a
    // decisão de consentimento (ADR-0012).
    "devImplementation"(platform(libs.firebase.bom))
    "devImplementation"(libs.firebase.crashlytics)
    // Remote Config em dev e prod: o toggle que mostra o login por e-mail e senha (RF-IDF-SENHA-009, ADR-0071).
    "devImplementation"(libs.firebase.config)
    "prodImplementation"(platform(libs.firebase.bom))
    "prodImplementation"(libs.firebase.crashlytics)
    "prodImplementation"(libs.firebase.config)

    testImplementation(project(":core:testing"))
    testImplementation(libs.ktor.client.mock)
    // Personalizar navegação renderizada na JVM (RF-INI-ATALHO-002, mockado).
    testImplementation(platform(libs.androidx.compose.bom))
    testImplementation(libs.androidx.compose.ui.test.junit4)
    debugImplementation(libs.androidx.compose.ui.test.manifest)
    testImplementation(libs.robolectric)
    testImplementation(libs.roborazzi)
    testImplementation(libs.roborazzi.compose)
}

// Lista de licenças do "Sobre o app" (ADR-0068 item 3): sem rede no build (o POM de cada artefato basta) e modo
// estrito: uma dependência com licença fora desta lista quebra o build, para ninguém manter a lista à mão.
aboutLibraries {
    offlineMode = true
    collect {
        fetchRemoteLicense = false
        fetchRemoteFunding = false
    }
    license {
        strictMode = com.mikepenz.aboutlibraries.plugin.StrictMode.FAIL
        // Uma licença só entra aqui com o texto versionado em core/designsystem/src/main/assets/licenses/spdx/<SPDX>.txt
        // (o POM não traz o texto e o build não usa rede; o AboutTest confere). ASDKL: Play services e o conector do
        // Firebase (só dev e prod), sob o contrato do Android SDK. ML Kit: leitor de código de barras do
        // diário (módulo 02, DEC-110), sob os termos do ML Kit.
        allowedLicenses.addAll("Apache-2.0", "MIT", "BSD-2-Clause", "BSD-3-Clause", "ISC", "ASDKL", "ML Kit Terms of Service")
    }
    library {
        duplicationMode = com.mikepenz.aboutlibraries.plugin.DuplicateMode.MERGE
    }
}
