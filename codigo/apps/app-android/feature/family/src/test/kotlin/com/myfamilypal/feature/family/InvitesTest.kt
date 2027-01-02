package com.myfamilypal.feature.family

import com.myfamilypal.core.common.code
import com.myfamilypal.core.testing.EN_US
import com.myfamilypal.core.testing.PT_BR
import com.myfamilypal.core.testing.withLocale
import com.myfamilypal.core.auth.SignInOutcome
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.testing.FakeSessionProvider
import com.myfamilypal.core.testing.MainDispatcherRule
import com.myfamilypal.feature.family.adapters.inbound.AddMemberViewModel
import com.myfamilypal.feature.family.adapters.inbound.FamilyBaseViewModel
import com.myfamilypal.feature.family.adapters.inbound.FamilyEffect
import com.myfamilypal.feature.family.adapters.inbound.FamilyViewModel
import com.myfamilypal.feature.family.application.FamilyUseCases
import com.myfamilypal.feature.family.adapters.inbound.FamilyData
import com.myfamilypal.feature.family.adapters.inbound.InviteViewModel
import com.myfamilypal.feature.family.adapters.inbound.InviteViewModel.State
import com.myfamilypal.feature.family.adapters.inbound.Load
import com.myfamilypal.feature.family.adapters.inbound.MemberViewModel
import com.myfamilypal.feature.family.adapters.inbound.Message
import com.myfamilypal.feature.family.fake.FakeFamilyGateway.FakeState.Companion.ANA_TOKEN
import com.myfamilypal.feature.family.fake.FakeFamilyGateway.FakeState.Companion.PEDRO_TOKEN
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.family.domain.FamilyGateway
import com.myfamilypal.feature.family.domain.FamilyRules
import com.myfamilypal.feature.family.domain.InvitePreview
import com.myfamilypal.feature.family.domain.InviteState
import com.myfamilypal.feature.family.domain.InviteType
import com.myfamilypal.feature.family.domain.MemberKind
import com.myfamilypal.feature.family.domain.MemberStatus
import kotlinx.coroutines.test.advanceTimeBy
import kotlinx.coroutines.test.advanceUntilIdle
import kotlinx.coroutines.test.runCurrent
import kotlinx.coroutines.test.runTest
import org.junit.Rule
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs
import kotlin.test.assertNull
import kotlin.test.assertTrue

class InvitesTest {
    @Test
    fun `(RF-LND-LEGAL-001) C02 o aviso de dependente leva à seção sobre dependentes da política`() {
        val pt = withLocale(PT_BR) { AddMemberViewModel(World().useCases, testConfig) }
        assertEquals("https://dev.my-family-pal.com/pt-br/privacy/#dependents", pt.dependentsPolicyUrl)
        val en = withLocale(EN_US) { AddMemberViewModel(World().useCases, testConfig) }
        assertEquals("https://dev.my-family-pal.com/privacy/#dependents", en.dependentsPolicyUrl)
    }

    @Test
    fun `(RF-LND-LEGAL-002) C02 o aceite do convite liga os termos e a política públicos`() {
        val w = World()
        val vm = withLocale(PT_BR) { InviteViewModel(w.useCases, w.session, testConfig) }
        assertEquals("https://dev.my-family-pal.com/pt-br/terms/", vm.termsUrl)
        assertEquals("https://dev.my-family-pal.com/pt-br/privacy/", vm.policyUrl)
        val en = withLocale(EN_US) { InviteViewModel(w.useCases, w.session, testConfig) }
        assertEquals("https://dev.my-family-pal.com/terms/", en.termsUrl)
        assertEquals("https://dev.my-family-pal.com/privacy/", en.policyUrl)
    }

    @get:Rule val main = MainDispatcherRule()

    @Test
    fun `(RF-IDF-CONVITE-001, RF-IDF-CONVITE-002) C01 cria o convite e abre a folha de compartilhamento`() = runTest(main.dispatcher) {
        val w = World()
        val vm = AddMemberViewModel(w.useCases, testConfig)
        val effects = effectsOf(vm)
        vm.setName("  Rafa ")
        vm.submit()
        advanceUntilIdle()
        val share = assertIs<FamilyEffect.Share>(effects[0])
        assertEquals("Rafa", share.name)
        assertEquals("Guilherme", share.inviter)
        assertEquals("Família de Guilherme", share.family)
        assertTrue(share.url!!.contains("/invite/"))
        assertEquals(FamilyEffect.Snackbar(Message.AfterShare), effects[1])
        assertEquals(FamilyEffect.Back, effects[2])
        assertTrue(w.family().members.any { it.displayName == "Rafa" && it.status == MemberStatus.Pending })
    }

