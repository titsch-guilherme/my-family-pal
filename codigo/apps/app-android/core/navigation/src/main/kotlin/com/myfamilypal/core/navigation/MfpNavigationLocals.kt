package com.myfamilypal.core.navigation

import androidx.compose.foundation.ScrollState
import androidx.compose.foundation.rememberScrollState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.runtime.staticCompositionLocalOf
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update

/** Sections of the current destination for the selector at the top of the root screen (RN-APP-NAV-008): labels in the UI language. */
data class DestinationSections(
    /** Accessible name of the selector ("Seções de saúde"). */
    val label: String,
    val items: List<Item>,
) {
    data class Item(val label: String, val route: MfpRoute, val selected: Boolean)
}

/** Provided by `:app` around the screens; `null` outside a destination with sections (and in previews). */
val LocalDestinationSections = compositionLocalOf<DestinationSections?> { null }

/**
 * Increases when the member taps the current destination already on the root screen (APP-P-01): the screen scrolls to
 * the top. It is the count of the destination on screen (`MfpNavState.reselectionsOf`). Screens read it through
 * [rememberDestinationScrollState] or [ScrollToTopOnReselect], which act only on a new tap, never on the count found
 * when the screen is drawn (that would undo the scroll kept for the destination, RN-APP-NAV-004).
 */
val LocalDestinationReselections = compositionLocalOf { 0 }

/** Runs [scrollToTop] each time the member taps the current destination while this screen is its root (RN-APP-NAV-005). */
@Composable
fun ScrollToTopOnReselect(scrollToTop: suspend () -> Unit) {
    val count = LocalDestinationReselections.current
    var seen by rememberSaveable { mutableIntStateOf(count) }
    LaunchedEffect(count) {
        if (count != seen) {
            seen = count
            scrollToTop()
        }
    }
}

/** `rememberScrollState()` of a screen body that goes back to the top when its destination is tapped again (CMP-008 of cr01). */
@Composable
fun rememberDestinationScrollState(): ScrollState {
    val state = rememberScrollState()
    ScrollToTopOnReselect { state.animateScrollTo(0) }
    return state
}

/** Attention badge on a destination (RF-APP-NAV-006): number of items that failed and need action + screen reader text. */
data class DestinationBadge(val count: Int, val label: String)

/**
 * Badges published by the owning modules and read by `:app` (RN-APP-NAV-007). The text says what failed, never whose.
 * `null` clears it (resolved).
 */
object MfpDestinationBadges {
    private val state = MutableStateFlow<Map<MfpDestination, DestinationBadge>>(emptyMap())
    val badges: StateFlow<Map<MfpDestination, DestinationBadge>> = state.asStateFlow()

    fun publish(destination: MfpDestination, badge: DestinationBadge?) {
        state.update { if (badge == null || badge.count <= 0) it - destination else it + (destination to badge) }
    }
}

/**
 * Whether the Home on screen has answered: it knows the family, or knows that the reading failed. Published by the home
 * module and read by `:app`, which only then may put something over it (RN-ONB-MODULOS-001).
 */
object MfpHomeAnswer {
    private val state = MutableStateFlow(false)
    val answered: StateFlow<Boolean> = state.asStateFlow()

    fun publish(answered: Boolean) {
        state.value = answered
    }
}

/**
 * Member whose data the sections of a destination show (RN-APP-NAV-008): chosen in one section, it follows the person
 * to the other sections (Treinos · Objetivos · Medidas). `null` is the signed-in member. `:app` clears it when the
 * session ends, so the next account on the device starts on its own data.
 */
object MfpDestinationMember {
    private val state = MutableStateFlow<String?>(null)
    val selected: StateFlow<String?> = state.asStateFlow()

    fun select(memberId: String?) {
        state.value = memberId
    }
}

/** Destination order chosen by the member (RF-APP-NAV-010), stored by `:app`. */
interface NavigationOrderStore {
    val order: StateFlow<List<String>?>
    suspend fun save(order: List<String>?)
}

/**
 * The order belongs to each member (RN-APP-NAV-013): while it stays only on the device (without the member preferences endpoint),
 * an ended session clears the order, so whoever signs in later on the same device does not inherit another member's (DEC-034).
 */
suspend fun NavigationOrderStore.onSessionChange(signedIn: Boolean) {
    if (!signedIn && order.value != null) save(null)
}

val LocalNavigationOrderStore = staticCompositionLocalOf<NavigationOrderStore?> { null }
