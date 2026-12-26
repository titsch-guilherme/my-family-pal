package com.myfamilypal.app.ui

import androidx.compose.ui.test.assertIsNotEnabled
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.MemberPreferences
import com.myfamilypal.core.navigation.MemberPreferencesStore
import com.myfamilypal.core.navigation.NavigationOrderStore
import com.myfamilypal.core.navigation.PreferencesBackend
import com.myfamilypal.core.navigation.PreferencesUpdate
import com.myfamilypal.core.navigation.apply
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.runBlocking
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import kotlin.test.assertEquals

/** "Atalhos no Início" in Personalizar navegação on Android (RF-INI-ATALHO-002, -003), with an in-memory backend. */
@RunWith(RobolectricTestRunner::class)
@Config(qualifiers = "pt")
class HomeShortcutsCustomizeTest {
    @get:Rule val compose = createComposeRule()

    private class Backend : PreferencesBackend {
        var saved = MemberPreferences()
        override suspend fun load() = saved
        override suspend fun save(update: PreferencesUpdate) { saved = saved.apply(update) }
    }

    private val order = object : NavigationOrderStore {
        override val order = MutableStateFlow<List<String>?>(null)
        override suspend fun save(order: List<String>?) { this.order.value = order }
    }

    private fun show(): Pair<MemberPreferencesStore, Backend> {
        val backend = Backend()
        val store = MemberPreferencesStore()
        runBlocking { store.configure(backend) }
        compose.setContent { MfpTheme { CustomizeNavigationScreen(order, preferences = store, onBack = {}) } }
        return store to backend
    }

    private fun tap(text: String) {
        val node = compose.onNodeWithText(text)
        runCatching { node.performScrollTo() } // the ActionDock and the dialog do not scroll
        node.performClick()
    }

    @Test
    fun `RF-INI-ATALHO-002 C01 escolher atalhos - Receitas e Medidas vao para o servico na ordem marcada`() {
        val (store, backend) = show()
        tap("Receitas")
        tap("Medidas")
        tap("Salvar")
        compose.waitForIdle()
        assertEquals(listOf("nutrition/recipes", "health/measurements"), store.state.value.preferences.homeShortcuts?.value)
        assertEquals(listOf("nutrition/recipes", "health/measurements"), backend.saved.homeShortcuts?.value)
    }

    @Test
    fun `RF-INI-ATALHO-002 C02 com quatro atalhos as outras opcoes ficam indisponiveis`() {
        show()
        listOf("Receitas", "Medidas", "Treinos", "Diário").forEach(::tap)
        compose.onNodeWithText("Objetivos").performScrollTo().assertIsNotEnabled()
    }

    @Test
    fun `RF-INI-ATALHO-002 C03 os atalhos escolhidos num aparelho aparecem no outro`() {
        val (_, backend) = show()
        tap("Receitas")
        tap("Salvar")
        compose.waitForIdle()
        val other = MemberPreferencesStore()
        runBlocking { other.configure(backend) }
        assertEquals(listOf("nutrition/recipes"), other.state.value.preferences.homeShortcuts?.value)
    }

    @Test
    fun `RF-INI-ATALHO-003 C03 restaurar padrao tambem volta os atalhos`() {
        val (store, _) = show()
        runBlocking { store.update(homeShortcuts = MemberPreferencesStore.Change.Set(listOf("assistant"))) }
        tap("Restaurar padrão")
        compose.onNodeWithText("Restaurar").performClick()
        compose.waitForIdle()
        assertEquals(null, store.state.value.preferences.homeShortcuts?.value)
    }
}
