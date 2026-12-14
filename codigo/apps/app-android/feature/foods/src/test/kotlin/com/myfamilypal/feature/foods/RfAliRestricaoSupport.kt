package com.myfamilypal.feature.foods

import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.foods.domain.DietaryRestrictions
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertNull
import kotlin.test.assertTrue

internal fun FoodsScreens.clear(member: String) = apply { world.state.diary.restrictions[member] = DietaryRestrictions(null, emptyList(), emptyList()) }

internal fun FoodsScreens.storedRestrictions(member: String) = world.state.diary.restrictions.getValue(member)