    @Test
    fun `(RF-IDF-CONVITE-001) C03 nome vazio não envia`() = runTest(main.dispatcher) {
        val w = World()
        val vm = AddMemberViewModel(w.useCases, testConfig)
        val effects = effectsOf(vm)
        vm.setName("   ")
        vm.submit()
        advanceUntilIdle()
        assertTrue(effects.isEmpty())
        assertTrue(!vm.form.value.valid)
    }

    @Test
    fun `(RF-IDF-CONVITE-003) C01 pendente mostra a validade`() = runTest(main.dispatcher) {
        val w = World()
        val vm = MemberViewModel(w.useCases, w.session, w.data)
        vm.load("m-pedro2")
        advanceUntilIdle()
        val c = assertIs<Load.Ready<MemberViewModel.Content>>(vm.state.value).value
        val invite = FamilyRules.inviteOf(c.data.invites, "m-pedro2", InviteType.Join)!!
        assertEquals(InviteState.Open, invite.state)
    }

    @Test
    fun `(RF-IDF-CONVITE-006) C01 Reenviar convite valido - o mesmo link, criado em outra sessao, e a validade nao muda`() = runTest(main.dispatcher) {
        val w = World()
        val vm = MemberViewModel(w.useCases, w.session, w.data)
        val effects = effectsOf(vm)
        vm.load("m-pedro2")
        advanceUntilIdle()
        val c = assertIs<Load.Ready<MemberViewModel.Content>>(vm.state.value).value
        val invite = FamilyRules.inviteOf(c.data.invites, "m-pedro2", InviteType.Join)!!
        vm.shareAgain(invite)
        advanceUntilIdle()
        val stored = w.state.families.values.single().invites.single { it.inviteId == invite.inviteId }
        assertEquals("https://dev.my-family-pal.com/invite/${stored.token}", assertIs<FamilyEffect.Share>(effects.single()).url)
        assertEquals(invite.expiresAt, stored.expiresAt.toString())
    }

    @Test
    fun `(RF-IDF-CONVITE-007) C01 cancela e o membro sai da lista`() = runTest(main.dispatcher) {
        val w = World()
        val vm = MemberViewModel(w.useCases, w.session, w.data)
        val effects = effectsOf(vm)
        vm.load("m-pedro2")
        advanceUntilIdle()
        val c = assertIs<Load.Ready<MemberViewModel.Content>>(vm.state.value).value
        vm.revokeInvite(FamilyRules.inviteOf(c.data.invites, "m-pedro2")!!, leaveScreen = true)
        advanceUntilIdle()
        assertTrue(FamilyEffect.Snackbar(Message.InviteCancelled) in effects)
        assertTrue(FamilyEffect.Back in effects)
        val members = (w.gateway.listMembers("f-1") as com.myfamilypal.core.common.MfpResult.Success).value
        assertTrue(members.none { it.memberId == "m-pedro2" })
    }

    // E2E da jornada 03 contra dev (2026-12-14): de volta à lista depois de remover um adulto, a leitura imediata trouxe
    // a projeção antiga e a pessoa removida ficou na tela até uma atualização manual.
    @Test
    fun `(RF-IDF-FAMILIA-006) C01 de volta a lista, ela e lida de novo quando a projecao assenta`() = runTest(main.dispatcher) {
        val w = World()
        var staleReads = 0
        val stale = (w.gateway.listMembers("f-1") as com.myfamilypal.core.common.MfpResult.Success).value
        w.state.families.getValue("f-1").members.removeAll { it.memberId == "m-marina1" }
        val lagging = object : com.myfamilypal.feature.family.domain.FamilyGateway by w.gateway {
            override suspend fun listMembers(familyId: String) =
                if (staleReads < 2) com.myfamilypal.core.common.MfpResult.Success(stale).also { staleReads += 1 } else w.gateway.listMembers(familyId)
        }
        val vm = FamilyViewModel(FamilyUseCases(lagging), w.data)
        FamilyBaseViewModel.commandDone() // the profile's command, as `act` records it
        vm.refreshOnReturn()
        runCurrent()
        assertTrue(assertIs<Load.Ready<FamilyData>>(vm.state.value).value.members.any { it.memberId == "m-marina1" })
        advanceTimeBy(FamilyBaseViewModel.SETTLE_DELAYS_MS.take(2).sum() + 1)
        runCurrent()
        assertTrue(assertIs<Load.Ready<FamilyData>>(vm.state.value).value.members.none { it.memberId == "m-marina1" })
    }

