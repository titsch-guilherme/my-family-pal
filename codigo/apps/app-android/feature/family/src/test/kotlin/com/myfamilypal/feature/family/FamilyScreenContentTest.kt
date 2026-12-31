package com.myfamilypal.feature.family

import android.content.Intent
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import androidx.compose.ui.test.performTextInput
import com.myfamilypal.core.auth.PasswordChange
import com.myfamilypal.core.auth.PasswordLogin
import com.myfamilypal.core.auth.Session
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.testing.FakeSessionProvider
import com.myfamilypal.feature.family.adapters.inbound.AddMemberRoute
import com.myfamilypal.feature.family.adapters.inbound.AddMemberViewModel
import com.myfamilypal.feature.family.adapters.inbound.FamilyRoute
import com.myfamilypal.feature.family.adapters.inbound.FamilyViewModel
import com.myfamilypal.feature.family.adapters.inbound.InviteRoute
import com.myfamilypal.feature.family.adapters.inbound.InviteViewModel
import com.myfamilypal.feature.family.adapters.inbound.MemberRoute
import com.myfamilypal.feature.family.adapters.inbound.MemberViewModel
import com.myfamilypal.feature.family.application.FamilyUseCases
import com.myfamilypal.feature.family.fake.FakeFamilyGateway.FakeState.Companion.PEDRO_TOKEN
import com.myfamilypal.feature.family.domain.FamilyGateway
import com.myfamilypal.feature.family.domain.MemberRole
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.runBlocking
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.RuntimeEnvironment
import org.robolectric.Shadows.shadowOf
import org.robolectric.annotation.Config
import kotlin.test.assertEquals
import kotlin.test.assertIs
import kotlin.test.assertNotNull
import kotlin.test.assertNull
import kotlin.test.assertTrue

private object NoNavigation : MfpNavigator {
    override fun navigate(route: MfpRoute) = Unit
    override fun back() = Unit
}

/**
 * Conteúdo das telas da família (o que aparece e o que não aparece para cada papel), renderizado na JVM com
 * Robolectric, em pt-BR e no tamanho compact, com o gateway em memória (família semente de Guilherme).
 */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h844dp-port-notnight-xhdpi")
class FamilyScreenContentTest {
    @get:Rule val compose = createComposeRule()

    private fun show(screen: @Composable () -> Unit) {
        compose.setContent {
            CompositionLocalProvider(LocalMfpNavigator provides NoNavigation) { MfpTheme { screen() } }
        }
        compose.waitForIdle()
    }

    private fun count(text: String, substring: Boolean) = compose.onAllNodesWithText(text, substring = substring).fetchSemanticsNodes().size
    private fun exists(text: String, substring: Boolean = false) = assertTrue(count(text, substring) > 0, "esperava o texto \"$text\" na tela")
    private fun absent(text: String, substring: Boolean = false) = assertEquals(0, count(text, substring), "não esperava o texto \"$text\" na tela")
    private fun member(w: World, id: String) = show { MemberRoute(id, MemberViewModel(w.useCases, w.session, w.data)) }

    /** Lia com conta vinculada (a conta de teste de Pedro, sem outra família). */
    private fun linkLia(w: World) {
        w.member("m-lia1")!!.userId = "u-pedro"
        w.state.users.getValue("u-pedro").familyId = "f-1"
    }

    // ---------------------------------------------------------------- Adicionar membro

    private fun dependentWarning(): AddMemberViewModel {
        val w = World()
        val vm = AddMemberViewModel(w.useCases, testConfig)
        show { AddMemberRoute(vm) }
        absent("Dados de dependentes")
        compose.onNodeWithText("É dependente").performClick()
        compose.waitForIdle()
        exists("Dados de dependentes")
        exists("Você é responsável pelo perfil e pelos dados deste dependente", substring = true)
        exists("Política de privacidade", substring = true)
        return vm
    }

    @Test
    fun `(RF-IDF-MEMBRO-001) C02 marcar "É dependente" mostra o aviso sobre dados de dependentes com link para a política`() {
        val vm = dependentWarning()
        assertEquals("https://dev.my-family-pal.com/pt-br/privacy/#dependents", vm.dependentsPolicyUrl)
    }

