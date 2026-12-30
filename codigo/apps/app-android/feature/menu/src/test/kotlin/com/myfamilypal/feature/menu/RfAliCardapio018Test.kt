package com.myfamilypal.feature.menu

import android.content.Context
import android.provider.Settings
import androidx.test.core.app.ApplicationProvider
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.menu.adapters.inbound.FULL_BAR_MS
import com.myfamilypal.feature.menu.adapters.inbound.PHRASE_MS
import com.myfamilypal.feature.menu.adapters.inbound.SLOW_MS
import com.myfamilypal.feature.menu.adapters.inbound.phraseOrder
import com.myfamilypal.feature.menu.domain.MenuChoice
import com.myfamilypal.feature.menu.domain.MenuGateway
import com.myfamilypal.feature.menu.domain.MenuStatus
import com.myfamilypal.feature.menu.domain.PreviewDay
import com.myfamilypal.feature.menu.fake.FakeMenuPersona
import kotlinx.coroutines.CompletableDeferred
import java.time.LocalDate
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertNotEquals
import kotlin.test.assertTrue

/** RF-ALI-CARDAPIO-018: the wait of the generator (prototype Cardapio, states `gerando`, `gerandoDemorado` and `gerandoMovimentoReduzido`). */
class RfAliCardapio018Test : MenuScreenTest() {
    private lateinit var slow: SlowGenerator

    private fun asking(): MenuScreens {
        val s = screens(MenuWorld(service = { SlowGenerator(it).also { g -> slow = g } }))
        s.week(NEXT_WEEK)
        s.click("Gerar cardápio")
        s.click("Gerar")
        return s
    }

    private fun MenuScreens.phrase() = PHRASES.single { count("$it…") == 1 }

    @Test
    fun `(RF-ALI-CARDAPIO-018) C01 Cena e frases enquanto gera - a cada 1,6 segundo outra frase, sem repetir`() {
        val s = asking()
        val seen = mutableListOf(s.phrase())
        assertEquals("Abrindo o caderno de receitas", seen.single())
        repeat(8) {
            s.settle(PHRASE_MS)
            seen += s.phrase()
        }
        assertEquals(seen.distinct(), seen)
        s.absent("Ver agora")
    }

    @Test
    fun `(RF-ALI-CARDAPIO-018) C01 em outra semana enquanto gera - ela aparece como está, e o fim só avisa`() {
        val s = asking()
        s.tap("Semana anterior")
        s.exists("7 a 13 de dezembro · aprovado")
        slow.answer.complete(null)
        s.idle()
        s.exists("Cardápio de 14 a 20 dez gerado", substring = true)
        s.tap("Próxima semana")
        s.exists("14 a 20 de dezembro · rascunho")
        s.absent("Ver agora")
    }

    @Test
    fun `(RF-ALI-CARDAPIO-018) C01 a ordem é sorteada, começa pelo caderno de receitas e passa por todas as frases`() {
        val orders = List(20) { phraseOrder() }
        orders.forEach { order ->
            assertEquals(0, order.first())
            assertEquals(PHRASES.indices.toList(), order.sorted())
        }
        assertTrue(orders.distinct().size > 1)
    }

    @Test
    fun `(RF-ALI-CARDAPIO-018) C02 O cardápio fica pronto - depois de três frases abre em Rascunho`() {
        val s = asking()
        s.settle(PHRASE_MS * 3)
        s.exists("14 a 20 de dezembro")
        slow.answer.complete(null)
        s.idle()
        s.settle(FULL_BAR_MS + 100)
        s.exists("14 a 20 de dezembro · rascunho")
        s.exists("Cardápio de 14 a 20 dez gerado em rascunho.")
    }

    @Test
    fun `(RF-ALI-CARDAPIO-018) C03 Pronto antes da terceira frase - espera e oferece Ver agora`() {
        val s = asking()
        slow.answer.complete(null)
        s.idle()
        s.exists("Ver agora")
        s.absent("14 a 20 de dezembro · rascunho")
        s.click("Ver agora")
        s.exists("14 a 20 de dezembro · rascunho")
    }

    @Test
    fun `(RF-ALI-CARDAPIO-018) C03 sem tocar em Ver agora, o cardápio abre depois da terceira frase`() {
        val s = asking()
        slow.answer.complete(null)
        s.idle()
        s.settle(PHRASE_MS * 2)
        s.absent("14 a 20 de dezembro · rascunho")
        s.settle(PHRASE_MS)
        s.settle(FULL_BAR_MS)
        s.exists("14 a 20 de dezembro · rascunho")
    }

    @Test
    fun `(RF-ALI-CARDAPIO-018) C04 Demora maior que o normal - a frase avisa depois de 15 segundos`() {
        val s = asking()
        s.settle(SLOW_MS)
        s.exists("Está demorando mais que o normal. Ainda estamos montando.")
        s.settle(PHRASE_MS * 2)
        s.exists("Está demorando mais que o normal. Ainda estamos montando.")
    }

