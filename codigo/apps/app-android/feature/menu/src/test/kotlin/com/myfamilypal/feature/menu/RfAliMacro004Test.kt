package com.myfamilypal.feature.menu

import com.myfamilypal.feature.menu.fake.FakeMenuPersona
import kotlin.test.Test
import kotlin.test.assertFalse
import kotlin.test.assertTrue

/** RF-ALI-MACRO-004: the draft tells that a member's target changed (RN-ALI-MACRO-009). */
class RfAliMacro004Test : MenuScreenTest() {
    private val title = "A meta de Guilherme mudou"

    /** The draft of next week after the targets of [members] changed. */
    private fun changed(vararg members: String, persona: FakeMenuPersona = FakeMenuPersona.Adult) = MenuWorld(persona).also { w ->
        val draft = MenuWorld().withDraft().menu(NEXT_WEEK)!!
        w.state.menus = w.state.menus + (NEXT_WEEK to draft.copy(warnings = members.map { "targets-changed:$it" }))
    }

    @Test
    fun `(RF-ALI-MACRO-004) C02 Rascunho avisa que a meta mudou - Gerar cardápio abre a geração, com a substituição do rascunho`() {
        val s = screens(changed("guilherme"))
        s.week(NEXT_WEEK)
        s.exists(title)
        s.exists("As porções deste rascunho usam a meta anterior. Gere o cardápio de novo para usar a nova.")
        s.click("Gerar cardápio")
        s.click("Gerar")
        s.absent(title)
        assertFalse(s.world.menu(NEXT_WEEK)!!.warnings.any { it.startsWith("targets-changed:") })
    }

    @Test
    fun `(RF-ALI-MACRO-004) C02 o aviso sai quando a pessoa o fecha`() {
        val s = screens(changed("guilherme"))
        s.week(NEXT_WEEK)
        s.tap("Fechar aviso")
        s.absent(title)
        assertTrue("targets-changed:guilherme" in s.world.menu(NEXT_WEEK)!!.warnings)
    }

    @Test
    fun `(RN-ALI-MACRO-009) um aviso por membro`() {
        val s = screens(changed("guilherme", "marina"))
        s.week(NEXT_WEEK)
        s.exists(title)
        s.click("Mais 1 aviso")
        s.exists("A meta de Marina mudou")
    }

    @Test
    fun `(RN-ALI-MACRO-009) o dependente com conta só vê o aviso da própria meta, sem gerar`() {
        val s = screens(changed("guilherme", "lia", persona = FakeMenuPersona.Dependent))
        s.week(NEXT_WEEK)
        s.exists("A meta de Lia mudou")
        s.absent(title)
        s.absent("Gerar cardápio")
    }
}
