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
    fun `(RF-ALI-RESTRICAO-004) C05 Restrições de alguém não lidas na página da refeição - diz de quem, mantém os outros avisos e tenta de novo`() {
        var fails = true
        val s = screens(notReading("lia") { fails }.withDraft())
        s.meal(LocalDate.of(2026, 12, 16), Meal.Dinner)
        s.exists("Não foi possível ler as restrições de Lia.")
        s.swap(pickedRecipe("receita-frango-ao-curry-com-arroz", "Frango ao curry com arroz"))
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
        s.click("Buscar alimento ou receita")
        s.pick(pickedRecipe("receita-frango-ao-curry-com-arroz", "Frango ao curry com arroz"))
        vm.goTo(1)
        s.idle()
        s.click("Copiar de segunda")
        s.exists("Vegetariana. Leite.")
        s.absent("Contém leite: Guilherme", substring = true)
        s.tap("Fechar")
        failing = false
        vm.refresh()
        s.click("Copiar de segunda")
        s.exists("Não combina com a dieta de Marina. Contém leite: Guilherme.")
    }
}

private const val NOTE = "Usa as receitas da família"
