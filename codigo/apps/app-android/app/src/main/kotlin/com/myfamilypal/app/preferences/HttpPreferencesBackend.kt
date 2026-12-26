package com.myfamilypal.app.preferences

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.contracts.CommandAck
import com.myfamilypal.core.contracts.MyPreferencesDto
import com.myfamilypal.core.contracts.NoticeChangeDto
import com.myfamilypal.core.contracts.PreferencesContracts
import com.myfamilypal.core.contracts.TimedValueDto
import com.myfamilypal.core.contracts.UpdateMyPreferencesBody
import com.myfamilypal.core.navigation.AppLanguage
import com.myfamilypal.core.navigation.DismissedNotice
import com.myfamilypal.core.navigation.MemberPreferences
import com.myfamilypal.core.navigation.PreferencesBackend
import com.myfamilypal.core.navigation.PreferencesUpdate
import com.myfamilypal.core.navigation.RestSound
import com.myfamilypal.core.navigation.Timed
import com.myfamilypal.core.navigation.UnitChoice
import com.myfamilypal.core.networking.ApiClient
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonNull
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.booleanOrNull
import kotlinx.serialization.json.contentOrNull
import kotlinx.serialization.json.intOrNull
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
            language = update.language?.let { TimedValueDto(it.value?.let { l -> JsonPrimitive(l.tag) } ?: JsonNull, it.updatedAt) },
            units = update.units?.let { TimedValueDto(it.value?.let { u -> json.encodeToJsonElement(UnitChoice.serializer(), u) } ?: JsonNull, it.updatedAt) },
            restSound = update.restSound?.let { TimedValueDto(it.value?.let { s -> JsonPrimitive(s.wire) } ?: JsonNull, it.updatedAt) },
            homeBestStreak = update.homeBestStreak?.let { TimedValueDto(JsonPrimitive(it.value), it.updatedAt) },
            notices = update.notices.takeIf { it.isNotEmpty() }?.map { NoticeChangeDto(it.key, it.dismissed, it.updatedAt) },
        )
        val r = api.command<UpdateMyPreferencesBody, CommandAck>(PreferencesContracts.updateMyPreferences, body)
        if (r is MfpResult.Failure) error("UpdateMyPreferences: ${r.error}")
    }
}

private val json = Json { ignoreUnknownKeys = true }

private fun List<String>?.toJson(): JsonElement = this?.let { list -> JsonArray(list.map(::JsonPrimitive)) } ?: JsonNull

private fun JsonElement.toList(): List<String>? = (this as? JsonArray)?.mapNotNull { it.jsonPrimitive.contentOrNull }

internal fun MyPreferencesDto.toDomain() = MemberPreferences(
    navigationOrder = navigationOrder?.let { Timed(it.value.toList(), it.updatedAt) },
    homeShortcuts = homeShortcuts?.let { Timed(it.value.toList(), it.updatedAt) },
    firstStepsDismissed = firstStepsDismissed?.let { Timed((it.value as? JsonPrimitive)?.booleanOrNull ?: false, it.updatedAt) },
    language = language?.let { Timed(AppLanguage.of((it.value as? JsonPrimitive)?.contentOrNull), it.updatedAt) },
    // An unknown unit (a newer app wrote it) reads as "default of the language", never as a crash.
    units = units?.let { t -> Timed((t.value as? JsonObject)?.let { runCatching { json.decodeFromJsonElement(UnitChoice.serializer(), it) }.getOrNull() }, t.updatedAt) },
    // An unknown sound (a newer app wrote it) reads as Classic, the default.
    restSound = restSound?.let { Timed(RestSound.of((it.value as? JsonPrimitive)?.contentOrNull), it.updatedAt) },
    homeBestStreak = homeBestStreak?.let { t -> (t.value as? JsonPrimitive)?.intOrNull?.let { Timed(it, t.updatedAt) } },
    dismissedNotices = dismissedNotices.map { DismissedNotice(it.key, it.dismissedAt) },
)

