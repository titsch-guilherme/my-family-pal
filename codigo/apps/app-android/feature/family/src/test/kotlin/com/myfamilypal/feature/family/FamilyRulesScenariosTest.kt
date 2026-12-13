package com.myfamilypal.feature.family

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.navigation.MfpDeepLinks
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.testing.FakeSessionProvider
import com.myfamilypal.core.testing.MainDispatcherRule
import com.myfamilypal.feature.family.adapters.inbound.AddMemberViewModel
import com.myfamilypal.feature.family.adapters.inbound.FamilyData
import com.myfamilypal.feature.family.adapters.inbound.FamilyEffect
import com.myfamilypal.feature.family.adapters.inbound.FamilyViewModel
import com.myfamilypal.feature.family.adapters.inbound.InviteViewModel
import com.myfamilypal.feature.family.adapters.inbound.InviteViewModel.State
import com.myfamilypal.feature.family.adapters.inbound.Load
import com.myfamilypal.feature.family.adapters.inbound.MemberViewModel
import com.myfamilypal.feature.family.adapters.inbound.Message
import com.myfamilypal.feature.family.adapters.outbound.FakeFamilyGateway
import com.myfamilypal.feature.family.adapters.outbound.FakeFamilyGateway.FakeState.Companion.PEDRO_TOKEN
import com.myfamilypal.feature.family.application.FamilyUseCases
import com.myfamilypal.feature.family.domain.FamilyGateway
import com.myfamilypal.feature.family.domain.FamilyRules
import com.myfamilypal.feature.family.domain.InviteLink
import com.myfamilypal.feature.family.domain.InviteType
import com.myfamilypal.feature.family.domain.MemberItem
import com.myfamilypal.feature.family.domain.MemberKind
import com.myfamilypal.feature.family.domain.MemberRole
import com.myfamilypal.feature.family.domain.MemberStatus
import kotlinx.coroutines.test.advanceUntilIdle
import kotlinx.coroutines.test.runTest
import org.junit.Rule
import java.time.Duration
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertIs
import kotlin.test.assertNotNull
import kotlin.test.assertNull
import kotlin.test.assertTrue

/** Cenários do módulo 01 no nível de estado de tela e casos de uso, com o gateway em memória. */
class FamilyRulesScenariosTest {
    @get:Rule val main = MainDispatcherRule()

    private fun ready(vm: FamilyViewModel) = assertIs<Load.Ready<FamilyData>>(vm.state.value).value
    private fun content(vm: MemberViewModel) = assertIs<Load.Ready<MemberViewModel.Content>>(vm.state.value).value

    /** Lia com conta vinculada (a conta de teste de Pedro, sem outra família); a sessão passa a ser a dela. */
    private fun liaSignedIn(): World = World().apply {
        member("m-lia1")!!.userId = "u-pedro"
        state.users.getValue("u-pedro").familyId = "f-1"
        state.currentUserId = "u-pedro"
    }

    private fun <T> failure(r: MfpResult<T>) = assertIs<MfpResult.Failure>(r).error

    // ---------------------------------------------------------------- Conta (identidade entre dispositivos e sessões)

    @Test
    fun `(RF-IDF-AUTH-003) C02 a mesma conta em outro dispositivo vê a mesma família e os mesmos dados`() = runTest(main.dispatcher) {
        val w = World("u-marina")
        // Dois aparelhos: cada um com o próprio adaptador e a própria sessão, o mesmo usuário no serviço.
        val phone = FamilyViewModel(FamilyUseCases(FakeFamilyGateway(w.state)), w.data)
        val tablet = FamilyViewModel(FamilyUseCases(FakeFamilyGateway(w.state)), w.data)
        advanceUntilIdle()
        assertEquals("u-marina", ready(phone).context.userId)
        assertEquals(ready(phone).context.userId, ready(tablet).context.userId)
        assertEquals(ready(phone).viewer, ready(tablet).viewer)
        assertEquals(ready(phone).family, ready(tablet).family)
        assertEquals(ready(phone).members, ready(tablet).members)
    }

