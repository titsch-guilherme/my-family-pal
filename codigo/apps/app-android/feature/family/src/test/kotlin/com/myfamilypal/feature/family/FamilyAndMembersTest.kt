package com.myfamilypal.feature.family

import com.myfamilypal.core.auth.PasswordConfirmation
import com.myfamilypal.core.auth.Reauthentication
import com.myfamilypal.core.auth.Session
import com.myfamilypal.core.auth.SignInOutcome
import com.myfamilypal.core.testing.FakeSessionProvider
import kotlinx.coroutines.test.TestScope
import kotlinx.coroutines.flow.MutableStateFlow
import com.myfamilypal.core.auth.PasswordLogin
import com.myfamilypal.feature.family.adapters.inbound.ReauthenticationRefused
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.testing.MainDispatcherRule
import com.myfamilypal.feature.family.adapters.inbound.AddMemberViewModel
import com.myfamilypal.feature.family.application.FamilyUseCases
import com.myfamilypal.feature.family.adapters.inbound.CreateFamilyViewModel
import com.myfamilypal.feature.family.adapters.inbound.FamilyBaseViewModel
import com.myfamilypal.feature.family.adapters.inbound.FamilyEffect
import com.myfamilypal.feature.family.adapters.inbound.FamilyViewModel
import com.myfamilypal.feature.family.adapters.inbound.Load
import com.myfamilypal.feature.family.adapters.inbound.MemberViewModel
import com.myfamilypal.feature.family.adapters.inbound.Message
import com.myfamilypal.feature.family.domain.FamilyGateway
import com.myfamilypal.feature.family.domain.FamilyRules
import com.myfamilypal.feature.family.domain.InviteLink
import com.myfamilypal.feature.family.domain.InviteState
import com.myfamilypal.feature.family.domain.InviteType
import com.myfamilypal.feature.family.domain.MemberKind
import com.myfamilypal.feature.family.domain.MemberProfile
import com.myfamilypal.feature.family.domain.MemberRole
import com.myfamilypal.feature.family.domain.MemberStatus
import com.myfamilypal.feature.family.domain.PendingInvite
import kotlinx.coroutines.test.advanceTimeBy
import kotlinx.coroutines.test.advanceUntilIdle
import kotlinx.coroutines.test.runCurrent
import kotlinx.coroutines.test.runTest
import org.junit.Rule
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertIs
import kotlin.test.assertNotNull
import kotlin.test.assertNull
import kotlin.test.assertTrue

class FamilyAndMembersTest {
    @get:Rule val main = MainDispatcherRule()

    private fun ready(vm: FamilyViewModel) = assertIs<Load.Ready<*>>(vm.state.value).value as com.myfamilypal.feature.family.adapters.inbound.FamilyData
    private fun content(vm: MemberViewModel) = assertIs<Load.Ready<MemberViewModel.Content>>(vm.state.value).value

    @Test
    fun `(RF-IDF-FAMILIA-001) C01 e C02 cria a família e vai para o início`() = runTest(main.dispatcher) {
        val w = World("u-casey")
        val vm = CreateFamilyViewModel(w.useCases, w.session)
        val effects = effectsOf(vm)
        advanceUntilIdle()
        val c = assertIs<Load.Ready<CreateFamilyViewModel.Content>>(vm.state.value).value
        vm.suggest("Família de ${FamilyRules.firstName(c.displayName)}")
        assertEquals("Família de Casey", vm.name.value)
        vm.create()
        advanceUntilIdle()
        assertEquals(FamilyEffect.Navigate(MfpRoute.Home, replace = true), effects.first())
        assertNotNull(w.state.users.getValue("u-casey").familyId)
    }

    // E2E journey 01 against dev (2026-12-14): the account was created, the read model took 9.5 s to have it, and
    // "Criar sua família" sent the person back to the terms without a word.
    @Test
    fun `(RF-IDF-AUTH-011) C01 conta recem-criada que a leitura ainda nao tem, criar familia espera em vez de voltar aos termos`() = runTest(main.dispatcher) {
        val w = World("u-casey")
        com.myfamilypal.core.common.NewAccount.awaitingRead = true // the terms were accepted in this run
        com.myfamilypal.core.common.NewAccount.userId = w.session.session.value?.userId
        var behind = 3
        val lagging = object : FamilyGateway by w.gateway {
            override suspend fun getMyContext() = if (behind-- > 0) MfpResult.Success(null) else w.gateway.getMyContext()
        }
        val vm = CreateFamilyViewModel(FamilyUseCases(lagging), w.session)
        val effects = effectsOf(vm)
        runCurrent()
        assertIs<Load.Loading>(vm.state.value)
        advanceUntilIdle()
        assertEquals("Casey", FamilyRules.firstName(assertIs<Load.Ready<CreateFamilyViewModel.Content>>(vm.state.value).value.displayName))
        assertTrue(effects.isEmpty())
        assertFalse(com.myfamilypal.core.common.NewAccount.awaitingRead)
    }

