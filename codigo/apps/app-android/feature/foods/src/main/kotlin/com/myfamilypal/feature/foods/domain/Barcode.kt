package com.myfamilypal.feature.foods.domain

/** QRY-LookupFoodByBarcode: the food with the code (family first, then base), or whether the user may register it. */
data class BarcodeLookup(val foodId: String?, val canCreate: Boolean)

/** Formats the camera reads (ADR-0048 item 1). */
enum class BarcodeFormat { Ean13, Ean8, UpcA, UpcE }

/**
 * Codes of the barcode reader (RF-ALI-DIARIO-004, RF-ALI-ALIMENTO-002; RN-ALI-ALIMENTO-006; ADR-0048 item 6).
 * A typed code follows the same rule as the form, the web and the service (8 to 14 digits). A code read by the camera
 * also has its check digit confirmed and UPC (A and E) becomes EAN-13 before the search.
 */
object Barcodes {
    private val DIGITS = Regex("^[0-9]{8,14}$")

    /** The typed code without spaces, or null when it has letters or is not 8 to 14 digits (RF-ALI-ALIMENTO-002 C04). */
    fun typed(raw: String): String? = raw.filterNot { it.isWhitespace() }.takeIf { DIGITS.matches(it) }

    /** The code to search for a camera read, or null when the read is not a valid code (wrong check digit, misread). */
    fun scanned(raw: String, format: BarcodeFormat): String? {
        val code = raw.trim()
        if (!code.all(Char::isDigit)) return null
        return when (format) {
            BarcodeFormat.Ean13 -> code.takeIf { it.length == 13 && checkDigitOk(it) }
            BarcodeFormat.Ean8 -> code.takeIf { it.length == 8 && checkDigitOk(it) }
            BarcodeFormat.UpcA -> code.takeIf { it.length == 12 && checkDigitOk(it) }?.let { "0$it" }
            BarcodeFormat.UpcE -> expandUpcE(code)?.takeIf(::checkDigitOk)?.let { "0$it" }
        }
    }

    /** GS1 check digit: weights 3 and 1 from the right, without the last digit. */
    fun checkDigitOk(code: String): Boolean {
        if (code.length < 8 || !code.all(Char::isDigit)) return false
        val body = code.dropLast(1)
        val sum = body.reversed().mapIndexed { i, c -> (c - '0') * if (i % 2 == 0) 3 else 1 }.sum()
        return (10 - sum % 10) % 10 == code.last() - '0'
    }

    /** UPC-E (8 digits: number system, 6 digits, check digit) to UPC-A (12 digits). */
    fun expandUpcE(code: String): String? {
        val c = code
        if (c.length != 8 || !c.all(Char::isDigit) || c[0] !in "01") return null
        val d = c.substring(1, 7)
        val body = when (d[5]) {
            '0', '1', '2' -> "${d[0]}${d[1]}${d[5]}0000${d[2]}${d[3]}${d[4]}"
            '3' -> "${d[0]}${d[1]}${d[2]}00000${d[3]}${d[4]}"
            '4' -> "${d[0]}${d[1]}${d[2]}${d[3]}00000${d[4]}"
            else -> "${d[0]}${d[1]}${d[2]}${d[3]}${d[4]}0000${d[5]}"
        }
        return "${c[0]}$body${c[7]}"
    }
}