    @Test
    fun `(RF-IDF-AUTH-008) C02 sair da conta não é sair da família - ao entrar de novo continua membro com o mesmo papel`() = runTest(main.dispatcher) {
        val w = World()
        val profile = MemberViewModel(w.useCases, w.session, w.data)
        profile.load("m-guilherme")
        advanceUntilIdle()
        profile.signOut()
        advanceUntilIdle()
        assertEquals(1, w.session.signOuts)
        assertNull(w.session.session.value)
        assertEquals("f-1", w.state.users.getValue("u-guilherme").familyId)
        w.session.signIn()
        val again = FamilyViewModel(w.useCases, w.data)
        advanceUntilIdle()
        val data = ready(again)
        assertEquals("f-1", data.viewer.familyId)
        assertEquals("m-guilherme", data.viewer.memberId)
        assertTrue(data.viewer.isAdmin)
        assertEquals(MemberRole.Admin, w.member("m-guilherme")?.role)
    }

    // ---------------------------------------------------------------- Dependente com conta vinculada

    @Test
    fun `(RF-IDF-MEMBRO-005) C01 o dependente vê o próprio perfil e não os dados de outros membros`() = runTest(main.dispatcher) {
        val w = liaSignedIn()
        val family = FamilyViewModel(w.useCases, w.data)
        val own = MemberViewModel(w.useCases, w.session, w.data).apply { load("m-lia1") }
        val other = MemberViewModel(w.useCases, w.session, w.data).apply { load("m-marina1") }
        advanceUntilIdle()
        val data = ready(family)
        assertTrue(data.viewer.isDependent)
        assertEquals("m-lia1", data.members.first().memberId)
        assertTrue(content(own).own)
        assertTrue(FamilyRules.canOpen(data.viewer, data.members.first { it.memberId == "m-lia1" }))
        assertFalse(FamilyRules.canOpen(data.viewer, data.members.first { it.memberId == "m-marina1" }))
        assertIs<MfpError.Forbidden>(assertIs<Load.Failed>(other.state.value).error)
    }

    @Test
    fun `(RF-IDF-MEMBRO-005, RF-IDF-MEMBRO-001) C02 o dependente altera o próprio perfil, mas não convida, adiciona, remove nem sai da família`() = runTest(main.dispatcher) {
        val w = liaSignedIn()
        val own = MemberViewModel(w.useCases, w.session, w.data).apply { load("m-lia1") }
        advanceUntilIdle()
        var done = false
        own.rename("Lia M.") { done = true }
        advanceUntilIdle()
        assertTrue(done)
        assertEquals("Lia M.", w.member("m-lia1")?.displayName)
        assertEquals("Marina", w.member("m-marina1")?.displayName)
        assertEquals(MfpError.Forbidden("admin-required"), failure(w.useCases.inviteAdult("f-1", "Rafa")))
        assertEquals(MfpError.Forbidden("adult-required"), failure(w.useCases.addDependent("f-1", "Bia")))
        assertEquals(MfpError.Forbidden("admin-required"), failure(w.useCases.removeMember("f-1", "m-marina1")))
        own.leave()
        advanceUntilIdle()
        assertEquals(MfpError.Forbidden("dependent-cannot-leave"), own.actionError.value)
        assertEquals(5, w.family().members.size)
        assertEquals("f-1", w.state.users.getValue("u-pedro").familyId)
    }

    @Test
    fun `(RF-IDF-MEMBRO-005) C03 depois de o dependente alterar o próprio dado, o responsável vê o valor atual e altera de novo`() = runTest(main.dispatcher) {
        val w = liaSignedIn()
        assertIs<MfpResult.Success<Unit>>(w.useCases.rename("f-1", "m-lia1", "Lia M."))
        w.state.currentUserId = "u-guilherme"
        val guardian = MemberViewModel(w.useCases, w.session, w.data).apply { load("m-lia1") }
        advanceUntilIdle()
        val c = content(guardian)
        assertEquals("Lia M.", c.member.displayName)
        assertTrue(c.member.isGuardianOf)
        assertTrue(c.member.hasLinkedAccount)
        var done = false
        guardian.rename("Lia") { done = true }
        advanceUntilIdle()
        assertTrue(done)
        assertEquals("Lia", w.member("m-lia1")?.displayName)
    }

