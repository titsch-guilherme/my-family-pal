package com.myfamilypal.feature.menu.capturas

import androidx.compose.ui.test.junit4.createComposeRule
import com.myfamilypal.feature.menu.fake.FAKE_FIRST_MENU_RECIPES
import com.myfamilypal.feature.menu.fake.FAKE_MENU_RECIPES
import com.myfamilypal.feature.menu.fake.FAKE_MENU_TODAY
import com.myfamilypal.feature.menu.MenuScreens
import com.myfamilypal.feature.menu.MenuWorld
import com.myfamilypal.feature.menu.NEXT_WEEK
import com.myfamilypal.feature.menu.adapters.inbound.Load
import com.myfamilypal.feature.menu.adapters.inbound.MenuWeekViewModel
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
        val s = MenuScreens(compose, MenuWorld(), Moldura.de(v))
        v.caso.roteiro(s)
        Moldura.gravar(compose, v)
    }

    companion object {
        private fun semana(rf: String, id: String, roteiro: MenuScreens.() -> Unit) = Caso(listOf(rf), id, 0, true, roteiro = roteiro)
        private fun interna(rf: String, id: String, comFoco: Boolean = false, roteiro: MenuScreens.() -> Unit) = Caso(listOf(rf), id, 0, false, comFoco, roteiro)

        /** "Gerando": the panel while the generator works (the fake answers at once, so the state is set directly). */
        @Suppress("UNCHECKED_CAST")
        private fun MenuWeekViewModel.gerando() {
            val field = MenuWeekViewModel::class.java.getDeclaredField("_state").apply { isAccessible = true }
            val flow = field.get(this) as MutableStateFlow<Load<MenuWeekViewModel.State>>
            val ready = flow.value as Load.Ready<MenuWeekViewModel.State>
            flow.value = Load.Ready(ready.value.copy(generating = true))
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
            semana("RF-ALI-CARDAPIO-002", "cardapio-gerando") {
                week(NEXT_WEEK).apply { loadExtras() }.gerando()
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
            interna("RF-ALI-CARDAPIO-010", "cardapio-duplicar-refeicao") {
                meal(dia8, Meal.Lunch)
                clickInPlace("Repetir em outros dias")
                click("Quinta, 10")
            },
            semana("RF-ALI-CARDAPIO-012", "cardapio-duplicar-semana") {
                week(NEXT_WEEK)
                click("Repetir uma semana")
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
                click("Trocar a receita")
                clickInPlace("Salada de grão-de-bico")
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