    @Test
    fun `(RF-IDF-AUTH-011) C01 se a conta nao aparece depois das esperas, criar familia mostra a falha e nao volta aos termos`() = runTest(main.dispatcher) {
        val w = World("u-casey")
        com.myfamilypal.core.common.NewAccount.awaitingRead = true // the terms were accepted in this run
        com.myfamilypal.core.common.NewAccount.userId = w.session.session.value?.userId
        var reads = 0
        val never = object : FamilyGateway by w.gateway {
            override suspend fun getMyContext() = MfpResult.Success(null).also { reads += 1 }
        }
        val vm = CreateFamilyViewModel(FamilyUseCases(never), w.session)
        val effects = effectsOf(vm)
        advanceUntilIdle()
        assertIs<Load.Failed>(vm.state.value)
        assertEquals(1 + FamilyBaseViewModel.SETTLE_DELAYS_MS.size, reads)
        assertTrue(effects.none { it == FamilyEffect.Navigate(MfpRoute.AccountTerms, replace = true) })
    }

    // Review of PR 219: the mark outlived the session, and whoever signed in next on the device saw the failed load
    // instead of the terms.
    @Test
    fun `(RF-IDF-AUTH-011) C01 outra pessoa que entra depois no mesmo aparelho, sem conta, vai para os termos`() = runTest(main.dispatcher) {
        val w = World("u-casey")
        com.myfamilypal.core.common.NewAccount.awaitingRead = true
        com.myfamilypal.core.common.NewAccount.userId = "someone-else"
        val none = object : FamilyGateway by w.gateway {
            override suspend fun getMyContext() = MfpResult.Success(null)
        }
        val vm = CreateFamilyViewModel(FamilyUseCases(none), w.session)
        val effects = effectsOf(vm)
        runCurrent()
        assertEquals(FamilyEffect.Navigate(MfpRoute.AccountTerms, replace = true), effects.single())
    }

    @Test
    fun `(RF-IDF-FAMILIA-001) sem conta e sem ter acabado de aceitar os termos, criar familia vai para os termos`() = runTest(main.dispatcher) {
        val w = World("u-casey")
        val none = object : FamilyGateway by w.gateway {
            override suspend fun getMyContext() = MfpResult.Success(null)
        }
        val vm = CreateFamilyViewModel(FamilyUseCases(none), w.session)
        val effects = effectsOf(vm)
        runCurrent()
        assertEquals(FamilyEffect.Navigate(MfpRoute.AccountTerms, replace = true), effects.single())
    }

    // E2E journey 03 against dev (2026-12-14): "Remover papel" right after "Tornar administrador". The first read after
    // the second command brought the list with the first one and the profile still without the second; "something
    // changed" was true, the reads stopped and the profile kept "Administrador" until the person left the screen.
    @Test
    fun `(RF-IDF-FAMILIA-005) C01 o papel e lido de novo ate a leitura trazer o efeito do proprio comando`() = runTest(main.dispatcher) {
        val w = World()
        val staleList = (w.gateway.listMembers("f-1") as MfpResult.Success).value
        var listBehind = true
        var demotionHeld = false
        val lagging = object : FamilyGateway by w.gateway {
            override suspend fun listMembers(familyId: String) = if (listBehind) MfpResult.Success(staleList) else w.gateway.listMembers(familyId)
            override suspend fun changeMemberRole(familyId: String, memberId: String, role: MemberRole): MfpResult<Unit> =
                if (role == MemberRole.Member) MfpResult.Success(Unit).also { demotionHeld = true } else w.gateway.changeMemberRole(familyId, memberId, role)
        }
        val vm = MemberViewModel(FamilyUseCases(lagging), w.session, w.data)
        vm.load("m-marina1")
        advanceUntilIdle()
        vm.changeRole(MemberRole.Admin)
        advanceUntilIdle()
        assertEquals(MemberRole.Admin, content(vm).member.role)
        assertEquals(MemberRole.Member, content(vm).data.members.first { it.memberId == "m-marina1" }.role) // the list is still behind
        listBehind = false
        vm.changeRole(MemberRole.Member)
        runCurrent()
        assertTrue(demotionHeld)
        assertEquals(MemberRole.Admin, content(vm).member.role) // the read came before the projection
        w.gateway.changeMemberRole("f-1", "m-marina1", MemberRole.Member) // the projection catches up
        advanceTimeBy(1_001)
        runCurrent()
        assertEquals(MemberRole.Member, content(vm).member.role)
    }

    // Same journey, run 3: a member promoted and then removed stayed on the list, now as administrator.
    @Test
    fun `(RF-IDF-FAMILIA-006) C01 de volta a lista, ela espera o membro removido sair e nao para na mudanca do comando anterior`() = runTest(main.dispatcher) {
        val w = World()
        var removalHeld = false
        val lagging = object : FamilyGateway by w.gateway {
            override suspend fun removeMember(familyId: String, memberId: String): MfpResult<Unit> = MfpResult.Success(Unit).also { removalHeld = true }
        }
        val useCases = FamilyUseCases(lagging)
        val list = FamilyViewModel(useCases, w.data)
        advanceUntilIdle()
        assertEquals(MemberRole.Member, ready(list).members.first { it.memberId == "m-marina1" }.role)
        val profile = MemberViewModel(useCases, w.session, w.data)
        profile.load("m-marina1")
        advanceUntilIdle()
        profile.changeRole(MemberRole.Admin)
        advanceUntilIdle()
        profile.remove()
        advanceUntilIdle()
        assertTrue(removalHeld)
        list.refreshOnReturn()
        runCurrent()
        // The read brought the promotion (the list changed) and not the removal yet.
        assertEquals(MemberRole.Admin, ready(list).members.first { it.memberId == "m-marina1" }.role)
        w.gateway.removeMember("f-1", "m-marina1") // the projection catches up
        advanceTimeBy(1_001)
        runCurrent()
        assertTrue(ready(list).members.none { it.memberId == "m-marina1" })
    }

