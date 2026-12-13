package com.myfamilypal.feature.foods

import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.foods.fake.FakePersona
import com.myfamilypal.feature.foods.fake.FakeTargets
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertNull
import kotlin.test.assertTrue

/** Guilherme without a target (prototype MetaNutricional, state `vazio`). */
internal fun FoodsScreens.noTarget() = apply { world.state.diary.targets["guilherme"] = FakeTargets(null, emptyList()) }

internal fun FoodsScreens.storedTargets(member: String = "guilherme") = world.state.diary.targets[member]?.targets
