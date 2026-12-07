package com.myfamilypal.feature.recipes.domain

import com.myfamilypal.core.common.MfpResult

/** Porta de saída do módulo `recipes` (a implementação HTTP/cache entra com o serviço correspondente). */
interface RecipeRepository {
    suspend fun list(): MfpResult<List<Recipe>>
}
