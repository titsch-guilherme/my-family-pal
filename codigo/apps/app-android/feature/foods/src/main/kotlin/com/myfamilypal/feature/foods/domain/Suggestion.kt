package com.myfamilypal.feature.foods.domain

import com.myfamilypal.core.common.nutrition.NutritionNames
import java.time.LocalDate

// The suggested target (RF-ALI-MACRO-010): what the screen asks, what the service answers and what "Usar esta meta"
// writes in the health area. The account is the service's (QRY-CalculateSuggestedMacroTargets), never the app's.

/** [catalogId]: the goal in ART-OBJETIVOS-NUTRICIONAIS, with its name, paces and split. */
enum class WeightGoal(val wire: String, private val catalogId: String) {
    Lose("lose", "lose-weight"),
    Maintain("maintain", "maintain-weight"),
    Gain("gain", "gain-weight"),
    ;

    val catalog get() = NutritionNames.weightGoals.first { it.id == catalogId }

    /** The goal's split of the calories (RN-ALI-MACRO-012). */
    val split get() = catalog.let { PercentSplit(it.carbs, it.protein, it.fat) }
}

enum class Sex(val wire: String) { Female("female"), Male("male") }

enum class ProfileField(val wire: String) { Weight("weight"), Height("height"), Sex("sex"), BirthDate("birthDate") }

/** RN-ALI-MACRO-014: losing asks for a target below the current weight; gaining, above. */
enum class SuggestionProblem(val wire: String) { TargetNotBelow("target-not-below-current"), TargetNotAbove("target-not-above-current") }

/**
 * What the calculation takes. Weights in kg and height in cm. [activityLevel] is the catalog's id (`very-active`), as in
 * the health profile. What the health area already has stays null: the service reads it there (DEC-744).
 */
data class SuggestionParams(
    val goal: WeightGoal,
    val activityLevel: String,
    val pacePercentPerWeek: Double? = null,
    val restingKcal: Int? = null,
    val weightKg: Double? = null,
    val targetWeightKg: Double? = null,
    val heightCm: Double? = null,
    val sex: Sex? = null,
    val birthDate: LocalDate? = null,
)

/** What the health area already knows of the member, so the screen asks only the rest (C03). */
data class SuggestionPrefill(
    val goal: WeightGoal? = null,
    val currentWeightKg: Double? = null,
    val targetWeightKg: Double? = null,
    val hasWeightGoal: Boolean = false,
    val activityLevel: String? = null,
    val restingKcal: Int? = null,
)

data class SuggestionExplanation(val bmrKcal: Int, val factor: Double, val adjustmentKcal: Int, val floorApplied: Boolean, val maintenanceKcal: Int)

data class Suggestion(
    val prefill: SuggestionPrefill,
    val suggested: Targets? = null,
    val explanation: SuggestionExplanation? = null,
    val missingProfile: List<ProfileField> = emptyList(),
    val problem: SuggestionProblem? = null,
)

data class NewWeightGoal(val initialKg: Double, val targetKg: Double, val title: String)

data class ProfileWrites(val heightCm: Double? = null, val sex: Sex? = null, val birthDate: LocalDate? = null, val activityLevel: String? = null, val restingKcal: Int? = null) {
    val isEmpty get() = this == ProfileWrites()
}

/** Only what was missing in the health area (RN-ALI-MACRO-014, -015); a new weight goal already carries the weight. */
data class SuggestionHealthWrites(val profile: ProfileWrites = ProfileWrites(), val weightGoal: NewWeightGoal? = null, val weightKg: Double? = null) {
    val isEmpty get() = this == SuggestionHealthWrites()
}
