package com.myfamilypal.feature.family

import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.test.hasContentDescription
import androidx.compose.ui.test.hasSetTextAction
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import androidx.compose.ui.test.performTextReplacement
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MemberPreferences
import com.myfamilypal.core.navigation.MemberPreferencesStore
import com.myfamilypal.core.navigation.MfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.navigation.PreferencesBackend
import com.myfamilypal.core.navigation.PreferencesUpdate
import com.myfamilypal.feature.family.adapters.inbound.MemberRoute
import com.myfamilypal.feature.family.adapters.inbound.MemberViewModel
import com.myfamilypal.feature.family.adapters.inbound.PreferencesRoute
import com.myfamilypal.feature.family.adapters.inbound.PreferencesViewModel
import com.myfamilypal.feature.family.application.FamilyUseCases
import com.myfamilypal.feature.family.domain.FamilyGateway
import com.myfamilypal.feature.family.domain.TrainingDefaults
import com.myfamilypal.feature.family.domain.TrainingDraft
import com.myfamilypal.feature.family.domain.TrainingField
import kotlinx.coroutines.runBlocking
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import kotlin.test.assertEquals
import kotlin.test.assertIs
import kotlin.test.assertNotNull
import kotlin.test.assertNull
import kotlin.test.assertTrue

/**
 * RF-SAU-TREINO-019, reading and changing the defaults: in Preferências (the adult's own) and in the dependent's profile
 * (the guardian). What a new exercise takes from them is in `:feature:workouts`, same file name.
 */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h1600dp-port-notnight-xhdpi")
class RfSauTreino019Test {
    @get:Rule val compose = createComposeRule()

    private val navigator = object : MfpNavigator {
        override fun navigate(route: MfpRoute) = Unit
        override fun back() = Unit
    }

    private object Backend : PreferencesBackend {
        override suspend fun load() = MemberPreferences()
        override suspend fun save(update: PreferencesUpdate) = Unit
    }

    private val mine = TrainingDefaults(sets = 4, reps = 10, durationSeconds = 45, restSeconds = 120)

    private fun preferences(w: World, gateway: FamilyGateway = w.gateway) {
        val store = MemberPreferencesStore().also { runBlocking { it.configure(Backend, w.state.currentUserId) } }
        val vm = PreferencesViewModel(FamilyUseCases(gateway), w.data, store)
        compose.setContent { CompositionLocalProvider(LocalMfpNavigator provides navigator) { MfpTheme { PreferencesRoute(vm) } } }
        compose.waitForIdle()
    }

    private fun member(w: World, id: String) {
        val vm = MemberViewModel(w.useCases, w.session, w.data)
        compose.setContent { CompositionLocalProvider(LocalMfpNavigator provides navigator) { MfpTheme { MemberRoute(id, vm) } } }
        compose.waitForIdle()
    }

    private fun count(text: String) = compose.onAllNodesWithText(text).fetchSemanticsNodes().size
    private fun exists(text: String) = assertTrue(count(text) > 0, "esperava \"$text\" na tela")
    private fun absent(text: String) = assertEquals(0, count(text), "não esperava \"$text\" na tela")
    private fun tap(text: String) = compose.onNodeWithText(text).performScrollTo().performClick().also { compose.waitForIdle() }
    private fun field(label: String) = compose.onNode(hasSetTextAction() and hasContentDescription(label, substring = true))
    private fun type(label: String, value: String) = field(label).performTextReplacement(value).also { compose.waitForIdle() }
    private fun typed() = listOf("Séries", "Repetições", "Tempo por série", "Descanso entre séries").map { field(it).fetchSemanticsNode().config.getOrNull(SemanticsProperties.EditableText)?.text }
    private fun fields() = compose.onAllNodes(hasSetTextAction()).fetchSemanticsNodes().size

    @Test fun `(RF-SAU-TREINO-019) C01 Mudar os padrões - os quatro valores são salvos juntos e a linha mostra o resumo`() {
        val w = World()
        preferences(w)
        exists("3 × 12 · 3 × 60 s por tempo · descanso 1:30")
        tap("Padrões de treino")
        exists("Valem para os exercícios que entrarem nos seus treinos daqui em diante. Os que já estão nos treinos não mudam.")
        assertEquals(listOf<String?>("3", "12", "60", "1:30"), typed())
        type("Séries", "4")
        type("Repetições", "10")
        type("Tempo por série", "45")
        type("Descanso entre séries", "2:00")
        tap("Salvar")
        assertEquals(0, fields(), "the sheet closes")
        assertEquals(mapOf("m-guilherme" to mine), w.state.trainingDefaults.toMap())
        exists("4 × 10 · 4 × 45 s por tempo · descanso 2:00")
    }

