package com.myfamilypal.feature.home.adapters.outbound

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.common.map
import com.myfamilypal.core.contracts.ApiPaths
import com.myfamilypal.core.contracts.FamilyContracts
import com.myfamilypal.core.contracts.ListFamilyMembersResponse
import com.myfamilypal.core.contracts.ListPendingInvitesResponse
import com.myfamilypal.core.contracts.MyContextDto
import com.myfamilypal.core.contracts.NutritionContracts
import com.myfamilypal.core.contracts.ServiceSlug
import com.myfamilypal.core.contracts.WeeklyMenuResponse
import com.myfamilypal.core.networking.ApiClient
import com.myfamilypal.core.networking.NutritionApi
import com.myfamilypal.core.networking.ReadYourWrites
import com.myfamilypal.core.networking.ReadYourWrites.Companion.withMinVersion
import com.myfamilypal.feature.home.domain.FailedInvite
import com.myfamilypal.feature.home.domain.HomeContext
import com.myfamilypal.feature.home.domain.HomeGateway
import com.myfamilypal.feature.home.domain.MealSlot
import com.myfamilypal.feature.home.domain.MenuMeal
import com.myfamilypal.feature.home.domain.PlanDay
import com.myfamilypal.feature.home.domain.WeekMenu
import com.myfamilypal.feature.home.domain.WorkoutPlanView
import java.time.DayOfWeek
import java.time.LocalDate
import javax.inject.Inject
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.JsonElement

/**
 * The Home over HTTP: each owning service's own query (RN-INI-RESUMO-009), the same calls as the web-app. The account
 * and the members wait for the versions this run wrote (ADR-0078).
 */
class HttpHomeGateway @Inject constructor(private val api: ApiClient, private val versions: ReadYourWrites) : HomeGateway {
    private val nutrition = NutritionApi(api, versions)

    /**
     * The account waits for the version this run wrote (ADR-0078): right after "Criar família" the read could still come
     * without the family, and the Home took the admin for a member without one (DIV-1616). The first read says whose
     * account it is.
     */
    override suspend fun myContext(): MfpResult<HomeContext> {
        val first = api.query<MyContextDto>(FamilyContracts.getMyContextPath)
        val me = (first as? MfpResult.Success)?.value?.userId
        val read = if (versions.minVersion(me) == null) {
            first
        } else {
            versions.read(me) { minVersion -> api.query<MyContextDto>(FamilyContracts.getMyContextPath, emptyMap<String, String>().withMinVersion(minVersion)) }
        }
        return read.map { c -> HomeContext(c.displayName, c.family?.familyId, c.family?.memberId, c.family?.role == "admin") }
    }

    override suspend fun weekMenu(familyId: String, weekStart: LocalDate): MfpResult<WeekMenu?> =
        nutrition.query<WeeklyMenuResponse>(NutritionContracts.getWeeklyMenu, mapOf("familyId" to familyId, "weekStart" to weekStart.toString())).map { r ->
            r.menu?.let { m ->
                WeekMenu(
                    menuId = m.menuId,
                    weekStart = LocalDate.parse(m.weekStart),
                    draft = m.status == "draft",
                    meals = m.meals.mapNotNull { meal -> MealSlot.of(meal.meal)?.let { MenuMeal(LocalDate.parse(meal.date), it, meal.recipeId, meal.recipeName) } },
                )
            }
        }

    override suspend fun failedInvites(familyId: String): MfpResult<List<FailedInvite>> =
        api.query<ListPendingInvitesResponse>(FamilyContracts.listPendingInvitesPath, mapOf("familyId" to familyId)).map { page ->
            page.items.filter { it.state == "expired" }.map { FailedInvite(it.inviteId, it.invitedName, it.targetMemberId) }
        }

    override suspend fun workoutPlan(familyId: String, memberId: String): MfpResult<WorkoutPlanView?> =
        api.query<PlanResponse>(ApiPaths.query(ServiceSlug.Health, 1, "GetWorkoutPlan"), mapOf("familyId" to familyId, "memberId" to memberId)).map { r ->
            val active = r.active ?: return@map null
            WorkoutPlanView(
                days = active.days.orEmpty().mapNotNull { d -> weekday(d.weekday)?.let { PlanDay(it, d.workoutId, d.time) } },
                next = r.next?.takeIf { it.workoutId != null && it.workoutName != null }?.let {
                    WorkoutPlanView.PlanNext(it.weekday?.let(::weekday), it.workoutId!!, it.workoutName!!)
                },
            )
        }

    override suspend fun otherMembers(familyId: String, memberId: String): MfpResult<Int> =
        versions.read(familyId) { minVersion ->
            api.query<ListFamilyMembersResponse>(FamilyContracts.listFamilyMembersPath, mapOf("familyId" to familyId, "limit" to "10").withMinVersion(minVersion))
        }.map { page ->
            page.items.count { it.memberId != memberId && it.status != "removed" }
        }

    override suspend fun recipes(familyId: String): MfpResult<Int> =
        nutrition.query<Page>(NutritionContracts.searchRecipes, mapOf("familyId" to familyId)).map { it.items.size }

    override suspend fun ownWorkouts(familyId: String, memberId: String): MfpResult<Int> =
        api.query<Page>(ApiPaths.query(ServiceSlug.Health, 1, "ListWorkouts"), mapOf("familyId" to familyId, "memberId" to memberId, "limit" to "1")).map { it.items.size }

    /** INI-P-10: the assistant does not serve QRY-ListConversations yet; the step stays not done. */
    override suspend fun ownConversations(): MfpResult<Int?> = MfpResult.Success(null)

    /** `mon` … `sun`, as the health service stores them. */
    private fun weekday(value: String): DayOfWeek? = DayOfWeek.entries.firstOrNull { it.name.take(3).equals(value, ignoreCase = true) }

    @Serializable private data class Page(val items: List<JsonElement> = emptyList())
    @Serializable private data class PlanDayDto(val weekday: String, val workoutId: String? = null, val time: String? = null)
    @Serializable private data class ActivePlanDto(val days: List<PlanDayDto>? = null)
    @Serializable private data class PlanNextDto(val weekday: String? = null, val workoutId: String? = null, val workoutName: String? = null)
    @Serializable private data class PlanResponse(val active: ActivePlanDto? = null, val next: PlanNextDto? = null)
}
