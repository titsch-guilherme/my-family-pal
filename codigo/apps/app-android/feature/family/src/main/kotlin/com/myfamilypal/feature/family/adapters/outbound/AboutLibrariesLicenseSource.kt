package com.myfamilypal.feature.family.adapters.outbound

import android.content.Context
import com.mikepenz.aboutlibraries.Libs
import com.mikepenz.aboutlibraries.util.withJson
import com.myfamilypal.feature.family.domain.AboutRules
import com.myfamilypal.feature.family.domain.LicenseEntry
import com.myfamilypal.feature.family.domain.LicenseSource
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json

/**
 * License list of this build (RF-IDF-SOBRE-004, ADR-0068 item 3): the JSON the AboutLibraries plugin generates from
 * the runtime classpath of the variant (`res/raw/aboutlibraries.json` of the app, strict mode in the build) plus the
 * versioned list of bundled fonts and icons (`assets/licenses/bundled-assets.json` of :core:designsystem). Everything
 * is in the APK: the screen opens offline.
 */
class AboutLibrariesLicenseSource(
    private val librariesJson: () -> String?,
    private val asset: (String) -> String?,
) : LicenseSource {
    constructor(context: Context) : this(
        librariesJson = {
            val id = context.resources.getIdentifier("aboutlibraries", "raw", context.packageName)
            if (id == 0) null else context.resources.openRawResource(id).bufferedReader().use { it.readText() }
        },
        asset = { path -> runCatching { context.assets.open(path).bufferedReader().use { it.readText() } }.getOrNull() },
    )

    override suspend fun list(): List<LicenseEntry> = withContext(Dispatchers.IO) {
        AboutRules.merge(libraries(), bundledAssets(asset))
    }

    private fun libraries(): List<LicenseEntry> {
        val json = librariesJson() ?: return emptyList()
        return Libs.Builder().withJson(json).build().libraries.map { lib ->
            val license = lib.licenses.firstOrNull()
            val spdx = license?.spdxId ?: license?.name.orEmpty()
            val holder = lib.organization?.name ?: lib.developers.mapNotNull { it.name }.joinToString(", ").takeIf { it.isNotEmpty() }
            LicenseEntry(
                name = lib.name,
                version = lib.artifactVersion.orEmpty(),
                spdx = spdx,
                text = license?.licenseContent?.trim()?.takeIf { it.isNotEmpty() }
                    ?: licenseText(spdx, holder, asset)
                    ?: listOfNotNull(license?.name, license?.url).joinToString("\n"),
                website = lib.website,
            )
        }
    }

    companion object {
        const val BUNDLED_ASSETS = "licenses/bundled-assets.json"
        private val json = Json { ignoreUnknownKeys = true }

        @Serializable
        private data class AssetList(val assets: List<Asset>)

        @Serializable
        private data class Asset(val name: String, val version: String, val spdx: String, val textFile: String, val website: String? = null)

        /** Folder of the versioned license texts, one `<SPDX>.txt` per license the build allows (ADR-0068 item 3). */
        const val SPDX_TEXTS = "licenses/spdx"

        /**
         * Full text of a license by SPDX id, with the holder's copyright notice on top (RF-IDF-SOBRE-004 C03): the POM
         * names the license but does not carry its text, and the build does not go to the network.
         */
        fun licenseText(spdx: String, holder: String?, asset: (String) -> String?): String? =
            asset("$SPDX_TEXTS/$spdx.txt")?.trim()?.let { text -> holder?.let { "Copyright (c) $it\n\n$text" } ?: text }

        /** Fonts and icons that do not come from Gradle, with their license text (RN-IDF-SOBRE-005). */
        fun bundledAssets(asset: (String) -> String?): List<LicenseEntry> {
            val list = asset(BUNDLED_ASSETS)?.let { json.decodeFromString<AssetList>(it) } ?: return emptyList()
            return list.assets.map { a ->
                val text = asset("licenses/${a.textFile}")?.trim()
                checkNotNull(text) { "License text missing for ${a.name}: licenses/${a.textFile}" }
                LicenseEntry(a.name, a.version, a.spdx, text, a.website)
            }
        }
    }
}
