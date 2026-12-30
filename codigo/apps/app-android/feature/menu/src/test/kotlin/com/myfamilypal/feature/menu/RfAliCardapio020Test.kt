package com.myfamilypal.feature.menu

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.menu.domain.MenuGateway
import com.myfamilypal.feature.menu.domain.MenuStatus
import com.myfamilypal.feature.menu.fake.FakeMenuPersona
import java.time.LocalDate
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertNotNull

/** RF-ALI-CARDAPIO-020: discard the menu of the week (prototype Cardapio, `descartar` and `descartado`). C03 and C04 are of the service. */
class RfAliCardapio020Test : MenuScreenTest() {
    private fun MenuScreens.askToDiscard() {
        week()
        tap("Mais ações")
        exists("Apaga a semana de 7 a 13 dez")
        click("Descartar o cardápio")
        exists("Descartar o cardápio de 7 a 13 dez?")
    }

    @Test
    fun `(RF-ALI-CARDAPIO-020) C01 Descartar - a semana volta a ficar sem cardápio, e as outras não mudam`() {
        val s = screens()
        val others = s.world.state.menus - WEEK
        s.askToDiscard()
        s.exists("Ele sai para toda a família e não dá para desfazer. O diário e o que já foi comprado continuam.")
        s.click("Descartar")
        s.exists("Ainda não há cardápio para esta semana")
        s.exists("Cardápio de 7 a 13 dez descartado.")
        assertEquals(others, s.world.state.menus)
        listOf("Montar passo a passo", "Gerar cardápio", "Repetir uma semana").forEach { s.exists(it) }
    }

    @Test
    fun `(RF-ALI-CARDAPIO-020) C02 Cancelar - o cardápio continua como estava`() {
        val s = screens()
        s.askToDiscard()
        s.click("Cancelar")
        s.absent("Descartar o cardápio de 7 a 13 dez?")
        assertNotNull(s.world.menu(WEEK))
        s.exists("7 a 13 de dezembro · aprovado")
    }

    @Test
    fun `(RF-ALI-CARDAPIO-020) C05 Criar outro depois de descartar - nasce em rascunho, sem pedir para substituir`() {
        val s = screens()
        s.askToDiscard()
        s.click("Descartar")
        s.click("Gerar cardápio")
        s.absent("Substituir", substring = true)
        s.generate()
        s.exists("7 a 13 de dezembro · rascunho")
        assertEquals(MenuStatus.Draft, s.world.menu(WEEK)?.status)
    }

    @Test
    fun `(RF-ALI-CARDAPIO-020) C06 Falha ao descartar - a mensagem aparece e o cardápio continua na tela`() {
        val s = screens(
            MenuWorld(service = { real ->
                object : MenuGateway by real {
                    override suspend fun discardMenu(familyId: String, menuId: String) = MfpResult.Failure(MfpError.Network())
                }
            }),
        )
        s.askToDiscard()
        s.click("Descartar")
        s.absent("Descartar o cardápio de 7 a 13 dez?")
        s.exists("Não foi possível concluir. Verifique a conexão e tente de novo.")
        s.exists("7 a 13 de dezembro · aprovado")
        s.absent("descartado.", substring = true)
    }

    @Test
    fun `(RF-ALI-CARDAPIO-020) C07 Sem permissão - o dependente não vê Mais ações`() {
        val s = screens(MenuWorld(FakeMenuPersona.Dependent))
        s.week()
        s.exists("7 a 13 de dezembro · aprovado")
        assertFalse(s.hasLabel("Mais ações"))
    }

    @Test
    fun `(RF-ALI-CARDAPIO-020) C07 semana passada - só consulta`() {
        val s = screens()
        s.week(LocalDate.of(2026, 11, 30))
        s.exists("30 de novembro a 6 de dezembro", substring = true)
        assertFalse(s.hasLabel("Mais ações"))
    }
}
