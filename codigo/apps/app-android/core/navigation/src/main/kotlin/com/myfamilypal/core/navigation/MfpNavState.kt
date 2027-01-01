package com.myfamilypal.core.navigation

import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.runtime.snapshots.SnapshotStateList
import androidx.compose.runtime.saveable.Saver
import androidx.navigation3.runtime.NavKey
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json

/**
 * Main navigation stacks (RF-APP-NAV-003, -005, -007, -009): one stack per destination, to come back to a destination
 * and find it as it was left (RN-APP-NAV-004), and an entry stack (intro, terms, create family, invite) on
 * top, without the app navigation (RN-APP-NAV-006 a).
 *
 * - Changing section pushes onto the destination; a section already in the stack moves to the top (unique key per screen).
 * - Back: pops within the destination; on the root screen (first section opened) of a destination that is not Home, goes to
 *   Home; on Home, [back] returns `false` and the app closes (RN-APP-NAV-011, APP-P-02).
 * - Tapping the current destination goes to the root; already at the root, [reselections] increases so the screen scrolls to the top (APP-P-01).
 *
 * [backStack] is what `NavDisplay` shows: the stacks of the other destinations stay below (so the saved state of
 * each screen, scroll and drafts, survives), then Home's, the current destination's and, on top, the entry one.
 */
class MfpNavState(start: MfpRoute) {
    private val stacks: Map<MfpDestination, SnapshotStateList<NavKey>> = MfpDestination.entries.associateWith { mutableStateListOf() }
    private val entry: SnapshotStateList<NavKey> = mutableStateListOf()

    var current: MfpDestination by mutableStateOf(MfpDestination.Home)
        private set

    /** Increases when the member taps the current destination already at the root (the screen scrolls to the top). */
    var reselections: Int by mutableIntStateOf(0)
        private set

    /**
     * The same count, per destination: what a root screen of [destination] reads (`LocalDestinationReselections`). A
     * screen only ever sees its own destination's count, so a tap on another destination never scrolls it when it comes
     * back (CMP-008 of cr01).
     */
    private val reselectionsBy = androidx.compose.runtime.mutableStateMapOf<MfpDestination, Int>()

    fun reselectionsOf(destination: MfpDestination): Int = reselectionsBy[destination] ?: 0

    init {
        navigate(start)
    }

    val top: NavKey? get() = entry.lastOrNull() ?: stacks.getValue(current).lastOrNull()

    /** Entry flow in the foreground: without app navigation. */
    val inEntryFlow: Boolean get() = entry.isNotEmpty() || stacks.values.all { it.isEmpty() }

    val backStack: List<NavKey>
        get() {
            val others = MfpDestination.entries.filter { it != current && it != MfpDestination.Home }.flatMap { stacks.getValue(it) }
            val home = if (current == MfpDestination.Home) emptyList() else stacks.getValue(MfpDestination.Home)
            return others + home + stacks.getValue(current) + entry
        }

    /** RN-APP-NAV-006: navigation outside the entry flows; the bar only on root screens and with the keyboard closed. */
    fun showsTabBar(imeVisible: Boolean): Boolean = !inEntryFlow && MfpDestination.isRoot(top) && !imeVisible

    /** Stack of a destination (tests and resumption). */
    fun stackOf(destination: MfpDestination): List<NavKey> = stacks.getValue(destination)

    fun navigate(route: MfpRoute) {
        if (MfpRoute.isBare(route)) {
            entry.remove(route)
            entry.add(route)
            return
        }
        val destination = MfpDestination.of(route) ?: return
        entry.clear()
        current = destination
        val stack = stacks.getValue(destination)
        val section = MfpDestination.sectionOf(route)
        if (stack.isEmpty() && route != destination.root && section !in destination.sections) stack.add(destination.root)
        if (section in destination.sections || route == destination.root) {
            // Section or root: moves to the top if already in the stack (back goes to the previous section, RN-APP-NAV-008).
            stack.removeAll { MfpDestination.sectionOf(it) == section }
            stack.add(route)
        } else if (stack.lastOrNull() != route) {
            // Going on with the workout in progress: the execution or the summary left open below shows the same session,
            // and two of them at once would each write its own version of it (RF-SAU-EXECUCAO-015). The Home asks for it by
            // its workout, which opens the session in progress all the same (DIV-2179).
            if (route is MfpRoute.WorkoutSession && route.exercise == null && !route.free) {
                stack.removeAll { it is MfpRoute.WorkoutSession || it is MfpRoute.WorkoutSummary }
            }
            stack.remove(route)
            stack.add(route)
        }
        if (current != MfpDestination.Home && stacks.getValue(MfpDestination.Home).isEmpty()) stacks.getValue(MfpDestination.Home).add(MfpRoute.Home)
    }