    @Test
    fun `(RF-IDF-FAMILIA-001) nome vazio não cria`() = runTest(main.dispatcher) {
        val w = World("u-casey")
        val vm = CreateFamilyViewModel(w.useCases, w.session)
        advanceUntilIdle()
        vm.setName("   ")
        vm.create()
        advanceUntilIdle()
        assertNull(w.state.users.getValue("u-casey").familyId)
        assertEquals(MfpError.Validation(code = "invalid-name"), (w.useCases.createFamily(" ") as MfpResult.Failure).error)
    }

    @Test
    fun `(RF-IDF-FAMILIA-008) logo depois de sair, a família antiga ainda na leitura não leva ao início`() = runTest(main.dispatcher) {
        val w = World()
        com.myfamilypal.feature.family.adapters.inbound.LeftFamily.name = "Silva"
        com.myfamilypal.feature.family.adapters.inbound.LeftFamily.familyId = "f-1"
        val vm = CreateFamilyViewModel(w.useCases, w.session)
        val effects = effectsOf(vm)
        advanceUntilIdle()
        assertTrue(effects.isEmpty())
        assertEquals("Silva", assertIs<Load.Ready<CreateFamilyViewModel.Content>>(vm.state.value).value.leftFamily)
    }

    @Test
    fun `(RF-IDF-FAMILIA-008) depois de sair, outra família (convite aceito) leva ao início`() = runTest(main.dispatcher) {
        val w = World()
        com.myfamilypal.feature.family.adapters.inbound.LeftFamily.name = "Outra"
        com.myfamilypal.feature.family.adapters.inbound.LeftFamily.familyId = "f-antiga"
        val vm = CreateFamilyViewModel(w.useCases, w.session)
        val effects = effectsOf(vm)
        advanceUntilIdle()
        assertEquals(FamilyEffect.Navigate(MfpRoute.Home, replace = true), effects.single())
    }

    /** Guilherme removes Marina on his own device; the world then belongs to Marina's. */
    private suspend fun World.marinaRemoved() {
        state.currentUserId = "u-guilherme"
        assertIs<MfpResult.Success<*>>(useCases.removeMember("f-1", "m-marina1"))
        state.currentUserId = "u-marina"
    }

    @Test
    fun `(RF-IDF-FAMILIA-006) C01 na abertura do app, quem foi removido vê de qual família`() = runTest(main.dispatcher) {
        val w = World("u-marina")
        val name = w.family().name
        w.marinaRemoved()
        val vm = CreateFamilyViewModel(w.useCases, w.session)
        advanceUntilIdle()
        assertEquals(name, assertIs<Load.Ready<CreateFamilyViewModel.Content>>(vm.state.value).value.leftFamily)
    }

    @Test
    fun `(RF-IDF-FAMILIA-006) C01 na próxima ação recusada, quem foi removido vai para Criar sua família`() = runTest(main.dispatcher) {
        val w = World("u-marina")
        val vm = FamilyViewModel(w.useCases, w.data)
        val effects = effectsOf(vm)
        advanceUntilIdle()
        w.marinaRemoved()
        vm.rename("Outro nome") {}
        advanceUntilIdle()
        assertEquals(FamilyEffect.Navigate(MfpRoute.FamilyCreate, replace = true), effects.single())
    }

    @Test
    fun `(RF-IDF-FAMILIA-006) C01 quem criou outra família e nunca foi removido não vê o aviso`() = runTest(main.dispatcher) {
        val w = World("u-marina")
        w.marinaRemoved()
        assertIs<MfpResult.Success<*>>(w.useCases.createFamily("Família de Marina"))
        assertNull(assertIs<MfpResult.Success<com.myfamilypal.feature.family.domain.MyContext?>>(w.gateway.getMyContext()).value?.removedFromFamilyName)
        val other = CreateFamilyViewModel(World("u-casey").let { it.useCases }, w.session)
        advanceUntilIdle()
        assertNull(assertIs<Load.Ready<CreateFamilyViewModel.Content>>(other.state.value).value.leftFamily)
    }

    @Test
    fun `(RF-IDF-FAMILIA-001) quem já tem família vai para o início`() = runTest(main.dispatcher) {
        val w = World()
        val vm = CreateFamilyViewModel(w.useCases, w.session)
        val effects = effectsOf(vm)
        advanceUntilIdle()
        assertEquals(FamilyEffect.Navigate(MfpRoute.Home, replace = true), effects.single())
    }

    @Test
    fun `(RF-IDF-FAMILIA-002) C01 lista você primeiro, com pendentes e dependentes`() = runTest(main.dispatcher) {
        val vm = World().let { FamilyViewModel(it.useCases, it.data) }
        advanceUntilIdle()
        val data = ready(vm)
        assertEquals("m-guilherme", data.members.first().memberId)
        assertTrue(data.members.any { it.status == MemberStatus.Pending })
        assertTrue(data.members.any { it.kind == MemberKind.Dependent })
        assertTrue(data.viewer.isAdmin)
        assertEquals(InviteState.Expired, FamilyRules.inviteOf(data.invites, "m-ana3", InviteType.Join)?.state)
    }

    @Test
    fun `(RF-IDF-FAMILIA-002) C02 membro sem papel de administrador não vê convites`() = runTest(main.dispatcher) {
        val vm = World("u-marina").let { FamilyViewModel(it.useCases, it.data) }
        advanceUntilIdle()
        val data = ready(vm)
        assertFalse(data.viewer.isAdmin)
        assertTrue(data.invites.isEmpty())
    }

