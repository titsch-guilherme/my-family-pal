package com.myfamilypal.feature.menu

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.common.map
import com.myfamilypal.feature.menu.domain.Meal
import com.myfamilypal.feature.menu.domain.MemberRestrictions
import com.myfamilypal.feature.menu.domain.MenuGateway
import com.myfamilypal.feature.menu.domain.RecipeInfo
import com.myfamilypal.feature.menu.fake.FAKE_MENU_RECIPES
import com.myfamilypal.feature.menu.fake.FakeMenuPersona
import java.time.LocalDate
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue
import kotlinx.coroutines.CompletableDeferred

/** RF-ALI-RESTRICAO-004: restrictions in the menu (C01 is the service's: the generator leaves the recipe out). */
class RfAliRestricao004Test : MenuScreenTest() {
    @Test
    fun `(RF-ALI-RESTRICAO-004) C02 Dieta de um membro - todas as refeições geradas são compatíveis com a dieta vegetariana`() {
        val w = MenuWorld().withDraft()
        val recipes = FAKE_MENU_RECIPES.associateBy { it.recipeId }
        assertTrue(w.menu(NEXT_WEEK)!!.meals.none { "vegetarian" in recipes.getValue(it.recipeId).notForDiets })
        val s = screens(w)
        s.week(NEXT_WEEK)
        s.click("Seg 14")
        s.exists("Salada de grão-de-bico")
        s.absent("Frango ao curry com arroz")
    }

    @Test
    fun `(RF-ALI-RESTRICAO-004) a frase de Gerar cardápio só aparece depois de ler as restrições de todos (DIV-2581)`() {
        val hold = CompletableDeferred<Unit>()
        val s = generating { real, familyId, memberId ->
            if (memberId == "lia") hold.await()
            real.getRestrictions(familyId, memberId)
        }
        s.absent(NOTE, substring = true)
        s.exists("Gerar")
        hold.complete(Unit)
        s.idle()
        s.exists("$NOTE, as metas e as restrições de cada um (sem leite", substring = true)
        s.exists("dieta vegetariana para Marina", substring = true)
    }

    @Test
    fun `(RF-ALI-RESTRICAO-004) sem as restrições de alguém, Gerar cardápio não fala delas, e ao abrir de novo lê outra vez (DIV-2581)`() {
        var fails = true
        val s = generating { real, familyId, memberId ->
            if (fails && memberId == "lia") MfpResult.Failure(MfpError.Network()) else real.getRestrictions(familyId, memberId)
        }
        s.absent(NOTE, substring = true)
        s.absent("sem restrições à mesa", substring = true)
        fails = false
        s.tap("Fechar")
        s.click("Gerar cardápio")
        s.exists(NOTE, substring = true)
    }

    @Test
    fun `(RF-ALI-RESTRICAO-004) ninguém com restrição - Gerar cardápio diz sem restrições à mesa`() {
        val s = generating { _, _, memberId ->
            // Lia has a record without any restriction; the others never filled theirs in.
            MfpResult.Success(if (memberId == "lia") MemberRestrictions(memberId, null, emptyList(), emptyList()) else null)
        }
        s.exists("(sem restrições à mesa)", substring = true)
    }

    @Test
    fun `(RF-ALI-RESTRICAO-004) sem a lista de membros, Gerar cardápio não diz que não há restrições (DIV-2581)`() {
        val s = screens(MenuWorld { real ->
            object : MenuGateway by real {
                // As the service's answer when the list of members fails.
                override suspend fun getContext() = real.getContext().map { it?.copy(members = emptyList()) }
            }
        })
        s.week(NEXT_WEEK)
        s.click("Gerar cardápio")
        s.exists("Gerar")
        s.absent(NOTE, substring = true)
        s.absent("sem restrições à mesa", substring = true)
    }

