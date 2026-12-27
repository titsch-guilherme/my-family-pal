package com.myfamilypal.app.di

import android.app.Application
import android.util.Log
import com.google.firebase.FirebaseApp
import com.google.firebase.remoteconfig.FirebaseRemoteConfig
import com.google.firebase.remoteconfig.FirebaseRemoteConfigSettings
import com.myfamilypal.app.BuildConfig
import com.myfamilypal.core.auth.CognitoConfig
import com.myfamilypal.core.auth.HttpPasswordAuthApi
import com.myfamilypal.core.auth.NoPasswordLogin
import com.myfamilypal.core.auth.PasswordAuthApi
import com.myfamilypal.core.auth.PasswordLogin
import com.myfamilypal.core.auth.PasswordSignIn
import com.myfamilypal.core.auth.SessionProvider
import com.myfamilypal.core.auth.ToggledPasswordLogin
import kotlinx.coroutines.flow.MutableStateFlow

/**
 * E-mail and password sign-in of dev and prod (ADR-0071, RF-IDF-SENHA-009): the same code in both, shown only while the
 * Firebase Remote Config toggle `auth_password_sign_in_ui_enabled` of the environment is on. It starts off and stays off
 * when the toggle cannot be read. The server decides whether it works (`auth.password-sign-in.enabled`).
 */
object LivePasswordLogin {
    const val TOGGLE = "auth_password_sign_in_ui_enabled"

    fun passwordApi(config: CognitoConfig): PasswordAuthApi = HttpPasswordAuthApi(config)

    fun create(application: Application, session: SessionProvider): PasswordLogin {
        val passwords = session as? PasswordSignIn ?: return NoPasswordLogin
        val available = MutableStateFlow(false)
        // No google-services.json (local build without `firebase-config.sh`): no Firebase, so nothing is shown.
        if (FirebaseApp.getApps(application).isEmpty()) return ToggledPasswordLogin(passwords, available)
        runCatching {
            val remote = FirebaseRemoteConfig.getInstance()
            remote.setConfigSettingsAsync(
                FirebaseRemoteConfigSettings.Builder().setMinimumFetchIntervalInSeconds(if (BuildConfig.DEBUG) 0 else 3600).build(),
            )
            remote.setDefaultsAsync(mapOf(TOGGLE to false))
            // The value activated in the last run counts at once; the fetch updates it next.
            available.value = remote.getBoolean(TOGGLE)
            remote.fetchAndActivate().addOnCompleteListener { task ->
                if (!task.isSuccessful) Log.w("MfpFlags", "Remote Config did not answer; the password sign-in stays as it was.")
                available.value = remote.getBoolean(TOGGLE)
            }
        }.onFailure { Log.w("MfpFlags", "Remote Config is unavailable: password sign-in hidden.", it) }
        return ToggledPasswordLogin(passwords, available)
    }
}
