plugins {
    id("mfp.android.application")
}

android {
    defaultConfig {
        applicationId = "com.myfamilypal.app"
        // `-Pmfp.fakeAdapters=false` liga o login real (Cognito) e o serviço em dev num build debug.
        buildConfigField("boolean", "FAKE_ADAPTERS_DEFAULT", (providers.gradleProperty("mfp.fakeAdapters").orNull ?: "true"))
        versionCode = 1
        versionName = "0.1.0"
    }

    buildFeatures {
        buildConfig = true
        resValues = true
    }

    // Ambiente é parâmetro (AGENTS.md): dev e prod; test/performance-test entram depois como novos flavors.
    flavorDimensions += "env"
    productFlavors {
        create("dev") {
            dimension = "env"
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
            dimension = "env"
            buildConfigField("String", "ENVIRONMENT", "\"prod\"")
            buildConfigField("String", "API_BASE_URL", "\"https://my-family-pal.com\"")
            manifestPlaceholders["inviteHost"] = "my-family-pal.com"
            manifestPlaceholders["authRedirectScheme"] = "com.myfamilypal.app"
            // TODO(prod): ids do pool de prod quando a pilha mfp-prod-identity existir.
            buildConfigField("String", "AUTH_DOMAIN", "\"\"")
            buildConfigField("String", "AUTH_CLIENT_ID", "\"\"")
            buildConfigField("String", "AUTH_REDIRECT_URI", "\"com.myfamilypal.app:/oauth2redirect\"")
            resValue("string", "app_name", "My Family Pal")
        }
    }

    buildTypes {
        release {
            // TODO(release): ligar R8 + regras quando houver pipeline de publicação (07-devops).
            isMinifyEnabled = false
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

    testImplementation(project(":core:testing"))
}
