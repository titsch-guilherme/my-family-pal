package com.myfamilypal.feature.family

import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.AppLanguage
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MemberPreferences
import com.myfamilypal.core.navigation.MemberPreferencesStore
import com.myfamilypal.core.navigation.MfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.navigation.PreferencesBackend
import com.myfamilypal.core.navigation.PreferencesUpdate
import com.myfamilypal.core.navigation.UnitChoice
import com.myfamilypal.feature.family.adapters.inbound.FamilyRoute
import com.myfamilypal.feature.family.adapters.inbound.FamilyViewModel
import com.myfamilypal.feature.family.adapters.inbound.MemberRoute
import com.myfamilypal.feature.family.adapters.inbound.MemberViewModel
import com.myfamilypal.feature.family.adapters.inbound.PreferencesContent
import com.myfamilypal.feature.family.adapters.inbound.loadFamily
import com.myfamilypal.feature.family.domain.MemberRole
import kotlinx.coroutines.runBlocking
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import kotlin.test.assertEquals
import kotlin.test.assertTrue

/**
 * Preferências and the danger zone on Android (r27/r28 of module 01): what each person reads, where each row leads and what
 * is saved (RF-IDF-MEMBRO-008 C03/C04, RF-IDF-MEMBRO-011, RF-IDF-MEMBRO-012; Personalizar navegação inside Preferências, IDF-P-25). Rendered on the JVM
 * with Robolectric, in pt-BR and compact, with the family in memory.
 */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h844dp-port-notnight-xhdpi")
class RfIdfPreferencesTest {
    @get:Rule val compose = createComposeRule()

    private val routes = mutableListOf<MfpRoute>()
    private val navigator = object : MfpNavigator {
        override fun navigate(route: MfpRoute) { routes += route }
        override fun back() = Unit
    }

    private class Backend : PreferencesBackend {
        val saved = mutableListOf<PreferencesUpdate>()
        override suspend fun load() = MemberPreferences()
        override suspend fun save(update: PreferencesUpdate) { saved += update }
    }

    private fun show(screen: @Composable () -> Unit) {
        compose.setContent { CompositionLocalProvider(LocalMfpNavigator provides navigator) { MfpTheme { screen() } } }
        compose.waitForIdle()
    }

    private fun count(text: String, substring: Boolean = false) = compose.onAllNodesWithText(text, substring = substring).fetchSemanticsNodes().size
    private fun exists(text: String, substring: Boolean = false) = assertTrue(count(text, substring) > 0, "esperava \"$text\" na tela")
    private fun absent(text: String) = assertEquals(0, count(text), "não esperava \"$text\" na tela")
    private fun tap(text: String) = compose.onAllNodesWithText(text)[0].performScrollTo().performClick().also { compose.waitForIdle() }
    private fun family(w: World) = runBlocking { (w.useCases.loadFamily() as MfpResult.Success).value }

    /** The screen bound to a real store, as in the app: each pick goes to the account. */
    private fun preferences(w: World, store: MemberPreferencesStore, hasFamily: Boolean = true) {
        val data = family(w)
        show {
            val state by store.state.collectAsState()
            PreferencesContent(
                state.preferences.language?.value, state.preferences.units?.value, data, hasFamily, system = AppLanguage.Portuguese,
                onLanguage = { runBlocking { store.update(language = MemberPreferencesStore.Change.Set(it)) } },
                onUnits = { runBlocking { store.update(units = MemberPreferencesStore.Change.Set(it)) } },
                restSound = state.preferences.restSound?.value,
                onRestSound = { runBlocking { store.update(restSound = MemberPreferencesStore.Change.Set(it)) } },
                playRestSound = { played += it },
            )
        }
    }

    /** The sounds Preferências played, in order (RF-SAU-EXECUCAO-014 C02). */
    private val played = mutableListOf<com.myfamilypal.core.navigation.RestSound>()

    private fun store(backend: Backend) = MemberPreferencesStore().also { runBlocking { it.configure(backend, "u-guilherme") } }