    // Review of PR 147: back to the list with nothing done on the other screen, the list is read once.
    @Test
    fun `(RF-IDF-FAMILIA-002) C01 de volta a lista sem nenhum comando, uma leitura so`() = runTest(main.dispatcher) {
        val w = World()
        var reads = 0
        val counting = object : com.myfamilypal.feature.family.domain.FamilyGateway by w.gateway {
            override suspend fun listMembers(familyId: String) = w.gateway.listMembers(familyId).also { reads += 1 }
        }
        val vm = FamilyViewModel(FamilyUseCases(counting), w.data)
        vm.refreshOnReturn()
        advanceUntilIdle()
        assertIs<Load.Ready<FamilyData>>(vm.state.value)
        val first = reads
        vm.refreshOnReturn()
        advanceUntilIdle()
        assertEquals(first + 1, reads)
    }

    @Test
    fun `(RF-IDF-CONVITE-008) C01 expirado gera um novo link`() = runTest(main.dispatcher) {
        val w = World()
        val vm = MemberViewModel(w.useCases, w.session, w.data)
        val effects = effectsOf(vm)
        vm.load("m-ana3")
        advanceUntilIdle()
        vm.renewInvite()
        advanceUntilIdle()
        assertTrue(assertIs<FamilyEffect.Share>(effects.single()).url!!.contains("/invite/"))
        val c = assertIs<Load.Ready<MemberViewModel.Content>>(vm.state.value).value
        assertEquals(InviteState.Open, FamilyRules.inviteOf(c.data.invites, "m-ana3", InviteType.Join)?.state)
    }

    private fun invite(w: World, token: String, session: FakeSessionProvider = w.session) = InviteViewModel(w.useCases, session, testConfig).apply { load(token) }

    @Test
    fun `(RF-IDF-CONVITE-009) C01 sem sessão mostra quem convidou e o nome`() = runTest(main.dispatcher) {
        val w = World("u-pedro")
        val vm = invite(w, PEDRO_TOKEN, FakeSessionProvider(session = null))
        advanceUntilIdle()
        val s = assertIs<State.SignedOut>(vm.state.value)
        assertEquals("Guilherme", s.preview.inviterFirstName)
        assertEquals("Pedro", s.preview.invitedName)
    }

    @Test
    fun `(RF-IDF-CONVITE-010) C02 com sessão e sem família aceita e entra`() = runTest(main.dispatcher) {
        val w = World("u-pedro")
        val vm = invite(w, PEDRO_TOKEN)
        val effects = effectsOf(vm)
        advanceUntilIdle()
        assertIs<State.Ready>(vm.state.value)
        vm.accept()
        advanceUntilIdle()
        assertEquals(FamilyEffect.Navigate(MfpRoute.Home, replace = true), effects.single())
        assertEquals(MemberStatus.Active, w.member("m-pedro2")?.status)
    }

    @Test
    fun `(RF-IDF-CONVITE-010)(RF-IDF-AUTH-005) CONVITE-010 C01 e AUTH-005 C02 - entrar com Google aceita sem segundo toque`() = runTest(main.dispatcher) {
        val w = World("u-pedro")
        val vm = invite(w, PEDRO_TOKEN, FakeSessionProvider(session = null))
        val effects = effectsOf(vm)
        advanceUntilIdle()
        vm.signInAndAccept()
        advanceUntilIdle()
        assertEquals(FamilyEffect.Navigate(MfpRoute.Home, replace = true), effects.single())
        assertEquals("f-1", w.state.users.getValue("u-pedro").familyId)
    }