    @Test
    fun `(RF-ALI-RESTRICAO-004) uma alergia cadastrada em outro aparelho aparece ao abrir Gerar cardápio de novo (DIV-2581)`() {
        var set = false
        val s = generating { real, familyId, memberId -> if (set) real.getRestrictions(familyId, memberId) else MfpResult.Success(null) }
        s.exists("(sem restrições à mesa)", substring = true)
        s.tap("Fechar")
        set = true
        s.click("Gerar cardápio")
        s.exists("(sem leite", substring = true)
        s.absent("sem restrições à mesa", substring = true)
    }

    private fun generating(read: suspend (MenuGateway, String, String) -> MfpResult<MemberRestrictions?>): MenuScreens {
        val s = screens(MenuWorld { real ->
            object : MenuGateway by real {
                override suspend fun getRestrictions(familyId: String, memberId: String) = read(real, familyId, memberId)
            }
        })
        s.week(NEXT_WEEK)
        s.click("Gerar cardápio")
        return s
    }

    @Test
    fun `(RF-ALI-RESTRICAO-004) C03 Poucas receitas compatíveis - avisa e lista as restrições que mais limitaram`() {
        val s = screens(MenuWorld().withDraft())
        s.week(NEXT_WEEK)
        s.click("Mais 2 avisos")
        s.exists("Poucas receitas compatíveis com as restrições da família")
        s.exists("Mais limitaram: ", substring = true)
        s.exists("vegetariana", substring = true)
        s.exists("leite", substring = true)
    }

    @Test
    fun `(RF-ALI-RESTRICAO-004) C04 Troca manual de receita - avisa a restrição de quem come e pede confirmação antes de trocar`() {
        val s = screens(MenuWorld().withDraft())
        s.meal(LocalDate.of(2026, 12, 16), Meal.Dinner)
        s.click("Trocar a receita")
        s.clickLast("Frango ao curry com arroz")
        s.exists("Usar “Frango ao curry com arroz” no jantar?")
        s.exists("Contém leite (creme de leite): atenção à intolerância à lactose de Guilherme", substring = true)
        s.exists("Não combina com a dieta vegetariana de Marina", substring = true)
        assertEquals(listOf("Omelete de legumes"), s.mealNames())
        s.click("Usar mesmo assim")
        assertEquals(listOf("Frango ao curry com arroz"), s.mealNames())
    }

    @Test
    fun `(RF-ALI-RESTRICAO-004) C04 sem os detalhes da receita, a troca também avisa e pede confirmação`() {
        val s = swappingWithout(restrictions = false)
        s.exists("Usar “Frango ao curry com arroz” no jantar?")
        s.exists("Contém leite: atenção à intolerância à lactose de Guilherme", substring = true)
        s.exists("Não combina com a dieta vegetariana de Marina", substring = true)
        assertEquals(listOf("Omelete de legumes"), s.mealNames())
        s.click("Usar mesmo assim")
        assertEquals(listOf("Frango ao curry com arroz"), s.mealNames())
    }

    @Test
    fun `(RF-ALI-RESTRICAO-004) C04 sem as restrições da família, a troca pergunta com o que a lista de receitas já diz`() {
        val s = swappingWithout(restrictions = true)
        s.exists("Usar “Frango ao curry com arroz” no jantar?")
        s.exists("Leite.", substring = true)
        s.click("Cancelar")
        assertEquals(listOf("Omelete de legumes"), s.mealNames())
    }

    @Test
    fun `(RF-ALI-RESTRICAO-004) C04 uma restrição cadastrada depois de a refeição abrir também pergunta antes de trocar`() {
        var set = false
        val world = MenuWorld { real ->
            object : MenuGateway by real {
                // The list never tells it: it may come from before the restriction.
                override suspend fun listDishes(familyId: String, date: LocalDate) =
                    (real.listDishes(familyId, date) as MfpResult.Success).let { r -> MfpResult.Success(r.value.map { it.copy(warnings = emptyList()) }) }
                override suspend fun getRestrictions(familyId: String, memberId: String): MfpResult<MemberRestrictions?> =
                    if (set) real.getRestrictions(familyId, memberId) else MfpResult.Success(null)
            }
        }
        val s = screens(world.withDraft())
        s.meal(LocalDate.of(2026, 12, 16), Meal.Dinner)
        s.click("Trocar a receita")
        s.tap("Fechar")
        set = true
        s.click("Trocar a receita")
        s.clickLast("Frango ao curry com arroz")
        s.exists("Usar “Frango ao curry com arroz” no jantar?")
        s.exists("Contém leite (creme de leite): atenção à intolerância à lactose de Guilherme", substring = true)
        assertEquals(listOf("Omelete de legumes"), s.mealNames())
    }

