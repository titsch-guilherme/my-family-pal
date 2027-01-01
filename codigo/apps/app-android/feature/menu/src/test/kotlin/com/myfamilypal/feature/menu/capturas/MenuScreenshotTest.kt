package com.myfamilypal.feature.menu.capturas

import androidx.compose.ui.test.junit4.createComposeRule
import com.myfamilypal.feature.menu.fake.FAKE_FIRST_MENU_RECIPES
import com.myfamilypal.feature.menu.fake.FAKE_MENU_RECIPES
import com.myfamilypal.feature.menu.fake.FAKE_MENU_TODAY
import com.myfamilypal.feature.menu.fake.FAKE_PLATE
import com.myfamilypal.feature.menu.MenuScreens
import com.myfamilypal.feature.menu.MenuWorld
import com.myfamilypal.feature.menu.NEXT_WEEK
import com.myfamilypal.feature.menu.adapters.inbound.Load
import com.myfamilypal.feature.menu.adapters.inbound.MenuWeekViewModel
import com.myfamilypal.feature.menu.BREAD
import com.myfamilypal.feature.menu.FRUIT
import com.myfamilypal.feature.menu.HUMMUS
import com.myfamilypal.feature.menu.OMELETTE
import com.myfamilypal.feature.menu.PANCAKE
import com.myfamilypal.feature.menu.PASTA
import com.myfamilypal.feature.menu.PIE
import com.myfamilypal.feature.menu.PORRIDGE
import com.myfamilypal.feature.menu.RICE_EGG
import com.myfamilypal.feature.menu.SALAD
import com.myfamilypal.feature.menu.SHAKE
import com.myfamilypal.feature.menu.SOUP
import com.myfamilypal.feature.menu.TOFU
import com.myfamilypal.feature.menu.dayOf
import com.myfamilypal.feature.menu.pickedRecipe
import com.myfamilypal.feature.menu.planOf
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.menu.domain.MemberRestrictions
import com.myfamilypal.feature.menu.domain.MenuChoice
import com.myfamilypal.feature.menu.domain.MenuGateway
import com.myfamilypal.feature.menu.fake.FakeMenuPersona
import com.myfamilypal.feature.menu.domain.Meal
import com.myfamilypal.feature.menu.domain.MenuStatus
import com.myfamilypal.feature.menu.domain.ShoppingList
import kotlinx.coroutines.flow.MutableStateFlow
import org.junit.Rule
import org.junit.Test
import org.junit.rules.RuleChain
import org.junit.runner.RunWith
import org.robolectric.ParameterizedRobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import java.time.LocalDate

/**
 * Native captures of Cardápio (module 02) on Android (ADR-0044): every state of the roteiro with the in-memory gateway
 * seeded as the prototype Cardapio (Guilherme, Marina and Lia; today 12 Dec 2026), inside the app frame with Alimentação
 * selected, in compact, medium and expanded (DEC-332), light and dark. The same states as the iOS MenuSnapshotTests.
 * Records build/outputs/roborazzi/and-<id>-<size>[-escuro].png with `-Proborazzi.test.record=true`.
 */
@RunWith(ParameterizedRobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36])
class MenuScreenshotTest(private val v: Variante<MenuScreens>) {
    private val compose = createComposeRule()

    @get:Rule
    val regras: RuleChain = RuleChain.outerRule(QualifiersRule(v)).around(compose)

    @Test
    fun captura() {
        val world = when {
            v.caso.id.startsWith("cardapio-montar-") -> MenuWorld(FakeMenuPersona.Planning, ::PrototypeDays)
            v.caso.id.endsWith("-nao-lida") -> MenuWorld { LiaUnread(it) }
            else -> MenuWorld()
        }
        val s = MenuScreens(compose, world, Moldura.de(v))
        v.caso.roteiro(s)
        Moldura.gravar(compose, v)
    }

