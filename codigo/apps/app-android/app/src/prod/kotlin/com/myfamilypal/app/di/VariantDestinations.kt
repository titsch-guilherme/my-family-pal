package com.myfamilypal.app.di

import com.myfamilypal.core.navigation.MfpDestination

/**
 * Destinos que a variante prod mostra (ADR-0051, decisão 6). A Alimentação (02) entrou antes do G0, a pedido do
 * responsável (DEC-2010). O Assistente segue escondido.
 */
object VariantDestinations {
    val available: Set<MfpDestination> = setOf(MfpDestination.Home, MfpDestination.Nutrition, MfpDestination.Health, MfpDestination.Family)
}