    @Test
    fun `(RF-IDF-CONVITE-001) C04 no formulário, marcar "É dependente" mostra o aviso com link para a Política de Privacidade`() {
        val vm = dependentWarning()
        assertTrue(vm.dependentsPolicyUrl.contains("/privacy/"))
    }

    @Test
    fun `(RF-IDF-CONVITE-002) C02 o convite vai para a folha do sistema, sem canal escolhido pelo app`() {
        val w = World()
        show { AddMemberRoute(AddMemberViewModel(w.useCases, testConfig)) }
        compose.onNodeWithText("Como a família vai ver").performTextInput("Rafa")
        compose.onNodeWithText("Compartilhar convite").performClick()
        compose.waitForIdle()
        val chooser = assertNotNull(shadowOf(RuntimeEnvironment.getApplication()).nextStartedActivity)
        // A folha de compartilhamento do sistema lista os apps instalados; o app não aponta pacote nem componente.
        assertEquals(Intent.ACTION_CHOOSER, chooser.action)
        val send = assertNotNull(chooser.getParcelableExtra(Intent.EXTRA_INTENT, Intent::class.java))
        assertEquals(Intent.ACTION_SEND, send.action)
        assertEquals("text/plain", send.type)
        assertNull(send.`package`)
        assertNull(send.component)
        assertTrue(send.getStringExtra(Intent.EXTRA_TEXT)!!.contains("https://dev.my-family-pal.com/invite/"))
        // Nada além da folha foi aberto (nenhum e-mail ou SMS enviado pelo app).
        assertNull(shadowOf(RuntimeEnvironment.getApplication()).nextStartedActivity)
    }

    // ---------------------------------------------------------------- Profile: a failure that passes (DIV-2490)

    /** The seed family whose profile reads answer [error] while there is one. */
    private class FailingProfile(private val inner: FamilyGateway) : FamilyGateway by inner {
        var error: MfpError? = null
        override suspend fun getMemberProfile(familyId: String, memberId: String) =
            error?.let { MfpResult.Failure(it) } ?: inner.getMemberProfile(familyId, memberId)
    }

    @Test
    fun `(RF-IDF-FAMILIA-002) C03 a falha passageira ao abrir o perfil oferece nova tentativa, sem dizer que o membro nao existe`() {
        val w = World()
        val gateway = FailingProfile(w.gateway).apply { error = MfpError.Server(429) }
        show { MemberRoute("m-lia1", MemberViewModel(FamilyUseCases(gateway), w.session, w.data)) }
        exists("Não foi possível carregar os membros")
        absent("Membro não encontrado")
        gateway.error = null
        compose.onNodeWithText("Tentar de novo").performClick()
        compose.waitForIdle()
        exists("Lia", substring = true)
        absent("Não foi possível carregar os membros")
    }

    @Test
    fun `(RF-IDF-FAMILIA-002) C03 a falha passageira na releitura deixa o perfil na tela, e so a recusa diz nao encontrado`() {
        val w = World()
        val gateway = FailingProfile(w.gateway)
        val vm = MemberViewModel(FamilyUseCases(gateway), w.session, w.data)
        show { MemberRoute("m-lia1", vm) }
        gateway.error = MfpError.Server(500)
        compose.runOnIdle { vm.refresh() }
        compose.waitForIdle()
        exists("Lia", substring = true)
        exists("Não foi possível atualizar, mostrando dados de", substring = true)
        absent("Membro não encontrado")
        gateway.error = MfpError.NotFound("member-not-found")
        compose.runOnIdle { vm.refresh() }
        compose.waitForIdle()
        exists("Membro não encontrado")
        absent("Tentar de novo")
    }

    // ---------------------------------------------------------------- Família: o que o papel Membro não vê

    private fun familyAsMember(): World {
        val w = World("u-marina")
        show { FamilyRoute(FamilyViewModel(w.useCases, w.data)) }
        exists("Marina", substring = true)
        return w
    }

    @Test
    fun `(RF-IDF-MEMBRO-001) C03 the Member role adds only dependents (DIV-015)`() {
        familyAsMember()
        absent("Adicionar membro")
        exists("Adicionar dependente")
        exists("Você gerencia os perfis dos dependentes. Dependentes não precisam de conta Google.")
        exists("Menor de idade · gerenciado por você")
    }

