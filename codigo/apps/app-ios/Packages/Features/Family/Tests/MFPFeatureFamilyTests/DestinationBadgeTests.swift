import Foundation
import MFPNavigation
import Testing
@testable import MFPFeatureFamily

/// The Family module publishes the badge of failed invites (00-compartilhado, RF-APP-NAV-006); the app draws it.
@MainActor @Suite struct DestinationBadgeTests {
    init() { T.portuguese = true }

    /// The last Family badge published by the screen.
    final class Published { var badge: DestinationBadge?; var calls = 0 }

    private func list(_ w: World, _ out: Published) -> FamilyListModel {
        let model = FamilyListModel(useCases: w.useCases, flash: w.flash)
        model.publishFamilyBadge = { out.badge = $0; out.calls += 1 }
        return model
    }

    private func invite(_ state: InviteState) -> PendingInvite {
        PendingInvite(inviteId: "i", type: .join, targetMemberId: "m", invitedName: "A", state: state, expiresAt: World.now)
    }

    @Test("[RF-APP-NAV-006] C01 an expired invite lights up the Family badge with the number and the screen reader text")
    func expiredInviteLightsBadge() async {
        let w = World()
        let out = Published()
        await list(w, out).load()
        #expect(out.badge == DestinationBadge(count: 1, label: "1 convite falhou"))
        #expect(FamilyRules.failedInviteCount([invite(.expired), invite(.expired), invite(.open)], isAdmin: true) == 2)
    }

    @Test("[RF-APP-NAV-006] C02 an open invite and a non-admin get no badge")
    func noBadgeForOpenOrNonAdmin() async {
        #expect(FamilyRules.failedInviteCount([invite(.open)], isAdmin: true) == 0)
        let w = World("u-marina")
        let out = Published()
        await list(w, out).load()
        #expect(out.calls > 0 && out.badge == nil)
    }

    @Test("[RF-APP-NAV-006] C03 the badge goes away when the invite is resolved")
    func badgeClearsWhenResolved() async throws {
        let w = World()
        let out = Published()
        let model = list(w, out)
        await model.load()
        #expect(out.badge?.count == 1)
        let familyId = try #require(model.state.value?.viewer.familyId)
        _ = try await w.useCases.renewInvite(familyId, memberId: "m-ana3")
        await model.refresh()
        #expect(out.badge == nil)
    }
}