    companion object {
        private fun semana(rf: String, id: String, espera: Long = 2_000, roteiro: MenuScreens.() -> Unit) = Caso(listOf(rf), id, 0, true, espera = espera, roteiro = roteiro)
        private fun interna(rf: String, id: String, comFoco: Boolean = false, roteiro: MenuScreens.() -> Unit) = Caso(listOf(rf), id, 0, false, comFoco, roteiro = roteiro)

        /** "Gerando": the panel while the generator works (the fake answers at once, so the state is set directly). */
        @Suppress("UNCHECKED_CAST")
        private fun MenuWeekViewModel.gerando() {
            val field = MenuWeekViewModel::class.java.getDeclaredField("_state").apply { isAccessible = true }
            val flow = field.get(this) as MutableStateFlow<Load<MenuWeekViewModel.State>>
            val ready = flow.value as Load.Ready<MenuWeekViewModel.State>
            flow.value = Load.Ready(ready.value.copy(generatingWeek = ready.value.weekStart))
        }

        private fun montar(id: String, espera: Long = 2_000, rf: String = "RF-ALI-CARDAPIO-016", roteiro: MenuScreens.() -> Unit) =
            Caso(listOf(rf), "cardapio-montar-$id", 0, false, espera = espera, roteiro = roteiro)

        /** The prototype's seven days (`AUTO`), breakfast to dinner. */
        private val semanaMontada = listOf(
            listOf(BREAD, TOFU, SHAKE, OMELETTE), listOf(PORRIDGE, RICE_EGG, HUMMUS, OMELETTE), listOf(PANCAKE, PASTA, SHAKE, SOUP), listOf(BREAD, RICE_EGG, FRUIT, PIE),
            listOf(PORRIDGE, TOFU, SHAKE, PIE), listOf(PANCAKE, SALAD, HUMMUS, SOUP), listOf(BREAD, PASTA, FRUIT, OMELETTE),
        ).mapIndexed { i, dishes -> dayOf(NEXT_WEEK.plusDays(i.toLong()), dishes) }
        private val segunda = semanaMontada[0]
        private val terca = NEXT_WEEK.plusDays(1)

        /** The lunch the prototype makes in the search (`PLATE`). */
        private val almoco = MenuChoice(NEXT_WEEK, Meal.Lunch, null, FAKE_PLATE)

        /** The plan as it was left, at the first day still to choose or at [dia]. */
        private fun MenuScreens.montagem(escolhas: List<MenuChoice>, dia: Int? = null) = plan(resume = true, plan = planOf(escolhas)).also { vm ->
            dia?.let(vm::goTo)
            idle()
        }

        private val dia8 = LocalDate.of(2026, 12, 8)

        val casos: List<Caso<MenuScreens>> = listOf(
            semana("RF-ALI-CARDAPIO-001", "cardapio-semana") { week() },
            semana("RF-ALI-CARDAPIO-003", "cardapio-semana-atendida") {
                world.withTargetMet()
                week()
            },
            semana("RF-ALI-CARDAPIO-001", "cardapio-vazio") { week(NEXT_WEEK) },
            // The family that never planned a menu (the fake's FirstMenu persona over the shared world).
            semana("RF-ALI-CARDAPIO-013", "cardapio-guia") {
                world.state.menus = emptyMap()
                world.state.recipes = FAKE_MENU_RECIPES.filter { it.recipeId in FAKE_FIRST_MENU_RECIPES }
                world.state.withTargets = setOf("guilherme")
                week()
            },
            // r11 (DEC-337): `gerar` is generating again over the draft, from "Mais ações".
            semana("RF-ALI-CARDAPIO-006", "cardapio-gerar") {
                world.withDraft()
                week(NEXT_WEEK)
                tap("Mais ações")
                clickLast("Gerar cardápio")
            },
            semana("RF-ALI-CARDAPIO-018", "cardapio-gerando", espera = 100) {
                week(NEXT_WEEK).gerando()
                idle()
            },
            // The first phrase is always the same; the next ones are drawn, so the capture comes before them.
            semana("RF-ALI-CARDAPIO-018", "cardapio-gerando-demorado") {
                week(NEXT_WEEK).gerando()
                settle(15_000)
            },
            semana("RF-ALI-CARDAPIO-018", "cardapio-gerando-movimento-reduzido", espera = 100) {
                week(NEXT_WEEK).gerando()
                idle()
            },
            semana("RF-ALI-CARDAPIO-005", "cardapio-rascunho") {
                world.withDraft()
                week(NEXT_WEEK)
            },
            semana("RF-ALI-CARDAPIO-009", "cardapio-avisos") {
                world.withDraft()
                week(NEXT_WEEK)
                // Prototype `avisos`: the stack open (RN-ALI-CARDAPIO-015).
                click("Mais 2 avisos")
            },
            semana("RF-ALI-CARDAPIO-005", "cardapio-aprovar") {
                world.withDraft()
                week(NEXT_WEEK)
                click("Aprovar")
            },
            semana("RF-ALI-CARDAPIO-005", "cardapio-aprovado") {
                world.withDraft()
                week(NEXT_WEEK)
                click("Aprovar")
                clickLast("Aprovar")
            },
            interna("RF-ALI-CARDAPIO-004", "cardapio-refeicao") { meal(dia8, Meal.Lunch) },
            interna("RF-ALI-RESTRICAO-004", "cardapio-refeicao-nao-lida") { meal(dia8, Meal.Lunch) },
            interna("RF-ALI-CARDAPIO-010", "cardapio-duplicar-refeicao") {
                meal(dia8, Meal.Lunch)
                clickInPlace("Repetir em outros dias")
                click("Quinta, 10")
            },
            semana("RF-ALI-CARDAPIO-012", "cardapio-duplicar-semana") {
                week(NEXT_WEEK)
                click("Repetir uma semana")
            },
            semana("RF-ALI-CARDAPIO-019", "cardapio-mais-acoes") {
                week()
                tap("Mais ações")
            },
            semana("RF-ALI-CARDAPIO-019", "cardapio-limpar-dia") {
                week()
                tap("Mais ações")
                click("Limpar sábado, 12")
            },
            semana("RF-ALI-CARDAPIO-019", "cardapio-dia-limpo") {
                week()
                tap("Mais ações")
                click("Limpar sábado, 12")
                click("Limpar o dia")
            },
            semana("RF-ALI-CARDAPIO-020", "cardapio-descartar") {
                week()
                tap("Mais ações")
                click("Descartar o cardápio")
            },
            semana("RF-ALI-CARDAPIO-020", "cardapio-descartado") {
                week()
                tap("Mais ações")
                click("Descartar o cardápio")
                click("Descartar")
            },
            semana("RF-ALI-CARDAPIO-008", "cardapio-semana-passada") { week(LocalDate.of(2026, 11, 30)) },
            interna("RF-ALI-CARDAPIO-011", "cardapio-hoje") { today() },
            interna("RF-ALI-CARDAPIO-011", "cardapio-hoje-rascunho") {
                world.state.menus = world.state.menus.mapValues { it.value.copy(status = MenuStatus.Draft) }
                today()
            },
            semana("RF-ALI-CARDAPIO-014", "cardapio-semana-flexivel") {
                world.withFlexible()
                week()
            },
            interna("RF-ALI-CARDAPIO-014", "cardapio-refeicao-flexivel") {
                world.withFlexible()
                meal(FAKE_MENU_TODAY, Meal.Lunch)
            },
            interna("RF-ALI-CARDAPIO-015", "cardapio-refeicao-flexivel-ajustada") {
                world.withFlexible()
                meal(FAKE_MENU_TODAY, Meal.Lunch)
                type("Arroz branco cru, em gramas", "100")
                leaveField()
            },
            interna("RF-ALI-CARDAPIO-015", "cardapio-refeicao-flexivel-marina") {
                world.withFlexible()
                meal(FAKE_MENU_TODAY, Meal.Lunch)
                click("Marina")
                type("Arroz branco cru, em gramas", "50")
                leaveField()
            },
            interna("RF-ALI-CARDAPIO-015", "cardapio-refeicao-flexivel-lia") {
                world.withFlexible()
                meal(FAKE_MENU_TODAY, Meal.Lunch)
                click("Lia")
            },
            interna("RF-ALI-CARDAPIO-015", "cardapio-trocar-receita") {
                meal(dia8, Meal.Lunch)
                swap(pickedRecipe(SALAD, "Salada de grão-de-bico"))
            },
            semana("RF-ALI-CARDAPIO-021", "cardapio-semana-varios") {
                world.withSeveral()
                week()
            },
            interna("RF-ALI-CARDAPIO-021", "cardapio-refeicao-varios") {
                world.withSeveral()
                meal(FAKE_MENU_TODAY, Meal.Lunch)
            },
            montar("varios", rf = "RF-ALI-CARDAPIO-021") { montagem(segunda.take(1) + almoco) },
            montar("varios-pronto", rf = "RF-ALI-CARDAPIO-021") { montagem(listOf(segunda[0], almoco) + segunda.drop(2), dia = 0) },
            semana("RF-ALI-CARDAPIO-016", "cardapio-montar-continuar") {
                world.withPlan(planOf(semanaMontada.take(2).flatten()))
                week(NEXT_WEEK)
            },
            montar("inicio") { plan() },
            montar("dia") { montagem(segunda.take(1)) },
            montar("dia-pronto") { montagem(segunda, dia = 0) },
            montar("repetir") {
                montagem(segunda, dia = 0)
                tapInPlace("Repetir café da manhã em outros dias")
                listOf("Terça, 15", "Quarta, 16", "Quinta, 17").forEach { clickLast(it) }
            },
            montar("copiar") {
                montagem(segunda + MenuChoice(terca, Meal.Breakfast, PORRIDGE))
                clickInPlace("Copiar de segunda")
            },
            montar("copiar-primeiro") {
                montagem(segunda.take(1))
                clickInPlace("Copiar de domingo, 13")
            },
            montar("copiado") { montagem(segunda + MenuChoice(terca, Meal.Breakfast, PORRIDGE) + MenuChoice(terca, Meal.Lunch, OMELETTE)) },
            montar("completando", espera = 100, rf = "RF-ALI-CARDAPIO-018") {
                montagem(segunda)
                clickInPlace("Completar com o app")
            },
            montar("resumo") { montagem(semanaMontada.flatten()) },
            montar("substituir") {
                world.withDraft()
                montagem(semanaMontada.flatten())
                clickInPlace("Criar cardápio")
            },
            interna("RF-ALI-CARDAPIO-014", "cardapio-hoje-flexivel") {
                world.withFlexible()
                today()
            },
            interna("RF-ALI-COMPRAS-002", "compras-lista") { shopping() },
            interna("RF-ALI-COMPRAS-004", "compras-adicionar", comFoco = true) {
                shopping()
                click("Adicionar item")
            },
            interna("RF-ALI-COMPRAS-004", "compras-editar", comFoco = true) {
                shopping()
                click("Parmesão")
            },
            interna("RF-ALI-COMPRAS-004", "compras-removido") {
                shopping()
                click("Parmesão")
                tap("Remover")
            },
            interna("RF-ALI-COMPRAS-005", "compras-comprados") {
                shopping()
                clickInPlace("4 comprados")
            },
            interna("RF-ALI-COMPRAS-007", "compras-limpo") {
                shopping()
                clickInPlace("4 comprados")
                clickInPlace("Limpar comprados")
            },
            interna("RF-ALI-COMPRAS-006", "compras-mover") {
                shopping()
                tap("Mover Cebola")
            },
            interna("RF-ALI-COMPRAS-001", "compras-vazia") {
                world.state.shopping = ShoppingList()
                shopping()
            },
            interna("RF-ALI-COMPRAS-001", "compras-sem-conexao") {
                shopping()
                world.connectivity.set(false)
                idle()
            },
        )

        @JvmStatic
        @ParameterizedRobolectricTestRunner.Parameters(name = "{0}")
        fun variantes(): List<Array<Any>> = Moldura.variantes(casos)
    }
}

/** The prototype's `refeicaoNaoLida` and `trocarNaoLida`: Lia's restrictions cannot be read. */
private class LiaUnread(private val real: MenuGateway) : MenuGateway by real {
    override suspend fun getRestrictions(familyId: String, memberId: String): MfpResult<MemberRestrictions?> =
        if (memberId == "lia") MfpResult.Failure(MfpError.Network()) else real.getRestrictions(familyId, memberId)
}
