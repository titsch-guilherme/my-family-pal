package com.myfamilypal.feature.assistant

import android.content.ClipboardManager
import android.content.Context
import android.content.Intent
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.assertIsNotDisplayed
import androidx.compose.ui.test.hasAnyAncestor
import androidx.compose.ui.test.hasClickAction
import androidx.compose.ui.test.hasContentDescription
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.isDialog
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.performClick
import androidx.test.core.app.ApplicationProvider
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.NoOpNavigator
import com.myfamilypal.core.networking.FixedConnectivity
import com.myfamilypal.feature.assistant.adapters.inbound.McpRoute
import com.myfamilypal.feature.assistant.adapters.inbound.McpViewModel
import com.myfamilypal.feature.assistant.adapters.inbound.momentText
import com.myfamilypal.feature.assistant.domain.McpAccess
import com.myfamilypal.feature.assistant.domain.McpClient
import com.myfamilypal.feature.assistant.domain.McpNotice
import com.myfamilypal.feature.assistant.domain.McpRequest
import com.myfamilypal.feature.assistant.fake.PrototypeMcp
import kotlinx.coroutines.CompletableDeferred
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.Shadows.shadowOf
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import org.robolectric.shadows.ShadowLooper
import java.time.Instant
import java.time.ZoneId
import java.time.temporal.ChronoUnit
import java.util.Locale
import kotlin.test.assertEquals
import kotlin.test.assertTrue

/** Conectar outra IA, mocked layer: the screen over a scripted account (RF-IA-MCP-001, -002, -003, -007 and -010). */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h1200dp")
class McpTest {
    @get:Rule val compose = createComposeRule()

    private val gateway = ScriptedMcpGateway()
    private val connectivity = FixedConnectivity(true)
    private val claude = McpClient("m1", "Claude", Instant.parse("2026-12-05T14:06:00Z"))
    private val muse = McpRequest("m9", "Muse", "agent.meta.ai", Instant.now().minus(1, ChronoUnit.DAYS), worksUntil = Instant.now().plus(5, ChronoUnit.HOURS))
    private val unread = granted().copy(notice = McpNotice(1))

    private fun granted(clients: List<McpClient> = emptyList(), requests: List<McpRequest> = emptyList()) =
        McpAccess.Granted("https://my-family-pal.com/mcp", McpNotice(1, 1, Instant.parse("2026-12-05T14:00:00Z")), clients, requests)

    private fun open(access: McpAccess) = open(MfpResult.Success(access))

    private fun open(access: MfpResult<McpAccess>): McpViewModel {
        gateway.access = access
        val model = McpViewModel(gateway, connectivity)
        compose.setContent { CompositionLocalProvider(LocalMfpNavigator provides NoOpNavigator) { MfpTheme { McpRoute(model) } } }
        settle()
        return model
    }

    /** The service changes on the next command; the read after it brings what it now says. */
    private fun answering(next: McpAccess) {
        gateway.next = MfpResult.Success(next)
    }

    private fun failing(next: McpAccess? = null) {
        gateway.answer = CompletableDeferred(MfpResult.Failure(MfpError.Network()))
        gateway.next = next?.let { MfpResult.Success(it) }
    }

    private fun settle() {
        ShadowLooper.idleMainLooper()
        compose.waitForIdle()
    }

    private fun tap(label: String) {
        compose.onNode((hasText(label) or hasContentDescription(label)) and hasClickAction()).performClick()
        settle()
    }

    private fun tapInDialog(label: String) {
        compose.onNode(hasText(label) and hasClickAction() and hasAnyAncestor(isDialog())).performClick()
        settle()
    }

    private fun sees(vararg texts: String) = texts.forEach { compose.onNode(hasText(it, substring = true)).assertIsDisplayed() }
    private fun times(text: String) = compose.onAllNodes(hasText(text, substring = true) or hasContentDescription(text)).fetchSemanticsNodes().size
    private fun top(text: String) = compose.onNode(hasText(text)).fetchSemanticsNode().positionInRoot.y
    private val app: Context get() = ApplicationProvider.getApplicationContext()

    // ------------------------------------------------------------------------------------------------ the access

