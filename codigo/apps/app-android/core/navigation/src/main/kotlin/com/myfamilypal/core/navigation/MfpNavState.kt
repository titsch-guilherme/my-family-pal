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
 * Pilhas da navegação principal (RF-APP-NAV-003, -005, -007, -009): uma pilha por destino, para voltar a um destino
 * e encontrá-lo como deixou (RN-APP-NAV-004), e uma pilha de entrada (introdução, termos, criar família, convite) por
 * cima, sem a navegação do app (RN-APP-NAV-006 a).
 *
 * - Trocar de seção empilha no destino; uma seção que já está na pilha sobe para o topo (chave única por tela).
 * - Voltar: desempilha no destino; na tela raiz (primeira seção aberta) de um destino que não é o Início, vai ao
 *   Início; no Início, [back] devolve `false` e o app fecha (RN-APP-NAV-011, APP-P-02).
 * - Tocar no destino atual leva à raiz; já na raiz, [reselections] aumenta para a tela rolar ao topo (APP-P-01).
 *
 * [backStack] é o que o `NavDisplay` mostra: as pilhas dos outros destinos ficam por baixo (assim o estado salvo de
 * cada tela, rolagem e rascunhos, continua), depois a do Início, a do destino atual e, por cima, a de entrada.
 */
class MfpNavState(start: MfpRoute) {
    private val stacks: Map<MfpDestination, SnapshotStateList<NavKey>> = MfpDestination.entries.associateWith { mutableStateListOf() }
    private val entry: SnapshotStateList<NavKey> = mutableStateListOf()

    var current: MfpDestination by mutableStateOf(MfpDestination.Home)
        private set

    /** Aumenta quando o membro toca no destino atual já na raiz (a tela rola ao topo). */
    var reselections: Int by mutableIntStateOf(0)
        private set

    init {
        navigate(start)
    }

    val top: NavKey? get() = entry.lastOrNull() ?: stacks.getValue(current).lastOrNull()

    /** Fluxo de entrada em primeiro plano: sem navegação do app. */
    val inEntryFlow: Boolean get() = entry.isNotEmpty() || stacks.values.all { it.isEmpty() }

    val backStack: List<NavKey>
        get() {
            val others = MfpDestination.entries.filter { it != current && it != MfpDestination.Home }.flatMap { stacks.getValue(it) }
            val home = if (current == MfpDestination.Home) emptyList() else stacks.getValue(MfpDestination.Home)
            return others + home + stacks.getValue(current) + entry
        }

    /** RN-APP-NAV-006: navegação fora dos fluxos de entrada; a barra só nas telas raiz e com o teclado fechado. */
    fun showsTabBar(imeVisible: Boolean): Boolean = !inEntryFlow && MfpDestination.isRoot(top) && !imeVisible

    /** Pilha de um destino (testes e retomada). */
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
        if (stack.isEmpty() && route != destination.root && route !in destination.sections) stack.add(destination.root)
        if (route in destination.sections || route == destination.root) {
            // Seção ou raiz: sobe para o topo se já estiver na pilha (voltar leva à seção anterior, RN-APP-NAV-008).
            stack.remove(route)
            stack.add(route)
        } else if (stack.lastOrNull() != route) {
            stack.remove(route)
            stack.add(route)
        }
        if (current != MfpDestination.Home && stacks.getValue(MfpDestination.Home).isEmpty()) stacks.getValue(MfpDestination.Home).add(MfpRoute.Home)
    }

    /** Toque num destino da navegação (RF-APP-NAV-003). */
    fun select(destination: MfpDestination) {
        entry.clear()
        if (destination != current) {
            current = destination
            val stack = stacks.getValue(destination)
            if (stack.isEmpty()) stack.add(destination.root)
            return
        }
        // Destino atual: volta à raiz (a seção em que está); já na raiz, rola até o topo.
        val stack = stacks.getValue(destination)
        val rootIndex = stack.indexOfLast { MfpDestination.isRoot(it) }
        if (rootIndex in 0 until stack.lastIndex) {
            while (stack.lastIndex > rootIndex) stack.removeAt(stack.lastIndex)
        } else {
            reselections++
        }
    }

    /** Voltar do sistema; `false` quando não há para onde voltar (o app fecha). */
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

    /** Troca a tela atual (fluxos de entrada: depois de criar a família não se volta para "Criar"). */
    fun replace(route: MfpRoute) {
        if (entry.isNotEmpty()) entry.removeAt(entry.lastIndex)
        else stacks.getValue(current).let { if (it.size > 1) it.removeAt(it.lastIndex) }
        navigate(route)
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

        /** Salva e restaura as pilhas (rotação, processo morto), como o `rememberNavBackStack` fazia. */
        val Saver: Saver<MfpNavState, String> = Saver(
            save = { it.snapshot() },
            restore = { saved -> MfpNavState(MfpRoute.Home).apply { restore(json.decodeFromString(Snapshot.serializer(), saved)) } },
        )
    }

    /** Recomeça tudo numa rota (login, logout, trocar de família). */
    fun reset(route: MfpRoute) {
        entry.clear()
        stacks.values.forEach { it.clear() }
        current = MfpDestination.Home
        navigate(route)
    }
}