    @Test
    fun `(RF-ALI-CARDAPIO-018) C05 Falha ao gerar - mostra Tentar de novo e o cardápio de antes continua`() {
        val s = screens(MenuWorld(service = { SlowGenerator(it).also { g -> slow = g } }).withDraft())
        val before = s.world.menu(NEXT_WEEK)
        s.week(NEXT_WEEK)
        s.tap("Mais ações")
        s.click("Gerar cardápio")
        s.click("Gerar")
        assertEquals(PHRASES.first(), s.phrase())
        slow.answer.complete(MfpError.Network())
        s.idle()
        s.absent("Abrindo o caderno de receitas…")
        s.exists("14 a 20 de dezembro · rascunho")
        assertEquals(before, s.world.menu(NEXT_WEEK))
        slow.answer = CompletableDeferred(value = null)
        s.click("Tentar de novo")
        s.click("Ver agora")
        s.absent("Tentar de novo")
        assertEquals(MenuStatus.Draft, s.world.menu(NEXT_WEEK)?.status)
        assertNotEquals(before?.menuId, s.world.menu(NEXT_WEEK)?.menuId)
    }

    @Test
    fun `(RF-ALI-CARDAPIO-018) C06 Movimento reduzido - as frases trocam e o cardápio abre sem tempo mínimo`() {
        val resolver = ApplicationProvider.getApplicationContext<Context>().contentResolver
        Settings.Global.putFloat(resolver, Settings.Global.ANIMATOR_DURATION_SCALE, 0f)
        try {
            val s = asking()
            val first = s.phrase()
            s.settle(PHRASE_MS)
            assertNotEquals(first, s.phrase())
            slow.answer.complete(null)
            s.idle()
            s.exists("14 a 20 de dezembro · rascunho")
        } finally {
            Settings.Global.putFloat(resolver, Settings.Global.ANIMATOR_DURATION_SCALE, 1f)
        }
    }

    @Test
    fun `(RF-ALI-CARDAPIO-018) C07 Leitor de tela - ouve o começo e o fim, não cada frase`() {
        val s = asking()
        assertTrue(s.hasLabel("Gerando o cardápio"))
        assertFalse(s.isHeard("Abrindo o caderno de receitas…"))
        s.settle(PHRASE_MS)
        assertTrue(s.hasLabel("Gerando o cardápio"))
        slow.answer.complete(null)
        s.idle()
        assertTrue(s.hasLabel("Cardápio pronto"))
        assertFalse(s.hasLabel("Gerando o cardápio"))
    }

    @Test
    fun `(RF-ALI-CARDAPIO-018) C08 No passo a passo - completar mostra a mesma espera, e Voltar a interrompe`() {
        val s = screens(MenuWorld(FakeMenuPersona.Planning, service = { SlowGenerator(it).also { g -> slow = g } }).withPlan(planOf(dayOf(NEXT_WEEK))))
        val vm = s.plan(resume = true)
        s.click("Completar com o app")
        assertEquals(PHRASES.first(), s.phrase())
        vm.back()
        s.idle()
        s.exists("Terça, 15")
        assertEquals(dayOf(NEXT_WEEK), s.world.kept()?.choices)
        s.click("Completar com o app")
        slow.answer.complete(null)
        s.idle()
        s.click("Ver agora")
        s.exists("Sua semana")
    }

    private companion object {
        val PHRASES = listOf(
            "Abrindo o caderno de receitas", "Convencendo o brócolis a participar", "Pesando o arroz, quase grão por grão",
            "Perguntando quem vai querer repetir", "Dando uma mexida na panela", "Escondendo a sobremesa até domingo",
            "Negociando o último pedaço de pão", "Fazendo a conta das proteínas", "Procurando algo diferente para a quarta",
            "Provando o tempero, só para garantir", "Separando a marmita de cada um", "Arrumando a mesa da semana",
        )
    }
}

/** The generator answers when the test says so: null for the menu, or the error. */
private class SlowGenerator(private val real: MenuGateway) : MenuGateway by real {
    var answer = CompletableDeferred<MfpError?>()

    override suspend fun generateMenu(familyId: String, weekStart: LocalDate, replaceExisting: Boolean, includeLateSnack: Boolean, choices: List<MenuChoice>?) =
        answer.await()?.let { MfpResult.Failure(it) } ?: real.generateMenu(familyId, weekStart, replaceExisting, includeLateSnack, choices)

    override suspend fun previewDay(familyId: String, input: PreviewDay) =
        (if (input.complete) answer.await() else null)?.let { MfpResult.Failure(it) } ?: real.previewDay(familyId, input)
}