    @Test
    fun `(RF-IDF-FAMILIA-003) C01 administrador renomeia`() = runTest(main.dispatcher) {
        val w = World()
        val vm = FamilyViewModel(w.useCases, w.data)
        advanceUntilIdle()
        var done = false
        vm.rename("  Casa   Silva ") { done = true }
        advanceUntilIdle()
        assertTrue(done)
        assertEquals("Casa Silva", w.family().name)
        assertEquals("Casa Silva", ready(vm).family.name)
    }

    @Test
    fun `(RF-IDF-FAMILIA-004) C01 promove membro a administrador`() = runTest(main.dispatcher) {
        val w = World()
        val vm = MemberViewModel(w.useCases, w.session, w.data)
        vm.load("m-marina1")
        advanceUntilIdle()
        vm.changeRole(MemberRole.Admin)
        advanceUntilIdle()
        assertEquals(MemberRole.Admin, w.member("m-marina1")?.role)
    }

    @Test
    fun `(RF-IDF-FAMILIA-005) C02 único administrador não pode deixar o papel`() = runTest(main.dispatcher) {
        val w = World()
        val vm = MemberViewModel(w.useCases, w.session, w.data)
        vm.load("m-guilherme")
        advanceUntilIdle()
        val c = content(vm)
        assertTrue(c.own)
        assertTrue(FamilyRules.isOnlyAdmin(c.data.family, "m-guilherme"))
        vm.changeRole(MemberRole.Member)
        advanceUntilIdle()
        assertNotNull(vm.actionError.value)
        assertEquals(MemberRole.Admin, w.member("m-guilherme")?.role)
    }

    @Test
    fun `(RF-IDF-FAMILIA-006) C01 remove membro adulto`() = runTest(main.dispatcher) {
        val w = World()
        val vm = MemberViewModel(w.useCases, w.session, w.data)
        val effects = effectsOf(vm)
        vm.load("m-marina1")
        advanceUntilIdle()
        vm.remove()
        advanceUntilIdle()
        assertTrue(FamilyEffect.Back in effects)
        assertNull(w.state.users.getValue("u-marina").familyId)
    }

    @Test
    fun `(RF-IDF-FAMILIA-007) C01 remove e exclui o perfil do dependente`() = runTest(main.dispatcher) {
        val w = World()
        val vm = MemberViewModel(w.useCases, w.session, w.data)
        val effects = effectsOf(vm)
        vm.load("m-lia1")
        advanceUntilIdle()
        vm.remove()
        advanceUntilIdle()
        assertTrue(FamilyEffect.Snackbar(Message.DependentRemoved) in effects)
        val list = (w.gateway.listMembers("f-1") as MfpResult.Success).value
        assertTrue(list.none { it.memberId == "m-lia1" })
    }

    @Test
    fun `(RF-IDF-FAMILIA-008) C01 membro sai e vê "Criar sua família" com o aviso`() = runTest(main.dispatcher) {
        val w = World("u-marina")
        val vm = MemberViewModel(w.useCases, w.session, w.data)
        val effects = effectsOf(vm)
        vm.load("m-marina1")
        advanceUntilIdle()
        vm.leave()
        advanceUntilIdle()
        // E2E da jornada 03 contra dev (2026-12-14): a tela relia o perfil depois de sair e enfileirava outro "ir para
        // Criar sua família", que trocava o convite aberto logo em seguida. Sai uma vez só.
        assertEquals(listOf<FamilyEffect>(FamilyEffect.Navigate(MfpRoute.FamilyCreate, replace = true)), effects)
        val create = CreateFamilyViewModel(w.useCases, w.session)
        advanceUntilIdle()
        assertEquals("Família de Guilherme", assertIs<Load.Ready<CreateFamilyViewModel.Content>>(create.state.value).value.leftFamily)
    }

    @Test
    fun `(RF-IDF-FAMILIA-008) C03 único administrador não sai enquanto houver outros adultos`() = runTest(main.dispatcher) {
        val w = World()
        val vm = MemberViewModel(w.useCases, w.session, w.data)
        vm.load("m-guilherme")
        advanceUntilIdle()
        val c = content(vm)
        assertTrue(FamilyRules.isOnlyAdmin(c.data.family, "m-guilherme") && !FamilyRules.isOnlyActiveAdult(c.data.members, "m-guilherme"))
        vm.leave()
        advanceUntilIdle()
        assertEquals("f-1", w.state.users.getValue("u-guilherme").familyId)
    }

    @Test
    fun `(RF-IDF-MEMBRO-001) C01 cria o perfil de dependente`() = runTest(main.dispatcher) {
        val w = World()
        val vm = AddMemberViewModel(w.useCases, testConfig)
        val effects = effectsOf(vm)
        vm.setName("Bia")
        vm.setDependent(true)
        vm.submit()
        advanceUntilIdle()
        assertEquals(FamilyEffect.Snackbar(Message.DependentCreated), effects[0])
        val nav = assertIs<FamilyEffect.Navigate>(effects[1])
        val created = w.member(assertIs<MfpRoute.FamilyMember>(nav.route).memberId)
        assertEquals(MemberKind.Dependent, created?.kind)
        assertEquals(MemberStatus.Active, created?.status)
    }

