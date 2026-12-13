package com.myfamilypal.feature.foods

import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.foods.fake.FakePersona
import com.myfamilypal.feature.foods.fake.FakeTargets
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertNull
import kotlin.test.assertTrue

/** Guilherme without a target (prototype MetaNutricional, state `vazio`). */
private fun FoodsScreens.noTarget() = apply { world.state.diary.targets["guilherme"] = FakeTargets(null, emptyList()) }

private fun FoodsScreens.stored(member: String = "guilherme") = world.state.diary.targets[member]?.targets

class RfAliMacro001Test : FoodsScreenTest() {
    @Test
    fun `(RF-ALI-MACRO-001) C01 Meta completa`() {
        s.noTarget().targetsEdit()
        s.type("Proteína", "160")
        s.type("Carboidrato", "300")
        s.type("Gordura", "70")
        s.exists("Total: 2.470 kcal", substring = true)
        s.click("Salvar")
        val t = s.stored()!!
        assertEquals(160.0, t.proteinG)
        assertEquals(300.0, t.carbsG)
        assertEquals(70.0, t.fatG)
        assertFalse(t.percentMode)
        assertEquals(1, s.world.navigator.backs)
        s.targets()
        s.exists("2.470")
        s.exists("Meta salva.")
        s.exists("A meta é um ponto de partida e não substitui a orientação de um profissional de saúde.")
    }

    @Test
    fun `(RF-ALI-MACRO-001) C02 Meta parcial`() {
        s.noTarget().targetsEdit()
        s.type("Proteína", "160")
        s.click("Salvar")
        val t = s.stored()!!
        assertEquals(160.0, t.proteinG)
        assertNull(t.carbsG)
        assertNull(t.fatG)
        assertNull(t.kcal)
        s.targets()
        s.exists("Meta diária")
        s.absent("kcal")
    }

    @Test
    fun `(RF-ALI-MACRO-001) C03 Valor inválido`() {
        s.noTarget().targetsEdit()
        s.click("Salvar")
        s.exists("Preencha pelo menos um macro.")
        s.type("Proteína", "-5")
        s.click("Salvar")
        s.exists("Use gramas inteiros", substring = true)
        assertNull(s.stored())
    }
}

class RfAliMacro002Test : FoodsScreenTest() {
    @Test
    fun `(RF-ALI-MACRO-002) C01 Responsável define a meta`() {
        s.targetsEdit(member = "lia")
        s.exists("Meta da Lia.", substring = true)
        s.type("Proteína", "30")
        s.click("Salvar")
        assertEquals(30.0, s.stored("lia")!!.proteinG)
    }

    @Test
    fun `(RF-ALI-MACRO-002) C02 Outro adulto da família`() {
        s.targets(member = "lia")
        s.exists("Meta da Lia. Todo adulto da família é responsável por ela", substring = true)
        s.exists("Definir em gramas")
    }
}

class RfAliMacro002DependentTest : FoodsScreenTest() {
    override fun world() = FoodsWorld(FakePersona.Dependent)

    @Test
    fun `(RF-ALI-MACRO-002) C03 Dependente com conta vinculada`() {
        s.targetsEdit(member = "guilherme")
        s.type("Proteína", "35")
        s.click("Salvar")
        // A dependent sets only her own target, whatever member is asked for.
        assertEquals(35.0, s.stored("lia")!!.proteinG)
        s.targets()
        s.exists("Última alteração:", substring = true)
        assertTrue(s.count(" · você", substring = true) > 0)
    }
}

class RfAliMacro003Test : FoodsScreenTest() {
    @Test
    fun `(RF-ALI-MACRO-003) C01 Ver a própria meta`() {
        s.targets()
        s.exists("2.200")
        s.exists("248 g", substring = true)
        s.exists("Última alteração:", substring = true)
    }

    @Test
    fun `(RF-ALI-MACRO-003) C02 Sem meta`() {
        s.noTarget().targets()
        s.exists("Você ainda não tem meta")
        s.exists("o cardápio calcula as suas porções", substring = true)
    }
}

