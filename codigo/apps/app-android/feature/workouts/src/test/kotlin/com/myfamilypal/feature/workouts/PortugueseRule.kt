package com.myfamilypal.feature.workouts

import java.util.Locale
import org.junit.rules.ExternalResource

/**
 * Runs each test with the JVM in pt-BR, the language of the prototypes' family the scenarios name ("Pullover com
 * halter", "Remada unilateral com halter"). The exercise catalog is read in the default language
 * (`ExerciseCatalogSource.localeTag`), so without this the tests fail on a JVM in English.
 */
class PortugueseRule : ExternalResource() {
    private var before: Locale = Locale.getDefault()

    override fun before() {
        before = Locale.getDefault()
        Locale.setDefault(Locale.forLanguageTag("pt-BR"))
    }

    override fun after() = Locale.setDefault(before)
}
