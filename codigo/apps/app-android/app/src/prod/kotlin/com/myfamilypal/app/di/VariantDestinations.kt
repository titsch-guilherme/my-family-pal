package com.myfamilypal.app.di

import com.myfamilypal.core.navigation.MfpDestination

/**
 * Destinos que a variante prod mostra (ADR-0051, decisão 6). A Alimentação (02) entrou antes do G0, a pedido do
 * responsável (DEC-2010), e o Assistente (04) também, antes de ter modelo em prod (DEC-2790).
 */
object VariantDestinations {
    val available: Set<MfpDestination> = setOf(
        MfpDestination.Home, MfpDestination.Nutrition, MfpDestination.Assistant, MfpDestination.Health, MfpDestination.Family,
    )
}
