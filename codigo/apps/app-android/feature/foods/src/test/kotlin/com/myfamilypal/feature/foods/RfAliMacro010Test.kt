package com.myfamilypal.feature.foods

import androidx.compose.ui.test.hasContentDescription
import androidx.compose.ui.test.hasSetTextAction
import androidx.compose.ui.test.onAllNodesWithContentDescription
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.navigation.SuggestedTarget
import com.myfamilypal.core.navigation.UnitChoice
import com.myfamilypal.core.navigation.UnitsInUse
import com.myfamilypal.feature.foods.domain.FoodsGateway
import com.myfamilypal.feature.foods.domain.SuggestionHealthWrites
import com.myfamilypal.feature.foods.domain.TargetsInput
import com.myfamilypal.feature.foods.domain.TargetsOrigin
import com.myfamilypal.feature.foods.fake.FakeHealth
import com.myfamilypal.feature.foods.fake.FakeWeight
import java.time.LocalDate
import kotlin.test.AfterTest
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertTrue

/** The account is the fake's, as the service does it (RN-ALI-MACRO-013); the numbers are the Gherkin's. */
class RfAliMacro010Test : FoodsScreenTest() {
    @AfterTest
    fun units() = UnitsInUse.set(UnitChoice.International)

    /** Marina as in the Gherkin: 35 years, female, 165 cm and 72 kg, no weight goal (opened by her). */
    private fun FoodsScreens.marina(change: (FakeHealth) -> FakeHealth = { it }) = apply {
        world.state.context = world.state.context!!.copy(memberId = "marina")
        world.state.diary.health["marina"] = change(
            FakeHealth("female", LocalDate.parse("1991-03-20"), 165.0, "moderate", weights = listOf(FakeWeight(LocalDate.parse("2026-12-05"), "2026-12-05T08:00:00-03:00", 72.0))),
        )
        targetsSuggest("marina")
    }

    private fun FoodsScreens.guilherme(change: (FakeHealth) -> FakeHealth = { it }) = apply {
        world.state.diary.health["guilherme"] = change(world.state.diary.health.getValue("guilherme"))
        targetsSuggest()
    }

    private fun hasField(label: String) = compose.onAllNodes(hasContentDescription(label, substring = true) and hasSetTextAction()).fetchSemanticsNodes().isNotEmpty()

    @Test
    fun `(RF-ALI-MACRO-010) C01 Perder peso`() {
        s.marina()
        s.type("Peso alvo", "68")
        s.exists("1.800")
        s.exists("Gasto estimado 2.190 kcal por dia (1.415 em repouso × 1,55, moderado), menos 396 kcal pelo ritmo (0,5% de 72 kg = 0,36 kg por semana)")
        s.exists("203 g", substring = true)
        s.exists("não uma orientação profissional", substring = true)
        assertTrue(s.enabled("Usar esta meta"))
        s.click("Ajustar")
        assertEquals<MfpRoute>(MfpRoute.MacroTargetsEdit("marina", SuggestedTarget(1800, 45, 25, 30)), s.world.navigator.routes.last())
    }

    @Test
    fun `(RF-ALI-MACRO-010) C01 Ajustar abre a edição com a sugestão`() {
        s.targetsEdit(suggested = SuggestedTarget(1800, 45, 25, 30))
        assertEquals("1800", s.valueOf("Calorias por dia"))
        assertEquals("45", s.valueOf("Carboidrato"))
        s.click("Salvar")
        assertEquals(1800.0, s.storedTargets()?.kcal)
        // The suggestion keeps the split of the goal of losing weight (RN-ALI-MACRO-012).
        assertEquals(TargetsOrigin.DefaultSplit, s.storedTargets()?.origin)
    }

    @Test
    fun `(RF-ALI-MACRO-010) C02 Usar a sugestão`() {
        s.marina()
        s.type("Peso alvo", "68")
        s.click("Usar esta meta")
        // The weight goal goes to the health area, named as the health area names it (DIV-231); then the target.
        val health = s.world.state.diary.health.getValue("marina")
        assertEquals(68.0, health.goalTargetKg)
        assertEquals("Chegar a 68 kg", health.goalTitle)
        assertEquals(1800.0, s.storedTargets("marina")?.kcal)
        assertEquals(TargetsOrigin.Suggested, s.storedTargets("marina")?.origin)
        assertEquals(1, s.world.navigator.backs)
    }