    @Test
    fun `(RF-IA-MCP-001) C03 O administrador da família não libera - the screen only says who to talk to`() {
        open(McpAccess.NotGranted)
        sees("Acesso não liberado", "A nossa equipe libera a conexão com outra IA, uma pessoa por vez.")
        val buttons = compose.onAllNodes(hasClickAction()).fetchSemanticsNodes().size
        assertEquals(2, buttons, "only Voltar and Falar com o suporte")
        assertEquals(emptyList(), gateway.commands)
    }

    @Test
    fun `(RF-IA-MCP-007) C04 Acesso retirado pela equipe - says so, and writes to the support`() {
        open(McpAccess.NotGranted)
        sees("Escreva para support@my-family-pal.com")
        tap("Falar com o suporte")
        val sent = shadowOf(app as android.app.Application).nextStartedActivity
        assertEquals(Intent.ACTION_VIEW to "mailto:support@my-family-pal.com", sent.action to sent.dataString)
    }

    @Test
    fun `(RF-IA-MCP-007) C04 Acesso retirado pela equipe com a tela aberta - the refusal leads to it`() {
        open(granted(listOf(claude)))
        failing(McpAccess.NotGranted)
        tap("Desconectar Claude")
        tapInDialog("Desconectar")
        sees("Acesso não liberado")
    }

    @Test
    fun `a read that fails offers to try again, and one that fails later keeps what was read`() {
        val model = open(MfpResult.Failure(MfpError.Network()))
        gateway.access = MfpResult.Success(granted(listOf(claude)))
        tap("Tentar de novo")
        sees("Claude")
        gateway.access = MfpResult.Failure(MfpError.Network())
        model.read()
        settle()
        sees("Claude")
    }

    // ------------------------------------------------------------------------------------------------ the address

    @Test
    fun `(RF-IA-MCP-002) C02 Endereço à mão no app - the address to copy, and the steps`() {
        open(granted())
        sees("https://my-family-pal.com/mcp", "No seu app de IA, abra a página de conectores ou de servidores MCP.", "Adicione um conector novo e cole o endereço.", "Entre com a conta que você usa no My Family Pal.", "Depois, volte aqui e toque em Permitir, para ele não parar em 24 horas.")
        tap("Copiar endereço")
        sees("Endereço copiado")
        val copied = app.getSystemService(ClipboardManager::class.java).primaryClip
        assertEquals("https://my-family-pal.com/mcp", copied?.getItemAt(0)?.text.toString())
    }

    // ------------------------------------------------------------------------------------------------ the notice

    @Test
    fun `(RF-IA-MCP-003) C01 Aviso - what data leaves and under which contract, without the address before the acceptance`() {
        open(unread)
        sees("Antes de conectar", "inclusive os de saúde e os dos dependentes", "segue o seu contrato com esse app, e não o nosso")
        assertEquals(0, times("https://my-family-pal.com/mcp") + times("O aviso mudou"))
    }

    @Test
    fun `(RF-IA-MCP-003) C03 Aceite registrado - the version that was on the screen, and the day of it`() {
        open(unread)
        answering(granted())
        tap("Entendi e quero conectar")
        assertEquals(listOf(listOf<Any>("accept", 1)), gateway.commands)
        sees("Você aceitou o aviso em 05/12/2026")
        assertEquals(0, times("Entendi e quero conectar"))
    }

    @Test
    fun `(RF-IA-MCP-003) C03 Aceite registrado - what the service refused does not show as accepted, and one tap sends one`() {
        open(unread)
        gateway.answer = CompletableDeferred()
        val button = compose.onNode(hasText("Entendi e quero conectar") and hasClickAction())
        button.performClick()
        button.performClick()
        settle()
        gateway.answer.complete(MfpResult.Failure(MfpError.Network()))
        settle()
        sees("Não consegui concluir. Nada foi alterado.", "Entendi e quero conectar")
        assertEquals(1, gateway.commands.size)
    }

