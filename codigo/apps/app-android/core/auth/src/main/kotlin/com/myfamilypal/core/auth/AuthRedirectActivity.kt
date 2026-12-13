package com.myfamilypal.core.auth

import android.app.Activity
import android.content.Intent
import android.os.Bundle

/**
 * Receives the return from the managed login, hands over the URL and gives focus back to the app: reopening the main activity with
 * CLEAR_TOP removes the Custom Tab on top of it.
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
