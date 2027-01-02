package com.myfamilypal.feature.recipes

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.recipes.domain.FoodDetail
import com.myfamilypal.feature.recipes.domain.FoodSummary
import com.myfamilypal.feature.recipes.domain.RecipesContext
import com.myfamilypal.feature.recipes.domain.RecipesGateway
import kotlin.test.Test

/** RF-APP-DADOS-003 in Receitas: opened without connection and with nothing stored, they say so and read again by themselves. */
class RfAppDados003Test : RecipesScreenTest() {
    /** The service is out of reach while [down]. */
    private class Unreachable(private val real: RecipesGateway) : RecipesGateway by real {
        var down = true
        private suspend fun <T> reach(read: suspend () -> MfpResult<T>): MfpResult<T> = if (down) MfpResult.Failure(MfpError.Network()) else read()
        override suspend fun getContext(): MfpResult<RecipesContext?> = reach { real.getContext() }
        override suspend fun searchFoods(familyId: String, text: String): MfpResult<List<FoodSummary>> = reach { real.searchFoods(familyId, text) }
        override suspend fun getFood(familyId: String, foodId: String): MfpResult<FoodDetail> = reach { real.getFood(familyId, foodId) }
    }

    private lateinit var service: Unreachable
    override fun world() = RecipesWorld { Unreachable(it).also { u -> service = u } }

    private fun opensWhenItReturns(loaded: String, open: () -> Unit) {
        s.world.connectivity.set(false)
        open()
        s.exists(OFFLINE)
        s.absent(FAILED)
        service.down = false
        s.world.connectivity.set(true)
        s.idle(400)
        s.absent(OFFLINE)
        s.absent(FAILED)
        s.exists(loaded, substring = true)
    }

    @Test
    fun `(RF-APP-DADOS-003) C02 A conexão volta - Receitas diz que falta conexão e abre sozinho (DIV-2805)`() = opensWhenItReturns("Frango ao curry") { s.list() }

    @Test
    fun `(RF-APP-DADOS-003) C02 A conexão volta - a receita diz que falta conexão e abre sozinha (DIV-2805)`() = opensWhenItReturns("Frango ao curry") { s.detail() }

    @Test
    fun `(RF-APP-DADOS-003) C02 A conexão volta - o ingrediente buscado e o escolhido se leem sozinhos (DIV-2805)`() {
        opensWhenItReturns("Adicionar ingrediente") { s.form() }
        s.click("Adicionar ingrediente")
        service.down = true
        opensWhenItReturns("Ovo") {
            s.type("Buscar alimento", "ovo")
            s.idle(400)
        }
        service.down = true
        opensWhenItReturns("Quantidade") { s.clickLast("Ovo") }
    }

    @Test
    fun `(RF-APP-DADOS-003) C02 com conexão, a leitura que falhou segue com Tentar de novo (DIV-2805)`() {
        s.list()
        s.exists(FAILED)
        s.absent(OFFLINE)
        service.down = false
        s.click("Tentar de novo")
        s.exists("Frango ao curry", substring = true)
    }

    private companion object {
        const val OFFLINE = "Sem conexão. Tente quando estiver online"
        const val FAILED = "Não foi possível carregar"
    }
}