    @Test
    fun `(RF-ALI-MACRO-010) C02 A meta falha depois do objetivo, e tentar de novo não cria outro objetivo`() {
        var goals = 0
        var refuse = true
        val world = FoodsWorld(service = { real ->
            object : FoodsGateway by real {
                override suspend fun writeSuggestionHealth(familyId: String, memberId: String, writes: SuggestionHealthWrites, today: LocalDate) =
                    real.writeSuggestionHealth(familyId, memberId, writes, today).also { if (writes.weightGoal != null) goals += 1 }

                override suspend fun setMemberMacroTargets(familyId: String, memberId: String, targets: TargetsInput) =
                    if (refuse) MfpResult.Failure(MfpError.Network()) else real.setMemberMacroTargets(familyId, memberId, targets)
            }
        })
        val s = FoodsScreens(compose, world).marina()
        s.type("Peso alvo", "68")
        s.click("Usar esta meta")
        assertEquals(0, world.navigator.backs)
        refuse = false
        s.click("Usar esta meta")
        assertEquals(1, goals)
        assertEquals(1800.0, s.storedTargets("marina")?.kcal)
    }

    @Test
    fun `(RF-ALI-MACRO-010) C03 Objetivo de peso já existe`() {
        s.guilherme()
        // Guilherme has the active goal "Chegar a 78 kg" at 80 kg: the screen brings "Perder peso" and asks no weight.
        assertFalse(hasField("Peso alvo"))
        assertFalse(hasField("Peso atual"))
        s.exists("Seu objetivo de peso: “Chegar a 78 kg”.")
        s.exists("2.200")
        s.exists("Ritmo por semana", substring = true)
    }

    @Test
    fun `(RF-ALI-MACRO-010) C03 Objetivo de peso já existe, com o nome que o membro deu`() {
        s.guilherme { it.copy(goalTitle = "Voltar aos 78 kg") }
        s.exists("Seu objetivo de peso: “Voltar aos 78 kg”.")
    }

    @Test
    fun `(RF-ALI-MACRO-010) C04 Gasto em repouso informado`() {
        s.guilherme { it.copy(sex = null, birthDate = null, heightCm = null) }
        s.click("Manter peso")
        s.click("Informar meu gasto em repouso")
        assertFalse(s.enabled("Usar esta meta"))
        s.type("Gasto em repouso (kcal", "1750")
        s.exists("2.710")
        assertFalse(hasField("Altura"))
    }

    @Test
    fun `(RF-ALI-MACRO-010) C05 Ritmos aceitos`() {
        s.guilherme()
        s.exists("0,5% do peso por semana é o ritmo recomendado.")
        s.pick("Ritmo por semana: 0,5% do peso · 0,4 kg", "1% do peso · 0,8 kg")
        s.exists("1% do peso · 0,8 kg")
        s.exists("menos 880 kcal pelo ritmo (1% de 80 kg = 0,8 kg por semana)", substring = true)
    }

    @Test
    fun `(RF-ALI-MACRO-010) C06 Manter o peso`() {
        s.guilherme()
        s.click("Manter peso")
        s.idle(1)
        s.absent("o ritmo recomendado", substring = true)
        s.exists("2.640")
        s.exists("Gasto estimado 2.640 kcal por dia (1.703 em repouso × 1,55, moderado)")
    }

    @Test
    fun `(RF-ALI-MACRO-010) C07 Piso de segurança`() {
        s.marina { it.copy(heightCm = 150.0, activityLevel = "sedentary", weights = listOf(FakeWeight(LocalDate.parse("2026-12-05"), "2026-12-05T08:00:00-03:00", 50.0))) }
        s.type("Peso alvo", "45")
        s.pick("Ritmo por semana: 0,5% do peso · 0,25 kg", "1% do peso · 0,5 kg")
        s.idle(1)
        s.exists("1.200")
        s.exists("O app não sugere menos que 1.200 kcal por dia. Com um ritmo menor, a conta fica acima desse piso.")
    }

