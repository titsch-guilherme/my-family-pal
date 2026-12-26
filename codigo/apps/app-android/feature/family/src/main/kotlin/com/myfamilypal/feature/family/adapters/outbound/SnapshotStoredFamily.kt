package com.myfamilypal.feature.family.adapters.outbound

import com.myfamilypal.core.navigation.StoredFamily
import com.myfamilypal.feature.family.domain.FamilySnapshots
import javax.inject.Inject

/** The family of the last read stored on the device (RF-APP-DADOS-001). */
class SnapshotStoredFamily @Inject constructor(private val snapshots: FamilySnapshots) : StoredFamily {
    override suspend fun exists(): Boolean = snapshots.read()?.context?.family != null

    override suspend fun ownProfileId(): String? {
        val stored = snapshots.read() ?: return null
        return stored.context.family?.memberId?.takeIf(stored.profiles::containsKey)
    }

    override suspend fun forget() = snapshots.clear()
}