    @Test
    fun `(RF-IA-MCP-003) C04 Voltar atrás - confirms, disconnects everything and goes back to the notice`() {
        open(granted(listOf(claude)))
        tap("Retirar o aceite")
        tapInDialog("Cancelar")
        assertEquals(emptyList(), gateway.commands)
        tap("Retirar o aceite")
        answering(unread)
        tapInDialog("Retirar e desconectar")
        assertEquals(listOf(listOf<Any>("withdraw")), gateway.commands)
        sees("Aceite retirado. Apps desconectados.", "Antes de conectar")
        assertEquals(0, times("Claude quer") + times("Desconectar Claude"))
    }

    @Test
    fun `(RF-IA-MCP-003) C05 Texto novo - says that the notice changed, and accepts the new version`() {
        open(granted(listOf(claude)).copy(notice = McpNotice(2, 1, Instant.parse("2026-12-05T14:00:00Z"))))
        sees("O aviso mudou", "Leia e aceite o texto novo para o seu app de IA voltar a funcionar.")
        tap("Entendi e quero conectar")
        assertEquals(listOf(listOf<Any>("accept", 2)), gateway.commands)
    }

    // ------------------------------------------------------------------------------------------------ the apps connected

    @Test
    fun `(RF-IA-MCP-007) C01 Lista - the name, the day it connected and its last use, missing until the first call`() {
        val yesterday = Instant.now().atZone(ZoneId.systemDefault()).minusDays(1).withHour(12).withMinute(40).toInstant()
        open(granted(listOf(claude.copy(lastUsedAt = yesterday), claude.copy(connectionId = "m2", name = "Outro"))))
        sees("Conectado em 05/12/2026 · último uso: ontem, 12:40")
        compose.onNode(hasText("Conectado em 05/12/2026")).assertIsDisplayed()
        assertTrue(top("Apps conectados") < top("Como conectar"), "who already connected one sees it first")
    }

    @Test
    fun `(RF-IA-MCP-007) C01 Lista - a last use ahead of a clock that is behind is not said to be tomorrow`() {
        val afterMidnight = Instant.now().atZone(ZoneId.systemDefault()).plusDays(1).withHour(0).withMinute(1).toInstant()
        open(granted(listOf(claude.copy(lastUsedAt = afterMidnight)), listOf(muse.copy(requestedAt = afterMidnight))))
        sees("último uso: hoje, 00:01", "pedido: hoje, 00:01")
    }

    @Test
    fun `(RF-IA-MCP-007) C02 Desconectar - confirms, leaves the list and the access goes on`() {
        open(granted(listOf(claude)))
        tap("Desconectar Claude")
        sees("Desconectar Claude?", "Ele deixa de ver e alterar os seus dados.")
        answering(granted())
        tapInDialog("Desconectar")
        assertEquals(listOf(listOf<Any>("disconnect", "m1")), gateway.commands)
        sees("Claude desconectado", "Nenhum app conectado", "Copiar endereço")
    }

    @Test
    fun `(RF-IA-MCP-007) C02 Desconectar - what left does not come back with a read from before it`() {
        open(granted(listOf(claude)))
        // The read after the command does not answer: what the service accepted shows anyway.
        gateway.next = MfpResult.Failure(MfpError.Network())
        tap("Desconectar Claude")
        tapInDialog("Desconectar")
        sees("Nenhum app conectado")
    }

    @Test
    fun `(RF-IA-MCP-007) C03 Nenhum cliente - how to connect the first one comes before the list`() {
        open(granted())
        sees("Siga os passos acima para conectar o primeiro.")
        assertTrue(top("Como conectar") < top("Apps conectados"))
    }

    // ------------------------------------------------------------------------------------------------ the requests

    @Test
    fun `(RF-IA-MCP-010) C01 Primeira conexão sem atrito - the request with its name, site, hour and until when it works`() {
        open(PrototypeMcp.access("pedido"))
        sees("Muse quer se conectar", "Site: agent.meta.ai · pedido: hoje, 12:38", "Funciona sem permissão até amanhã, 12:38.", "O nome foi informado pelo próprio app.")
        assertTrue(top("Muse quer se conectar") < top("Apps conectados"))
        assertEquals(1, times("Desconectar Claude"))
    }

    @Test
    fun `(RF-IA-MCP-010) C01 Primeira conexão sem atrito - an app of the computer has no site`() {
        open(granted(requests = listOf(muse.copy(site = null))))
        sees("Site: um app no seu computador")
    }

