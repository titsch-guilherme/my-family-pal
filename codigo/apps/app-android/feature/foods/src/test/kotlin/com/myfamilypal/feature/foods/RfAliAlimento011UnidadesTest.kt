package com.myfamilypal.feature.foods

import com.myfamilypal.core.navigation.UnitChoice
import com.myfamilypal.core.navigation.UnitsInUse
import org.junit.After
import org.junit.Before
import kotlin.test.Test
import kotlin.test.assertEquals

/**
 * RF-ALI-ALIMENTO-011 C02 (RN-ALI-ALIMENTO-011, DIV-336): the food amounts in the units of the account; the service keeps
 * g and mL and the nutrients keep their units, as the web's `rf-ali-alimento-011-unidades.test.tsx`.
 */
class RfAliAlimento011UnidadesTest : FoodsScreenTest() {
    @Before fun imperial() = UnitsInUse.set(UnitChoice.Imperial)

    @After fun back() = UnitsInUse.set(UnitChoice.International)

    @Test
    fun `(RF-ALI-ALIMENTO-011) C02 Unidade imperial - 200 mL aparecem e se digitam como 6,8 fl oz`() {
        s.add()
        s.openFood("suco", "Suco de laranja")
        s.exists("copo (8,5 fl oz)")
        s.pick("Medida: copo (8,5 fl oz)", "onças fluidas")
        s.type("Quanto?", "6,8")
        s.exists("6,8 fl oz")
        // The values stay per 100 mL: the nutrients keep the unit of the label.
        s.exists("Informação nutricional (por 100 mL)")
        s.clickLast("Registrar")
        val entry = s.logged().last()
        assertEquals("milliliter", entry.measureId)
        assertEquals(201.1, entry.quantity)
    }

    @Test
    fun `(RF-ALI-ALIMENTO-011) C02 Unidade imperial - o diário mostra os gramas em oz`() {
        s.diary()
        s.exists("2 fatias · 3,5 oz", substring = true)
        s.absent("100 g", substring = true)
    }

    @Test
    fun `(RF-ALI-ALIMENTO-011) C02 Unidade imperial - a tela aberta acompanha a preferência que chega depois`() {
        UnitsInUse.set(UnitChoice.International)
        s.diary()
        s.exists("2 fatias · 100 g", substring = true)
        UnitsInUse.set(UnitChoice.Imperial)
        s.idle()
        s.exists("2 fatias · 3,5 oz", substring = true)
    }

    @Test
    fun `(RF-ALI-ALIMENTO-011) C02 Unidade imperial - a quantidade que ninguém mexeu continua exata`() {
        s.openReader()
        s.world.reader.read(YOGURT_CODE)
        s.idle()
        assertEquals("3,5", s.valueOf("Quanto?"))
        s.clickLast("Registrar")
        s.clickLast("Registrar") // the intolerance is confirmed
        assertEquals(100.0, s.logged().last().quantity)
    }

    @Test
    fun `(RF-ALI-ALIMENTO-011) C02 Unidade imperial - a preferência que chega com o Quanto aberto não troca a quantidade`() {
        UnitsInUse.set(UnitChoice.International)
        s.openReader()
        s.world.reader.read(YOGURT_CODE)
        s.idle()
        assertEquals("100", s.valueOf("Quanto?"))
        UnitsInUse.set(UnitChoice.Imperial)
        s.idle()
        assertEquals("3,5", s.valueOf("Quanto?"))
        s.clickLast("Registrar")
        s.clickLast("Registrar") // the intolerance is confirmed
        assertEquals(100.0, s.logged().last().quantity)
    }

    @Test
    fun `(RF-ALI-ALIMENTO-011) C02 Unidade imperial - a preferência que chega com o registro aberto não troca a quantidade`() {
        UnitsInUse.set(UnitChoice.International)
        s.openReader()
        s.world.reader.read(YOGURT_CODE)
        s.idle()
        s.clickLast("Registrar")
        s.clickLast("Registrar") // the intolerance is confirmed
        val id = s.logged().last().entryId
        s.editEntry(id)
        assertEquals("100", s.valueOf("Quantidade"))
        UnitsInUse.set(UnitChoice.Imperial)
        s.idle()
        assertEquals("3,5", s.valueOf("Quantidade"))
        s.click("Salvar")
        assertEquals(100.0, s.logged().first { it.entryId == id }.quantity)
    }

    @Test
    fun `(RF-ALI-ALIMENTO-011) C02 Unidade imperial - a medida nova é digitada em oz e guardada em gramas`() {
        s.measures("alimento-granola-caseira")
        s.fill(compose, "Equivale a, oz", "1")
        s.fill(compose, "Nome", "pote pequeno")
        s.click("Adicionar medida")
        assertEquals(28.35, s.world.food("alimento-granola-caseira")!!.measures.last().baseAmount)
    }