    @Test
    fun `(RF-IDF-MEMBRO-005) C04 o dependente não vê nem altera dados de outros membros`() = runTest(main.dispatcher) {
        val w = liaSignedIn()
        assertEquals(MfpError.Forbidden("not-allowed"), failure(w.gateway.getMemberProfile("f-1", "m-marina1")))
        assertEquals(MfpError.Forbidden("not-allowed"), failure(w.gateway.getMemberProfile("f-1", "m-guilherme")))
        assertEquals(MfpError.Forbidden("profile-edit-not-allowed"), failure(w.useCases.rename("f-1", "m-marina1", "Mari")))
        assertEquals(MfpError.Forbidden("admin-required"), failure(w.useCases.changeRole("f-1", "m-marina1", MemberRole.Admin)))
        assertEquals("Marina", w.member("m-marina1")?.displayName)
        assertEquals(MemberRole.Member, w.member("m-marina1")?.role)
    }

    @Test
    fun `(RF-IDF-MEMBRO-007) C03 sem data de nascimento, nenhum dependente vira adulto sozinho`() = runTest(main.dispatcher) {
        // O modelo do membro não tem data de nascimento.
        assertTrue(MemberItem::class.java.declaredFields.none { it.name.contains("birth", ignoreCase = true) })
        val w = World()
        val later = World.NOW.plus(Duration.ofDays(365L * 20))
        w.state.now = { later }
        val vm = FamilyViewModel(w.useCases, w.data)
        advanceUntilIdle()
        assertEquals(MemberKind.Dependent, ready(vm).members.first { it.memberId == "m-lia1" }.kind)
        assertEquals(MemberKind.Dependent, w.member("m-lia1")?.kind)
    }

    // ---------------------------------------------------------------- Permissões verificadas no serviço

    @Test
    fun `(RF-IDF-MEMBRO-010) C02 o serviço recusa uma ação não permitida pedida fora da interface e nada muda`() = runTest(main.dispatcher) {
        val w = World("u-marina")
        val g = w.gateway
        assertEquals(MfpError.Forbidden("admin-required"), failure(g.removeMember("f-1", "m-guilherme")))
        assertEquals(MfpError.Forbidden("admin-required"), failure(g.renameFamily("f-1", "Casa da Marina")))
        assertEquals(MfpError.Forbidden("admin-required"), failure(g.changeMemberRole("f-1", "m-marina1", MemberRole.Admin)))
        assertEquals(MfpError.Forbidden("admin-required"), failure(g.createInvite("f-1", "Rafa")))
        assertEquals(MfpError.Forbidden("admin-required"), failure(g.revokeInvite("f-1", "i-pedro")))
        assertEquals(MfpError.Forbidden("profile-edit-not-allowed"), failure(g.updateMemberProfile("f-1", "m-guilherme", "Gui")))
        assertEquals("Família de Guilherme", w.family().name)
        assertEquals(5, w.family().members.size)
        assertEquals(MemberRole.Member, w.member("m-marina1")?.role)
        assertEquals("Guilherme", w.member("m-guilherme")?.displayName)
        // Na interface, a recusa vira o aviso de erro da ação.
        val vm = MemberViewModel(w.useCases, w.session, w.data).apply { load("m-guilherme") }
        advanceUntilIdle()
        vm.remove()
        advanceUntilIdle()
        assertIs<MfpError.Forbidden>(vm.actionError.value)
    }

    // ---------------------------------------------------------------- Convites

