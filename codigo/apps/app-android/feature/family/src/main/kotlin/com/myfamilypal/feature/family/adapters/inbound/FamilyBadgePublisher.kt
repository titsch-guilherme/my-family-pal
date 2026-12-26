package com.myfamilypal.feature.family.adapters.inbound

import android.content.Context
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.navigation.DestinationBadge
import com.myfamilypal.core.navigation.MfpDestination
import com.myfamilypal.core.navigation.MfpDestinationBadges
import com.myfamilypal.core.navigation.SessionObserver
import com.myfamilypal.feature.family.R
import com.myfamilypal.feature.family.domain.FamilyGateway
import com.myfamilypal.feature.family.domain.FamilyRules
import com.myfamilypal.feature.family.domain.FamilySnapshots
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Job
import kotlinx.coroutines.launch

/**
 * Family badge in the navigation (RF-APP-NAV-006, RN-APP-NAV-007) from the moment the person enters the app: reads the
 * context and, for an admin, the pending invites, and publishes how many failed (CMP-007 of cr01). The Family screen
 * keeps publishing it as its list loads ([FamilyBadge]), so it follows the list; the session ending clears it.
 *
 * The same read tells whether the person is in a family, kept on the device to open the app offline (DIV-2210).
 */
class FamilyBadgePublisher(
    private val gateway: FamilyGateway,
    private val context: Context,
    private val snapshots: FamilySnapshots,
    private val scope: CoroutineScope,
) : SessionObserver {
    private var job: Job? = null

    override fun onSession(signedIn: Boolean) {
        job?.cancel()
        if (!signedIn) {
            MfpDestinationBadges.publish(MfpDestination.Family, null)
            return
        }
        job = scope.launch {
            val read = gateway.getMyContext() as? MfpResult.Success ?: return@launch
            val me = read.value
            if (me?.family == null) snapshots.clear() else snapshots.markFamily(mayOpen = !FamilyRules.hasNewTerms(me))
            if (me == null) return@launch
            val viewer = FamilyRules.viewerOf(me) ?: return@launch
            val count = if (!viewer.isAdmin) {
                0
            } else {
                val invites = (gateway.listPendingInvites(viewer.familyId) as? MfpResult.Success)?.value ?: return@launch
                FamilyRules.failedInviteCount(invites, viewer.isAdmin)
            }
            MfpDestinationBadges.publish(MfpDestination.Family, if (count > 0) DestinationBadge(count, label(count)) else null)
        }
    }

    private fun label(count: Int): String =
        if (count == 1) context.getString(R.string.family_badge_invite_failed_one)
        else context.getString(R.string.family_badge_invite_failed_many, count.toString())
}
