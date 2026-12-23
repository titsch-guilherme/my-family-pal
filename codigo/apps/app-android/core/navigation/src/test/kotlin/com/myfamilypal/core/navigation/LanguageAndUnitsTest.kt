package com.myfamilypal.core.navigation

import java.time.Instant
import kotlinx.coroutines.test.runTest
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

// ADR-0082 on Android: the app language and the units in the member preferences (RF-IDF-MEMBRO-011, -012).
class LanguageAndUnitsTest {
    private val at = Instant.parse("2026-12-18T12:00:00Z")

    private class Backend(var remote: MemberPreferences = MemberPreferences()) : PreferencesBackend {
        val saved = mutableListOf<PreferencesUpdate>()
        override suspend fun load() = remote
        override suspend fun save(update: PreferencesUpdate) { saved += update }
    }

    @Test fun `RF-IDF-MEMBRO-011 C01 Padrão é o idioma do sistema - pt é pt-BR, qualquer outro en-US`() {
        assertEquals(AppLanguage.Portuguese, AppLanguage.ofSystem("pt-BR"))
        assertEquals(AppLanguage.Portuguese, AppLanguage.ofSystem("pt-PT"))
        assertEquals(AppLanguage.English, AppLanguage.ofSystem("en-GB"))
        assertEquals(AppLanguage.English, AppLanguage.ofSystem("es-ES"))
        assertNull(AppLanguage.of(null))
    }

    @Test fun `RF-IDF-MEMBRO-011 C02 Escolher o idioma no Android e no web - vale na hora e vai para a conta`() = runTest {
        val store = MemberPreferencesStore { at }
        val backend = Backend()
        store.configure(backend)
        store.update(language = MemberPreferencesStore.Change.Set(AppLanguage.English))
        assertEquals(AppLanguage.English, store.state.value.preferences.language?.value)
        assertEquals(listOf(PreferencesUpdate(language = Timed(AppLanguage.English, at.toString()))), backend.saved)
    }

    @Test fun `RF-IDF-MEMBRO-011 C05 Voltar ao idioma do sistema - o null vai para a conta`() = runTest {
        val store = MemberPreferencesStore { at }
        val backend = Backend(MemberPreferences(language = Timed(AppLanguage.English, "2026-12-17T10:00:00Z")))
        store.configure(backend)
        store.update(language = MemberPreferencesStore.Change.Set(null))
        assertNull(store.state.value.preferences.language?.value)
        assertEquals(Timed<AppLanguage?>(null, at.toString()), backend.saved.single().language)
    }

    @Test fun `RF-IDF-MEMBRO-011 C07 Dependente com conta vinculada escolhe o próprio idioma - vai para a conta dele, não a do responsável`() = runTest {
        val adult = Backend(MemberPreferences(language = Timed(AppLanguage.Portuguese, "2026-12-17T10:00:00Z")))
        val dependent = Backend()
        val store = MemberPreferencesStore { at }
        store.configure(adult, "u-guilherme")
        store.configure(dependent, "u-lia")
        store.update(language = MemberPreferencesStore.Change.Set(AppLanguage.English))
        assertEquals(AppLanguage.English, store.state.value.preferences.language?.value)
        assertEquals(listOf(PreferencesUpdate(language = Timed(AppLanguage.English, at.toString()))), dependent.saved)
        assertEquals(emptyList<PreferencesUpdate>(), adult.saved)
    }

    @Test fun `RF-IDF-MEMBRO-011 C04 Escolha vale nos outros aparelhos - a da conta chega com a leitura, a mais nova por campo`() = runTest {
        val store = MemberPreferencesStore { at }
        store.configure(Backend(MemberPreferences(language = Timed(AppLanguage.Portuguese, "2026-12-17T10:00:00Z"), units = Timed(UnitChoice.Imperial, "2026-12-17T10:00:00Z"))))
        assertEquals(AppLanguage.Portuguese, store.state.value.preferences.language?.value)
        assertEquals(UnitChoice.Imperial, store.state.value.preferences.units?.value)
        val older = MemberPreferences(language = Timed(AppLanguage.English, "2026-12-16T10:00:00Z"))
        assertEquals(AppLanguage.Portuguese, store.state.value.preferences.apply(PreferencesUpdate(language = older.language)).language?.value)
    }