    @Test
    fun `(RF-ALI-MACRO-010) C08 Falta altura, sexo ou idade`() {
        s.marina { it.copy(heightCm = null) }
        s.type("Peso alvo", "68")
        assertTrue(hasField("Altura"))
        s.exists("O que você informar aqui fica no seu perfil de saúde", substring = true)
        s.exists("Sem esses dados, o cálculo não é feito. A meta manual continua disponível.")
        assertFalse(s.enabled("Usar esta meta"))
        s.type("Altura", "165")
        s.exists("1.800")
        assertTrue(hasField("Altura"))
        s.click("Usar esta meta")
        assertEquals(165.0, s.world.state.diary.health.getValue("marina").heightCm)
    }

    @Test
    fun `(RF-ALI-MACRO-010) C09 Dependente`() {
        s.targets("lia")
        s.exists("O My Family Pal não substitui a orientação de um pediatra ou nutricionista.", substring = true)
        s.absent("Calcular uma meta sugerida")
        s.absent("Calcular uma sugestão")
        s.targetsSuggest("lia")
        s.exists("Para dependentes o app não calcula sugestão: a meta é a que um adulto da família definir.")
        s.absent("Usar esta meta")
    }

    @Test
    fun `(RF-ALI-MACRO-010) RN-ALI-MACRO-014 o alvo precisa combinar com o objetivo`() {
        s.marina()
        s.type("Peso alvo", "75")
        s.exists("Para perder peso, o alvo precisa ser menor que o peso atual (72 kg).")
        assertFalse(s.enabled("Usar esta meta"))
        s.click("Ganhar peso")
        s.idle(1)
        s.exists("mais 396 kcal pelo ritmo", substring = true)
    }

    @Test
    fun `(RF-ALI-MACRO-010) o peso em libras vai em kg para o serviço`() {
        UnitsInUse.set(UnitChoice.Imperial)
        s.marina { it.copy(weights = emptyList()) }
        s.type("Peso atual (lb)", "158.7")
        s.type("Peso alvo (lb)", "150")
        s.click("Usar esta meta")
        val health = s.world.state.diary.health.getValue("marina")
        assertEquals(71.99, health.latestWeight)
        assertEquals(68.04, health.goalTargetKg)
        assertEquals("Chegar a 150 lb", health.goalTitle)
    }

    @Test
    fun `(RF-ALI-MACRO-010) a preferência que chega com a tela aberta limpa o peso digitado em kg`() {
        UnitsInUse.set(UnitChoice.International)
        s.marina { it.copy(weights = emptyList()) }
        s.type("Peso atual (kg)", "72")
        s.type("Peso alvo (kg)", "68")
        UnitsInUse.set(UnitChoice.Imperial)
        s.idle()
        assertEquals("", s.valueOf("Peso atual (lb)"))
        assertEquals("", s.valueOf("Peso alvo (lb)"))
    }

    @Test
    fun `(RF-ALI-MACRO-010) a meta oferece o cálculo, com e sem meta`() {
        s.targets()
        s.click("Calcular uma meta sugerida")
        assertEquals<MfpRoute>(MfpRoute.MacroTargetsSuggest("guilherme"), s.world.navigator.routes.last())
        s.exists("Definida por calorias e %. Sugerida em 20 nov a partir do objetivo “Chegar a 78 kg”.")
        s.noTarget().targets()
        s.click("Calcular uma sugestão")
        assertEquals(2, s.world.navigator.routes.size)
    }

    @Test
    fun `(RF-ALI-MACRO-010) C04 a faixa do gasto em repouso é a do perfil de saúde (DEC-1951)`() {
        s.guilherme { it.copy(restingKcal = 600) }
        s.click("Manter peso")
        s.idle(1)
        assertTrue(s.enabled("Usar esta meta"))
        s.type("Gasto em repouso (kcal", "4200")
        s.idle(1)
        assertTrue(s.enabled("Usar esta meta"))
        s.type("Gasto em repouso (kcal", "499")
        s.idle(1)
        assertFalse(s.enabled("Usar esta meta"))
    }
}