    @Test
    fun `(RF-IDF-CONVITE-001) a member adds a dependent without the "É dependente" checkbox (DIV-015)`() {
        val w = World("u-marina")
        show { AddMemberRoute(AddMemberViewModel(w.useCases, testConfig)) }
        compose.waitForIdle()
        exists("Adicionar dependente")
        exists("Para convidar um adulto, peça a um administrador.")
        absent("É dependente")
        exists("Adicionar à família")
    }

    @Test
    fun `(RF-IDF-CONVITE-001) C06 the Family screen of the Member role does not invite adults`() {
        familyAsMember()
        absent("Adicionar membro")
        absent("Convidar", substring = true)
    }

    @Test
    fun `(RF-IDF-FAMILIA-003) C02 papel Membro vê o nome da família sem opção de edição`() {
        familyAsMember()
        exists("Família de Guilherme", substring = true)
        compose.onNodeWithContentDescription("Renomear a família").assertDoesNotExist()
    }

    @Test
    fun `administrador vê "Adicionar membro" e o lápis de renomear (controle dos testes do papel Membro)`() {
        val w = World()
        show { FamilyRoute(FamilyViewModel(w.useCases, w.data)) }
        exists("Adicionar membro")
        compose.onNodeWithContentDescription("Renomear a família").assertExists()
    }

    @Test
    fun `(RF-APP-NAV-008) C02 a Lia, com a conta vinculada, vê em Família só os nomes`() {
        val w = World()
        linkLia(w)
        w.state.currentUserId = "u-pedro"
        show { FamilyRoute(FamilyViewModel(w.useCases, w.data)) }
        exists("Os adultos da família cuidam do seu perfil. Você vê só os nomes dos membros.")
        exists("Administrador · seu responsável")
        exists("Membro · seu responsável")
        exists("Dependente · conta vinculada")
        // Sem convites pendentes nem a situação dos outros membros.
        absent("Pedro")
        absent("Ana")
        absent("Ativo")
        absent("Convite expirado", substring = true)
        absent("Adicionar membro")
        compose.onNodeWithContentDescription("Renomear a família").assertDoesNotExist()
    }

    // ---------------------------------------------------------------- Perfil do dependente

    @Test
    fun `(RF-IDF-AUTH-008) C01 a Lia sai da conta pelo próprio perfil, sem excluir a conta nem sair da família`() {
        // RN-IDF-AUTH-010: dependente com conta vinculada não exclui a conta; RN-IDF-MEMBRO-007: não sai da família.
        val w = World()
        linkLia(w)
        w.state.currentUserId = "u-pedro"
        member(w, "m-lia1")
        exists("Lia (você)")
        exists("Sair da conta")
        absent("Excluir conta")
        absent("Sair da família")
        absent("Editar nome")
        absent("Remover da família")
    }

    @Test
    fun `(RF-IDF-MEMBRO-002) C01 conteúdo do perfil do dependente para o responsável`() {
        member(World(), "m-lia1")
        exists("Lia")
        exists("Menor de idade · gerenciado por você")
        exists("Dependente")
        exists("Você controla tudo")
        exists("Metas de macros, cardápio, treinos, objetivos e registros de progresso de Lia são editados por você", substring = true)
        exists("Metas diárias de macros")
        exists("Objetivos e progresso")
        exists("Treinos")
        exists("Conta Google", substring = true)
        exists("Sem conta")
        exists("Editar nome")
        exists("Remover da família")
    }

    @Test
    fun `(RF-IDF-MEMBRO-009) C01 editar nome abre o campo com a ajuda do catálogo`() {
        member(World(), "m-lia1")
        compose.onNodeWithText("Editar nome").performScrollTo().performClick()
        exists("Aparece para toda a família. Até 60 caracteres.")
    }

    @Test
    fun `(RF-IDF-MEMBRO-004) C01 perfil sem conta explica o vínculo e oferece "Compartilhar convite de vínculo"`() {
        member(World(), "m-lia1")
        exists("Se Lia tiver uma conta Google, compartilhe um convite de vínculo", substring = true)
        exists("você continua gerenciando o perfil", substring = true)
        exists("Compartilhar convite de vínculo")
    }

    @Test
    fun `(RF-IDF-MEMBRO-004) C02 vínculo pendente mostra "Compartilhar de novo" e "Cancelar"`() {
        val w = World()
        runBlocking { w.useCases.inviteAccountLink("f-1", "m-lia1") }
        member(w, "m-lia1")
        exists("Vínculo pendente")
        exists("Compartilhar de novo")
        exists("Cancelar convite de vínculo")
        absent("Compartilhar convite de vínculo")
    }

