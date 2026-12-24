package com.myfamilypal.feature.onboarding.domain

/** The tour opens at most once each time the app is opened (RN-ONB-MODULOS-002). */
enum class Opening { Waiting, Open, Done }

data class OpeningSituation(
    /** The Home is on screen and has answered. */
    val atHome: Boolean,
    /** Nothing else sits over the Home. */
    val free: Boolean,
    /** `null` while it is not known. */
    val workoutInProgress: Boolean?,
)

fun nextOpening(current: Opening, situation: OpeningSituation, hasPages: Boolean): Opening = when {
    current != Opening.Waiting || !situation.atHome || !situation.free || situation.workoutInProgress == null -> current
    situation.workoutInProgress || !hasPages -> Opening.Done
    else -> Opening.Open
}