    @Test
    fun `(RF-ALI-ALIMENTO-011) C02 Unidade imperial - a porção do rótulo é digitada em oz e guardada em gramas`() {
        s.form()
        s.click("Por porção do rótulo")
        s.fill(compose, "Nome", "Biscoito de polvilho")
        s.fill(compose, "Porção do rótulo, oz", "1")
        s.fill(compose, "Nome da porção", "pacote")
        s.fill(compose, "Carboidrato, g", "24")
        s.fill(compose, "Proteína, g", "0,3")
        s.fill(compose, "Gordura, g", "3,6")
        s.exists("cria a medida “pacote = 1 oz”.", substring = true)
        s.click("Salvar")
        assertEquals(28.35, s.world.state.family.first { it.name == "Biscoito de polvilho" }.measures.first().baseAmount)
    }

    @Test
    fun `(RF-ALI-ALIMENTO-011) C02 Unidade imperial - a preferência que chega com a troca do planejado aberta não troca a quantidade`() {
        UnitsInUse.set(UnitChoice.International)
        s.diary()
        s.click("Comi o planejado")
        s.tap("Trocar Omelete de legumes")
        s.type("Buscar alimento ou receita", "arroz")
        s.click("Arroz branco cozido")
        s.click("Medida")
        s.clickLast("gramas")
        s.type("Quantidade", "200")
        UnitsInUse.set(UnitChoice.Imperial)
        s.idle()
        assertEquals("7,1", s.valueOf("Quantidade"))
        s.click("Registrar tudo")
        assertEquals(200.0, s.logged().last().quantity)
    }

    /** The account's choice arrives after the screen, with a number typed in the units of the language. */
    private fun imperialArrives() {
        UnitsInUse.set(UnitChoice.Imperial)
        s.idle()
    }

    @Test
    fun `(RF-ALI-ALIMENTO-011) C02 Unidade imperial - a preferência que chega ao escolher um alimento limpa a quantidade digitada`() {
        UnitsInUse.set(UnitChoice.International)
        s.dailyFoods()
        s.click("Adicionar alimento")
        s.type("Buscar alimento", "Arroz branco cozido")
        s.clickLast("Arroz branco cozido")
        s.click("Medida")
        s.clickLast("gramas")
        s.type("Quanto?", "100")
        imperialArrives()
        assertEquals("", s.valueOf("Quanto?"))
    }

    @Test
    fun `(RF-ALI-ALIMENTO-011) C02 Unidade imperial - a preferência que chega ao escolher um alimento mantém a quantidade em copos`() {
        UnitsInUse.set(UnitChoice.International)
        s.dailyFoods()
        s.click("Adicionar alimento")
        s.type("Buscar alimento", "Suco de laranja")
        s.clickLast("Suco de laranja")
        s.hasLabel("Medida: copo", substring = true)
        s.type("Quanto?", "2")
        imperialArrives()
        assertEquals("2", s.valueOf("Quanto?"))
    }

    @Test
    fun `(RF-ALI-ALIMENTO-011) C02 Unidade imperial - a preferência que chega com a medida nova aberta limpa a equivalência digitada`() {
        UnitsInUse.set(UnitChoice.International)
        s.measures("alimento-granola-caseira")
        s.fill(compose, "Equivale a, g", "100")
        imperialArrives()
        assertEquals("", s.valueOf("Equivale a, oz"))
    }

    @Test
    fun `(RF-ALI-ALIMENTO-011) C02 Unidade imperial - a preferência que chega com o cadastro aberto limpa a porção digitada`() {
        UnitsInUse.set(UnitChoice.International)
        s.form()
        s.click("Por porção do rótulo")
        s.fill(compose, "Nome", "Biscoito de polvilho")
        s.fill(compose, "Porção do rótulo, g", "30")
        imperialArrives()
        assertEquals("", s.valueOf("Porção do rótulo, oz"))
        assertEquals("Biscoito de polvilho", s.valueOf("Nome"))
    }

    @Test
    fun `(RF-ALI-ALIMENTO-011) C02 Unidade imperial - a preferência que chega com a escolha do ingrediente aberta limpa a porção digitada`() {
        UnitsInUse.set(UnitChoice.International)
        s.form()
        s.click("Por porção do rótulo")
        s.fill(compose, "Porção do rótulo, g", "30")
        s.click("Pelos ingredientes")
        s.click("Adicionar ingrediente")
        imperialArrives()
        s.type("Buscar alimento", "Açúcar")
        s.clickLast("Açúcar")
        s.type("Quanto?", "10")
        s.click("Adicionar")
        s.click("Por porção do rótulo")
        assertEquals("", s.valueOf("Porção do rótulo, oz"))
    }
}
