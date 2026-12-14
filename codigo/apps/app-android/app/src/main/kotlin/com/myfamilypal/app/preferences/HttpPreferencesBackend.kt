package com.myfamilypal.app.preferences

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.contracts.CommandAck
import com.myfamilypal.core.contracts.MyPreferencesDto
import com.myfamilypal.core.contracts.NoticeChangeDto
import com.myfamilypal.core.contracts.PreferencesContracts
import com.myfamilypal.core.contracts.TimedValueDto
import com.myfamilypal.core.contracts.UpdateMyPreferencesBody
import com.myfamilypal.core.navigation.DismissedNotice
import com.myfamilypal.core.navigation.MemberPreferences
import com.myfamilypal.core.navigation.PreferencesBackend
import com.myfamilypal.core.navigation.PreferencesUpdate
import com.myfamilypal.core.navigation.Timed
import com.myfamilypal.core.networking.ApiClient
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonNull
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.booleanOrNull
import kotlinx.serialization.json.contentOrNull
import kotlinx.serialization.json.jsonPrimitive
import javax.inject.Inject

/** The member's preferences in servico-identidade-familia (QRY-GetMyPreferences, CMD-UpdateMyPreferences; ADR-0070). */
class HttpPreferencesBackend @Inject constructor(private val api: ApiClient) : PreferencesBackend {
    override suspend fun load(): MemberPreferences =
        when (val r = api.query<MyPreferencesDto>(PreferencesContracts.getMyPreferencesPath)) {
            is MfpResult.Success -> r.value.toDomain()
            is MfpResult.Failure -> error("GetMyPreferences: ${r.error}")
        }

    override suspend fun save(update: PreferencesUpdate) {
        val body = UpdateMyPreferencesBody(
            navigationOrder = update.navigationOrder?.let { TimedValueDto(it.value.toJson(), it.updatedAt) },
            homeShortcuts = update.homeShortcuts?.let { TimedValueDto(it.value.toJson(), it.updatedAt) },
            firstStepsDismissed = update.firstStepsDismissed?.let { TimedValueDto(JsonPrimitive(it.value), it.updatedAt) },
            notices = update.notices.takeIf { it.isNotEmpty() }?.map { NoticeChangeDto(it.key, it.dismissed, it.updatedAt) },
        )
        val r = api.command<UpdateMyPreferencesBody, CommandAck>(PreferencesContracts.updateMyPreferences, body)
        if (r is MfpResult.Failure) error("UpdateMyPreferences: ${r.error}")
    }
}

private fun List<String>?.toJson(): JsonElement = this?.let { list -> JsonArray(list.map(::JsonPrimitive)) } ?: JsonNull

private fun JsonElement.toList(): List<String>? = (this as? JsonArray)?.mapNotNull { it.jsonPrimitive.contentOrNull }

internal fun MyPreferencesDto.toDomain() = MemberPreferences(
    navigationOrder = navigationOrder?.let { Timed(it.value.toList(), it.updatedAt) },
    homeShortcuts = homeShortcuts?.let { Timed(it.value.toList(), it.updatedAt) },
    firstStepsDismissed = firstStepsDismissed?.let { Timed((it.value as? JsonPrimitive)?.booleanOrNull ?: false, it.updatedAt) },
    dismissedNotices = dismissedNotices.map { DismissedNotice(it.key, it.dismissedAt) },
)

