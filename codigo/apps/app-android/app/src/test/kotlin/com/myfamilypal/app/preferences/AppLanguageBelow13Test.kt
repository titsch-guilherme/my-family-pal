package com.myfamilypal.app.preferences

import android.app.Application
import android.content.Context
import android.content.res.Configuration
import android.os.LocaleList
import androidx.test.core.app.ApplicationProvider
import com.myfamilypal.core.navigation.AppLanguage
import com.myfamilypal.core.navigation.MemberPreferences
import com.myfamilypal.core.navigation.MemberPreferencesStore
import com.myfamilypal.core.navigation.PreferencesBackend
import com.myfamilypal.core.navigation.PreferencesUpdate
import com.myfamilypal.core.navigation.Timed
import com.myfamilypal.feature.family.R as FamilyR
import com.myfamilypal.feature.workouts.R as WorkoutsR
import java.util.Locale
import kotlin.test.assertEquals
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.test.TestScope
import kotlinx.coroutines.test.advanceUntilIdle
import kotlinx.coroutines.test.runTest
import org.junit.After
import org.junit.Before
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config

private class AccountIn(private val language: AppLanguage) : PreferencesBackend {
    override suspend fun load() = MemberPreferences(language = Timed<AppLanguage?>(language, "2027-01-01T12:00:00Z"))
    override suspend fun save(update: PreferencesUpdate) = Unit
}

/**
 * Android 11 and 12 have no per-app language: the app says its own to the whole process, not only to the screens
 * (DIV-2763). The device is in English. From Android 13 on, the system does it.
 */
@OptIn(ExperimentalCoroutinesApi::class)
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [30, 32], qualifiers = "en-rUS", application = Application::class)
class AppLanguageBelow13Test {
    private val app: Application = ApplicationProvider.getApplicationContext()
    private val before = LocaleList.getDefault()

    private fun keep(tag: String) = app.getSharedPreferences("mfp.language", Context.MODE_PRIVATE).edit().putString("legacy", tag).commit()

    /** The language of the numbers, catalogs and requests, and the one of the notifications. */
    private fun spoken() = Locale.getDefault().toLanguageTag() to app.resources.configuration.locales[0].toLanguageTag()

    private fun writtenWithoutAScreen() = app.getString(WorkoutsR.string.session_rest) to app.getString(FamilyR.string.family_badge_invite_failed_one)

    @Before fun deviceInEnglish() = LocaleList.setDefault(LocaleList.forLanguageTags("en-US"))

    @After fun back() = LocaleList.setDefault(before)

    @Test
    fun `(RN-IDF-MEMBRO-016) the process starts in the language of the account`() {
        keep("pt-BR")
        AppLanguageSync.follow(app)
        assertEquals("pt-BR" to "pt-BR", spoken())
    }

    @Test
    fun `(RN-IDF-MEMBRO-016) what is written without a screen, the rest notification and the family badge, is in the language of the account`() {
        assertEquals("Rest" to "1 invite failed", writtenWithoutAScreen())
        keep("pt-BR")
        AppLanguageSync.follow(app)
        assertEquals("Descanso" to "1 convite falhou", writtenWithoutAScreen())
    }

    @Test
    fun `(RN-IDF-MEMBRO-016) turning the phone does not bring the language of the device back`() {
        keep("pt-BR")
        AppLanguageSync.follow(app)
        // What the system does to the process before it tells the app of a new configuration.
        LocaleList.setDefault(LocaleList.forLanguageTags("en-US"))
        @Suppress("DEPRECATION")
        app.resources.updateConfiguration(Configuration(app.resources.configuration).apply { setLocale(Locale.US) }, app.resources.displayMetrics)
        app.onConfigurationChanged(app.resources.configuration)
        assertEquals("pt-BR" to "pt-BR", spoken())
    }

    @Test
    fun `(RN-IDF-MEMBRO-016) the language of the account applies to the process at once, and System gives it back to the device`() = runTest {
        val store = MemberPreferencesStore()
        val scope = TestScope(testScheduler)
        AppLanguageSync(app, store, scope)
        store.configure(AccountIn(AppLanguage.Portuguese), "u-lia")
        scope.advanceUntilIdle()
        assertEquals("pt-BR" to "pt-BR", spoken())

        store.update(language = MemberPreferencesStore.Change.Set(null))
        scope.advanceUntilIdle()
        assertEquals("en-US" to "en-US", spoken())
    }

    @Test
    @Config(sdk = [33])
    fun `(RN-IDF-MEMBRO-016) from Android 13 on, the language is the system's to set`() {
        keep("pt-BR")
        AppLanguageSync.follow(app)
        assertEquals("en-US" to "en-US", spoken())
    }
}
