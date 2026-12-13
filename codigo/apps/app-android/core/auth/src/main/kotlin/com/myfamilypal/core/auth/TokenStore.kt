package com.myfamilypal.core.auth

import android.content.Context
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import java.security.KeyStore
import java.util.Base64
import javax.crypto.Cipher
import javax.crypto.KeyGenerator
import javax.crypto.SecretKey
import javax.crypto.spec.GCMParameterSpec

/** Session tokens (the refresh token keeps the session between launches, RF-IDF-AUTH-006). */
/** `viaApi`: issued by the Cognito API (password sign-in of E2E test accounts, ADR-0066) and refreshed through it. */
data class Tokens(val accessToken: String, val idToken: String?, val refreshToken: String?, val expiresAtMillis: Long, val viaApi: Boolean = false)

interface TokenStore {
    fun load(): Tokens?
    fun save(tokens: Tokens?)
}

/** Keeps the tokens encrypted with AES-GCM, key in the Android Keystore (outside backup, `allowBackup=false`). */
class KeystoreTokenStore(context: Context) : TokenStore {
    private val prefs = context.getSharedPreferences("mfp-auth", Context.MODE_PRIVATE)

    private fun key(): SecretKey {
        val keyStore = KeyStore.getInstance("AndroidKeyStore").apply { load(null) }
        (keyStore.getKey(ALIAS, null) as? SecretKey)?.let { return it }
        val generator = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore")
        generator.init(
            KeyGenParameterSpec.Builder(ALIAS, KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT)
                .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
                .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
                .build(),
        )
        return generator.generateKey()
    }

    override fun load(): Tokens? = runCatching {
        val blob = prefs.getString(BLOB, null) ?: return null
        val bytes = Base64.getDecoder().decode(blob)
        val cipher = Cipher.getInstance(TRANSFORMATION)
        cipher.init(Cipher.DECRYPT_MODE, key(), GCMParameterSpec(128, bytes, 0, 12))
        val parts = String(cipher.doFinal(bytes, 12, bytes.size - 12), Charsets.UTF_8).split('\n')
        Tokens(parts[0], parts[1].ifEmpty { null }, parts[2].ifEmpty { null }, parts[3].toLong(), viaApi = parts.getOrNull(4) == VIA_API)
    }.getOrNull()

    override fun save(tokens: Tokens?) {
        if (tokens == null) {
            prefs.edit().remove(BLOB).apply()
            return
        }
        val cipher = Cipher.getInstance(TRANSFORMATION)
        cipher.init(Cipher.ENCRYPT_MODE, key())
        val plain = listOf(tokens.accessToken, tokens.idToken.orEmpty(), tokens.refreshToken.orEmpty(), tokens.expiresAtMillis.toString(), if (tokens.viaApi) VIA_API else "").joinToString("\n")
        val sealed = cipher.iv + cipher.doFinal(plain.toByteArray(Charsets.UTF_8))
        prefs.edit().putString(BLOB, Base64.getEncoder().encodeToString(sealed)).apply()
    }

    private companion object {
        const val ALIAS = "mfp-auth-tokens"
        const val BLOB = "tokens"
        const val VIA_API = "api"
        const val TRANSFORMATION = "AES/GCM/NoPadding"
    }
}
