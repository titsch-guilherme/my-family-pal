package com.myfamilypal.feature.foods.adapters.outbound

import com.myfamilypal.core.storage.UserPreferences
import com.myfamilypal.feature.foods.domain.HealthNoticeSeen
import kotlinx.coroutines.flow.first

class PreferencesHealthNoticeSeen(private val preferences: UserPreferences) : HealthNoticeSeen {
    override suspend fun firstOpening(): Boolean {
        if (preferences.restrictionsNoticeSeen.first()) return false
        preferences.setRestrictionsNoticeSeen()
        return true
    }
}