    @Test
    fun `(RF-ALI-RESTRICAO-004) C04 sem as restrições de uma pessoa, a pergunta traz também o conflito que só a lista de receitas diz`() {
        val world = MenuWorld { real ->
            object : MenuGateway by real {
                override suspend fun getRestrictions(familyId: String, memberId: String): MfpResult<MemberRestrictions?> =
                    if (memberId == "marina") real.getRestrictions(familyId, memberId) else MfpResult.Failure(MfpError.Network())
            }
        }
        val s = screens(world.withDraft())
        s.meal(LocalDate.of(2026, 12, 16), Meal.Dinner)
        s.click("Trocar a receita")
        s.clickLast("Frango ao curry com arroz")
        s.exists("Não combina com a dieta vegetariana de Marina.", substring = true)
        s.exists("Leite.", substring = true)
        s.exists("Não foi possível ler as restrições de Guilherme e Lia.", substring = true)
    }

    @Test
    fun `(RF-ALI-RESTRICAO-004) C04 a restrição que não pôde ser lida ao abrir é lida de novo antes de trocar (DIV-2582)`() {
        val s = swappingAfterFailure(again = false)
        s.exists("Contém leite (creme de leite): atenção à intolerância à lactose de Guilherme", substring = true)
        assertEquals(listOf("Omelete de legumes"), s.mealNames())
    }

    @Test
    fun `(RF-ALI-RESTRICAO-004) C04 a restrição que não pôde ser lida nem de novo pergunta pelo que a lista de agora diz (DIV-2582)`() {
        val s = swappingAfterFailure(again = true)
        s.exists("Usar “Frango ao curry com arroz” no jantar?")
        s.exists("Leite.", substring = true)
        s.exists("Não foi possível ler as restrições de Guilherme.", substring = true)
        assertEquals(listOf("Omelete de legumes"), s.mealNames())
    }

    @Test
    fun `(RF-ALI-RESTRICAO-004) C06 Trocar a receita sem ler as restrições de alguém - avisa de quem foi lido e diz quem não foi`() {
        val s = screens(notReading("marina").withDraft())
        s.meal(LocalDate.of(2026, 12, 16), Meal.Dinner)
        s.click("Trocar a receita")
        s.clickLast("Frango ao curry com arroz")
        s.exists("Usar “Frango ao curry com arroz” no jantar?")
        s.exists("Contém leite (creme de leite): atenção à intolerância à lactose de Guilherme.", substring = true)
        s.exists("Vegetariana. Não foi possível ler as restrições de Marina.", substring = true)
        assertEquals(listOf("Omelete de legumes"), s.mealNames())
    }

    @Test
    fun `(RF-ALI-RESTRICAO-004) C06 Trocar a receita sem ler as restrições de alguém - pergunta também sem conflito com quem foi lido`() {
        val s = screens(notReading("lia").withDraft())
        s.meal(LocalDate.of(2026, 12, 16), Meal.Dinner)
        s.click("Trocar a receita")
        s.clickLast("Salada de grão-de-bico")
        s.exists("Usar “Salada de grão-de-bico” no jantar?")
        s.click("Cancelar")
        s.exists("Omelete de legumes")
    }