class RfAliMacro004Test : FoodsScreenTest() {
    @Test
    fun `(RF-ALI-MACRO-004) C01 Alteração`() {
        s.targetsEdit(member = "marina")
        assertEquals("110", s.valueOf("Proteína"))
        s.type("Proteína", "120")
        s.click("Salvar")
        val t = s.stored("marina")!!
        assertEquals(120.0, t.proteinG)
        assertEquals(200.0, t.carbsG)
        assertEquals(62.0, t.fatG)
    }
}

class RfAliMacro005Test : FoodsScreenTest() {
    @Test
    fun `(RF-ALI-MACRO-005) C01 Remoção`() {
        s.targets(member = "marina")
        s.click("Remover a meta")
        s.clickLast("Remover a meta")
        assertNull(s.stored("marina"))
        s.exists("Meta removida.")
    }
}

class RfAliMacro008Test : FoodsScreenTest() {
    @Test
    fun `(RF-ALI-MACRO-008) C01 Histórico`() {
        s.targets()
        s.click("Histórico de alterações")
        assertEquals(MfpRoute.MacroTargetsHistory("guilherme"), s.world.navigator.routes.last())
        s.targetsHistory()
        s.exists("Histórico da meta")
        s.exists("2.200 kcal · 45/25/30")
        assertTrue(s.world.state.diary.targets["guilherme"]!!.history.size >= 2)
    }
}

class RfAliMacro009Test : FoodsScreenTest() {
    @Test
    fun `(RF-ALI-MACRO-009) C01 Meta por calorias`() {
        s.targetsEdit(member = "marina")
        s.click("Calorias e %")
        s.type("Calorias por dia", "2000")
        s.type("Carboidrato", "50")
        s.type("Proteína", "20")
        s.type("Gordura", "30")
        s.exists("Soma 100%. Em gramas: 250 g · 100 g · 67 g.")
        s.click("Salvar")
        val t = s.stored("marina")!!
        assertTrue(t.percentMode)
        assertEquals(2000.0, t.kcal)
        assertEquals(250.0, t.carbsG)
        assertEquals(100.0, t.proteinG)
        assertEquals(67.0, t.fatG)
    }

    @Test
    fun `(RF-ALI-MACRO-009) C02 Soma diferente de 100%`() {
        s.targetsEdit()
        s.type("Carboidrato", "50")
        s.type("Proteína", "25")
        s.type("Gordura", "30")
        s.exists("Ajuste para somar 100%")
        assertFalse(s.enabled("Salvar"))
    }

    @Test
    fun `(RF-ALI-MACRO-009) C03 Mudar só as calorias`() {
        s.targetsEdit()
        s.type("Calorias por dia", "1800")
        assertEquals("45", s.valueOf("Carboidrato"))
        s.exists("Soma 100%. Em gramas: 203 g · 113 g · 60 g.")
    }

    @Test
    fun `(RF-ALI-MACRO-009) C04 Trocar de modo`() {
        s.targetsEdit()
        s.click("Gramas")
        assertEquals("248", s.valueOf("Carboidrato"))
        assertEquals("138", s.valueOf("Proteína"))
        assertEquals("73", s.valueOf("Gordura"))
    }
}

class RfAliMacro011Test : FoodsScreenTest() {
    @Test
    fun `(RF-ALI-MACRO-011) C01 Restaurar`() {
        s.targetsEdit()
        s.click("Restaurar a distribuição do objetivo (50/20/30)")
        assertEquals("50", s.valueOf("Carboidrato"))
        assertEquals("20", s.valueOf("Proteína"))
        assertEquals("30", s.valueOf("Gordura"))
    }

    @Test
    fun `(RF-ALI-MACRO-011) C02 Meta calculada`() {
        s.targetsEdit()
        s.click("Restaurar a distribuição", substring = true)
        // Back on the goal's split, the restore offer goes away.
        s.absent("Restaurar a distribuição", substring = true)
    }
}
