package com.myfamilypal.app.di

import android.app.Application
import com.myfamilypal.core.auth.CognitoConfig
import com.myfamilypal.core.auth.NoTestSignIn
import com.myfamilypal.core.auth.PasswordAuthApi
import com.myfamilypal.core.auth.SessionProvider
import com.myfamilypal.core.auth.TestSignIn

/**
 * prod nunca tem login por e-mail e senha (ADR-0066, RN-IDF-TESTE-006): sem fluxo de senha, sem formulário e sem
 * Remote Config. O servidor de prod também recusa (RF-IDF-TESTE-003).
 */
object VariantTestSignIn {
    @Suppress("UNUSED_PARAMETER")
    fun passwordApi(config: CognitoConfig): PasswordAuthApi? = null

    @Suppress("UNUSED_PARAMETER")
    fun create(application: Application, session: SessionProvider): TestSignIn = NoTestSignIn
}
