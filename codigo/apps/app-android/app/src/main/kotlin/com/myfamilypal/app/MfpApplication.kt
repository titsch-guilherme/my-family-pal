package com.myfamilypal.app

import android.app.Application
import com.myfamilypal.app.preferences.AppLanguageSync
import dagger.hilt.android.HiltAndroidApp

@HiltAndroidApp
class MfpApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        AppLanguageSync.follow(this)
    }
}
