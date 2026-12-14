package com.myfamilypal.feature.foods

import com.myfamilypal.feature.foods.domain.EntryKind
import com.myfamilypal.feature.foods.domain.Meal
import java.time.LocalDateTime
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue

/** "Adicionar alimento": the entries logged by the screen, newest last. */
internal fun FoodsScreens.logged(member: String = "guilherme") = world.state.diary.entries.filter { it.memberId == member }.map { it.entry }

internal val FoodsScreens.before get() = world.state.diary.entries.size

/** Searches [text] and opens "Quanto?" of [name]. */
internal fun FoodsScreens.openFood(text: String, name: String) {
    type("Buscar alimento ou receita", text)
    click(name)
    exists("Quanto?")
}
