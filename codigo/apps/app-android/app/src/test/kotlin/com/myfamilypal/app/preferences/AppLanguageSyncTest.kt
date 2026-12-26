package com.myfamilypal.app.preferences

import android.app.LocaleManager
import android.content.Context
import androidx.test.core.app.ApplicationProvider
import com.myfamilypal.core.navigation.AppLanguage
import com.myfamilypal.core.navigation.MemberPreferences
import com.myfamilypal.core.navigation.MemberPreferencesStore
import com.myfamilypal.core.navigation.PreferencesBackend
import com.myfamilypal.core.navigation.PreferencesUpdate
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.test.TestScope
import kotlinx.coroutines.test.advanceUntilIdle
import kotlinx.coroutines.test.runTest
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import kotlin.test.assertEquals

/** The service cannot be reached: nothing is read and nothing is saved. */
private object UnreachableBackend : PreferencesBackend {
    override suspend fun load(): MemberPreferences = error("unreachable")
    override suspend fun save(update: PreferencesUpdate): Unit = error("unreachable")
}

@OptIn(ExperimentalCoroutinesApi::class)
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [35], application = android.app.Application::class)
class AppLanguageSyncTest {
    private val context: Context = ApplicationProvider.getApplicationContext()
    private fun deviceLanguage() = context.getSystemService(LocaleManager::class.java).applicationLocales.toLanguageTags()

    @Test
    fun `(RF-IDF-MEMBRO-011) C02 the language chosen before the account answers applies at once`() = runTest {
        val store = MemberPreferencesStore()
        val scope = TestScope(testScheduler)
        AppLanguageSync(context, store, scope)
        store.configure(UnreachableBackend, "u-lia")
        scope.advanceUntilIdle()
        assertEquals("", deviceLanguage())

        store.update(language = MemberPreferencesStore.Change.Set(AppLanguage.English))
        scope.advanceUntilIdle()

        assertEquals("en-US", deviceLanguage())
    }
}
