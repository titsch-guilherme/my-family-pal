package com.myfamilypal.app.di

import com.myfamilypal.core.navigation.MfpDestination

/** Destinos que a variante prod mostra: só o que passou no G0 (ADR-0051, decisão 6). A Alimentação fica fora até o G0 do 02. */
object VariantDestinations {
    val available: Set<MfpDestination> = setOf(MfpDestination.Home, MfpDestination.Health, MfpDestination.Family)
}
