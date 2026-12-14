package com.myfamilypal.core.navigation

// Home shortcuts (07-inicio, atalhos, RF-INI-ATALHO-*), the same rules as the web-app (`@mfp/web-navigation`,
// shortcuts.ts). A shortcut points to a destination (`assistant`) or to a section of a destination
// (`nutrition/recipes`, `health/measurements`) and opens it as the navigation would (RN-INI-ATALHO-001). Ids are the ones
// the service stores, shared by the three apps: the destination in lower case and the section's route name.

/** Id of a destination in the member preferences (`nutrition`). */
val MfpDestination.id: String get() = name.lowercase()

/** Id of a section route (`recipes`, `measurements`). */
val MfpRoute.sectionId: String get() = this::class.simpleName.orEmpty().lowercase()

fun MfpDestination.Companion.fromId(id: String): MfpDestination? = MfpDestination.entries.firstOrNull { it.id == id }

/** The member's order as stored by the service (ids) ↔ the order as [MfpDestination.normalize] reads it (names). */
fun MfpDestination.Companion.namesFromIds(ids: List<String>?): List<String>? = ids?.mapNotNull { fromId(it)?.name }
fun MfpDestination.Companion.idsFromNames(names: List<String>?): List<String>? =
    names?.mapNotNull { n -> MfpDestination.entries.firstOrNull { it.name == n }?.id }

data class ShortcutOption(
    /** `destination` or `destination/section`. */
    val id: String,
    val destination: MfpDestination,
    val section: MfpRoute?,
) {
    /** Where the shortcut opens: the section, or the destination's root. */
    val route: MfpRoute get() = section ?: destination.root
}

object HomeShortcuts {
    /** At most four shortcuts on the Home (RN-INI-ATALHO-001). */
    const val MAX = 4

    /** What can be a shortcut, in member order: each section of a destination with sections, the destination otherwise. */
    fun options(ordered: List<MfpDestination>): List<ShortcutOption> = ordered
        .filter { it != MfpDestination.fixedFirst }
        .flatMap { d ->
            if (d.sections.isEmpty()) listOf(ShortcutOption(d.id, d, null))
            else d.sections.map { s -> ShortcutOption("${d.id}/${s.sectionId}", d, s) }
        }

    /**
     * Shortcuts to show (RN-INI-ATALHO-003, -004): `null` (never chosen) gives the destinations in "More", up to four, in
     * member order; with five destinations or fewer there is no default. A chosen list keeps its order and drops what
     * no longer exists, without warning.
     */
    fun resolve(saved: List<String>?, ordered: List<MfpDestination>, maxBar: Int = MfpDestination.MAX_BAR_ITEMS): List<ShortcutOption> {
        if (saved == null) {
            return MfpDestination.arrange(ordered, maxBar).more.map { ShortcutOption(it.id, it, null) }.take(MAX)
        }
        val byId = options(ordered).associateBy { it.id }
        return saved.distinct().mapNotNull { byId[it] }.take(MAX)
    }

    /** Toggles a shortcut in the chosen list; a fifth one is refused (the screen disables it, RF-INI-ATALHO-002). */
    fun toggle(current: List<String>, id: String): List<String> = when {
        id in current -> current - id
        current.size >= MAX -> current
        else -> current + id
    }
}

/** Home shortcuts of whoever is using the app (RN-INI-ATALHO-001, -003, -004); provided by the `:app`, empty in previews. */
val LocalHomeShortcuts = androidx.compose.runtime.compositionLocalOf<List<ShortcutOption>> { emptyList() }
