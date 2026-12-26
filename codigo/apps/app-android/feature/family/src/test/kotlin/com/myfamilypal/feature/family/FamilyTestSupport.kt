package com.myfamilypal.feature.family

import com.myfamilypal.core.config.AppConfig
import com.myfamilypal.core.config.Environment
import com.myfamilypal.core.testing.FakeSessionProvider
import com.myfamilypal.core.networking.FixedConnectivity
import com.myfamilypal.feature.family.adapters.inbound.FamilyBaseViewModel
import com.myfamilypal.feature.family.adapters.inbound.FamilyDataEnvironment
import com.myfamilypal.feature.family.domain.FamilyRules
import com.myfamilypal.feature.family.domain.FamilySnapshot
import com.myfamilypal.feature.family.domain.FamilySnapshots
import com.myfamilypal.feature.family.adapters.inbound.FamilyEffect
import com.myfamilypal.feature.family.adapters.inbound.LeftFamily
import com.myfamilypal.feature.family.fake.FakeFamilyGateway
import com.myfamilypal.feature.family.fake.FakeFamilyGateway.FakeState
import com.myfamilypal.feature.family.application.FamilyUseCases
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.launch
import kotlinx.coroutines.test.TestScope
import kotlinx.coroutines.test.UnconfinedTestDispatcher
import java.time.Instant

/** Mesma família semente do web-app: Guilherme (admin, logado), Marina, Pedro (pendente), Ana (expirado), Lia (dependente). */
val testConfig = AppConfig(Environment.Dev, "https://dev.my-family-pal.com", "test", debug = true)

class World(user: String = "u-guilherme") {
    val state = FakeState.seed { NOW }.also { it.currentUserId = user }
    val gateway = FakeFamilyGateway(state)
    val useCases = FamilyUseCases(gateway)
    val session = FakeSessionProvider()
    val connectivity = FixedConnectivity(online = true)
    val snapshots = MemorySnapshots()
    val data = FamilyDataEnvironment(connectivity, snapshots) { NOW.toEpochMilli() }

    init {
        LeftFamily.clear()
        com.myfamilypal.core.common.NewAccount.awaitingRead = false
        com.myfamilypal.core.common.NewAccount.userId = null
        com.myfamilypal.feature.family.adapters.inbound.FamilyBaseViewModel.takeExpectedOnList()
        com.myfamilypal.feature.family.adapters.inbound.FamilyBaseViewModel.forgetAdded()
    }

    fun family() = state.families.getValue("f-1")
    fun member(id: String) = family().members.firstOrNull { it.memberId == id }

    companion object {
        val NOW: Instant = Instant.parse("2026-12-08T12:00:00Z") // the prototypes' day: Pedro valid until 13, Ana expired on 5 December
    }
}

/** Coleta os efeitos de um ViewModel enquanto o teste roda. */
@OptIn(ExperimentalCoroutinesApi::class)
fun TestScope.effectsOf(vm: FamilyBaseViewModel): List<FamilyEffect> {
    val list = mutableListOf<FamilyEffect>()
    backgroundScope.launch(UnconfinedTestDispatcher(testScheduler)) { vm.effect.collect { list += it } }
    return list
}

/** Armazenamento do último estado em memória (o Room fica com o teste do adaptador). */
class MemorySnapshots(var value: FamilySnapshot? = null) : FamilySnapshots {
    override suspend fun read(): FamilySnapshot? = value
    override suspend fun write(snapshot: FamilySnapshot) {
        value = snapshot
        markFamily(mayOpen = !FamilyRules.hasNewTerms(snapshot.context))
    }
    var marked = false
    override suspend fun markFamily(mayOpen: Boolean) {
        marked = mayOpen
    }
    override suspend fun hasFamily() = marked
    override suspend fun clear() {
        marked = false
        value = null
    }
}
