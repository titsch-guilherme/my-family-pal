package com.myfamilypal.feature.foods

import com.myfamilypal.feature.foods.domain.EntryKind
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue

/**
 * RN-ALI-DIARIO-019 (RF-ALI-DIARIO-003 and -008): offline the diary is read only, with the day already on this device;
 * logging, changing, removing, "Comi o planejado" and copying say "Sem conexão. Tente quando estiver online" and send
 * nothing. Prototype Diario, state `semConexao`.
 */
class RnAliDiario019SemConexaoTest : FoodsScreenTest() {
    private val offlineNotice = "Sem conexão. Tente quando estiver online"
    private val banner = "Sem conexão. Você vê o diário guardado neste aparelho; para registrar ou alterar, conecte-se."
    private fun today() = s.world.state.diary.entries.filter { it.memberId == "guilherme" && it.date == s.world.state.diary.today }

    @Test
    fun `(RF-ALI-DIARIO-003) sem conexão o diário fica só leitura - aviso, sem o botão de adicionar, Comi o planejado não registra`() {
        s.diary()
        val addOnline = s.count("Adicionar")
        s.absent(banner)
        s.world.connectivity.set(false)
        s.idle()
        s.exists(banner)
        assertEquals(addOnline - 1, s.count("Adicionar"), "the add button (FAB) is gone offline")
        s.exists("Requeijão")
        val before = today().size
        val plannedBefore = today().count { it.entry.kind == EntryKind.Planned }
        s.click("Comi o planejado")
        s.exists(offlineNotice)
        assertEquals(before, today().size)
        assertEquals(plannedBefore, today().count { it.entry.kind == EntryKind.Planned })
    }

    @Test
    fun `(RF-ALI-DIARIO-008) sem conexão remover avisa e não envia - com a conexão de volta, remove`() {
        s.diary()
        s.world.connectivity.set(false)
        s.idle()
        s.click("Requeijão")
        s.click("Remover")
        s.exists(offlineNotice)
        assertTrue(today().any { it.entry.name == "Requeijão" })
        s.world.connectivity.set(true)
        s.idle(10_000)
        s.absent(banner)
        s.click("Requeijão")
        s.click("Remover")
        s.idle()
        assertTrue(today().none { it.entry.name == "Requeijão" })
    }

    @Test
    fun `(RF-ALI-DIARIO-010) sem conexão Copiar refeição de outro dia avisa e não abre a folha`() {
        s.diary()
        s.world.connectivity.set(false)
        s.idle()
        s.tap("Mais ações")
        s.click("Copiar refeição de outro dia")
        s.exists(offlineNotice)
        s.absent("Copiar para", substring = true)
    }
}
