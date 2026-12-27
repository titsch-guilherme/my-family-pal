package com.myfamilypal.feature.foods.domain

/** Whether this device already showed the health notice of "Dieta e alergias" (RN-ALI-RESTRICAO-007). */
fun interface HealthNoticeSeen {
    /** True the first time; from then on the notice counts as seen. */
    suspend fun firstOpening(): Boolean
}
