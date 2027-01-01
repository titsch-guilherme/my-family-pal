package com.myfamilypal.core.config

import java.util.Locale

/** Known environments; the environment is a parameter (`test`/`performance-test` come later). */
enum class Environment(val id: String) {
    Dev("dev"),
    Prod("prod"),
}

/**
 * Runtime configuration per environment. Built by `:app` (dev/prod flavors) and injected
 * into the modules; no module reads `BuildConfig` directly.
 */
data class AppConfig(
    val environment: Environment,
    /** Origin without trailing slash, e.g. `https://dev.my-family-pal.com`. Routes: `/api/...`. */
    val baseUrl: String,
    val versionName: String,
    val debug: Boolean,
    /** Build number (`versionCode`), shown with the version in About the app (RF-IDF-SOBRE-002). */
    val buildNumber: String = "",
    /**
     * Origin of the assistant service (`/agent/...`), without trailing slash. The same as [baseUrl] behind the edge; `dev`
     * and `prod` have no edge yet, so there the service answers at an origin of its own, the `agentBaseUrl` of the web-app.
     */
    val agentBaseUrl: String = baseUrl,
) {
    init {
        require(!baseUrl.endsWith("/")) { "baseUrl must not end with '/': $baseUrl" }
        require(!agentBaseUrl.endsWith("/")) { "agentBaseUrl must not end with '/': $agentBaseUrl" }
    }

    /**
     * Public legal page of the same environment (RN-LND-LEGAL-006) in the app language: en-US without prefix
     * (`https://dev.my-family-pal.com/terms/`), pt-BR under `/pt-br/`. `anchor` without `#`, e.g. `dependents` (RN-LND-LEGAL-007).
     */
    fun legalUrl(page: LegalPage, anchor: String? = null, locale: Locale = Locale.getDefault()): String =
        "$baseUrl${if (locale.language == "pt") "/pt-br" else ""}/${page.slug}/" + (anchor?.let { "#$it" } ?: "")
}

/** Legal pages of the landing, with the same address in both languages. */
enum class LegalPage(val slug: String) {
    Privacy("privacy"),
    Terms("terms"),
    DeleteAccount("delete-account"),
}

/** Feature flags (ADR-0013). The remote adapter (`/api/flags` and Remote Config) comes later. */
interface FeatureFlags {
    fun isEnabled(flag: String, default: Boolean = false): Boolean
}

class StaticFeatureFlags(private val flags: Map<String, Boolean> = emptyMap()) : FeatureFlags {
    override fun isEnabled(flag: String, default: Boolean): Boolean = flags[flag] ?: default
}
