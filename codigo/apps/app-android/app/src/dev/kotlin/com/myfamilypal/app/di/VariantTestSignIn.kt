package com.myfamilypal.app.di

import android.app.Application
import android.util.Log
import com.google.firebase.FirebaseApp
import com.google.firebase.remoteconfig.FirebaseRemoteConfig
import com.google.firebase.remoteconfig.FirebaseRemoteConfigSettings
import com.myfamilypal.app.BuildConfig
import com.myfamilypal.core.auth.CognitoConfig
import com.myfamilypal.core.auth.HttpPasswordAuthApi
import com.myfamilypal.core.auth.NoTestSignIn
import com.myfamilypal.core.auth.PasswordAuthApi
import com.myfamilypal.core.auth.PasswordSignIn
import com.myfamilypal.core.auth.SessionProvider
import com.myfamilypal.core.auth.TestSignIn
import com.myfamilypal.core.auth.ToggledTestSignIn
import kotlinx.coroutines.flow.MutableStateFlow

/**
 * Login de teste da variante dev (ADR-0066, RF-IDF-TESTE-002): e-mail e senha de conta de teste, mostrado só enquanto o
 * toggle `auth_password_sign_in_ui_enabled` do Firebase Remote Config está ligado. Começa desligado e continua assim
 * se a leitura falhar (padrão seguro). O servidor decide se o login funciona (`auth.password-sign-in.enabled`).
 */
object VariantTestSignIn {
    const val TOGGLE = "auth_password_sign_in_ui_enabled"

    fun passwordApi(config: CognitoConfig): PasswordAuthApi? = HttpPasswordAuthApi(config)

    fun create(application: Application, session: SessionProvider): TestSignIn {
        val passwords = session as? PasswordSignIn ?: return NoTestSignIn
        val available = MutableStateFlow(false)
        // Sem google-services.json (build local sem `firebase-config.sh dev`) não há Firebase: o formulário não aparece.
        if (FirebaseApp.getApps(application).isEmpty()) return ToggledTestSignIn(passwords, available)
        runCatching {
            val remote = FirebaseRemoteConfig.getInstance()
            remote.setConfigSettingsAsync(
                FirebaseRemoteConfigSettings.Builder().setMinimumFetchIntervalInSeconds(if (BuildConfig.DEBUG) 0 else 3600).build(),
            )
            remote.setDefaultsAsync(mapOf(TOGGLE to false))
            // O valor ativado na última execução vale de imediato; a busca atualiza em seguida.
            available.value = remote.getBoolean(TOGGLE)
            remote.fetchAndActivate().addOnCompleteListener { task ->
                if (!task.isSuccessful) Log.w("MfpFlags", "Remote Config não respondeu; o login de teste segue como estava.")
                available.value = remote.getBoolean(TOGGLE)
            }
        }.onFailure { Log.w("MfpFlags", "Remote Config indisponível: login de teste escondido.", it) }
        return ToggledTestSignIn(passwords, available)
    }
}
