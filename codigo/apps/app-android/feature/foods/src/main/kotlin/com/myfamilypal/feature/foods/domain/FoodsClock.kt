package com.myfamilypal.feature.foods.domain

import java.time.LocalDateTime

/**
 * "Now" of the diary: the day it opens on and the meal of the hour (RN-ALI-DIARIO-002). The mock variant fixes the
 * prototypes' 12 Dec 2026, 16:10; dev and prod use the device clock.
 */
fun interface FoodsClock {
    fun now(): LocalDateTime
}