    /** O serviço fora do ar só para criar convites (sem conexão). */
    private class Offline(g: FamilyGateway) : FamilyGateway by g {
        override suspend fun createInvite(familyId: String, invitedName: String): MfpResult<InviteLink> = MfpResult.Failure(MfpError.Network())
    }

    @Test
    fun `(RF-IDF-CONVITE-002) C03 sem conexão o convite não é criado, o formulário fica preenchido e nenhum pendente aparece`() = runTest(main.dispatcher) {
        val w = World()
        val vm = AddMemberViewModel(FamilyUseCases(Offline(w.gateway)), testConfig)
        val effects = effectsOf(vm)
        vm.setName("Rafa")
        vm.submit()
        advanceUntilIdle()
        assertIs<MfpError.Network>(vm.actionError.value)
        assertEquals("Rafa", vm.form.value.name)
        assertFalse(vm.form.value.dependent)
        assertTrue(effects.isEmpty())
        assertTrue(w.family().members.none { it.displayName == "Rafa" })
    }

    @Test
    fun `(RF-IDF-CONVITE-003) C02 fechar a folha sem enviar mantém o pendente e o convite pode ser compartilhado de novo`() = runTest(main.dispatcher) {
        val w = World()
        val add = AddMemberViewModel(w.useCases, testConfig)
        val addEffects = effectsOf(add)
        add.setName("Rafa")
        add.submit()
        advanceUntilIdle()
        val opened = assertIs<FamilyEffect.Share>(addEffects.first())
        // A folha foi fechada sem destino: nada mais acontece no app.
        val rafa = w.family().members.single { it.displayName == "Rafa" }
        assertEquals(MemberStatus.Pending, rafa.status)
        val profile = MemberViewModel(w.useCases, w.session, w.data)
        val effects = effectsOf(profile)
        profile.load(rafa.memberId)
        advanceUntilIdle()
        val c = content(profile)
        assertEquals(MemberStatus.Pending, c.member.status)
        profile.shareAgain(FamilyRules.inviteOf(c.data.invites, rafa.memberId, InviteType.Join)!!)
        advanceUntilIdle()
        assertEquals(opened.url, assertIs<FamilyEffect.Share>(effects.single()).url)
    }

    @Test
    fun `(RF-IDF-CONVITE-004) C02 o link compartilhado é o endereço HTTPS do ambiente, que o navegador abre sem o app`() = runTest(main.dispatcher) {
        val w = World()
        val link = assertIs<MfpResult.Success<InviteLink>>(w.useCases.inviteAdult("f-1", "Rafa")).value
        val token = link.url.substringAfterLast('/')
        assertEquals("${testConfig.baseUrl}/invite/$token", link.url)
        assertTrue(link.url.startsWith("https://dev.my-family-pal.com/invite/"))
        assertEquals(MfpRoute.Invite(token), MfpDeepLinks.parse(link.url))
    }

    @Test
    fun `(RF-IDF-CONVITE-004) C06 no navegador ou no computador o mesmo link leva à tela de aceite com a conta Google`() = runTest(main.dispatcher) {
        val w = World("u-pedro")
        val link = assertIs<MfpResult.Success<InviteLink>>(World().useCases.inviteAdult("f-1", "Rafa")).value
        assertTrue(link.url.matches(Regex("^https://dev\\.my-family-pal\\.com/invite/[A-Za-z0-9_-]+$")))
        // O aceite por esse link, sem sessão, oferece "Entrar com Google e aceitar".
        val vm = InviteViewModel(w.useCases, FakeSessionProvider(session = null), testConfig).apply { load(PEDRO_TOKEN) }
        advanceUntilIdle()
        assertIs<State.SignedOut>(vm.state.value)
    }

