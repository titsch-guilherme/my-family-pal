package com.myfamilypal.feature.recipes.capturas

import androidx.compose.ui.test.junit4.createComposeRule
import com.myfamilypal.feature.recipes.RecipesScreens
import com.myfamilypal.feature.recipes.RecipesWorld
import com.myfamilypal.feature.recipes.fake.FakeRecipesPersona
import org.junit.Rule
import org.junit.Test
import org.junit.rules.RuleChain
import org.junit.runner.RunWith
import org.robolectric.ParameterizedRobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * Native captures of Receitas (module 02) on Android (ADR-0044): every state of the roteiro with the in-memory gateway
 * seeded as the prototype Receitas (Guilherme, Marina and Lia), inside the app frame with Alimentação selected, in
 * compact, medium, expanded and large, light and dark. The same states as the iOS RecipesSnapshotTests. Records
 * build/outputs/roborazzi/and-<id>-<size>[-escuro].png with `-Proborazzi.test.record=true`.
 */
@RunWith(ParameterizedRobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36])
class RecipesScreenshotTest(private val v: Variante<RecipesScreens>) {
    private val compose = createComposeRule()

    @get:Rule
    val regras: RuleChain = RuleChain.outerRule(QualifiersRule(v)).around(compose)

    @Test
    fun captura() {
        val persona = when (v.caso.id) {
            "receitas-vazio" -> FakeRecipesPersona.EmptyFamily
            "receitas-detalhe-dependente" -> FakeRecipesPersona.Dependent
            "receitas-detalhe-flexivel" -> FakeRecipesPersona.Flexible
            else -> FakeRecipesPersona.Adult
        }
        val s = RecipesScreens(compose, RecipesWorld(persona), Moldura.de(v))
        v.caso.roteiro(s)
        Moldura.gravar(compose, v)
    }

    companion object {
        private fun caso(rf: String, id: String, abas: Boolean = false, roteiro: RecipesScreens.() -> Unit) = Caso(listOf(rf), id, 2, abas, roteiro)

        val casos: List<Caso<RecipesScreens>> = listOf(
            caso("RF-ALI-RECEITA-001", "receitas-lista", abas = true) { list() },
            caso("RF-ALI-RECEITA-001", "receitas-vazio", abas = true) { list() },
            caso("RF-ALI-RECEITA-010", "receitas-do-app", abas = true) {
                list()
                click("Do app")
            },
            caso("RF-ALI-RECEITA-010", "receitas-do-app-detalhe") { appRecipe() },
            caso("RF-ALI-RECEITA-002", "receitas-detalhe") { detail() },
            caso("RF-ALI-RECEITA-002", "receitas-detalhe-dependente") {
                detail()
                tap("Mais ações")
            },
            caso("RF-ALI-RECEITA-004", "receitas-acoes") {
                detail()
                tap("Mais ações")
            },
            caso("RF-ALI-RECEITA-003", "receitas-criar") { form() },
            caso("RF-ALI-RECEITA-008", "receitas-ingrediente") {
                form()
                click("Adicionar ingrediente")
                type("Buscar alimento", "coco")
                click("Leite de coco")
                type("Quanto?", "200")
            },
            caso("RF-ALI-RECEITA-013", "receitas-escolher-ingrediente") {
                form()
                click("Adicionar ingrediente")
            },
            caso("RF-ALI-RECEITA-012", "receitas-detalhe-flexivel") { detail() },
            caso("RF-ALI-RECEITA-012", "receitas-ingrediente-flexivel") {
                form()
                click("Adicionar ingrediente")
                type("Buscar alimento", "arroz")
                click("Arroz branco cru")
                type("Quanto?", "1")
                click("Quantidade flexível")
            },
            caso("RF-ALI-RECEITA-008", "receitas-ingrediente-medidas") {
                form()
                click("Adicionar ingrediente")
                type("Buscar alimento", "aveia")
                click("Aveia em flocos")
                click("Medida")
            },
            caso("RF-ALI-RECEITA-004", "receitas-editar") { form(RecipesScreens.CURRY) },
            caso("RF-ALI-RECEITA-005", "receitas-excluir") {
                detail()
                tap("Mais ações")
                click("Excluir")
            },
            caso("RF-ALI-RECEITA-005", "receitas-excluida", abas = true) {
                detail()
                tap("Mais ações")
                click("Excluir")
                clickLast("Excluir")
                list()
            },
        )

        @JvmStatic
        @ParameterizedRobolectricTestRunner.Parameters(name = "{0}")
        fun variantes(): List<Array<Any>> = Moldura.variantes(casos)
    }
}
