import Foundation
import MFPDesignSystem
@testable import MFPDesignSystem
import MFPNavigation
import MFPNetworking
import MFPStorage
import SwiftUI
import Testing
import ViewInspector
@testable import MFPFeatureFamily
import MFPFeatureFamilyFakes

/// The member list of the read model lags behind the commands: the members hidden here are not listed yet (the
/// projection of the real service, DEC-372).
extension FakeFamilyGateway {
    func hideMembers(notIn known: Set<String>) -> [Member] {
        guard let f = families["f-1"] else { return [] }
        let hidden = f.members.filter { !known.contains($0.memberId) }
        f.members.removeAll { !known.contains($0.memberId) }
        f.invites.removeAll { !known.contains($0.targetMemberId) } // the read has neither the member nor the invite yet
        return hidden
    }

    func restore(_ members: [Member]) { families["f-1"]?.members += members }

    func memberIds() -> Set<String> { Set(families["f-1"]?.members.map(\.memberId) ?? []) }
}

private struct NoNavigation: Navigator {
    func go(to route: Route) {}
}

/// RF-APP-DADOS-001 C02 and C03 on Família (the skeleton of the first load, RN-APP-DADOS-007) and RF-APP-DADOS-006 C02
/// (a member just added shows on the way back, RN-APP-DADOS-008, FL-APP-DADOS-03). Mocked layer: the SwiftUI screen
/// and the models over the in-memory service, read with ViewInspector, on the Mac (DEC-291).
@MainActor @Suite(.serialized) struct RfAppDadosSkeletonAnd006Tests {
    init() { T.portuguese = true }

    // MARK: RF-APP-DADOS-001

    @Test("[RF-APP-DADOS-001] C02 Primeira vez no aparelho: the list loading for the first time draws the skeleton of the members")
    func firstTimeSkeleton() throws {
        let w = World()
        let model = FamilyListModel(useCases: w.useCases, flash: w.flash) // nothing stored, nothing read yet
        let screen = FamilyListView(model: model, navigator: NoNavigation())
        let first = try screen.inspect().find(MfpFirstLoad<MfpSkeletonList>.self).actualView()
        #expect(first.loading)
        #expect(first.delay == mfpSkeletonDelay, "it waits 300 ms before it shows")
        #expect(first.skeleton.label == "Carregando membros")
        #expect(first.skeleton.rows == 5)
    }

    @Test("[RF-APP-DADOS-001] C02 Primeira vez no aparelho: the name of the family and \"Adicionar membro\" stay with the skeleton")
    func headerWithSkeleton() async throws {
        let w = World()
        await w.gateway.setMembersHang(true)
        let model = FamilyListModel(useCases: w.useCases, flash: w.flash)
        let load = Task { await model.refresh() }
        defer { load.cancel() }
        while model.opening == nil { await Task.yield() }
        #expect(model.state == .loading)
        #expect(model.header?.family.name == "Família de Guilherme")
        let screen = try FamilyListView(model: model, navigator: NoNavigation()).inspect()
        _ = try screen.find(MfpFirstLoad<MfpSkeletonList>.self)
        _ = try screen.find(text: "Adicionar membro")
    }

    @Test("[RF-APP-DADOS-001] C02 Primeira vez no aparelho: the family can be renamed while its members load")
    func renameWithSkeleton() async throws {
        let w = World()
        await w.gateway.setMembersHang(true)
        let model = FamilyListModel(useCases: w.useCases, flash: w.flash)
        let load = Task { await model.refresh() }
        defer { load.cancel(); model.settling?.cancel() }
        while model.opening == nil { await Task.yield() }
        #expect(await model.rename("Os Silva"))
        #expect(model.state == .loading)
        #expect(model.header?.family.name == "Os Silva")
    }

    @Test("[RF-APP-DADOS-001] C01 Abrir com o que está guardado: without network the screen opens with the stored list, no skeleton")
    func opensStoredWithoutSkeleton() async throws {
        let w = World()
        let cache = InMemoryCacheStore()
        let env = FamilyDataEnvironment(connectivity: FixedConnectivity(online: true), cache: cache, now: { World.now })
        await FamilyListModel(useCases: w.useCases, flash: w.flash, env: env).load()
        await w.gateway.setNetworkDown(true)
        let model = FamilyListModel(useCases: w.useCases, flash: w.flash, env: env)
        await model.load()
        #expect(model.state.value?.members.contains { $0.displayName.hasPrefix("Marina") } == true)
        let screen = try FamilyListView(model: model, navigator: NoNavigation()).inspect()
        #expect(throws: (any Error).self) { try screen.find(MfpFirstLoad<MfpSkeletonList>.self) }
    }

    @Test("[RF-APP-DADOS-001] C02 Primeira vez no aparelho: one VoiceOver label for the skeleton, the shapes hidden")
    func skeletonAccessibility() throws {
        let list = MfpSkeletonList(label: "Carregando membros", motion: .shine)
        let node = try list.inspect().find(viewWithAccessibilityLabel: "Carregando membros")
        #expect(try node.accessibilityIdentifier() == "mfp-skeleton-shine")
    }

    @Test("[RF-APP-DADOS-001] C03 Primeira vez com movimento reduzido: the skeleton stands still")
    func reducedMotionStill() throws {
        let list = MfpSkeletonList(label: "Carregando membros", motion: .of(reduceMotion: true))
        _ = try list.inspect().find(viewWithAccessibilityIdentifier: "mfp-skeleton-still")
        #expect(throws: (any Error).self) { try list.inspect().find(viewWithAccessibilityIdentifier: "mfp-skeleton-shine") }
    }

    // MARK: RF-APP-DADOS-006

