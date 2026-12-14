package com.myfamilypal.app.di

import com.myfamilypal.core.navigation.MfpDestination

/**
 * Destinos que a variante dev mostra. A Alimentação (02) entrou na main sem o G0 (DEC-330) e aparece em dev, mesmo
 * parcial, para o responsável validar (DEC-336, DEC-342). O Assistente segue escondido.
 */
object VariantDestinations {
    val available: Set<MfpDestination> = setOf(MfpDestination.Home, MfpDestination.Nutrition, MfpDestination.Health, MfpDestination.Family)
}