    @Test
    fun `(RF-ALI-RESTRICAO-004) C06 sem a lista da família, a troca também pergunta`() {
        val world = MenuWorld { real ->
            object : MenuGateway by real {
                override suspend fun getContext() = real.getContext().map { it?.copy(members = emptyList()) }
            }
        }
        val s = screens(world.withDraft())
        s.meal(LocalDate.of(2026, 12, 16), Meal.Dinner)
        s.click("Trocar a receita")
        s.clickLast("Salada de grão-de-bico")
        s.exists("Usar “Salada de grão-de-bico” no jantar?")
        s.click("Usar mesmo assim")
        s.exists("Salada de grão-de-bico")
    }

    @Test
    fun `(RF-ALI-RESTRICAO-004) C05 Restrições de alguém não lidas na página da refeição - diz de quem, mantém os outros avisos e tenta de novo`() {
        var fails = true
        val s = screens(notReading("lia") { fails }.withDraft())
        s.meal(LocalDate.of(2026, 12, 16), Meal.Dinner)
        s.exists("Não foi possível ler as restrições de Lia.")
        s.click("Trocar a receita")
        s.clickLast("Frango ao curry com arroz")
        s.click("Usar mesmo assim")
        s.exists("Contém leite (creme de leite): atenção à intolerância à lactose de Guilherme.")
        s.exists("Não foi possível ler as restrições de Lia.")
        s.click("Tentar de novo")
        s.exists("Não foi possível ler as restrições de Lia.")
        fails = false
        s.click("Tentar de novo")
        s.absent("Não foi possível ler as restrições", substring = true)
        // The dish swapped in, not saved yet, stays.
        s.exists("Frango ao curry com arroz")
        s.exists("Contém leite (creme de leite): atenção à intolerância à lactose de Guilherme.")
    }

    @Test
    fun `(RF-ALI-RESTRICAO-004) C05 Restrições de várias pessoas não lidas - o aviso junta os nomes`() {
        val s = screens(notReading("marina", "lia").withDraft())
        s.meal(LocalDate.of(2026, 12, 16), Meal.Dinner)
        s.exists("Não foi possível ler as restrições de Marina e Lia.")
    }

    private fun notReading(vararg members: String, fails: () -> Boolean = { true }) = MenuWorld { real ->
        object : MenuGateway by real {
            override suspend fun getRestrictions(familyId: String, memberId: String): MfpResult<MemberRestrictions?> =
                if (memberId in members && fails()) MfpResult.Failure(MfpError.Network()) else real.getRestrictions(familyId, memberId)
        }
    }

    @Test
    fun `(RF-ALI-RESTRICAO-004) sem ler as de todos, o passo a passo não diz o que considera nem deixa alguém de fora do aviso (DIV-2582)`() {
        var failing = true
        val world = MenuWorld(FakeMenuPersona.Planning) { real ->
            object : MenuGateway by real {
                override suspend fun getRestrictions(familyId: String, memberId: String): MfpResult<MemberRestrictions?> =
                    if (failing && memberId == "marina") MfpResult.Failure(MfpError.Network()) else real.getRestrictions(familyId, memberId)
            }
        }
        val s = screens(world)
        val vm = s.plan()
        s.exists("O que o app já considera")
        s.absent("para Guilherme", substring = true)
        vm.begin(listOf(Meal.Lunch))
        s.idle()
        s.click("Ver todas")
        s.exists("Vegetariana. Leite.")
        s.absent("Contém leite: Guilherme", substring = true)
        s.tap("Fechar")
        failing = false
        vm.refresh()
        s.click("Ver todas")
        s.exists("Não combina com a dieta de Marina. Contém leite: Guilherme.")
    }

