package com.myfamilypal.feature.recipes.adapters.inbound

/**
 * Plural of the name of a measure in the UI language (DIV-2035), as the web's `measure-plural.ts`. The same file is in the
 * foods, recipes and menu modules, which do not depend on one another; `MeasurePluralTest` of foods checks that they are equal.
 */
internal object MeasurePlural {
    /** Names that are no nouns, or whose plural is the same word: "2 jumbo", "2 each", "2 goldfish". */
    private val invariable = Regex("(small|medium|large|custom|jumbo|mini|regular|each|shrimp)|.*fish", RegexOption.IGNORE_CASE)
    private val esInBoth = Regex(".*(pot|tom)ato", RegexOption.IGNORE_CASE)

    private fun english(name: String): String {
        val low = name.lowercase()
        return when {
            low.endsWith("s") || invariable.matches(name) -> name
            low == "goose" -> name.dropLast(4) + "eese"
            low.endsWith("leaf") || low.endsWith("loaf") || low.endsWith("half") -> name.dropLast(1) + "ves"
            listOf("ch", "sh", "x", "z").any(low::endsWith) || esInBoth.matches(name) -> "${name}es"
            Regex(".*[^aeiou]y").matches(low) -> name.dropLast(1) + "ies"
            else -> "${name}s"
        }
    }

    private fun portuguese(name: String): String {
        val low = name.lowercase()
        return when {
            low.endsWith("s") || invariable.matches(name) -> name
            low == "goose" -> english(name)
            low == "pão" -> name.dropLast(2) + "ães"
            low.endsWith("ão") && low != "grão" && low != "mão" -> name.dropLast(2) + "ões"
            low.endsWith("r") || low.endsWith("z") || esInBoth.matches(name) -> "${name}es"
            else -> "${name}s"
        }
    }

    /** Plural of a measure of the catalog of measures: "fatias", "colheres de sopa", "onças fluidas", "fluid ounces". */
    fun of(name: String, pt: Boolean): String {
        val words = name.split(' ')
        val second = words.getOrNull(1)
        return when {
            second == null -> if (pt) portuguese(name) else english(name)
            !pt -> if (name == "fluid ounce" || name == "standard serving") "${name}s" else name
            // The first word takes the plural; in "onças fluidas" the adjective agrees.
            second == "fluida" -> portuguese(words.first()) + " fluidas"
            second == "de" || second == "padrão" -> (listOf(portuguese(words.first())) + words.drop(1)).joinToString(" ")
            else -> name
        }
    }

    /**
     * Whether a free name, made up by the family or from the base catalog, is a whole word whose plural is safe to write:
     * "3 escumadeiras" (RF-ALI-DIARIO-006 C05), "2 ovos", "2 jars". An abbreviation ("un", "cda", "tbsp") or a phrase ("pote
     * da vó") stays as written, and so does, in Portuguese, a word that does not end in a vowel: most are English ("2 roll").
     * A name of three letters is a word when it reads as one: a vowel in the first two letters in Portuguese, any in English.
     */
    fun applies(name: String, pt: Boolean): Boolean {
        val low = name.lowercase()
        return if (pt) portugueseWord.matches(low) else Regex("[a-z]{3,}").matches(low) && low.any { it in "aeiou" }
    }

    private const val VOWEL = "[aeiouáéíóúâêôã]"
    private val portugueseWord = Regex("\\p{L}{3,}$VOWEL|(\\p{L}$VOWEL|$VOWEL\\p{L})$VOWEL|pé|pá|noz|colher")
}