    @Test fun `(RF-IDF-MEMBRO-011) Preferências reúne Idioma, Unidades e Personalizar navegação, nesta ordem (IDF-P-25)`() {
        preferences(World(), store(Backend()))
        val rows = listOf("Idioma", "Unidades", "Personalizar navegação").map { compose.onNodeWithText(it).fetchSemanticsNode().boundsInRoot.top }
        assertEquals(rows.sorted(), rows)
        exists("Idioma do sistema · Português (Brasil)")
        exists("Internacional (kg, cm, g)")
        tap("Personalizar navegação")
        assertEquals(MfpRoute.NavigationSettings, routes.last())
    }

    @Test fun `(RF-IDF-MEMBRO-008) C02 o próprio perfil abre Preferências, depois das ações da conta`() {
        val w = World()
        show { MemberRoute("m-guilherme", MemberViewModel(w.useCases, w.session, w.data)) }
        exists("Idioma, unidades e navegação")
        absent("Personalizar navegação")
        val signOut = compose.onAllNodesWithText("Sair da conta")[0].fetchSemanticsNode().boundsInRoot.top
        val entry = compose.onNodeWithText("Preferências").fetchSemanticsNode().boundsInRoot.top
        assertTrue(entry > signOut)
        tap("Preferências")
        assertEquals(MfpRoute.FamilyPreferences, routes.last())
    }

    @Test fun `(RF-IDF-MEMBRO-011) C02 Escolher o idioma no Android e no web - a escolha vale na hora e vai para a conta`() {
        val backend = Backend()
        preferences(World(), store(backend))
        tap("Idioma")
        tap("English (US)")
        exists("English (US)")
        assertEquals(AppLanguage.English, backend.saved.last().language?.value)
    }

    @Test fun `(RF-IDF-MEMBRO-011) C05 Voltar ao idioma do sistema`() {
        val backend = Backend()
        val s = store(backend)
        runBlocking { s.update(language = MemberPreferencesStore.Change.Set(AppLanguage.English)) }
        preferences(World(), s)
        tap("Idioma")
        tap("Idioma do sistema")
        exists("Agora: Português (Brasil)")
        assertEquals(null, backend.saved.last().language?.value)
        assertTrue(backend.saved.last().language != null)
    }

    @Test fun `(RF-IDF-MEMBRO-011) C07 Dependente com conta vinculada escolhe o próprio idioma - a mesma tela, a nota e nada de família`() {
        val w = World().also { it.state.signInAsLinkedDependent() }
        preferences(w, store(Backend()))
        exists("Os adultos da família continuam cuidando do seu perfil", substring = true)
        exists("Idioma")
        exists("Unidades")
    }

    @Test fun `(RF-IDF-MEMBRO-011) C07 o dependente com conta vinculada abre Preferências pela aba Família, antes de Sobre o app`() {
        val w = World().also { it.state.signInAsLinkedDependent() }
        show { FamilyRoute(FamilyViewModel(w.useCases, w.data)) }
        compose.waitUntil(5_000) { count("Preferências") > 0 }
        val entry = compose.onNodeWithText("Preferências").fetchSemanticsNode().boundsInRoot.top
        val about = compose.onNodeWithText("Sobre o app").fetchSemanticsNode().boundsInRoot.top
        assertTrue(entry < about)
        tap("Preferências")
        assertEquals(MfpRoute.FamilyPreferences, routes.last())
    }

    @Test fun `(RF-IDF-MEMBRO-011) o adulto não vê Preferências na aba Família, só no próprio perfil`() {
        val w = World()
        show { FamilyRoute(FamilyViewModel(w.useCases, w.data)) }
        compose.waitUntil(5_000) { count("Sobre o app") > 0 }
        absent("Preferências")
    }

    @Test fun `(RF-IDF-MEMBRO-011) sem família - só Idioma e Unidades`() {
        preferences(World(), store(Backend()), hasFamily = false)
        exists("Idioma")
        exists("Unidades")
        absent("Personalizar navegação")
    }

    @Test fun `(RF-IDF-MEMBRO-012) C01 Padrão segue o idioma - o item diz Internacional em pt-BR`() {
        preferences(World(), store(Backend()))
        exists("Internacional (kg, cm, g)")
    }

