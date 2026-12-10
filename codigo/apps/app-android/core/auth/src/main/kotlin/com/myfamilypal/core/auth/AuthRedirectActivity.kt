package com.myfamilypal.core.auth

import android.app.Activity
import android.content.Intent
import android.os.Bundle

/**
 * Recebe a volta do managed login, entrega a URL e devolve o foco ao app: reabrir a activity principal com
 * CLEAR_TOP tira o Custom Tab de cima dela.
 */
class AuthRedirectActivity : Activity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        intent?.dataString?.let(AuthRedirects::deliver)
        packageManager.getLaunchIntentForPackage(packageName)?.let { launch ->
            launch.addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP)
            startActivity(launch)
        }
        finish()
    }
}
