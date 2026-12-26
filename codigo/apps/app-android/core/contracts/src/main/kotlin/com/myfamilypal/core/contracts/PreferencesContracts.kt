package com.myfamilypal.core.contracts

import kotlinx.serialization.Serializable
import kotlinx.serialization.json.JsonElement

// Member preferences of servico-identidade-familia (`codigo/contratos/family`, QRY-GetMyPreferences and
// CMD-UpdateMyPreferences v1, ADR-0070). `value` is a JsonElement so that `null` (default order, shortcuts never
// chosen) is sent as an explicit null: the API client leaves out null Kotlin properties.

@Serializable data class TimedValueDto(val value: JsonElement, val updatedAt: String)

@Serializable data class DismissedNoticeDto(val key: String, val dismissedAt: String)

@Serializable
data class MyPreferencesDto(
    val navigationOrder: TimedValueDto? = null,
    val homeShortcuts: TimedValueDto? = null,
    val firstStepsDismissed: TimedValueDto? = null,
    val language: TimedValueDto? = null,
    val units: TimedValueDto? = null,
    val restSound: TimedValueDto? = null,
    val homeBestStreak: TimedValueDto? = null,
    val dismissedNotices: List<DismissedNoticeDto> = emptyList(),
)

@Serializable data class NoticeChangeDto(val key: String, val dismissed: Boolean, val updatedAt: String)

@Serializable
data class UpdateMyPreferencesBody(
    val navigationOrder: TimedValueDto? = null,
    val homeShortcuts: TimedValueDto? = null,
    val firstStepsDismissed: TimedValueDto? = null,
    val language: TimedValueDto? = null,
    val units: TimedValueDto? = null,
    val restSound: TimedValueDto? = null,
    val homeBestStreak: TimedValueDto? = null,
    val notices: List<NoticeChangeDto>? = null,
)

object PreferencesContracts {
    val getMyPreferencesPath = ApiPaths.query(ServiceSlug.Family, 1, "GetMyPreferences")
    val updateMyPreferences = ApiPaths.command(ServiceSlug.Family, 1, "UpdateMyPreferences")
}
