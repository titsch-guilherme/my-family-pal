package com.myfamilypal.feature.goals.domain

import java.math.BigDecimal
import java.math.RoundingMode
import java.time.LocalDate
import java.time.Period

/** Body assessment (RN-SAU-PROGRESSO-009) and the estimated body fat (RN-SAU-PROGRESSO-010, SAU-P-25). */
object BodyAssessmentRules {
    const val ADULT_AGE = 18
    const val BODY_FAT_MEASURE = "body-fat-percentage"
    val SKINFOLD_RANGE = 2.0..80.0
    val CIRCUMFERENCE_RANGE = 10.0..250.0

    /** Valid range of a catalog measure in an assessment, or null when the catalog sets none. */
    fun range(measure: Measure): ClosedFloatingPointRange<Double>? = when (measure.group) {
        MeasureGroup.Skinfold -> SKINFOLD_RANGE
        MeasureGroup.Circumference -> CIRCUMFERENCE_RANGE
        else -> null
    }

    /** Skinfolds have one decimal; other measures follow the general rule (two decimals). */
    fun isValid(measure: Measure, value: Double): Boolean {
        if (value <= 0) return false
        val range = range(measure)
        if (range != null && value !in range) return false
        val decimals = if (measure.group == MeasureGroup.Skinfold) 1 else 2
        return BigDecimal.valueOf(value).setScale(decimals, RoundingMode.HALF_UP).toDouble() == value
    }

    /** 3 skinfolds for the given sex (men: chest, abdominal, thigh; women: triceps, suprailiac, thigh). */
    fun skinfold3(sex: Sex): Protocol = MeasureCatalog.protocol(if (sex == Sex.Male) "jackson-pollock-3-male" else "jackson-pollock-3-female")!!

    val skinfold7: Protocol get() = MeasureCatalog.protocol("jackson-pollock-7")!!
    val circumferences: Protocol get() = MeasureCatalog.protocol("circumferences-full")!!

    fun isSkinfoldProtocol(protocolId: String?): Boolean = protocolId != null && protocolId.startsWith("jackson-pollock")

    /** Measures of the protocol left blank: all are required in a protocol, at least one in a free assessment. */
    fun missing(protocolId: String?, values: Map<String, Double>): List<String> =
        MeasureCatalog.protocol(protocolId ?: return emptyList())?.measureIds?.filter { it !in values } ?: emptyList()

    fun ageOn(birthDate: LocalDate, date: LocalDate): Int = Period.between(birthDate, date).years

    fun isAdult(age: Int): Boolean = age >= ADULT_AGE

    /**
     * Problem with a date of birth checked before the estimate, or null when it is fine: in the future, or under 18 on
     * the assessment date (the equations are for adults, B10).
     */
    fun birthDateError(birthDate: LocalDate, assessmentDate: LocalDate, today: LocalDate): String? = when {
        birthDate.isAfter(today) -> HealthErrors.FUTURE_DATE
        !isAdult(ageOn(birthDate, assessmentDate)) -> HealthErrors.ESTIMATE_ADULT_ONLY
        else -> null
    }

    /**
     * Body density by Jackson and Pollock: 3 skinfolds (men: chest, abdominal, thigh; women: triceps, suprailiac,
     * thigh) or 7 skinfolds, by sex, with the sum of the skinfolds in mm and the age in years.
     */
    fun density(protocolId: String, sex: Sex, sum: Double, age: Int): Double = when {
        protocolId.startsWith("jackson-pollock-3") && sex == Sex.Male -> 1.10938 - 0.0008267 * sum + 0.0000016 * sum * sum - 0.0002574 * age
        protocolId.startsWith("jackson-pollock-3") -> 1.0994921 - 0.0009929 * sum + 0.0000023 * sum * sum - 0.0001392 * age
        sex == Sex.Male -> 1.112 - 0.00043499 * sum + 0.00000055 * sum * sum - 0.00028826 * age
        else -> 1.097 - 0.00046971 * sum + 0.00000056 * sum * sum - 0.00012828 * age
    }

    /** Siri: % fat = 495 ÷ density − 450, rounded to 0.1 %. */
    fun siri(density: Double): Double = BigDecimal.valueOf(495.0 / density - 450.0).setScale(1, RoundingMode.HALF_UP).toDouble()

    /**
     * The estimate of an adult's skinfold assessment, or null when it does not apply: not a skinfold protocol, a
     * dependent or a minor (the equations are for adults), or sex or age unknown (RF-SAU-PROGRESSO-008).
     */
    fun estimate(protocolId: String?, values: Map<String, Double>, sex: Sex?, age: Int?, dependent: Boolean): Double? {
        if (!isSkinfoldProtocol(protocolId) || dependent || sex == null || age == null || !isAdult(age)) return null
        val protocol = MeasureCatalog.protocol(protocolId!!) ?: return null
        if (protocol.sex != null && protocol.sex != sex) return null
        if (protocol.measureIds.any { it !in values }) return null
        val sum = protocol.measureIds.sumOf { values.getValue(it) }
        return siri(density(protocol.id, sex, sum, age))
    }
}
