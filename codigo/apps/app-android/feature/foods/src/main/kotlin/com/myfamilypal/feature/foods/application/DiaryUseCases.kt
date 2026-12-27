package com.myfamilypal.feature.foods.application

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.foods.domain.DiaryEntry
import com.myfamilypal.feature.foods.domain.EntryKind
import com.myfamilypal.feature.foods.domain.FoodDiary
import com.myfamilypal.feature.foods.domain.FoodsClock
import com.myfamilypal.feature.foods.domain.FoodsContext
import com.myfamilypal.feature.foods.domain.FoodsGateway
import com.myfamilypal.feature.foods.domain.ItemKind
import com.myfamilypal.feature.foods.domain.LogItem
import com.myfamilypal.feature.foods.domain.LogResult
import com.myfamilypal.feature.foods.domain.Meal
import java.time.LocalDate

/**
 * Intents of the food diary (RF-ALI-DIARIO-*): the day of a member, records, copies and favorites. Whose diary the
 * user may open comes from the context (all members for an adult, only self for a dependent; DEC-101).
 */
class DiaryUseCases(val gateway: FoodsGateway, private val clock: FoodsClock) {
    fun now() = clock.now()
    fun today(): LocalDate = clock.now().toLocalDate()

    /**
     * The member asked for when the user may open their diary, else the user (as the web's `?member=`); an empty one is the
     * user too ("Registrar no diário" of a recipe). While the list of members could not be read there is no telling, and
     * the user's own data never stands in for another member's (DIV-2123).
     */
    fun memberOf(context: FoodsContext, asked: String?): MfpResult<String> {
        if (asked.isNullOrEmpty() || asked == context.memberId) return MfpResult.Success(context.memberId)
        context.membersError?.let { return MfpResult.Failure(it) }
        return MfpResult.Success(if (context.members.any { it.memberId == asked }) asked else context.memberId)
    }

    /**
     * The adult asked for someone who is not in the family anymore, and [memberOf] answered the user (DIV-2148). A dependent only
     * ever has the own data, whoever is asked for.
     */
    fun left(context: FoodsContext, asked: String?, member: String) = context.canEdit && !asked.isNullOrEmpty() && asked != member

    /** Records go up to tomorrow (the service refuses later days, `future-date`). */
    fun canLog(date: LocalDate) = date <= today()

    suspend fun day(context: FoodsContext, memberId: String, date: LocalDate): MfpResult<FoodDiary> = gateway.getFoodDiary(context.familyId, memberId, date)
    suspend fun favorites(context: FoodsContext, memberId: String) = gateway.listRecentAndFavoriteItems(context.familyId, memberId)
    suspend fun log(context: FoodsContext, memberId: String, date: LocalDate, meal: Meal, items: List<LogItem>) = gateway.logFood(context.familyId, memberId, date, meal, items)
    suspend fun logPlanned(context: FoodsContext, memberId: String, date: LocalDate, meal: Meal, servings: Double?, replacement: LogItem?) =
        gateway.logPlannedMeal(context.familyId, memberId, date, meal, servings, replacement)
    suspend fun update(context: FoodsContext, entryId: String, meal: Meal?, measureId: String?, quantity: Double?) = gateway.updateDiaryEntry(context.familyId, entryId, meal, measureId, quantity)
    suspend fun remove(context: FoodsContext, entryId: String) = gateway.deleteDiaryEntry(context.familyId, entryId)
    suspend fun copy(context: FoodsContext, memberId: String, fromDate: LocalDate, fromMeal: Meal, toDate: LocalDate, toMeal: Meal): MfpResult<LogResult> =
        gateway.copyDiaryMeal(context.familyId, memberId, fromDate, fromMeal, toDate, toMeal)

    suspend fun setFavorite(context: FoodsContext, memberId: String, entry: DiaryEntry, favorite: Boolean): MfpResult<Unit> =
        gateway.setFavoriteItem(context.familyId, memberId, if (entry.kind == EntryKind.Food) ItemKind.Food else ItemKind.Recipe, entry.sourceId.orEmpty(), favorite)

    companion object {
        /** The entry as RF-ALI-DIARIO-008 "Desfazer" logs it again (values recomputed from the source, DEC-102). */
        fun relogItem(e: DiaryEntry): LogItem? = when {
            e.kind == EntryKind.Quick -> LogItem.Quick(e.values, e.name)
            e.sourceId == null -> null
            e.kind == EntryKind.Food -> LogItem.Food(e.sourceId, e.measureId, e.quantity)
            else -> LogItem.Recipe(e.sourceId, e.quantity ?: 1.0)
        }
    }
}