    @Test
    fun `(RF-IDF-SENHA-003) C07 de volta do login com e-mail e senha, o convite é aceito sem segundo toque`() = runTest(main.dispatcher) {
        val w = World("u-pedro")
        val vm = InviteViewModel(w.useCases, w.session, testConfig)
        val effects = effectsOf(vm)
        vm.load(PEDRO_TOKEN, accepts = true)
        advanceUntilIdle()
        assertEquals(FamilyEffect.Navigate(MfpRoute.Home, replace = true), effects.single())
        assertEquals("f-1", w.state.users.getValue("u-pedro").familyId)
    }

    @Test
    fun `(RF-IDF-AUTH-011) C01 pessoa nova aceita os termos ao aceitar o convite`() = runTest(main.dispatcher) {
        val w = World("u-nova")
        val vm = invite(w, PEDRO_TOKEN)
        advanceUntilIdle()
        assertEquals(false, assertIs<State.Ready>(vm.state.value).registered)
        vm.accept()
        advanceUntilIdle()
        assertEquals("f-1", w.state.users.getValue("u-nova").familyId)
    }

    private val anotherVersion = "terms-0.2+privacy-0.1"

    @Test
    fun `(RF-IDF-AUTH-011) C01 com outra versão dos termos em vigor, o convite registra a do serviço, não a do app (DIV-2765)`() = runTest(main.dispatcher) {
        val w = World("u-nova")
        w.state.termsWithoutAccount = anotherVersion
        // Back from the sign-in: nothing is accepted for the person, who reads that version from this screen first.
        val vm = InviteViewModel(w.useCases, w.session, testConfig)
        val effects = effectsOf(vm)
        vm.load(PEDRO_TOKEN, accepts = true)
        advanceUntilIdle()
        assertEquals(false, assertIs<State.Ready>(vm.state.value).registered)
        assertTrue("u-nova" !in w.state.users)
        vm.accept()
        advanceUntilIdle()
        assertEquals(FamilyEffect.Navigate(MfpRoute.Home, replace = true), effects.single())
        assertEquals("f-1", w.state.users.getValue("u-nova").familyId)
    }

    @Test
    fun `(RF-IDF-AUTH-011) C01 os termos mudam com o convite aberto - nada é aceito, e o segundo toque aceita os novos (DIV-2765)`() = runTest(main.dispatcher) {
        val w = World("u-nova")
        val vm = invite(w, PEDRO_TOKEN)
        advanceUntilIdle()
        w.state.termsWithoutAccount = anotherVersion
        vm.accept()
        advanceUntilIdle()
        assertTrue("u-nova" !in w.state.users)
        assertEquals("terms-version-outdated", vm.actionError.value?.code)
        vm.accept()
        advanceUntilIdle()
        assertNull(vm.actionError.value)
        assertEquals("f-1", w.state.users.getValue("u-nova").familyId)
    }

    @Test
    fun `(RF-IDF-CONVITE-011) C01 expirado e inexistente mostram a mesma tela`() = runTest(main.dispatcher) {
        val w = World("u-pedro")
        val expired = invite(w, ANA_TOKEN)
        val missing = invite(w, "token-que-nao-existe-000000")
        advanceUntilIdle()
        assertEquals(State.Unavailable, expired.state.value)
        assertEquals(State.Unavailable, missing.state.value)
    }

    @Test
    fun `(RF-IDF-CONVITE-011) C01 um token fora do formato mostra a mesma tela, sem perguntar ao serviço`() = runTest(main.dispatcher) {
        val w = World("u-pedro")
        // The service answers 400 to these tokens, which the screen would show as an error.
        val asked = mutableListOf<String>()
        val useCases = FamilyUseCases(object : FamilyGateway by w.gateway {
            override suspend fun getInvitePreview(token: String): MfpResult<InvitePreview> {
                asked += token
                return MfpResult.Failure(MfpError.Validation(code = "invalid-request"))
            }
        })
        fun open(token: String) = InviteViewModel(useCases, w.session, testConfig).apply { load(token) }
        for (token in listOf("", "curto", "a".repeat(21), "a".repeat(129), "token com espaco 00000000")) {
            val vm = open(token)
            advanceUntilIdle()
            assertEquals(State.Unavailable, vm.state.value, token)
        }
        assertEquals(emptyList(), asked)
        // The limits of the contract are asked.
        val limits = listOf("a".repeat(22), "a".repeat(128))
        limits.forEach(::open)
        advanceUntilIdle()
        assertEquals(limits, asked)
    }