    @Test
    fun `(RF-ALI-RESTRICAO-004) C04 a receita escolhida enquanto a refeição ainda carrega espera as restrições antes de trocar`() {
        val targets = CompletableDeferred<Unit>()
        val restrictions = CompletableDeferred<Unit>()
        val world = MenuWorld { real ->
            object : MenuGateway by real {
                override suspend fun listDishes(familyId: String, date: LocalDate) =
                    (real.listDishes(familyId, date) as MfpResult.Success).let { r -> MfpResult.Success(r.value.map { it.copy(warnings = emptyList()) }) }
                override suspend fun getTargets(familyId: String, memberId: String) = targets.await().let { real.getTargets(familyId, memberId) }
                override suspend fun getRestrictions(familyId: String, memberId: String) = restrictions.await().let { real.getRestrictions(familyId, memberId) }
            }
        }
        val s = screens(world.withDraft())
        s.meal(LocalDate.of(2026, 12, 16), Meal.Dinner)
        s.click("Trocar a receita")
        s.clickLast("Frango ao curry com arroz")
        targets.complete(Unit)
        s.exists("Omelete de legumes")
        restrictions.complete(Unit)
        s.exists("Usar “Frango ao curry com arroz” no jantar?")
        s.exists("Contém leite (creme de leite): atenção à intolerância à lactose de Guilherme", substring = true)
        assertEquals(listOf("Omelete de legumes"), s.mealNames())
    }

    @Test
    fun `(RF-ALI-RESTRICAO-004) C04 abrir a lista de novo enquanto as restrições são lidas desiste da receita escolhida antes (DIV-2582)`() {
        var hold: CompletableDeferred<Unit>? = null
        val world = MenuWorld { real ->
            object : MenuGateway by real {
                override suspend fun getRestrictions(familyId: String, memberId: String): MfpResult<MemberRestrictions?> {
                    hold?.await()
                    return if (hold == null) MfpResult.Failure(MfpError.Network()) else real.getRestrictions(familyId, memberId)
                }
            }
        }
        val s = screens(world.withDraft())
        s.meal(LocalDate.of(2026, 12, 16), Meal.Dinner)
        s.click("Trocar a receita")
        hold = CompletableDeferred()
        s.clickLast("Frango ao curry com arroz")
        s.click("Trocar a receita")
        hold!!.complete(Unit)
        s.idle()
        s.absent("Usar “Frango ao curry com arroz” no jantar?")
        s.exists("Escolher a receita")
    }

    /**
     * The dinner being swapped for the curry when Guilherme's restrictions fail on opening it and, with [again], also when
     * read again; the list that opened with it was from before the restriction.
     */
    private fun swappingAfterFailure(again: Boolean): MenuScreens {
        var picking = false
        val world = MenuWorld { real ->
            object : MenuGateway by real {
                override suspend fun listDishes(familyId: String, date: LocalDate) =
                    real.listDishes(familyId, date).map { all -> if (picking) all else all.map { it.copy(warnings = emptyList()) } }
                override suspend fun getRestrictions(familyId: String, memberId: String): MfpResult<MemberRestrictions?> = when {
                    memberId != "guilherme" -> MfpResult.Success(null)
                    picking && !again -> real.getRestrictions(familyId, memberId)
                    else -> MfpResult.Failure(MfpError.Network())
                }
            }
        }
        val s = screens(world.withDraft())
        s.meal(LocalDate.of(2026, 12, 16), Meal.Dinner)
        s.click("Trocar a receita")
        picking = true
        s.clickLast("Frango ao curry com arroz")
        return s
    }

    /** The dinner being swapped for the curry while the service does not give the recipe nor, with [restrictions], who has which. */
    private fun swappingWithout(restrictions: Boolean): MenuScreens {
        val world = MenuWorld { real ->
            object : MenuGateway by real {
                override suspend fun getRecipe(familyId: String, recipeId: String): MfpResult<RecipeInfo> = MfpResult.Failure(MfpError.Network())
                override suspend fun getRestrictions(familyId: String, memberId: String): MfpResult<MemberRestrictions?> =
                    if (restrictions) MfpResult.Failure(MfpError.Network()) else real.getRestrictions(familyId, memberId)
            }
        }
        val s = screens(world.withDraft())
        s.meal(LocalDate.of(2026, 12, 16), Meal.Dinner)
        s.click("Trocar a receita")
        s.clickLast("Frango ao curry com arroz")
        return s
    }
}

private const val NOTE = "Usa as receitas da família"
