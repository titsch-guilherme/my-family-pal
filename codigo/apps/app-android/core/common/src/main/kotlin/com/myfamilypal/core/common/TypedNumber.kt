package com.myfamilypal.core.common

import java.util.Locale

/** "1.500", "12.000", "1.500,5": the point before groups of exactly three digits separates the thousands. */
private val POINT_THOUSANDS = Regex("""[1-9]\d{0,2}(\.\d{3})+(,\d*)?""")

/** The same in English: "1,500", "12,000", "1,500.5". */
private val COMMA_THOUSANDS = Regex("""[1-9]\d{0,2}(,\d{3})+(\.\d*)?""")

/**
 * A number as the person typed it, ready for `toDouble`. The thousands separator of the language goes away when exactly
 * three digits follow it ("1.500" is 1500 in Portuguese, "1,500" in English); any other comma or point is a decimal mark
 * ("1.5", "1,5", "0.500"; DEC-2011).
 */
fun typedNumber(text: String, locale: Locale = Locale.getDefault()): String {
    val typed = text.trim()
    val whole = when {
        locale.language == "pt" && POINT_THOUSANDS.matches(typed) -> typed.replace(".", "")
        locale.language == "en" && COMMA_THOUSANDS.matches(typed) -> typed.replace(",", "")
        else -> typed
    }
    return whole.replace(',', '.')
}
