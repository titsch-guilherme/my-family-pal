package com.myfamilypal.core.config

import java.util.Locale

/** Ambientes conhecidos; ambiente é parâmetro (`test`/`performance-test` entram depois). */
enum class Environment(val id: String) {
    Dev("dev"),
    Prod("prod"),
}

/**
 * Configuração de runtime por ambiente. Montada pelo `:app` (flavors dev/prod) e injetada
 * nos módulos; nenhum módulo lê `BuildConfig` diretamente.
 */
data class AppConfig(
    val environment: Environment,
    /** Origem sem barra final, ex.: `https://dev.my-family-pal.com`. Rotas: `/api/...` e `/agent/...`. */
    val baseUrl: String,
    val versionName: String,
    val debug: Boolean,
) {
    init {
        require(!baseUrl.endsWith("/")) { "baseUrl não deve terminar com '/': $baseUrl" }
    }

    /**
     * Página legal pública do mesmo ambiente (RN-LND-LEGAL-006) no idioma do app: en-US sem prefixo
     * (`https://dev.my-family-pal.com/terms/`), pt-BR sob `/pt-br/`. `anchor` sem `#`, ex.: `dependents` (RN-LND-LEGAL-007).
     */
    fun legalUrl(page: LegalPage, anchor: String? = null, locale: Locale = Locale.getDefault()): String =
        "$baseUrl${if (locale.language == "pt") "/pt-br" else ""}/${page.slug}/" + (anchor?.let { "#$it" } ?: "")
}

/** Páginas legais da landing, com o mesmo endereço nos dois idiomas. */
enum class LegalPage(val slug: String) {
    Privacy("privacy"),
    Terms("terms"),
    DeleteAccount("delete-account"),
}

/** Feature flags (ADR-0013). Adaptador remoto (`/api/flags` e Remote Config) virá depois. */
interface FeatureFlags {
    fun isEnabled(flag: String, default: Boolean = false): Boolean
}

class StaticFeatureFlags(private val flags: Map<String, Boolean> = emptyMap()) : FeatureFlags {
    override fun isEnabled(flag: String, default: Boolean): Boolean = flags[flag] ?: default
}
