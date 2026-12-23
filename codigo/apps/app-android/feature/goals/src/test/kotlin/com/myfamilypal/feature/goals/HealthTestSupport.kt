package com.myfamilypal.feature.goals

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.navigation.MfpDestinationMember
import com.myfamilypal.feature.goals.adapters.inbound.HealthEffect
import com.myfamilypal.feature.goals.adapters.inbound.HealthViewModel
import com.myfamilypal.feature.goals.adapters.inbound.Load
import com.myfamilypal.feature.goals.fake.FakeHealthGateway
import com.myfamilypal.feature.goals.fake.FakeHealthGateway.FakeState
import com.myfamilypal.feature.goals.application.HealthUseCases
import com.myfamilypal.feature.goals.domain.HealthGateway
import com.myfamilypal.feature.goals.domain.HealthSnapshot
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.launch
import kotlinx.coroutines.test.TestScope
import kotlinx.coroutines.test.UnconfinedTestDispatcher
import java.util.Locale
import kotlin.test.assertIs

/** The prototypes' family (Guilherme logged in, Marina, Theo dependent with an account) and "today" = 8 Dec 2026. */
class World(viewer: String = "m-guilherme", service: (HealthGateway) -> HealthGateway = { it }, prepare: FakeState.() -> Unit = {}) {
    val state: FakeState = FakeState.seed(viewerId = viewer).apply(prepare)
    val gateway = FakeHealthGateway(state)
    val useCases = HealthUseCases(service(gateway)) { state.today }

    init {
        Locale.setDefault(Locale.forLanguageTag("pt-BR"))
        // The member chosen in a section of Saúde is shared by the screens (RN-APP-NAV-008): each world starts without one.
        MfpDestinationMember.select(null)
    }

    suspend fun snapshot(): HealthSnapshot = (useCases.snapshot() as MfpResult.Success).value
    fun goal(id: String) = state.goals.first { it.id == id }
}

fun <T> MfpResult<T>.ok(): T = assertIs<MfpResult.Success<T>>(this).value
fun MfpResult<*>.error(): MfpError = assertIs<MfpResult.Failure>(this).error
fun HealthViewModel.snapshotNow(): HealthSnapshot = assertIs<Load.Ready<HealthSnapshot>>(snapshot.value).value

/** Collects a ViewModel's effects while the test runs. */
@OptIn(ExperimentalCoroutinesApi::class)
fun TestScope.effectsOf(vm: HealthViewModel): List<HealthEffect> {
    val list = mutableListOf<HealthEffect>()
    backgroundScope.launch(UnconfinedTestDispatcher(testScheduler)) { vm.effect.collect { list += it } }
    return list
}
