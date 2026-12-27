package com.myfamilypal.feature.home.adapters.outbound

import android.content.Context
import com.myfamilypal.core.storage.LocalCache
import com.myfamilypal.feature.home.domain.FailedInvite
import com.myfamilypal.feature.home.domain.HomeContext
import com.myfamilypal.feature.home.domain.HomeSnapshot
import com.myfamilypal.feature.home.domain.HomeStore
import com.myfamilypal.feature.home.domain.MealSlot
import com.myfamilypal.feature.home.domain.MemberKind
import com.myfamilypal.feature.home.domain.MemberStatus
import com.myfamilypal.feature.home.domain.MenuMeal
import com.myfamilypal.feature.home.domain.PanelMember
import com.myfamilypal.feature.home.domain.WeekMenu
import dagger.hilt.android.qualifiers.ApplicationContext
import java.time.LocalDate
import javax.inject.Inject
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json

/**
 * The Home on this device: the last state in the read cache (ADR-0038), deleted with the rest of it when the session ends
 * or another account signs in (`SessionDataCleanup` in the app), and the day already celebrated, one per member.
 */
class DeviceHomeStore @Inject constructor(private val cache: LocalCache, @ApplicationContext context: Context) : HomeStore {
    private val days = context.getSharedPreferences("mfp.home.celebrated", Context.MODE_PRIVATE)

    /** What an older version wrote in another shape reads as nothing kept. */
    override suspend fun snapshot(): HomeSnapshot? = runCatching { cache.get(KEY)?.let { json.decodeFromString(Stored.serializer(), it).toSnapshot() } }.getOrNull()

    override suspend fun keep(snapshot: HomeSnapshot) = cache.put(KEY, json.encodeToString(Stored.serializer(), Stored.of(snapshot)))

    override suspend fun lastCelebrated(memberId: String): LocalDate? = days.getString(memberId, null)?.let { runCatching { LocalDate.parse(it) }.getOrNull() }

    override suspend fun celebrated(memberId: String, date: LocalDate) = days.edit().putString(memberId, "$date").apply()

    @Serializable
    private data class Stored(
        val context: StoredContext,
        val members: List<StoredMember>? = null,
        val menus: List<StoredMenu>? = null,
        val nutrition: NutritionSummaryDto? = null,
        val health: HealthSummaryDto? = null,
        val invites: List<StoredInvite>? = null,
        val earlierDays: Int? = null,
        val savedAt: Long,
    ) {
        fun toSnapshot() = HomeSnapshot(
            context.let { HomeContext(it.displayName, it.familyId, it.memberId, it.isAdmin, it.isDependent) },
            members?.map { PanelMember(it.memberId, it.displayName, it.kind, it.status) },
            menus?.map { m -> WeekMenu(m.menuId, LocalDate.parse(m.weekStart), m.draft, m.meals.map { MenuMeal(LocalDate.parse(it.date), it.slot, it.recipeId, it.recipeName) }) },
            nutrition?.toDomain(),
            health?.toDomain(),
            invites?.map { FailedInvite(it.inviteId, it.invitedName, it.targetMemberId) },
            earlierDays,
            savedAt,
        )

        companion object {
            fun of(s: HomeSnapshot) = Stored(
                s.context.let { StoredContext(it.displayName, it.familyId, it.memberId, it.isAdmin, it.isDependent) },
                s.members?.map { StoredMember(it.memberId, it.displayName, it.kind, it.status) },
                s.menus?.map { m -> StoredMenu(m.menuId, "${m.weekStart}", m.draft, m.meals.map { StoredMeal("${it.date}", it.slot, it.recipeId, it.recipeName) }) },
                s.nutrition?.let(NutritionSummaryDto::of),
                s.health?.let(HealthSummaryDto::of),
                s.invites?.map { StoredInvite(it.inviteId, it.invitedName, it.targetMemberId) },
                s.earlierDays,
                s.savedAt,
            )
        }
    }

    @Serializable private data class StoredContext(val displayName: String, val familyId: String?, val memberId: String?, val isAdmin: Boolean, val isDependent: Boolean)
    @Serializable private data class StoredMember(val memberId: String, val displayName: String, val kind: MemberKind, val status: MemberStatus)
    @Serializable private data class StoredMeal(val date: String, val slot: MealSlot, val recipeId: String, val recipeName: String)
    @Serializable private data class StoredMenu(val menuId: String, val weekStart: String, val draft: Boolean, val meals: List<StoredMeal>)
    @Serializable private data class StoredInvite(val inviteId: String, val invitedName: String, val targetMemberId: String)

    private companion object {
        const val KEY = "home.snapshot.v1"
        val json = Json { ignoreUnknownKeys = true }
    }
}