    /// Adds the dependent "Bia" through Adicionar membro; the read does not list her yet. Returns her and what was hidden.
    private func addBia(_ w: World) async throws -> (id: String, hidden: [FakeFamilyGateway.Member]) {
        let known = await w.gateway.memberIds()
        let add = AddMemberModel(useCases: w.useCases, flash: w.flash)
        add.name = "Bia"
        add.dependent = true
        guard case .dependent(let id)? = await add.submit() else { throw FamilyError(.network) }
        return (id, await w.gateway.hideMembers(notIn: known))
    }

    @Test("[RF-APP-DADOS-006] C02 A lista já tinha itens: Bia joins the list after the others while the read is behind")
    func addedShowsAfterOthers() async throws {
        let w = World()
        let list = FamilyListModel(useCases: w.useCases, flash: w.flash)
        await list.refresh()
        let before = list.state.value?.members.map(\.displayName) ?? []
        #expect(!before.isEmpty)
        let (id, hidden) = try await addBia(w)
        await list.refresh() // back on Família
        #expect(list.state.value?.members.map(\.displayName) == before + ["Bia"], "the others in their places, Bia after them")
        let bia = try #require(list.state.value?.members.last)
        #expect(bia.memberId == id && bia.kind == .dependent && bia.status == .active)
        // The read catches up: Bia once, from the read, and nothing more to wait for.
        await w.gateway.restore(hidden)
        await list.refresh()
        #expect(list.state.value?.members.filter { $0.memberId == id }.count == 1)
        #expect(!w.flash.awaitingAddedMembers)
    }

    @Test("[RF-APP-DADOS-006] C02 A lista já tinha itens: an invited adult shows as pending, with the invite")
    func invitedShowsPending() async throws {
        let w = World()
        let list = FamilyListModel(useCases: w.useCases, flash: w.flash)
        await list.refresh()
        let known = await w.gateway.memberIds()
        let add = AddMemberModel(useCases: w.useCases, flash: w.flash)
        add.name = "Rafa"
        guard case .shared? = await add.submit() else { Issue.record("esperava o convite"); return }
        _ = await w.gateway.hideMembers(notIn: known)
        await list.refresh()
        let rafa = try #require(list.state.value?.members.last)
        #expect(rafa.displayName == "Rafa" && rafa.status == .pending)
        #expect(list.state.value?.invites.contains { $0.targetMemberId == rafa.memberId } == true)
    }

    @Test("[RF-APP-DADOS-006] C02 A lista já tinha itens: the rows of the Família screen show Bia on the way back, and her row opens her profile")
    func screenShowsBia() async throws {
        let w = World()
        let list = FamilyListModel(useCases: w.useCases, flash: w.flash)
        await list.refresh()
        _ = try await addBia(w)
        await list.refresh()
        let data = try #require(list.state.value)
        // The rows the screen draws (`FamilyRules.visibleMembers`, one MfpListItem each), and Bia's opens her profile.
        let rows = FamilyRules.visibleMembers(data.viewer, data.members).map(\.displayName)
        #expect(rows.last == "Bia")
        #expect(rows.contains("Marina"), "the others stay")
        let bia = try #require(data.members.last)
        #expect(FamilyRules.canOpen(data.viewer, bia))
    }

    @Test("[RF-APP-DADOS-006] C02 A lista já tinha itens: another account on the same device never sees the member just added")
    func otherAccountNeverSees() async throws {
        let w = World()
        _ = try await addBia(w)
        // Marina signs in on the same device: same module, same flash.
        await w.gateway.setCurrentUser("u-marina")
        let list = FamilyListModel(useCases: w.useCases, flash: w.flash)
        await list.refresh()
        #expect(list.state.value?.members.contains { $0.displayName == "Bia" } == false)
    }

    @Test("[RF-APP-DADOS-006] C02 A lista já tinha itens: the saved member goes after the others, once, and only for who added it")
    func flashAddsAfterOthers() async throws {
        let w = World()
        let list = FamilyListModel(useCases: w.useCases, flash: w.flash)
        await list.refresh()
        let data = try #require(list.state.value)
        let bia = MemberItem(memberId: "m-bia", displayName: "Bia", kind: .dependent, role: nil, status: .active, isGuardianOf: true)
        w.flash.changed(.memberAdded(bia, invite: nil, by: data.viewer.memberId), now: World.now)
        let shown = w.flash.withChanges(data, now: World.now)
        #expect(shown.members == data.members + [bia])
        #expect(w.flash.withChanges(shown, now: World.now).members.filter { $0.memberId == "m-bia" }.count == 1, "never twice")
        let other = MemberItem(memberId: "m-x", displayName: "X", kind: .dependent, role: nil, status: .active, isGuardianOf: true)
        w.flash.changed(.memberAdded(other, invite: nil, by: "m-marina1"), now: World.now)
        #expect(!w.flash.withChanges(data, now: World.now).members.contains(other), "added by another account")
    }

    @Test("[RF-APP-DADOS-006] C02 A lista já tinha itens: what was saved leaves after 60 s without the read")
    func leavesAfterWindow() async throws {
        let w = World()
        let list = FamilyListModel(useCases: w.useCases, flash: w.flash)
        await list.refresh()
        let data = try #require(list.state.value)
        let bia = MemberItem(memberId: "m-bia", displayName: "Bia", kind: .dependent, role: nil, status: .active, isGuardianOf: true)
        let t0 = Date(timeIntervalSince1970: 1_000_000)
        w.flash.changed(.memberAdded(bia, invite: nil, by: data.viewer.memberId), now: t0)
        #expect(w.flash.withChanges(data, now: t0.addingTimeInterval(59)).members.last?.displayName == "Bia")
        #expect(w.flash.withChanges(data, now: t0.addingTimeInterval(61)).members == data.members)
    }
}