    @Test
    fun `(RF-IDF-MEMBRO-004) C03 conta vinculada mostra o e-mail e "Desvincular", e o selo continua "Dependente"`() {
        val w = World()
        linkLia(w)
        member(w, "m-lia1")
        exists("Vinculada")
        exists("pedro@example.test")
        exists("Desvincular")
        exists("Dependente")
    }

    // ---------------------------------------------------------------- Ações por papel e estado

    @Test
    fun `(RF-IDF-MEMBRO-009) C02 administrador não edita o nome de outro adulto ativo`() {
        member(World(), "m-marina1")
        exists("Tornar administrador")
        absent("Editar nome")
        absent("Corrigir nome")
    }

    @Test
    fun `(RF-IDF-FAMILIA-004) C02 dependente ou pendente não tem "Tornar administrador"`() {
        member(World(), "m-lia1")
        exists("Dependente")
        absent("Tornar administrador")
    }

    @Test
    fun `(RF-IDF-FAMILIA-004) C02 pendente não tem "Tornar administrador"`() {
        member(World(), "m-pedro2")
        exists("Pendente")
        absent("Tornar administrador")
    }

    @Test
    fun `(RF-IDF-FAMILIA-006) C02 no próprio perfil a ação é "Sair da família", não "Remover"`() {
        member(World(), "m-guilherme")
        exists("Sair da família")
        absent("Remover da família")
    }

    @Test
    fun `(RF-IDF-FAMILIA-006) C04 para o membro pendente a ação equivalente é "Cancelar convite"`() {
        member(World(), "m-pedro2")
        exists("Cancelar convite")
        absent("Remover da família")
    }

    @Test
    fun `(RF-IDF-FAMILIA-008) C04 dependente com conta vinculada não vê "Sair da família"`() {
        val w = World()
        linkLia(w)
        w.state.currentUserId = "u-pedro"
        member(w, "m-lia1")
        exists("Lia (você)")
        absent("Sair da família")
        absent("Remover da família")
        // O serviço também recusa (RN-IDF-FAMILIA-009): só o responsável o remove.
        val left = runBlocking { w.gateway.leaveFamily("f-1") }
        assertEquals(MfpError.Forbidden("dependent-cannot-leave"), assertIs<MfpResult.Failure>(left).error)
        assertEquals("f-1", w.state.users.getValue("u-pedro").familyId)
    }

    @Test
    fun `(RF-IDF-AUTH-010) C03 único administrador exclui a conta e a família após a confirmação reforçada`() {
        val w = World()
        member(w, "m-guilherme")
        compose.onNodeWithText("Excluir conta").performScrollTo().performClick()
        compose.waitForIdle()
        exists("Excluir sua conta e a família?")
        exists("a Família de Guilherme deixa de existir", substring = true)
        exists("Perdem o acesso: Marina", substring = true)
        exists("São excluídos: Lia", substring = true)
        exists("convites e todos os dados da família", substring = true)
        compose.onNodeWithText("Excluir conta e família").performClick()
        compose.waitForIdle()
        assertTrue("f-1" !in w.state.families)
        assertNull(w.state.users["u-guilherme"])
        assertNull(w.state.users.getValue("u-marina").familyId)
        assertEquals(1, w.session.signOuts)
    }

    // ---------------------------------------------------------------- Aceite do convite

    @Test
    fun `(RF-IDF-MEMBRO-009) C03 o nome corrigido do pendente aparece na tela de aceite`() {
        val w = World()
        // O administrador (Guilherme) corrige o nome; depois Pedro abre o link.
        val renamed = runBlocking { w.useCases.rename("f-1", "m-pedro2", "Pedro H.") }
        assertIs<MfpResult.Success<Unit>>(renamed)
        w.state.currentUserId = "u-pedro"
        show { InviteRoute(PEDRO_TOKEN, viewModel = InviteViewModel(w.useCases, FakeSessionProvider(session = null), testConfig)) }
        exists("Você aparecerá como Pedro H.", substring = true)
    }

