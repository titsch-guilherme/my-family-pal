package com.myfamilypal.app.di

import com.myfamilypal.core.navigation.MemberPreferences
import com.myfamilypal.core.navigation.PreferencesBackend
import com.myfamilypal.core.navigation.PreferencesUpdate
import com.myfamilypal.core.navigation.apply

/** Member preferences of the mock variant (ADR-0051): kept in memory while the app runs, nothing chosen at start. */
class InMemoryPreferencesBackend : PreferencesBackend {
    @Volatile private var saved = MemberPreferences()
    override suspend fun load(): MemberPreferences = saved
    override suspend fun save(update: PreferencesUpdate) { saved = saved.apply(update) }
}
