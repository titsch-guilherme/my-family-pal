package com.myfamilypal.core.common.nutrition

import java.util.Locale

// Names of the nutrition reference catalogs (01-requisitos-funcionais/_artefatos), in pt-BR and en-US. The lists are
// generated in NutritionNames.kt; these types pick the name in the language of the device (RNF-I18N-001).

private fun portuguese(locale: Locale = Locale.getDefault()) = locale.language == "pt"

data class NutritionName(val id: String, val ptBr: String, val enUs: String) {
    fun name(locale: Locale = Locale.getDefault()): String = if (portuguese(locale)) ptBr else enUs
}

data class NutrientName(val id: String, val unit: String, val parent: String?, val ptBr: String, val enUs: String) {
    fun name(locale: Locale = Locale.getDefault()): String = if (portuguese(locale)) ptBr else enUs
}

data class UniversalMeasure(val id: String, val volume: Boolean, val baseAmount: Double, val ptBr: String, val enUs: String) {
    fun name(locale: Locale = Locale.getDefault()): String = if (portuguese(locale)) ptBr else enUs
}

data class RestrictionName(val id: String, val kind: String, val allergens: List<String>, val ptBr: String, val enUs: String) {
    fun name(locale: Locale = Locale.getDefault()): String = if (portuguese(locale)) ptBr else enUs
}

/** A weight goal (RF-ALI-MACRO-010): its paces in % of the body weight a week and the split of the suggested target. */
data class WeightGoalName(
    val id: String,
    val paces: List<Double>,
    val recommendedPace: Double?,
    val carbs: Int,
    val protein: Int,
    val fat: Int,
    val ptBr: String,
    val enUs: String,
    val descriptionPtBr: String,
    val descriptionEnUs: String,
) {
    fun name(locale: Locale = Locale.getDefault()): String = if (portuguese(locale)) ptBr else enUs
    fun description(locale: Locale = Locale.getDefault()): String = if (portuguese(locale)) descriptionPtBr else descriptionEnUs
}

data class ActivityLevelName(val id: String, val factor: Double, val ptBr: String, val enUs: String) {
    fun name(locale: Locale = Locale.getDefault()): String = if (portuguese(locale)) ptBr else enUs
}

/** Name of [id] in a list, or the id itself when the catalog does not know it. */
fun List<NutritionName>.nameOf(id: String?, locale: Locale = Locale.getDefault()): String = firstOrNull { it.id == id }?.name(locale) ?: id.orEmpty()
