package com.myfamilypal.app.preferences

import android.app.Application
import android.app.LocaleManager
import android.content.ComponentCallbacks
import android.content.Context
import android.content.res.Configuration
import android.content.res.Resources
import android.os.Build
import android.os.LocaleList
import com.myfamilypal.core.navigation.AppLanguage
import com.myfamilypal.core.navigation.MemberPreferencesStore
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.SharedFlow
import kotlinx.coroutines.flow.distinctUntilChanged
import kotlinx.coroutines.flow.filter
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.launch

/**
 * The app language on Android (RN-IDF-MEMBRO-016, ADR-0082): the account's language is applied with the system's per-app
 * language (`LocaleManager`, `locales_config`), the same the system shows in Settings > Apps. A change made there goes
 * to the account too. Below Android 13 there is no per-app language: the app keeps the choice, wraps the context of its activity and says it to
 * the whole process ([follow]).
 *
 * Who wins on start: a per-app language that differs from the last one the app applied was changed in the system
 * Settings, so it goes to the account; otherwise the account's language is applied to the device.
 */
class AppLanguageSync(private val context: Context, private val store: MemberPreferencesStore, private val scope: CoroutineScope) {
    private val prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
    private val _recreate = MutableSharedFlow<Unit>(extraBufferCapacity = 1)

    /** Below Android 13, the activity recreates itself to show the new language. */
    val recreate: SharedFlow<Unit> = _recreate

    init {
        scope.launch {
            // A choice made before the service answered (offline, a read that failed) also applies at once; without one,
            // the device's language is left alone until the account's is known (DIV-1619).
            store.state.filter { it.loaded || it.preferences.language != null }.map { it.preferences.language?.value?.tag ?: SYSTEM }.distinctUntilChanged().collect(::onAccount)
        }
    }

    private suspend fun onAccount(account: String) {
        val device = device()
        val applied = prefs.getString(APPLIED, null)
        if (applied != null && device != applied) {
            // Changed in the system Settings since the app last applied one: the account follows the device.
            remember(device)
            if (device != account) store.update(language = MemberPreferencesStore.Change.Set(AppLanguage.of(device)))
            return
        }
        if (device == account) return remember(device)
        remember(account)
        apply(account)
    }

    private fun remember(tag: String) = prefs.edit().putString(APPLIED, tag).apply()

    /** The per-app language of the device (`SYSTEM` = none, the system's). */
    private fun device(): String =
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            context.getSystemService(LocaleManager::class.java).applicationLocales.takeIf { !it.isEmpty }?.get(0)?.toLanguageTag()
                ?.let { AppLanguage.ofSystem(it).tag } ?: SYSTEM
        } else prefs.getString(LEGACY, null) ?: SYSTEM

    private fun apply(tag: String) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            // The system recreates the activities with the new language.
            context.getSystemService(LocaleManager::class.java).applicationLocales =
                if (tag == SYSTEM) LocaleList.getEmptyLocaleList() else LocaleList.forLanguageTags(tag)
        } else {
            prefs.edit().putString(LEGACY, tag).apply()
            speak(context)
            _recreate.tryEmit(Unit)
        }
    }

    companion object {
        private const val PREFS = "mfp.language"
        private const val APPLIED = "applied"
        private const val LEGACY = "legacy"
        private const val SYSTEM = "system"

        private fun kept(context: Context): String? =
            context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString(LEGACY, null)?.takeIf { it != SYSTEM }

        /**
         * Below Android 13: what has no activity (the process's default locale, which formats numbers and picks the names
         * of the catalogs, and the notifications) in the language the app keeps too, from the start of the process. The
         * system puts the device's back at each configuration change, so it is said again after each one (DIV-2763).
         */
        fun follow(app: Application) {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) return
            speak(app)
            app.registerComponentCallbacks(
                object : ComponentCallbacks {
                    override fun onConfigurationChanged(newConfig: Configuration) = speak(app)

                    @Deprecated("Deprecated in Java")
                    override fun onLowMemory() = Unit
                },
            )
        }

        private fun speak(app: Context) {
            val locales = kept(app)?.let(LocaleList::forLanguageTags) ?: Resources.getSystem().configuration.locales
            LocaleList.setDefault(locales)
            // The only way to change the language of the application's own context, which the notifications are written with.
            @Suppress("DEPRECATION")
            app.resources.updateConfiguration(Configuration(app.resources.configuration).apply { setLocales(locales) }, app.resources.displayMetrics)
        }

        /** Below Android 13: the activity's context in the language the app keeps. */
        fun wrap(base: Context): Context {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) return base
            val tag = kept(base) ?: return base
            val config = Configuration(base.resources.configuration).apply { setLocales(LocaleList.forLanguageTags(tag)) }
            return base.createConfigurationContext(config)
        }
    }
}
