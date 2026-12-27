package com.myfamilypal.feature.home.adapters.outbound

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.common.map
import com.myfamilypal.core.contracts.AggregateVersion
import com.myfamilypal.core.contracts.ApiPaths
import com.myfamilypal.core.contracts.FamilyContracts
import com.myfamilypal.core.contracts.FamilyMemberDto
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
import com.myfamilypal.feature.home.domain.HomeHealthSummary
import com.myfamilypal.feature.home.domain.HomeNutritionSummary
import com.myfamilypal.feature.home.domain.MealSlot
import com.myfamilypal.feature.home.domain.MemberKind
import com.myfamilypal.feature.home.domain.MemberStatus
import com.myfamilypal.feature.home.domain.MenuMeal
import com.myfamilypal.feature.home.domain.PanelMember
import com.myfamilypal.feature.home.domain.SummaryPeriod
import com.myfamilypal.feature.home.domain.WeekMenu
import java.time.LocalDate
import javax.inject.Inject

/**
 * The Home over HTTP: each owning service's own query (RN-INI-RESUMO-009), the same calls as the web-app. What this run
 * wrote in another module is waited for (ADR-0078): the account and the family by their versions, the two summaries by the documents they read.
 */
class HttpHomeGateway @Inject constructor(private val api: ApiClient, private val versions: ReadYourWrites) : HomeGateway {
    private val nutrition = NutritionApi(api, versions)

    /** The version of the account the Home has already read. */
    @Volatile private var accountRead: AggregateVersion? = null

    /**
     * The account waits for the version this run wrote (ADR-0078): right after "Criar família" the read could still come
     * without the family, and the Home took the admin for a member without one (DIV-1616). The first read says whose
     * account it is; when another read (the badge of Família) waited for the version and forgot it meanwhile, that answer
     * may be from before the write, so the account is read again once per version (DIV-2051).
     */
    override suspend fun myContext(): MfpResult<HomeContext> {
        val first = api.query<MyContextDto>(FamilyContracts.getMyContextPath)
        val me = (first as? MfpResult.Success)?.value?.userId
        val written = me?.let { id -> versions.latestVersion(id)?.let { AggregateVersion(id, it) } }
        val read = if (written == null || written == accountRead) {
            first
        } else {
            versions.read(me) { minVersion -> api.query<MyContextDto>(FamilyContracts.getMyContextPath, emptyMap<String, String>().withMinVersion(minVersion)) }
                .also { if (it is MfpResult.Success) accountRead = written }
        }
        return read.map { c -> HomeContext(c.displayName, c.family?.familyId, c.family?.memberId, c.family?.role == "admin", c.family?.kind == "dependent") }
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
        versions.read(familyId) { minVersion ->
            api.query<ListPendingInvitesResponse>(FamilyContracts.listPendingInvitesPath, mapOf("familyId" to familyId).withMinVersion(minVersion))
        }.map { page ->
            page.items.filter { it.state == "expired" }.map { FailedInvite(it.inviteId, it.invitedName, it.targetMemberId) }
        }

    override suspend fun members(familyId: String): MfpResult<List<PanelMember>> {
        val members = mutableListOf<PanelMember>()
        var next: String? = null
        do {
            val page = when (val r = membersPage(familyId, next)) {
                is MfpResult.Failure -> return r
                is MfpResult.Success -> r.value
            }
            members += page.items.mapNotNull(::member)
            next = page.nextToken
        } while (next != null)
        return MfpResult.Success(members)
    }

    private suspend fun membersPage(familyId: String, next: String?): MfpResult<ListFamilyMembersResponse> =
        versions.read(familyId) { minVersion ->
            val page = mapOf("familyId" to familyId, "limit" to "100") + (next?.let { mapOf("nextToken" to it) } ?: emptyMap())
            api.query(FamilyContracts.listFamilyMembersPath, page.withMinVersion(minVersion))
        }

    /** A kind or status this version does not know is left out. */
    private fun member(m: FamilyMemberDto): PanelMember? {
        val kind = MemberKind.entries.firstOrNull { it.name.equals(m.kind, ignoreCase = true) } ?: return null
        val status = MemberStatus.entries.firstOrNull { it.name.equals(m.status, ignoreCase = true) } ?: return null
        return PanelMember(m.memberId, m.displayName, kind, status)
    }

    override suspend fun nutritionSummary(familyId: String, period: SummaryPeriod): MfpResult<HomeNutritionSummary> =
        nutrition.query<NutritionSummaryDto>(NutritionContracts.getHomeNutritionSummary, params(familyId, period)).map { it.toDomain() }

    override suspend fun healthSummary(familyId: String, period: SummaryPeriod): MfpResult<HomeHealthSummary> =
        versions.readMany({ id -> HEALTH_KINDS.any { id.startsWith("$it/") } }) { pending ->
            val written = if (pending.isEmpty()) emptyMap() else mapOf("versions" to ReadYourWrites.versionsParam(pending))
            api.query<HealthSummaryDto>(ApiPaths.query(ServiceSlug.Health, 1, "GetHomeHealthSummary"), params(familyId, period) + written)
        }.map { it.toDomain() }

    private fun params(familyId: String, period: SummaryPeriod) = mapOf("familyId" to familyId, "date" to "${period.date}", "from" to "${period.from}")

    /** INI-P-10: the assistant does not serve QRY-ListConversations yet; the step stays not done. */
    override suspend fun ownConversations(): MfpResult<Int?> = MfpResult.Success(null)

    private companion object {
        /** The documents GetHomeHealthSummary reads (`codigo/contratos/health/read-scopes.json`). */
        val HEALTH_KINDS = listOf("plan", "workout", "session", "goal", "entry", "assessment")
    }
}