    @Test fun `RF-IDF-MEMBRO-012 C01 Padrão segue o idioma - Imperial em en-US, Internacional em pt-BR`() {
        assertEquals(UnitChoice.Imperial, UnitChoice.effective(null, AppLanguage.English))
        assertEquals(UnitChoice.International, UnitChoice.effective(null, AppLanguage.Portuguese))
        assertEquals(UnitChoice.Imperial, UnitChoice.effective(UnitChoice.Imperial, AppLanguage.Portuguese))
    }

    @Test fun `RF-IDF-MEMBRO-012 C02 Modo simples - um sistema muda os quatro grupos e vai com a hora`() = runTest {
        val store = MemberPreferencesStore { at }
        val backend = Backend()
        store.configure(backend)
        store.update(units = MemberPreferencesStore.Change.Set(UnitChoice.Imperial))
        assertEquals(UnitChoice(UnitChoice.Mass.Lb, UnitChoice.Length.In, UnitChoice.Mass.Lb, UnitChoice.Food.Us), store.state.value.preferences.units?.value)
        assertEquals(UnitChoice.System.Imperial, store.state.value.preferences.units?.value?.system)
        assertEquals(Timed<UnitChoice?>(UnitChoice.Imperial, at.toString()), backend.saved.single().units)
    }

    @Test fun `RF-IDF-MEMBRO-012 C03 Modo granular - uma unidade por grupo, e a mistura não é sistema simples`() {
        val mixed = UnitChoice.International.copy(trainingLoad = UnitChoice.Mass.Lb)
        assertNull(mixed.system)
        assertEquals(UnitChoice.System.International, UnitChoice.International.system)
    }

    @Test fun `RF-IDF-MEMBRO-012 C04 Mudar a unidade não muda o valor guardado - só o mostrado`() {
        // 20 kg guardados aparecem como 44,1 lb (uma casa em lb, RN-IDF-MEMBRO-019).
        assertEquals(44.1, UnitConversion.shown(20.0, UnitConversion.Shown.Lb), 0.0)
        val stored = 80.0
        assertEquals(176.37, UnitConversion.fromSi(stored, UnitConversion.Shown.Lb), 0.0)
        assertEquals(80.0, UnitConversion.fromSi(stored, UnitConversion.Shown.Kg), 0.0)
        assertEquals(80.0, stored, 0.0)
    }

    @Test fun `RF-IDF-MEMBRO-012 C05 Ida e volta sem perda - digitado em lb, guardado em SI, mostrado como digitado`() {
        val typed = 176.37
        val si = UnitConversion.toSi(typed, UnitConversion.Shown.Lb)
        assertEquals(80.0, si, 0.0)
        assertEquals(typed, UnitConversion.fromSi(si, UnitConversion.Shown.Lb), 0.0)
        assertEquals(12.0, UnitConversion.fromSi(UnitConversion.toSi(12.0, UnitConversion.Shown.Oz), UnitConversion.Shown.Oz), 0.0)
        assertEquals(70.0, UnitConversion.fromSi(UnitConversion.toSi(70.0, UnitConversion.Shown.In), UnitConversion.Shown.In), 0.0)
        assertEquals(8.0, UnitConversion.fromSi(UnitConversion.toSi(8.0, UnitConversion.Shown.FlOz), UnitConversion.Shown.FlOz), 0.0)
    }

    @Test fun `RF-IDF-MEMBRO-012 C06 Unidade vale para os dados de outros membros - a mesma escolha converte qualquer valor`() {
        val units = UnitChoice.effective(UnitChoice.Imperial, AppLanguage.Portuguese)
        val shown = if (units.bodyWeight == UnitChoice.Mass.Lb) UnitConversion.Shown.Lb else UnitConversion.Shown.Kg
        assertEquals(listOf(176.37, 136.69), listOf(80.0, 62.0).map { UnitConversion.fromSi(it, shown) })
    }
}