    @Test
    fun `(RF-IDF-CONVITE-012) C01 já faz parte desta família`() = runTest(main.dispatcher) {
        val w = World("u-marina")
        val vm = invite(w, PEDRO_TOKEN)
        advanceUntilIdle()
        vm.accept()
        advanceUntilIdle()
        assertEquals(State.AlreadyMember, vm.state.value)
    }

    @Test
    fun `(RF-IDF-CONVITE-013) C01 e C02 sai da família atual e aceita`() = runTest(main.dispatcher) {
        val w = World("u-casey")
        // Casey tem a própria família, com outro adulto (Pedro) para não ser o único.
        val created = (w.useCases.createFamily("Família de Casey") as com.myfamilypal.core.common.MfpResult.Success).value
        val vm = invite(w, PEDRO_TOKEN)
        val effects = effectsOf(vm)
        advanceUntilIdle()
        val s = assertIs<State.OtherFamily>(vm.state.value)
        assertEquals("Família de Casey", s.data.family.name)
        assertTrue(s.onlyAdult)
        vm.switchAndAccept()
        advanceUntilIdle()
        assertEquals(FamilyEffect.Navigate(MfpRoute.Home, replace = true), effects.single())
        assertEquals("f-1", w.state.users.getValue("u-casey").familyId)
        assertTrue(created !in w.state.families.keys)
    }

    // cr01 IDF-006: leaving and accepting were two commands; the sole adult lost the family when the accept failed.
    @Test
    fun `(RF-IDF-CONVITE-013) C02 convite cancelado durante a troca - o único adulto continua na família atual`() = runTest(main.dispatcher) {
        val w = World("u-casey")
        val created = (w.useCases.createFamily("Família de Casey") as com.myfamilypal.core.common.MfpResult.Success).value
        val vm = invite(w, PEDRO_TOKEN)
        advanceUntilIdle()
        assertTrue(assertIs<State.OtherFamily>(vm.state.value).onlyAdult)
        w.state.families.values.flatMap { it.invites }.first { it.token == PEDRO_TOKEN }.status = "revoked"
        vm.switchAndAccept()
        advanceUntilIdle()
        assertEquals(State.Unavailable, vm.state.value)
        assertTrue(created in w.state.families.keys)
        assertEquals(created, w.state.users.getValue("u-casey").familyId)
    }

    @Test
    fun `(RF-IDF-CONVITE-013) C03 único administrador com outros adultos é bloqueado`() = runTest(main.dispatcher) {
        val w = World("u-casey")
        w.useCases.createFamily("Família de Casey")
        val familyId = w.state.users.getValue("u-casey").familyId!!
        w.useCases.inviteAdult(familyId, "Bruno")
        val bruno = w.state.families.getValue(familyId).members.first { it.displayName == "Bruno" }
        bruno.status = MemberStatus.Active
        bruno.userId = "u-bruno"
        val vm = invite(w, PEDRO_TOKEN)
        advanceUntilIdle()
        assertTrue(assertIs<State.OtherFamily>(vm.state.value).blocked)
    }

    /** Cria, como Guilherme, o convite de vínculo de conta de Lia e devolve o token do link compartilhado. */
    private suspend fun kotlinx.coroutines.test.TestScope.linkToken(w: World): String {
        val vm = MemberViewModel(w.useCases, w.session, w.data)
        val effects = effectsOf(vm)
        vm.load("m-lia1")
        advanceUntilIdle()
        vm.inviteAccountLink()
        advanceUntilIdle()
        return assertIs<FamilyEffect.Share>(effects.single()).url!!.substringAfterLast('/')
    }

    @Test
    fun `(RF-IDF-CONVITE-014) C01 criar convite de vínculo abre o compartilhamento e o perfil mostra vínculo pendente`() = runTest(main.dispatcher) {
        val w = World()
        val vm = MemberViewModel(w.useCases, w.session, w.data)
        val effects = effectsOf(vm)
        vm.load("m-lia1")
        advanceUntilIdle()
        val before = assertIs<Load.Ready<MemberViewModel.Content>>(vm.state.value).value
        assertNull(FamilyRules.inviteOf(before.data.invites, "m-lia1", InviteType.Link))
        vm.inviteAccountLink()
        advanceUntilIdle()
        val share = assertIs<FamilyEffect.Share>(effects.single())
        assertEquals("Lia", share.name)
        assertTrue(share.url!!.contains("/invite/"))
        vm.refresh()
        advanceUntilIdle()
        val after = assertIs<Load.Ready<MemberViewModel.Content>>(vm.state.value).value
        assertEquals(InviteState.Open, FamilyRules.inviteOf(after.data.invites, "m-lia1", InviteType.Link)?.state)
        assertEquals(false, after.member.hasLinkedAccount)
    }

