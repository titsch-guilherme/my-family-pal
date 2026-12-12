package com.myfamilypal.feature.goals

import com.myfamilypal.feature.goals.domain.BodyAssessmentRules
import com.myfamilypal.feature.goals.domain.Sex
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertNull

/** Jackson and Pollock (3 and 7 skinfolds) and Siri, checked against values computed by hand. */
class BodyAssessmentRulesTest {
    @Test
    fun `3 skinfolds, man aged 30`() {
        val values = mapOf("skinfold-chest" to 12.0, "skinfold-abdominal" to 22.5, "skinfold-thigh" to 15.0)
        assertEquals(14.9, BodyAssessmentRules.estimate("jackson-pollock-3-male", values, Sex.Male, 30, dependent = false))
    }

    @Test
    fun `3 skinfolds, woman aged 30`() {
        val values = mapOf("skinfold-triceps" to 18.0, "skinfold-suprailiac" to 15.0, "skinfold-thigh" to 25.0)
        // sum 58: density 1.0994921 − 0.0009929·58 + 0.0000023·58² − 0.0001392·30 = 1.04547…; Siri → 23.5 %
        assertEquals(23.5, BodyAssessmentRules.estimate("jackson-pollock-3-female", values, Sex.Female, 30, dependent = false))
    }

    @Test
    fun `7 skinfolds, man aged 40`() {
        val values = listOf("chest", "midaxillary", "triceps", "subscapular", "abdominal", "suprailiac", "thigh").associate { "skinfold-$it" to 10.0 }
        // sum 70: density 1.112 − 0.00043499·70 + 0.00000055·70² − 0.00028826·40 = 1.07272…; Siri → 11.4 %
        assertEquals(11.4, BodyAssessmentRules.estimate("jackson-pollock-7", values, Sex.Male, 40, dependent = false))
    }

    @Test
    fun `no estimate for a minor, a protocol of the other sex or a missing skinfold`() {
        val values = mapOf("skinfold-chest" to 12.0, "skinfold-abdominal" to 22.5, "skinfold-thigh" to 15.0)
        assertNull(BodyAssessmentRules.estimate("jackson-pollock-3-male", values, Sex.Male, 17, dependent = false))
        assertNull(BodyAssessmentRules.estimate("jackson-pollock-3-male", values, Sex.Female, 30, dependent = false))
        assertNull(BodyAssessmentRules.estimate("jackson-pollock-3-male", values - "skinfold-thigh", Sex.Male, 30, dependent = false))
        assertNull(BodyAssessmentRules.estimate(null, values, Sex.Male, 30, dependent = false))
    }
}