    /** Tap on a navigation destination (RF-APP-NAV-003). */
    fun select(destination: MfpDestination) {
        entry.clear()
        if (destination != current) {
            current = destination
            val stack = stacks.getValue(destination)
            if (stack.isEmpty()) stack.add(destination.root)
            return
        }
        // Current destination: back to the root (the section it is in); already at the root, scrolls to the top.
        val stack = stacks.getValue(destination)
        val rootIndex = stack.indexOfLast { MfpDestination.isRoot(it) }
        if (rootIndex in 0 until stack.lastIndex) {
            while (stack.lastIndex > rootIndex) stack.removeAt(stack.lastIndex)
        } else {
            reselections++
            reselectionsBy[destination] = reselectionsOf(destination) + 1
        }
    }

    /** System back; `false` when there is nowhere to go back to (the app closes). */
    fun back(): Boolean {
        if (entry.isNotEmpty()) {
            if (entry.size == 1 && stacks.values.all { it.isEmpty() }) return false
            entry.removeAt(entry.lastIndex)
            return true
        }
        val stack = stacks.getValue(current)
        if (stack.size > 1) {
            stack.removeAt(stack.lastIndex)
            return true
        }
        if (current != MfpDestination.Home) {
            current = MfpDestination.Home
            val home = stacks.getValue(MfpDestination.Home)
            if (home.isEmpty()) home.add(MfpRoute.Home)
            return true
        }
        return false
    }

    /** Replaces the current screen (entry flows: after creating the family you do not go back to "Criar"). */
    fun replace(route: MfpRoute) {
        if (entry.isNotEmpty()) entry.removeAt(entry.lastIndex)
        else stacks.getValue(current).let { if (it.size > 1) it.removeAt(it.lastIndex) }
        navigate(route)
    }

    /**
     * The account on the device is no longer the one these screens were opened with: nothing they keep in memory is for
     * who is here now (RN-IDF-AUTH-007, DIV-2772). An entry screen stays, as the invite that asked for another account, with
     * nothing below it; over the app itself, the new account starts as any sign-in does.
     */
    fun accountChanged() {
        if (entry.isEmpty()) return reset(MfpRoute.AccountStart)
        stacks.values.forEach { it.clear() }
        // Not even another entry screen: the password form of who left, or an invite that already names their family.
        while (entry.size > 1) entry.removeAt(0)
        current = MfpDestination.Home
    }

    private fun snapshot(): String = json.encodeToString(
        Snapshot.serializer(),
        Snapshot(current.name, stacks.mapKeys { it.key.name }.mapValues { (_, v) -> v.filterIsInstance<MfpRoute>() }, entry.filterIsInstance<MfpRoute>()),
    )

    private fun restore(snapshot: Snapshot) {
        entry.clear()
        stacks.values.forEach { it.clear() }
        snapshot.stacks.forEach { (name, routes) -> MfpDestination.entries.firstOrNull { it.name == name }?.let { stacks.getValue(it).addAll(routes) } }
        entry.addAll(snapshot.entry)
        current = MfpDestination.entries.firstOrNull { it.name == snapshot.current } ?: MfpDestination.Home
    }

    @Serializable
    private data class Snapshot(val current: String, val stacks: Map<String, List<MfpRoute>>, val entry: List<MfpRoute>)

    companion object {
        private val json = Json { serializersModule = mfpNavKeys }

        /** Saves and restores the stacks (rotation, process death), as `rememberNavBackStack` did. */
        val Saver: Saver<MfpNavState, String> = Saver(
            save = { it.snapshot() },
            restore = { saved -> MfpNavState(MfpRoute.Home).apply { restore(json.decodeFromString(Snapshot.serializer(), saved)) } },
        )
    }

    /** Starts everything over on a route (login, logout, switching family). */
    fun reset(route: MfpRoute) {
        val fromInvite = entry.lastOrNull { it is MfpRoute.InviteSignIn } as? MfpRoute.InviteSignIn
        entry.clear()
        stacks.values.forEach { it.clear() }
        current = MfpDestination.Home
        when {
            // Signed in from an invite: back to it, which registers the account and leads to the app (RF-IDF-SENHA-003 C07).
            fromInvite != null && route == MfpRoute.AccountStart -> navigate(MfpRoute.Invite(fromInvite.token, accepts = true))
            // The e-mail and password screens start over: still from the invite.
            fromInvite != null && route == MfpRoute.Intro -> {
                navigate(MfpRoute.Invite(fromInvite.token))
                navigate(fromInvite)
            }
            else -> navigate(route)
        }
    }
}