    @Test
    fun `(RF-IDF-MEMBRO-002) C02 an adult member is also a guardian and manages the dependent (DIV-015)`() = runTest(main.dispatcher) {
        val w = World("u-marina")
        val vm = MemberViewModel(w.useCases, w.session, w.data)
        vm.load("m-lia1")
        advanceUntilIdle()
        assertFalse(content(vm).data.viewer.isAdmin)
        assertTrue(content(vm).data.viewer.isGuardian)
        vm.remove()
        advanceUntilIdle()
        assertNull(vm.actionError.value)
        assertNull(w.member("m-lia1"))
    }

    @Test
    fun `(RF-IDF-MEMBRO-001) an adult member adds a dependent with only the name (DIV-015)`() = runTest(main.dispatcher) {
        val w = World("u-marina")
        val vm = AddMemberViewModel(w.useCases, testConfig)
        val effects = effectsOf(vm)
        vm.setName("Theo")
        vm.submit()
        advanceUntilIdle()
        val nav = assertIs<FamilyEffect.Navigate>(effects[1])
        assertEquals(MemberKind.Dependent, w.member(assertIs<MfpRoute.FamilyMember>(nav.route).memberId)?.kind)
    }

    @Test
    fun `(RF-IDF-MEMBRO-005) convite de vínculo do dependente abre a folha de compartilhamento`() = runTest(main.dispatcher) {
        val w = World()
        val vm = MemberViewModel(w.useCases, w.session, w.data)
        val effects = effectsOf(vm)
        vm.load("m-lia1")
        advanceUntilIdle()
        vm.inviteAccountLink()
        advanceUntilIdle()
        val share = assertIs<FamilyEffect.Share>(effects.single())
        assertEquals("Lia", share.name)
        assertEquals("Guilherme", share.inviter)
        assertEquals("Família de Guilherme", share.family)
        assertTrue(share.url!!.contains("/invite/"))
        assertEquals(InviteType.Link, FamilyRules.inviteOf(content(vm).data.invites, "m-lia1", InviteType.Link)?.type)
    }

    @Test
    fun `(RF-IDF-MEMBRO-007) C02 sem conta vinculada não dá para converter em adulto`() = runTest(main.dispatcher) {
        val w = World()
        val vm = MemberViewModel(w.useCases, w.session, w.data)
        vm.load("m-lia1")
        advanceUntilIdle()
        vm.convertToAdult()
        advanceUntilIdle()
        assertNotNull(vm.actionError.value)
        assertEquals(MemberKind.Dependent, w.member("m-lia1")?.kind)
    }

    @Test
    fun `(RF-IDF-MEMBRO-006, RF-IDF-MEMBRO-007) C01 desvincula e converte conforme a conta`() = runTest(main.dispatcher) {
        val w = World()
        w.member("m-lia1")!!.userId = "u-pedro"
        w.state.users.getValue("u-pedro").familyId = "f-1"
        val vm = MemberViewModel(w.useCases, w.session, w.data)
        vm.load("m-lia1")
        advanceUntilIdle()
        vm.convertToAdult()
        advanceUntilIdle()
        assertEquals(MemberKind.Adult, w.member("m-lia1")?.kind)

        val w2 = World()
        w2.member("m-lia1")!!.userId = "u-pedro"
        val vm2 = MemberViewModel(w2.useCases, w2.session, w2.data)
        vm2.load("m-lia1")
        advanceUntilIdle()
        vm2.unlink()
        advanceUntilIdle()
        assertNull(w2.member("m-lia1")?.userId)
    }

    @Test
    fun `(RF-IDF-MEMBRO-008) C01 o próprio perfil mostra o e-mail, o de outro adulto não`() = runTest(main.dispatcher) {
        val w = World()
        val own = MemberViewModel(w.useCases, w.session, w.data).apply { load("m-guilherme") }
        val other = MemberViewModel(w.useCases, w.session, w.data).apply { load("m-marina1") }
        advanceUntilIdle()
        assertEquals("guilherme@example.test", content(own).profile.email)
        assertNull(content(other).profile.email)
    }

    @Test
    fun `(RF-IDF-MEMBRO-001) C01 o perfil recém-criado abre mesmo com a leitura atrasada`() = runTest(main.dispatcher) {
        // E2E journey 02 against dev (2026-12-13): the profile opened before the read model had the new member.
        val w = World()
        var misses = 2
        val late = object : FamilyGateway by w.gateway {
            override suspend fun getMemberProfile(familyId: String, memberId: String): MfpResult<MemberProfile> =
                if (misses-- > 0) MfpResult.Failure(MfpError.NotFound()) else w.gateway.getMemberProfile(familyId, memberId)
        }
        val vm = MemberViewModel(FamilyUseCases(late), w.session, w.data).apply { load("m-lia1") }
        advanceUntilIdle()
        assertEquals("m-lia1", content(vm).profile.member.memberId)
    }

    @Test
    fun `(RF-IDF-FAMILIA-002) C03 um membro que não existe termina em não encontrado`() = runTest(main.dispatcher) {
        val w = World()
        val vm = MemberViewModel(w.useCases, w.session, w.data).apply { load("m-nao-existe") }
        advanceUntilIdle()
        assertTrue((vm.state.value as Load.Failed).error is MfpError.NotFound)
    }

