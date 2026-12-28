package com.myfamilypal.feature.menu.capturas

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.menu.domain.Coverage
import com.myfamilypal.feature.menu.domain.DayPreview
import com.myfamilypal.feature.menu.domain.Macros
import com.myfamilypal.feature.menu.domain.Meal
import com.myfamilypal.feature.menu.domain.MenuGateway
import com.myfamilypal.feature.menu.domain.MenuMeal
import com.myfamilypal.feature.menu.domain.PreviewDay
import com.myfamilypal.feature.menu.fake.FAKE_MENU_TARGETS
import kotlin.math.abs
import kotlin.math.pow
import kotlin.math.roundToInt

/**
 * The days of the step by step with the amounts of the prototype Cardapio (its `solve`), so the captures show the same
 * numbers: the servings and the share of the flexible ingredients that bring the day closest to each target.
 */
internal class PrototypeDays(private val real: MenuGateway) : MenuGateway by real {
    /** A flexible ingredient: its name, the grams in a serving and what a gram has. */
    private class Flexible(val name: String, val base: Double, val perGram: List<Double>)

    private val bread = Flexible("Pão francês", 60.0, listOf(2.7, .09, .55, .02))
    private val rice = Flexible("Arroz", 50.0, listOf(3.622, .07, .8, .005))
    private val pasta = Flexible("Macarrão", 80.0, listOf(3.6, .12, .74, .015))
    private val flexible = mapOf(
        "receita-pao-com-ovos-mexidos" to bread, "receita-sanduiche-de-homus" to bread, "receita-tofu-xadrez" to rice,
        "receita-arroz-feijao-e-ovo" to rice, "receita-frango-ao-curry-com-arroz" to rice, "receita-macarrao-com-lentilha" to pasta,
    )
    private val share = mapOf(Meal.Breakfast to .22, Meal.Lunch to .35, Meal.AfternoonSnack to .13, Meal.Dinner to .3)

    private class Solved(val cost: Double, val totals: List<Double>, val servings: List<Double>, val factor: Double)

    private fun Macros.list() = listOf(kcal, proteinG, carbsG, fatG)
    private fun Flexible.grams(factor: Double) = (base * factor / 5).roundToInt() * 5.0

    private fun solve(meals: List<MenuMeal>, target: List<Double>): Solved {
        val part = meals.sumOf { share.getValue(it.meal) }
        val goal = target.map { it * part }
        var best: Solved? = null
        fun attempt(servings: List<Double>, factor: Double) {
            val totals = goal.indices.map { n ->
                meals.indices.sumOf { i -> meals[i].perServing.list()[n] * servings[i] + (flexible[meals[i].recipeId]?.let { (it.grams(factor) - it.base) * it.perGram[n] } ?: 0.0) }
            }
            val far = totals.indices.sumOf { n -> (totals[n] / goal[n] - 1).pow(2) * (if (n == 0) 1.6 else 1.0) }
            val cost = far + .004 * (servings.sumOf { abs(it - 1) } + abs(factor - 1))
            if (best.let { it == null || cost < it.cost }) best = Solved(cost, totals, servings, factor)
        }
        fun walk(i: Int, servings: List<Double>) {
            when {
                i == meals.size -> generateSequence(.5) { it + .125 }.takeWhile { it <= 3 }.forEach { attempt(servings, it) }
                flexible[meals[i].recipeId] != null -> walk(i + 1, servings + 1.0)
                else -> listOf(.75, 1.0, 1.25, 1.5, 1.75, 2.0).forEach { walk(i + 1, servings + it) }
            }
        }
        walk(0, emptyList())
        return best!!
    }

    override suspend fun previewDay(familyId: String, input: PreviewDay): MfpResult<DayPreview> {
        val day = (real.previewDay(familyId, input) as MfpResult.Success).value
        if (day.meals.isEmpty()) return MfpResult.Success(day)
        val solved = FAKE_MENU_TARGETS.mapValues { (_, t) -> solve(day.meals, listOf(t.kcal!!, t.proteinG!!, t.carbsG!!, t.fatG!!)) }
        val part = day.meals.sumOf { share.getValue(it.meal) }
        val meals = day.meals.mapIndexed { i, m ->
            val food = flexible[m.recipeId]
            m.copy(
                servings = m.servings.map { s -> s.copy(servings = solved[s.memberId]?.servings?.get(i) ?: 1.0) },
                flexibleIngredients = m.flexibleIngredients.map { f ->
                    f.copy(name = food!!.name, members = f.members.map { a -> a.copy(amount = solved[a.memberId]?.let { food.grams(it.factor) } ?: food.base) })
                },
            )
        }
        val coverage = FAKE_MENU_TARGETS.map { (id, t) ->
            val percent = solved.getValue(id).totals.zip(listOf(t.kcal!!, t.proteinG!!, t.carbsG!!, t.fatG!!)) { total, goal -> Math.round(total / (goal * part) * 100).toDouble() }
            Coverage(id, input.date, percent[0], percent[1], percent[2], percent[3])
        }
        return MfpResult.Success(day.copy(meals = meals, coverage = coverage))
    }
}
