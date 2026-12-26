package com.myfamilypal.feature.family.adapters.outbound

import com.myfamilypal.core.navigation.StoredOwnProfile
import com.myfamilypal.feature.family.domain.FamilySnapshots
import javax.inject.Inject

/** The own profile among the ones stored with the family (RF-APP-DADOS-001). */
class SnapshotOwnProfile @Inject constructor(private val snapshots: FamilySnapshots) : StoredOwnProfile {
    override suspend fun memberId(): String? {
        val stored = snapshots.read() ?: return null
        return stored.context.family?.memberId?.takeIf(stored.profiles::containsKey)
    }

    override suspend fun forget() = snapshots.clear()
}
