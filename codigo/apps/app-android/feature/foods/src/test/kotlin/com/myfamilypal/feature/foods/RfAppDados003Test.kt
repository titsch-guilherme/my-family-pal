package com.myfamilypal.feature.foods

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.foods.domain.FoodPage
import com.myfamilypal.feature.foods.domain.FoodsContext
import com.myfamilypal.feature.foods.domain.FoodsGateway
import kotlin.test.Test
import kotlinx.coroutines.CompletableDeferred

/** RF-APP-DADOS-003 in Alimentos and in the Diário: opened without connection and with nothing stored, they say so and read again. */
class RfAppDados003Test : FoodsScreenTest() {
    /** The service is out of reach while [down]. */
    private class Unreachable(private val real: FoodsGateway) : FoodsGateway by real {
        var down = true

        /** What is asked waits for it. */
        var answer: CompletableDeferred<Unit>? = null
        private suspend fun <T> reached(read: suspend () -> MfpResult<T>): MfpResult<T> {
            answer?.await()
            return if (down) MfpResult.Failure(MfpError.Network()) else read()
        }
        override suspend fun getContext(): MfpResult<FoodsContext?> = reached { real.getContext() }
        override suspend fun searchFoods(familyId: String, text: String?, category: String?, cursor: String?): MfpResult<FoodPage> =
            reached { real.searchFoods(familyId, text, category, cursor) }
    }

    private lateinit var service: Unreachable
    override fun world() = FoodsWorld { Unreachable(it).also { u -> service = u } }

    private fun opensWhenItReturns(open: () -> Unit) {
        s.world.connectivity.set(false)
        open()
        s.exists(OFFLINE)
        s.absent(FAILED)
        service.down = false
        // While it reads again, it says neither: it is loading.
        val answer = CompletableDeferred<Unit>().also { service.answer = it }
        s.world.connectivity.set(true)
        s.idle(400)
        s.absent(OFFLINE)
        s.absent(FAILED)
        service.answer = null
        answer.complete(Unit)
        s.idle(400)
        s.absent(OFFLINE)
        s.absent(FAILED)
    }

    @Test
    fun `(RF-APP-DADOS-003) C02 A conexão volta - Alimentos diz que falta conexão e abre sozinho (DIV-2805)`() {
        opensWhenItReturns { s.list() }
        s.exists("Catálogo base", substring = true)
    }

    @Test
    fun `(RF-APP-DADOS-003) C02 A conexão volta - o diário diz que falta conexão e abre sozinho (DIV-2805)`() {
        opensWhenItReturns { s.diary() }
        s.exists("Café da manhã", substring = true)
    }

    @Test
    fun `(RF-APP-DADOS-003) C02 A conexão volta - a refeição do diário diz que falta conexão e abre sozinha (DIV-2805)`() = opensWhenItReturns { s.meal("lunch") }

    @Test
    fun `(RF-APP-DADOS-003) C02 A conexão volta - metas e restrições dizem que falta conexão e abrem sozinhas (DIV-2805)`() {
        opensWhenItReturns { s.targets() }
        service.down = true
        opensWhenItReturns { s.restrictions() }
    }

    @Test
    fun `(RF-APP-DADOS-003) C02 A conexão volta - cadastrar um alimento abre sozinho (DIV-2805)`() {
        opensWhenItReturns { s.form(barcode = "7891000100103") }
        s.exists("Salvar")
    }

    @Test
    fun `(RF-APP-DADOS-003) C02 A conexão volta - as medidas de um alimento abrem sozinhas (DIV-2805)`() {
        val id = s.world.state.family.first().foodId
        opensWhenItReturns { s.measures(id) }
        service.down = true
        opensWhenItReturns { s.detail(id) }
    }

    @Test
    fun `(RF-APP-DADOS-003) C02 A conexão volta - a busca de Adicionar alimento se refaz sozinha (DIV-2805)`() {
        opensWhenItReturns { s.add(meal = "lunch") }
        service.down = true
        opensWhenItReturns {
            s.type("Buscar", "arroz")
            s.idle(400)
        }
        s.exists("Arroz", substring = true)
    }

    @Test
    fun `(RF-APP-DADOS-003) C02 com conexão, a leitura que falhou segue com Tentar de novo (DIV-2805)`() {
        s.diary()
        s.exists(FAILED)
        s.absent(OFFLINE)
        service.down = false
        s.click("Tentar de novo")
        s.exists("Café da manhã", substring = true)
    }

    @Test
    fun `(RF-APP-DADOS-003) C02 o formulário de alimento também oferece Tentar de novo (DIV-2805)`() {
        s.form()
        s.exists(FAILED)
        service.down = false
        s.click("Tentar de novo")
        s.exists("Salvar")
    }

    private companion object {
        const val OFFLINE = "Sem conexão. Tente quando estiver online"
        const val FAILED = "Não foi possível carregar"
    }
}