    // E2E journey 03/60 against dev (2026-12-28): the profile was on screen, one read again was refused by the limit of
    // requests and the app said "Membro não encontrado" (DIV-2490).
    @Test
    fun `(RF-IDF-FAMILIA-002) C03 a falha passageira na releitura mantem o perfil, seja qual for a leitura`() = runTest(main.dispatcher) {
        val passing = listOf(MfpError.Server(429), MfpError.Server(500), MfpError.Server(503), MfpError.Unknown(), MfpError.Network())
        for (error in passing) for (read in listOf("context", "family", "members", "invites", "profile")) {
            val w = World()
            var failing: String? = null
            val vm = MemberViewModel(FamilyUseCases(failingAt(w) { if (it == failing) error else null }), w.session, w.data)
            vm.load("m-lia1")
            advanceUntilIdle()
            failing = read
            vm.refresh()
            advanceUntilIdle()
            assertEquals("m-lia1", content(vm).member.memberId, "$read $error")
            assertTrue(vm.refreshFailed.value, "the notice with the time of the data: $read $error")
            failing = null
            vm.refresh()
            advanceUntilIdle()
            assertFalse(vm.refreshFailed.value)
        }
    }

    @Test
    fun `(RF-IDF-FAMILIA-002) C03 quem saiu da familia com o perfil aberto termina em nao encontrado`() = runTest(main.dispatcher) {
        for (error in listOf(MfpError.NotFound("member-not-found"), MfpError.Forbidden("not-a-family-member"))) {
            val w = World()
            var gone = false
            val vm = MemberViewModel(FamilyUseCases(failingAt(w) { if (gone && it == "profile") error else null }), w.session, w.data)
            vm.load("m-lia1")
            advanceUntilIdle()
            gone = true
            vm.refresh()
            advanceUntilIdle()
            assertEquals(error, (vm.state.value as Load.Failed).error)
        }
    }

    @Test
    fun `(RF-IDF-FAMILIA-002) C03 o perfil recusado nao volta do aparelho quando a leitura seguinte falha de passagem`() = runTest(main.dispatcher) {
        for (refusal in listOf(MfpError.NotFound("member-not-found"), MfpError.Forbidden("not-a-family-member"))) {
            val w = World()
            var error: MfpError? = null
            fun open(id: String) = MemberViewModel(FamilyUseCases(failingAt(w) { if (it == "profile") error else null }), w.session, w.data).also { it.load(id) }
            open("m-marina1")
            advanceUntilIdle()
            val vm = open("m-lia1")
            advanceUntilIdle()
            error = refusal
            vm.refresh()
            advanceUntilIdle()
            error = MfpError.Server(429)
            val again = open("m-lia1")
            advanceUntilIdle()
            assertEquals(error, (again.state.value as Load.Failed).error)
            // Only the refused profile leaves: the others still open from the device.
            val other = open("m-marina1")
            advanceUntilIdle()
            assertEquals("m-marina1", content(other).member.memberId)
        }
    }

    @Test
    fun `(RF-IDF-FAMILIA-005) C01 a falha passageira logo depois do comando nao para as leituras`() = runTest(main.dispatcher) {
        val w = World()
        var failures = 0
        val vm = MemberViewModel(FamilyUseCases(failingAt(w) { if (it == "profile" && failures-- > 0) MfpError.Server(429) else null }), w.session, w.data)
        vm.load("m-marina1")
        advanceUntilIdle()
        failures = 1
        vm.changeRole(MemberRole.Admin)
        runCurrent()
        assertEquals("m-marina1", content(vm).member.memberId)
        advanceUntilIdle()
        assertEquals(MemberRole.Admin, content(vm).member.role)
        assertFalse(vm.refreshFailed.value)
    }

    /** The seed family, with the reads that [error] names failing. */
    private fun failingAt(w: World, error: (String) -> MfpError?) = object : FamilyGateway by w.gateway {
        private suspend fun <T> read(name: String, answer: suspend () -> MfpResult<T>) = error(name)?.let { MfpResult.Failure(it) } ?: answer()
        override suspend fun getMyContext() = read("context") { w.gateway.getMyContext() }
        override suspend fun getFamily(familyId: String) = read("family") { w.gateway.getFamily(familyId) }
        override suspend fun listMembers(familyId: String) = read("members") { w.gateway.listMembers(familyId) }
        override suspend fun listPendingInvites(familyId: String) = read("invites") { w.gateway.listPendingInvites(familyId) }
        override suspend fun getMemberProfile(familyId: String, memberId: String) = read("profile") { w.gateway.getMemberProfile(familyId, memberId) }
    }

    @Test
    fun `(RF-IDF-MEMBRO-009) C01 edita o próprio nome`() = runTest(main.dispatcher) {
        val w = World("u-marina")
        val vm = MemberViewModel(w.useCases, w.session, w.data)
        vm.load("m-marina1")
        advanceUntilIdle()
        var done = false
        vm.rename("Mari") { done = true }
        advanceUntilIdle()
        assertTrue(done)
        assertEquals("Mari", w.member("m-marina1")?.displayName)
    }

    @Test
    fun `(RF-IDF-MEMBRO-009) C01 o nome novo aparece na hora, mesmo com a projeção atrasada`() = runTest(main.dispatcher) {
        // Manual test of 2026-12-13 (B4): the command answered 200 and the screen kept the old name.
        val w = World("u-marina")
        val lagging = object : FamilyGateway by w.gateway {
            override suspend fun updateMemberProfile(familyId: String, memberId: String, displayName: String): MfpResult<Unit> = MfpResult.Success(Unit)
        }
        val vm = MemberViewModel(FamilyUseCases(lagging), w.session, w.data)
        vm.load("m-marina1")
        advanceUntilIdle()
        vm.rename("  Mari  ") {}
        runCurrent()
        assertEquals("Mari", content(vm).member.displayName)
        assertEquals("Mari", content(vm).data.members.first { it.memberId == "m-marina1" }.displayName)
    }