    @Test
    fun `(RF-IDF-CONVITE-014) C01 convite de vínculo vencido gera outro e abre o compartilhamento`() = runTest(main.dispatcher) {
        val w = World()
        w.state.now = { World.NOW.minus(java.time.Duration.ofDays(8)) }
        w.useCases.inviteAccountLink("f-1", "m-lia1")
        w.state.now = { World.NOW }
        val vm = MemberViewModel(w.useCases, w.session, w.data)
        val effects = effectsOf(vm)
        vm.load("m-lia1")
        advanceUntilIdle()
        val before = assertIs<Load.Ready<MemberViewModel.Content>>(vm.state.value).value
        assertEquals(InviteState.Expired, FamilyRules.inviteOf(before.data.invites, "m-lia1", InviteType.Link)?.state)
        vm.renewInvite()
        advanceUntilIdle()
        assertTrue(assertIs<FamilyEffect.Share>(effects.single()).url!!.contains("/invite/"))
        val after = assertIs<Load.Ready<MemberViewModel.Content>>(vm.state.value).value
        assertEquals(InviteState.Open, FamilyRules.inviteOf(after.data.invites, "m-lia1", InviteType.Link)?.state)
    }

    @Test
    fun `(RF-IDF-CONVITE-014) C02 conta sem família aceita o vínculo e Lia continua dependente`() = runTest(main.dispatcher) {
        val w = World()
        val token = linkToken(w)
        w.state.currentUserId = "u-pedro"
        val vm = invite(w, token)
        val effects = effectsOf(vm)
        advanceUntilIdle()
        val ready = assertIs<State.Ready>(vm.state.value)
        assertEquals(InviteType.Link, ready.preview.type)
        assertEquals("Guilherme", ready.preview.inviterFirstName)
        assertEquals("Lia", ready.preview.invitedName)
        vm.accept()
        advanceUntilIdle()
        assertEquals(FamilyEffect.Navigate(MfpRoute.Home, replace = true), effects.single())
        val lia = w.member("m-lia1")!!
        assertEquals("u-pedro", lia.userId)
        assertEquals(MemberKind.Dependent, lia.kind)
    }

    @Test
    fun `(RF-IDF-CONVITE-014) C03 conta que já participa de família não é vinculada`() = runTest(main.dispatcher) {
        val w = World()
        val token = linkToken(w)
        w.state.currentUserId = "u-marina"
        val vm = invite(w, token)
        advanceUntilIdle()
        assertIs<State.LinkInFamily>(vm.state.value)
        assertNull(w.member("m-lia1")!!.userId)
    }

    @Test
    fun `(RN-IDF-AUTH-007) a sessão termina no aviso de outra família - o convite volta a pedir o login, sem o nome da família (DIV-2773)`() = runTest(main.dispatcher) {
        val w = World("u-casey")
        w.useCases.createFamily("Família de Casey")
        val vm = invite(w, PEDRO_TOKEN)
        advanceUntilIdle()
        assertIs<State.OtherFamily>(vm.state.value)
        w.session.signOut()
        advanceUntilIdle()
        assertIs<State.SignedOut>(vm.state.value)
    }

    @Test
    fun `(RN-IDF-AUTH-007) o login com outra conta é cancelado - o convite não fica como se a primeira ainda estivesse (DIV-2773)`() = runTest(main.dispatcher) {
        val w = World()
        val token = linkToken(w)
        w.state.currentUserId = "u-marina"
        val vm = invite(w, token)
        advanceUntilIdle()
        assertIs<State.LinkInFamily>(vm.state.value)
        w.session.nextSignIn = SignInOutcome.Cancelled
        vm.signInWithOtherAccount()
        advanceUntilIdle()
        assertEquals(1, w.session.accountChoices, "sem pedir a escolha, a mesma conta pode voltar (DIV-2781)")
        assertIs<State.SignedOut>(vm.state.value)
    }
}