    @Test
    fun `(RF-IDF-CONVITE-009) C02 a tela de aceite não tem botão "Recusar"`() {
        val w = World("u-pedro")
        show { InviteRoute(PEDRO_TOKEN, viewModel = InviteViewModel(w.useCases, w.session, testConfig)) }
        exists("Aceitar convite")
        absent("Recusar", substring = true)
    }

    @Test
    fun `papel Admin mantém as ações de administrador (controle)`() {
        val w = World()
        w.member("m-marina1")!!.role = MemberRole.Admin
        member(w, "m-marina1")
        exists("Remover papel de administrador")
        exists("Remover da família")
    }

    @Test
    fun `(RF-IDF-CONVITE-010)(RF-IDF-AUTH-005) CONVITE-010 C01 e AUTH-005 C02 - o botao de entrar com Google aceita o convite e vai para o Inicio`() {
        val w = World("u-pedro")
        val routes = mutableListOf<MfpRoute>()
        val recorded = object : MfpNavigator {
            override fun navigate(route: MfpRoute) { routes += route }
            override fun back() = Unit
        }
        compose.setContent {
            CompositionLocalProvider(LocalMfpNavigator provides recorded) {
                MfpTheme { InviteRoute(PEDRO_TOKEN, viewModel = InviteViewModel(w.useCases, FakeSessionProvider(session = null), testConfig)) }
            }
        }
        compose.waitForIdle()
        compose.onNodeWithText("Entrar com Google e aceitar").performScrollTo().performClick()
        compose.waitUntil(5_000) { routes.isNotEmpty() }
        assertEquals(listOf<MfpRoute>(MfpRoute.Home), routes)
        assertEquals("f-1", w.state.users.getValue("u-pedro").familyId)
    }

    // ---------------------------------------------------------------- Trocar senha

    private fun withAccount(id: String, hasPassword: Boolean = true, on: Boolean = true): PasswordChange {
        val w = World()
        val session = FakeSessionProvider(Session("u-guilherme", null, null, email = "guilherme@example.test", hasPassword = hasPassword))
        val change = PasswordChange(session, object : PasswordLogin { override val available = MutableStateFlow(on) })
        show { MemberRoute(id, MemberViewModel(w.useCases, session, w.data, passwordChange = change)) }
        return change
    }

    @Test
    fun `(RF-IDF-SENHA-007) C01-C03 the own profile of an account with a password has Trocar senha and says that it changed`() {
        val change = withAccount("m-guilherme")
        exists("Trocar senha")
        exists("E-mail e senha", substring = true)
        absent("Senha trocada", substring = true)
        change.done()
        compose.waitForIdle()
        exists("Senha trocada. Saímos da sua conta nos outros aparelhos.")
        compose.onNodeWithText("Trocar senha").performScrollTo().performClick()
        compose.waitForIdle()
        absent("Senha trocada", substring = true)
    }

    @Test
    fun `(RF-IDF-SENHA-007) C02 the profile of a Google account has no Trocar senha`() {
        withAccount("m-guilherme", hasPassword = false)
        absent("Trocar senha")
    }

    @Test
    fun `(RF-IDF-SENHA-007, RF-IDF-SENHA-009) C01 there is no Trocar senha while the sign-in with it is off`() {
        withAccount("m-guilherme", on = false)
        absent("Trocar senha")
    }

    @Test
    fun `(RF-IDF-SENHA-007) C01 the profile of another member has no Trocar senha`() {
        withAccount("m-marina1")
        absent("Trocar senha")
    }

    // ---------------------------------------------------------------- Convite com e-mail e senha

    private fun signedOutInvite(on: Boolean) {
        val passwords = object : PasswordLogin { override val available = MutableStateFlow(on) }
        show { InviteRoute(PEDRO_TOKEN, viewModel = InviteViewModel(World("u-pedro").useCases, FakeSessionProvider(session = null), testConfig, passwords = passwords)) }
        exists("Entrar com Google e aceitar")
    }

    @Test
    fun `(RF-IDF-SENHA-003) C07 o convite sem sessão oferece entrar com e-mail e aceitar`() {
        signedOutInvite(on = true)
        exists("Entrar com e-mail e aceitar")
    }

    @Test
    fun `(RF-IDF-SENHA-003, RF-IDF-SENHA-009) C01 com o toggle desligado o convite só oferece o Google`() {
        signedOutInvite(on = false)
        absent("Entrar com e-mail e aceitar")
    }
}