    @Test
    fun `(RF-IDF-MEMBRO-009) C01 a leitura atrasada não traz o nome antigo de volta, e a projeção em dia fica`() = runTest(main.dispatcher) {
        // DEC-372 brought to Android (review of PR 141 and PR 146): backoff with confirmation, no fixed wait. The
        // projection takes 5 s here, longer than the old single wait of 3 s, which brought the old name back.
        val w = World("u-marina")
        val lagging = object : FamilyGateway by w.gateway {
            override suspend fun updateMemberProfile(familyId: String, memberId: String, displayName: String): MfpResult<Unit> = MfpResult.Success(Unit)
        }
        val vm = MemberViewModel(FamilyUseCases(lagging), w.session, w.data)
        vm.load("m-marina1")
        advanceUntilIdle()
        vm.rename("Mari") {}
        runCurrent()
        advanceTimeBy(1_001) // first new read: still the old name
        runCurrent()
        assertEquals("Mari", content(vm).member.displayName)
        advanceTimeBy(2_000) // second: still behind
        runCurrent()
        assertEquals("Mari", content(vm).member.displayName)
        assertEquals("Mari", content(vm).data.members.first { it.memberId == "m-marina1" }.displayName)
        w.gateway.updateMemberProfile("f-1", "m-marina1", "Mari T.") // the projection catches up, as the service keeps it
        advanceTimeBy(4_000)
        runCurrent()
        assertEquals("Mari T.", content(vm).member.displayName)
    }

    @Test
    fun `(RF-IDF-FAMILIA-004) C01 com a projeção em dia, uma leitura só depois do comando`() = runTest(main.dispatcher) {
        val w = World()
        var reads = 0
        val counting = object : FamilyGateway by w.gateway {
            override suspend fun listMembers(familyId: String) = w.gateway.listMembers(familyId).also { reads += 1 }
        }
        val vm = FamilyViewModel(FamilyUseCases(counting), w.data)
        advanceUntilIdle()
        val opened = reads
        vm.rename("Casa nova") {}
        advanceUntilIdle()
        assertEquals(opened + 1, reads)
    }

    @Test
    fun `(RF-IDF-FAMILIA-004) C01 com a projeção atrasada, lê de novo em 1, 2, 4 e 8 s e para`() = runTest(main.dispatcher) {
        val w = World()
        var reads = 0
        val lagging = object : FamilyGateway by w.gateway {
            override suspend fun listMembers(familyId: String) = w.gateway.listMembers(familyId).also { reads += 1 }
            override suspend fun renameFamily(familyId: String, name: String): MfpResult<Unit> = MfpResult.Success(Unit)
        }
        val vm = FamilyViewModel(FamilyUseCases(lagging), w.data)
        advanceUntilIdle()
        val opened = reads
        vm.rename("Casa nova") {}
        runCurrent()
        assertEquals(opened + 1, reads)
        advanceTimeBy(1_001)
        runCurrent()
        assertEquals(opened + 2, reads)
        advanceUntilIdle()
        assertEquals(opened + 1 + com.myfamilypal.feature.family.adapters.inbound.FamilyBaseViewModel.SETTLE_DELAYS_MS.size, reads)
    }

    @Test
    fun `(RF-IDF-CONVITE-014) C01 o convite de vínculo aparece mesmo que outra mudança chegue antes dele`() = runTest(main.dispatcher) {
        // E2E journey 03 against dev (2026-12-16): the late effect of unlinking ended the reads before the invite.
        val w = World()
        var old: MfpResult<List<PendingInvite>>? = null
        var behind = 2
        val lagging = object : FamilyGateway by w.gateway {
            override suspend fun listPendingInvites(familyId: String) = old?.takeIf { behind-- > 0 } ?: w.gateway.listPendingInvites(familyId)
            override suspend fun createAccountLinkInvite(familyId: String, memberId: String): MfpResult<InviteLink> {
                old = w.gateway.listPendingInvites(familyId)
                w.gateway.renameFamily(familyId, "Outra mudança")
                return w.gateway.createAccountLinkInvite(familyId, memberId)
            }
        }
        val vm = MemberViewModel(FamilyUseCases(lagging), w.session, w.data)
        vm.load("m-lia1")
        advanceUntilIdle()
        vm.inviteAccountLink()
        runCurrent()
        assertEquals("Outra mudança", content(vm).data.family.name)
        assertTrue(content(vm).data.invites.none { it.targetMemberId == "m-lia1" })
        advanceUntilIdle()
        assertTrue(content(vm).data.invites.any { it.targetMemberId == "m-lia1" })
    }

    @Test
    fun `(RF-IDF-MEMBRO-010) C01 membro sem papel de administrador não muda outros adultos`() = runTest(main.dispatcher) {
        val w = World("u-marina")
        val vm = MemberViewModel(w.useCases, w.session, w.data)
        vm.load("m-guilherme")
        advanceUntilIdle()
        vm.changeRole(MemberRole.Member)
        advanceUntilIdle()
        assertIs<MfpError.Forbidden>(vm.actionError.value)
    }