    @Test
    fun `(RF-IDF-CONVITE-007) C02 o link de um convite cancelado mostra "convite indisponível"`() = runTest(main.dispatcher) {
        val w = World()
        assertIs<MfpResult.Success<Unit>>(w.useCases.revokeInvite("f-1", "i-pedro"))
        w.state.currentUserId = "u-pedro"
        val vm = InviteViewModel(w.useCases, w.session, testConfig).apply { load(PEDRO_TOKEN) }
        advanceUntilIdle()
        assertEquals(State.Unavailable, vm.state.value)
        val signedOut = InviteViewModel(w.useCases, FakeSessionProvider(session = null), testConfig).apply { load(PEDRO_TOKEN) }
        advanceUntilIdle()
        assertEquals(State.Unavailable, signedOut.state.value)
    }

    @Test
    fun `(RF-IDF-CONVITE-010) C03 convite que deixa de valer antes do fim do login mostra "convite indisponível" e não entra`() = runTest(main.dispatcher) {
        val w = World("u-pedro")
        val vm = InviteViewModel(w.useCases, FakeSessionProvider(session = null), testConfig).apply { load(PEDRO_TOKEN) }
        val effects = effectsOf(vm)
        advanceUntilIdle()
        assertIs<State.SignedOut>(vm.state.value)
        // Expira enquanto o login acontece.
        val expired = World.NOW.plus(Duration.ofDays(30))
        w.state.now = { expired }
        vm.signInAndAccept()
        advanceUntilIdle()
        assertEquals(State.Unavailable, vm.state.value)
        assertTrue(effects.none { it is FamilyEffect.Navigate })
        assertNull(w.state.users.getValue("u-pedro").familyId)
        assertEquals(MemberStatus.Pending, w.member("m-pedro2")?.status)
    }

    @Test
    fun `(RF-IDF-CONVITE-010) C03 convite cancelado durante o login também não entra`() = runTest(main.dispatcher) {
        val w = World("u-pedro")
        val vm = InviteViewModel(w.useCases, FakeSessionProvider(session = null), testConfig).apply { load(PEDRO_TOKEN) }
        advanceUntilIdle()
        w.family().invites.first { it.inviteId == "i-pedro" }.status = "revoked"
        vm.signInAndAccept()
        advanceUntilIdle()
        assertEquals(State.Unavailable, vm.state.value)
        assertNull(w.state.users.getValue("u-pedro").familyId)
    }

    // ---------------------------------------------------------------- Papéis

    @Test
    fun `(RF-IDF-FAMILIA-005) C01 rebaixar outro administrador`() = runTest(main.dispatcher) {
        val w = World()
        w.member("m-marina1")!!.role = MemberRole.Admin
        val vm = MemberViewModel(w.useCases, w.session, w.data).apply { load("m-marina1") }
        advanceUntilIdle()
        assertEquals(MemberRole.Admin, content(vm).member.role)
        vm.changeRole(MemberRole.Member)
        advanceUntilIdle()
        assertNull(vm.actionError.value)
        assertEquals(MemberRole.Member, w.member("m-marina1")?.role)
        assertEquals(MemberRole.Member, content(vm).member.role)
    }

    @Test
    fun `(RF-IDF-FAMILIA-006) C03 com dois administradores, um remove o outro`() = runTest(main.dispatcher) {
        val w = World()
        w.member("m-marina1")!!.role = MemberRole.Admin
        val vm = MemberViewModel(w.useCases, w.session, w.data).apply { load("m-marina1") }
        val effects = effectsOf(vm)
        advanceUntilIdle()
        vm.remove()
        advanceUntilIdle()
        assertNull(vm.actionError.value)
        assertTrue(FamilyEffect.Back in effects)
        assertNull(w.member("m-marina1"))
        assertNull(w.state.users.getValue("u-marina").familyId)
        assertEquals(listOf("m-guilherme"), assertIs<MfpResult.Success<com.myfamilypal.feature.family.domain.FamilySummary>>(w.gateway.getFamily("f-1")).value.adminMemberIds)
        assertTrue(Message.DependentRemoved.let { m -> effects.none { it == FamilyEffect.Snackbar(m) } })
        assertNotNull(w.member("m-guilherme"))
    }
}