    @Test fun `(RF-SAU-TREINO-019) C01 o que foi digitado fica quando salvar falha, e a folha diz por quê`() {
        val w = World()
        preferences(w, object : FamilyGateway by w.gateway {
            override suspend fun setTrainingDefaults(familyId: String, memberId: String, defaults: TrainingDefaults): MfpResult<Unit> = MfpResult.Failure(MfpError.Network())
        })
        tap("Padrões de treino")
        type("Séries", "4")
        tap("Salvar")
        exists("Não foi possível concluir. Verifique a conexão e tente de novo.")
        assertEquals("4", typed().first())
        assertTrue(w.state.trainingDefaults.isEmpty())
    }

    @Test fun `(RF-SAU-TREINO-019) C01 a folha que não conseguiu ler os padrões não mostra valores - oferece tentar de novo`() {
        val w = World()
        var fail = true
        preferences(w, object : FamilyGateway by w.gateway {
            override suspend fun getTrainingDefaults(familyId: String, memberId: String): MfpResult<TrainingDefaults> = if (fail) MfpResult.Failure(MfpError.Network()) else MfpResult.Success(mine)
        })
        tap("Padrões de treino")
        assertEquals(0, fields())
        fail = false
        tap("Tentar de novo")
        assertEquals(listOf<String?>("4", "10", "45", "2:00"), typed())
    }

    @Test fun `(RF-SAU-TREINO-019) C05 Responsável define os do dependente, e os dele não mudam`() {
        val w = World()
        member(w, "m-lia1")
        val top = { text: String -> compose.onNodeWithText(text).performScrollTo().fetchSemanticsNode().boundsInRoot.top }
        assertTrue(top("Treinos") < top("Padrões de treino"))
        tap("Padrões de treino")
        exists("Valem para os exercícios que entrarem nos treinos de Lia daqui em diante. Os que já estão nos treinos não mudam.")
        type("Séries", "2")
        tap("Salvar")
        assertEquals(mapOf("m-lia1" to TrainingDefaults(2, 12, 60, 90)), w.state.trainingDefaults.toMap())
    }

    @Test fun `(RF-SAU-TREINO-019) C05 o dependente com conta vinculada também é com o responsável`() {
        val w = World()
        w.state.signInAsLinkedDependent()
        w.state.currentUserId = "u-guilherme"
        member(w, "m-lia1")
        exists("Padrões de treino")
    }

    @Test fun `(RF-SAU-TREINO-019) C06 Valor fora do limite - o campo diz o limite e nenhum padrão muda`() {
        val w = World()
        preferences(w)
        tap("Padrões de treino")
        type("Séries", "25")
        type("Repetições", "10")
        absent("Use de 1 a 20 séries.")
        tap("Salvar")
        exists("Use de 1 a 20 séries.")
        absent("Use de 1 a 200 repetições.")
        assertTrue(w.state.trainingDefaults.isEmpty())
        type("Séries", "20")
        absent("Use de 1 a 20 séries.")
    }

    @Test fun `(RF-SAU-TREINO-019) C06 os limites dos quatro valores`() {
        val valid = mapOf(
            TrainingField.Sets to listOf("1", "20"),
            TrainingField.Reps to listOf("1", "200"),
            TrainingField.Duration to listOf("5", "7200"),
            TrainingField.Rest to listOf("0:00", "10:00", "0", "1,5", "1.5"),
        )
        val invalid = mapOf(
            TrainingField.Sets to listOf("0", "21", "", "2,5", "x", "99999999999"),
            TrainingField.Reps to listOf("0", "201"),
            TrainingField.Duration to listOf("4", "7201"),
            TrainingField.Rest to listOf("10:01", "1:75", "90", "-1", ""),
        )
        valid.forEach { (field, texts) -> texts.forEach { assertNotNull(field.valueOf(it), "$field \"$it\"") } }
        invalid.forEach { (field, texts) -> texts.forEach { assertNull(field.valueOf(it), "$field \"$it\"") } }
        assertEquals(90, TrainingField.Rest.valueOf("1,5"))
        assertNull(TrainingDraft("4", "10", "45", "11:00").defaults())
        assertEquals(mine, TrainingDraft("4", "10", "45", "2:00").defaults())
    }

    @Test fun `(RF-SAU-TREINO-019) C07 Outro adulto não muda os padrões - não há Padrões de treino no perfil dele`() {
        val w = World()
        member(w, "m-marina1")
        assertTrue(compose.onAllNodes(hasText("Marina", substring = true)).fetchSemanticsNodes().isNotEmpty())
        absent("Padrões de treino")
        val refused = runBlocking { w.gateway.setTrainingDefaults("f-1", "m-marina1", mine) }
        assertIs<MfpError.Forbidden>(assertIs<MfpResult.Failure>(refused).error)
        assertTrue(w.state.trainingDefaults.isEmpty())
    }

    @Test fun `(RF-SAU-TREINO-019) C07 o dependente com conta não vê os padrões - quem muda é o responsável`() {
        val w = World().also { it.state.signInAsLinkedDependent() }
        preferences(w)
        exists("Idioma")
        absent("Padrões de treino")
    }
}
