package com.myfamilypal.core.auth

import android.app.Activity
import android.app.Application
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import androidx.browser.customtabs.CustomTabsIntent
import java.lang.ref.WeakReference

/**
 * Opens the login in a Custom Tab over the foreground activity (same task: the return through
 * [AuthRedirectActivity] closes the tab). Also tells [AuthRedirects] when the app comes back without the URL (cancelled).
 */
class CustomTabBrowserLauncher(private val application: Application) : BrowserLauncher {
    private var resumed: WeakReference<Activity>? = null

    init {
        application.registerActivityLifecycleCallbacks(object : Application.ActivityLifecycleCallbacks {
            override fun onActivityResumed(activity: Activity) {
                if (activity is AuthRedirectActivity) return
                resumed = WeakReference(activity)
                AuthRedirects.onHostResumed()
            }
            override fun onActivityPaused(activity: Activity) = Unit
            override fun onActivityCreated(activity: Activity, savedInstanceState: Bundle?) = Unit
            override fun onActivityStarted(activity: Activity) = Unit
            override fun onActivityStopped(activity: Activity) = Unit
            override fun onActivitySaveInstanceState(activity: Activity, outState: Bundle) = Unit
            override fun onActivityDestroyed(activity: Activity) = Unit
        })
    }

    override fun open(url: String) {
        val tab = CustomTabsIntent.Builder().setShowTitle(true).build()
        val host = resumed?.get()
        if (host != null) {
            tab.launchUrl(host, Uri.parse(url))
        } else {
            tab.intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            tab.launchUrl(application, Uri.parse(url))
        }
    }
}