    @Test
    fun `(RF-IA-MCP-010) C03 Período terminado - says that it stopped and waits for the permission`() {
        open(granted(requests = listOf(muse.copy(worksUntil = Instant.now().minusSeconds(60)))))
        sees("Ele parou e espera a sua permissão.")
        assertEquals(0, times("Funciona sem permissão"))
    }

    @Test
    fun `(RF-IA-MCP-010) C03 Período terminado - the hours go on counting with the screen open, without another read`() {
        val model = open(granted(requests = listOf(muse)))
        val (shownAt, reads) = model.uiState.value.now to gateway.reads
        compose.mainClock.advanceTimeBy(60_001)
        settle()
        assertTrue(model.uiState.value.now > shownAt)
        assertEquals(reads, gateway.reads)
    }

    @Test
    fun `(RF-IA-MCP-010) C04 Permitir - leaves the requests and joins the apps connected`() {
        open(granted(requests = listOf(muse)))
        answering(granted(listOf(claude.copy(connectionId = "m9", name = "Muse"))))
        tap("Permitir Muse")
        assertEquals(listOf(listOf<Any>("allow", "m9")), gateway.commands)
        sees("Muse conectado")
        assertEquals(0 to 1, times("Muse quer se conectar") to times("Desconectar Muse"))
    }

    @Test
    fun `(RF-IA-MCP-010) C04 Permitir - the refusal of the service does not show the app as connected`() {
        open(granted(requests = listOf(muse)))
        failing()
        tap("Permitir Muse")
        sees("Não consegui concluir. Nada foi alterado.", "Muse quer se conectar", "Nenhum app conectado")
    }

    @Test
    fun `(RF-IA-MCP-010) C05 Recusar - the request goes away and nothing joins the apps connected`() {
        open(granted(requests = listOf(muse)))
        answering(granted())
        tap("Recusar Muse")
        assertEquals(listOf(listOf<Any>("refuse", "m9")), gateway.commands)
        sees("Pedido recusado", "Nenhum app conectado")
        assertEquals(0, times("Muse quer se conectar"))
    }

    @Test
    fun `the moment in the middle of a sentence, in the two languages`() {
        val zone = ZoneId.of("America/Sao_Paulo")
        val now = Instant.parse("2026-12-08T15:40:00Z")
        fun inline(at: String, locale: String) = momentText(Instant.parse(at), now, zone, Locale.forLanguageTag(locale), isInline = true).replace('\u202f', ' ')
        assertEquals(listOf("hoje, 12:38", "amanhã, 12:38", "ontem, 12:38", "5 dez"), listOf("08", "09", "07", "05").map { inline("2026-12-${it}T15:38:00Z", "pt-BR") })
        assertEquals(listOf("today, 12:38 PM", "tomorrow, 12:38 PM", "Dec 5"), listOf("08", "09", "05").map { inline("2026-12-${it}T15:38:00Z", "en-US") })
    }

    @Test
    fun `(RF-IA-MCP-010) C01 Primeira conexão sem atrito - the day of the end around midnight, and when 24 hours reach two days ahead`() {
        fun until(end: String, now: String, zone: String) = momentText(Instant.parse(end), Instant.parse(now), ZoneId.of(zone), Locale.forLanguageTag("pt-BR"), isInline = true)
        val end = "2026-12-09T15:38:00Z"
        assertEquals("amanhã, 12:38", until(end, "2026-12-09T02:59:00Z", "America/Sao_Paulo"))
        assertEquals("hoje, 12:38", until(end, "2026-12-09T03:00:00Z", "America/Sao_Paulo"))
        assertEquals("hoje, 15:38", until(end, "2026-12-09T02:59:00Z", "Europe/Lisbon"))
        assertEquals("amanhã, 00:38", until(end, "2026-12-09T03:00:00Z", "Asia/Tokyo"))
        // 23:30 of the 13th: the 14th has 23 hours, so the 24 end at 00:30 of the 15th. The same text as on the web.
        assertEquals("15 mar", until("2027-03-15T04:30:00Z", "2027-03-14T04:30:00Z", "America/New_York"))
    }
}
