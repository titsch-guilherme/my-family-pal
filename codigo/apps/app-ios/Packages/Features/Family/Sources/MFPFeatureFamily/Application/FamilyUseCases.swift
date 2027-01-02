import Foundation

/// Everything the family screens read at once.
public struct FamilyData: Equatable, Sendable, Codable {
    public let context: MyContext
    public let viewer: Viewer
    public let family: FamilySummary
    public let members: [MemberItem]
    public let invites: [PendingInvite]
}

/// The family and who is looking, known before the members arrive.
public struct FamilyOpening: Equatable, Sendable {
    public let viewer: Viewer
    public let family: FamilySummary
}

/// One intent per method; the name is validated before going to the service.
public struct FamilyUseCases: Sendable {
    public let gateway: any FamilyGateway
    public init(gateway: any FamilyGateway) { self.gateway = gateway }

    private func validName(_ raw: String) throws -> String {
        guard FamilyRules.isValidName(raw) else { throw FamilyError.invalidName }
        return FamilyRules.normalizeName(raw)
    }

    /// Context, family, members (you first) and, for admins, the pending invites.
    /// `nil` when the account exists and has no family; `notFound` error without an account.
    /// `opening` gets the family and who is looking as soon as they are known, while the members are still on the way.
    public func loadFamily(opening: (@MainActor (FamilyOpening) -> Void)? = nil) async throws -> FamilyData? {
        guard let context = try await gateway.getMyContext() else { throw FamilyError(.notFound, "account-not-registered") }
        guard let viewer = FamilyRules.viewer(of: context) else { return nil }
        async let family = gateway.getFamily(viewer.familyId)
        async let members = gateway.listMembers(viewer.familyId)
        async let invites = viewer.isGuardian ? gateway.listPendingInvites(viewer.familyId) : []
        let summary = try await family
        await opening?(FamilyOpening(viewer: viewer, family: summary))
        return FamilyData(context: context, viewer: viewer, family: summary,
                          members: FamilyRules.ordered(try await members, viewer: viewer), invites: try await invites)
    }

    /// Invites that failed for the Família badge (RF-APP-NAV-006), read when the session starts so the badge shows
    /// before the person opens Família (cr01 CMP-007): context and, for an admin, the pending invites only.
    /// `inFamily` runs as soon as the context says there is a family: `false` with new terms still to accept.
    public func failedInviteCount(inFamily: (@MainActor (Bool) async -> Void)? = nil) async throws -> Int {
        guard let context = try await gateway.getMyContext(), let viewer = FamilyRules.viewer(of: context) else { return 0 }
        await inFamily?(!context.termsPending)
        guard viewer.isAdmin else { return 0 }
        return FamilyRules.failedInviteCount(try await gateway.listPendingInvites(viewer.familyId), isAdmin: true)
    }

    /// RF-IDF-FAMILIA-001
    public func createFamily(name: String) async throws -> String { try await gateway.createFamily(name: try validName(name)) }
    /// RF-IDF-FAMILIA-003
    public func renameFamily(_ familyId: String, name: String) async throws { try await gateway.renameFamily(familyId, name: try validName(name)) }
    /// RF-IDF-FAMILIA-004/-005
    public func changeRole(_ familyId: String, memberId: String, role: MemberRole) async throws {
        try await gateway.changeMemberRole(familyId, memberId: memberId, role: role)
    }
    /// RF-IDF-FAMILIA-006/-007
    public func removeMember(_ familyId: String, memberId: String) async throws { try await gateway.removeMember(familyId, memberId: memberId) }
    /// RF-IDF-FAMILIA-008
    public func leaveFamily(_ familyId: String) async throws { try await gateway.leaveFamily(familyId) }
    /// RF-IDF-MEMBRO-001
    public func addDependent(_ familyId: String, name: String) async throws -> String {
        try await gateway.addDependent(familyId, displayName: try validName(name))
    }
    /// RF-IDF-MEMBRO-009 and RF-IDF-CONVITE-005
    public func rename(_ familyId: String, memberId: String, name: String) async throws {
        try await gateway.updateMemberProfile(familyId, memberId: memberId, displayName: try validName(name))
    }
    /// RF-IDF-MEMBRO-006
    public func unlinkAccount(_ familyId: String, memberId: String) async throws { try await gateway.unlinkAccount(familyId, memberId: memberId) }
    /// RF-IDF-MEMBRO-007
    public func convertToAdult(_ familyId: String, memberId: String) async throws {
        try await gateway.convertDependentToAdult(familyId, memberId: memberId)
    }
    /// RF-IDF-CONVITE-001
    public func inviteAdult(_ familyId: String, name: String) async throws -> InviteLink {
        try await gateway.createInvite(familyId, invitedName: try validName(name))
    }
    /// RF-IDF-CONVITE-008
    public func renewInvite(_ familyId: String, memberId: String) async throws -> InviteLink {
        try await gateway.renewInvite(familyId, memberId: memberId)
    }
    /// RF-IDF-MEMBRO-005
    public func inviteAccountLink(_ familyId: String, memberId: String) async throws -> InviteLink {
        try await gateway.createAccountLinkInvite(familyId, memberId: memberId)
    }
    /// RF-IDF-CONVITE-007
    public func revokeInvite(_ familyId: String, inviteId: String) async throws { try await gateway.revokeInvite(familyId, inviteId: inviteId) }

    /// RF-IDF-CONVITE-009/-011: a token that cannot be of an invite is unavailable, without asking the service (it answers 400).
    public func invitePreview(_ token: String) async throws -> InvitePreview {
        FamilyRules.isInviteToken(token) ? try await gateway.getInvitePreview(token) : .unavailable
    }

    /// RF-IDF-CONVITE-010 (and RF-IDF-AUTH-011: a new person, with no account yet, accepts `terms` first).
    public func acceptInvite(token: String, accepting terms: String? = nil) async throws {
        if let terms { try await gateway.registerUserAccount(termsVersion: terms) }
        try await gateway.acceptInvite(token: token)
    }

    /// RF-IDF-CONVITE-013: leave the current family and accept in one command (cr01 IDF-006). Two commands left the sole
    /// adult without any family when the accept failed after the leave had deleted theirs.
    public func switchFamilyAndAccept(token: String) async throws {
        try await gateway.acceptInvite(token: token, leaveCurrentFamily: true)
    }

    /// RF-SAU-TREINO-019
    public func trainingDefaults(_ familyId: String, memberId: String) async throws -> TrainingDefaults {
        try await gateway.getTrainingDefaults(familyId, memberId: memberId)
    }
    /// RF-SAU-TREINO-019 C01/C05: the four values together.
    public func setTrainingDefaults(_ familyId: String, memberId: String, _ defaults: TrainingDefaults) async throws {
        try await gateway.setTrainingDefaults(familyId, memberId: memberId, defaults)
    }

    /// RF-IDF-AUTH-010 (pede login recente: `reauthentication-required`).
    public func deleteAccount() async throws { try await gateway.deleteUserAccount() }
}
