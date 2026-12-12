package com.myfamilypal.core.testing

import java.util.Locale

val EN_US: Locale = Locale.US
val PT_BR: Locale = Locale.forLanguageTag("pt-BR")

/** Runs [block] with the JVM default locale set to [locale] (the app reads the device language from it). */
fun <T> withLocale(locale: Locale, block: () -> T): T {
    val previous = Locale.getDefault()
    Locale.setDefault(locale)
    try {
        return block()
    } finally {
        Locale.setDefault(previous)
    }
}