    @Test
    fun `(RF-IDF-AUTH-010) C04 login antigo pede para entrar de novo`() = runTest(main.dispatcher) {
        val w = World("u-marina")
        w.state.recentSignIn = false
        val vm = MemberViewModel(w.useCases, w.session, w.data)
        vm.load("m-marina1")
        advanceUntilIdle()
        vm.deleteAccount()
        advanceUntilIdle()
        assertTrue(vm.needsReauth.value)
        assertNull(vm.actionError.value)
        vm.reauthenticate()
        advanceUntilIdle()
        assertFalse(vm.needsReauth.value)
        assertEquals(1, w.session.reauthentications)
        assertNull(vm.actionError.value)
    }

    @Test
    fun `(RF-IDF-AUTH-010) C02 reautenticação que falha mostra o aviso e não encerra a sessão (DIV-2140)`() = runTest(main.dispatcher) {
        val w = World("u-marina")
        w.session.nextSignIn = SignInOutcome.Failed
        val vm = MemberViewModel(w.useCases, w.session, w.data)
        vm.load("m-marina1")
        advanceUntilIdle()
        vm.reauthenticate()
        advanceUntilIdle()
        assertIs<MfpError.Unknown>(vm.actionError.value)
        assertEquals(0, w.session.signOuts)
    }

    private fun passwords(w: World, answer: PasswordConfirmation) = object : PasswordLogin {
        override val available = MutableStateFlow(true)
        override suspend fun confirmPassword(password: String): PasswordConfirmation {
            if (answer == PasswordConfirmation.Confirmed) w.state.recentSignIn = true
            return answer
        }
    }

    private fun TestScope.deletingWithPassword(answer: PasswordConfirmation): Pair<FakeSessionProvider, MemberViewModel> {
        val w = World("u-marina")
        w.state.recentSignIn = false
        val session = FakeSessionProvider(Session("u-marina", null, null, email = "marina@example.test", hasPassword = true, hasGoogle = true))
        val vm = MemberViewModel(w.useCases, session, w.data, Reauthentication(session, passwords(w, answer)))
        vm.load("m-marina1")
        advanceUntilIdle()
        vm.deleteAccount()
        advanceUntilIdle()
        assertTrue(assertNotNull(vm.passwordPrompt.value).withGoogleToo)
        assertFalse(vm.needsReauth.value)
        vm.deleteWithPassword("a-senha")
        advanceUntilIdle()
        return session to vm
    }

    @Test
    fun `(RF-IDF-AUTH-010) C05 com a senha atual certa a conta é excluída na hora (DIV-2194)`() = runTest(main.dispatcher) {
        val (session, vm) = deletingWithPassword(PasswordConfirmation.Confirmed)
        assertNull(vm.passwordPrompt.value)
        assertNull(vm.actionError.value)
        assertEquals(1, session.signOuts)
    }

    @Test
    fun `(RF-IDF-AUTH-010) C06 a senha atual errada fica na janela e nada é excluído (DIV-2194)`() = runTest(main.dispatcher) {
        for (problem in listOf(PasswordConfirmation.Wrong, PasswordConfirmation.TooManyAttempts)) {
            val (session, vm) = deletingWithPassword(problem)
            assertEquals(problem, vm.passwordPrompt.value?.problem)
            assertEquals(0, session.signOuts)
            vm.confirmWithGoogle()
            assertNull(vm.passwordPrompt.value)
            assertTrue(vm.needsReauth.value)
        }
    }

    @Test
    fun `(RF-IDF-AUTH-010) C05 sem conexão a janela da senha fecha, e o aviso aparece no perfil`() = runTest(main.dispatcher) {
        val w = World("u-marina")
        w.state.recentSignIn = false
        val session = FakeSessionProvider(Session("u-marina", null, null, email = "marina@example.test", hasPassword = true))
        val vm = MemberViewModel(w.useCases, session, w.data, Reauthentication(session, passwords(w, PasswordConfirmation.Confirmed)))
        vm.load("m-marina1")
        advanceUntilIdle()
        vm.deleteAccount()
        advanceUntilIdle()
        assertNotNull(vm.passwordPrompt.value)
        w.connectivity.set(false)
        advanceUntilIdle()
        vm.deleteWithPassword("a-senha")
        advanceUntilIdle()
        assertNull(vm.passwordPrompt.value)
        assertEquals(0, session.signOuts)
    }

    @Test
    fun `(RF-IDF-AUTH-010) C08 a recusa não se confunde com falta de conexão (DIV-2194)`() = runTest(main.dispatcher) {
        assertEquals(ReauthenticationRefused, deletingWithPassword(PasswordConfirmation.Refused).second.actionError.value)
        assertIs<MfpError.Network>(deletingWithPassword(PasswordConfirmation.Failed).second.actionError.value)
        val w = World("u-marina")
        w.session.nextSignIn = SignInOutcome.Refused
        val vm = MemberViewModel(w.useCases, w.session, w.data)
        vm.reauthenticate()
        advanceUntilIdle()
        assertEquals(ReauthenticationRefused, vm.actionError.value)
        assertEquals(0, w.session.signOuts)
    }

    @Test
    fun `(RF-IDF-AUTH-010) C01 excluir a conta encerra a sessão`() = runTest(main.dispatcher) {
        val w = World("u-marina")
        val vm = MemberViewModel(w.useCases, w.session, w.data)
        vm.load("m-marina1")
        advanceUntilIdle()
        vm.deleteAccount()
        advanceUntilIdle()
        assertEquals(1, w.session.signOuts)
        assertNull(w.state.users["u-marina"])
    }
}