    @Test fun `(RF-IDF-MEMBRO-012) C02 Modo simples - Internacional, Imperial (EUA) ou por tipo, e escolher salva na hora`() {
        val backend = Backend()
        preferences(World(), store(backend))
        tap("Unidades")
        exists("Personalizar por tipo de medida")
        tap("Imperial (EUA)")
        assertEquals(UnitChoice.Imperial, backend.saved.last().units?.value)
        exists("Imperial (EUA) (lb, in, oz)")
        // The pick is already saved: closing the sheet does not ask to discard it.
        compose.onNodeWithContentDescription("Fechar").performClick()
        compose.waitForIdle()
        absent("Descartar o que você mudou?")
        absent("Personalizar por tipo de medida")
    }

    @Test fun `(RF-IDF-MEMBRO-012) C03 Modo granular - uma unidade por tipo de medida, e as unidades fixas na nota`() {
        val backend = Backend()
        preferences(World(), store(backend))
        tap("Unidades")
        tap("Personalizar por tipo de medida")
        listOf("Peso corporal", "Medidas do corpo", "Carga dos treinos", "Alimentos").forEach { exists(it) }
        exists("Energia fica sempre em kcal", substring = true)
        compose.onAllNodesWithText("lb")[1].performScrollTo().performClick()
        compose.waitForIdle()
        assertEquals(UnitChoice.International.copy(trainingLoad = UnitChoice.Mass.Lb), backend.saved.last().units?.value)
        exists("Personalizado")
    }

    @Test fun `(RF-IDF-MEMBRO-008) C03 Zona de perigo separa as ações que apagam ou tiram o acesso - o próprio perfil`() {
        val w = World()
        show { MemberRoute("m-guilherme", MemberViewModel(w.useCases, w.session, w.data)) }
        exists("Zona de perigo".uppercase())
        exists("Sair da família")
        exists("Excluir conta")
        // Guilherme is the only admin: the notes say what leaving and deleting take with them.
        exists("Antes de sair, torne outro adulto administrador.")
        exists("Apaga a sua conta, os seus dados e a família. Não dá para desfazer.")
        val preferences = compose.onNodeWithText("Preferências").fetchSemanticsNode().boundsInRoot.top
        val zone = compose.onNodeWithText("ZONA DE PERIGO").fetchSemanticsNode().boundsInRoot.top
        assertTrue(zone > preferences, "a zona de perigo é a última seção")
    }

    @Test fun `(RF-IDF-MEMBRO-008) C03 Zona de perigo - o administrador no perfil de outro adulto`() {
        val w = World()
        show { MemberRoute("m-marina1", MemberViewModel(w.useCases, w.session, w.data)) }
        exists("ZONA DE PERIGO")
        exists("Remover da família")
        exists("Marina perde o acesso, e os dados pessoais de Marina deixam a família.")
        absent("Excluir conta")
    }

    @Test fun `(RF-IDF-MEMBRO-008) C04 Perfil sem ação destrutiva não mostra a zona - um membro vê outro adulto`() {
        val w = World("u-marina")
        w.member("m-marina1")!!.role = MemberRole.Member
        show { MemberRoute("m-guilherme", MemberViewModel(w.useCases, w.session, w.data)) }
        compose.waitUntil(5_000) { count("Guilherme", substring = true) > 0 }
        absent("ZONA DE PERIGO")
        absent("Remover da família")
    }

    @Test fun `(RF-SAU-EXECUCAO-014) C01 Som padrão - sem escolha, Preferências mostra o Clássico`() {
        preferences(World(), store(Backend()))
        val rows = listOf("Unidades", "Som do fim do descanso", "Personalizar navegação").map { compose.onNodeWithText(it).fetchSemanticsNode().boundsInRoot.top }
        assertEquals(rows.sorted(), rows)
        exists("Clássico")
        tap("Som do fim do descanso")
        exists("Toca nos últimos 3 segundos do descanso. Para desligar, use o menu da execução do treino.")
        exists("Três toques e um sinal longo no fim. É o padrão.")
    }

    @Test fun `(RF-SAU-EXECUCAO-014) C02 Escolher o som grave - toca uma vez e vai para a conta`() {
        val backend = Backend()
        preferences(World(), store(backend))
        tap("Som do fim do descanso")
        tap("Grave")
        assertEquals(listOf(com.myfamilypal.core.navigation.RestSound.Low), played)
        assertEquals(com.myfamilypal.core.navigation.RestSound.Low, backend.saved.last().restSound?.value)
        exists("Grave")
    }
}
