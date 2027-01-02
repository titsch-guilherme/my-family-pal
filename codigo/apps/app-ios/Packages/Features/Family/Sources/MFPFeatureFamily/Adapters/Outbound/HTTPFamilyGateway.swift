import Foundation
import MFPContracts
import MFPNetworking

/// HTTP adapter of [FamilyGateway] over `MFPNetworking`. Invite links of this run stay in memory only. Reads after a
/// command wait for the version it wrote (ADR-0078): the family's in the family queries, the account's in GetMyContext.
public actor HTTPFamilyGateway: FamilyGateway {
    private let client: APIClient
    private let encoder = JSONEncoder()

    private let wait: @Sendable (Duration) async throws -> Void
    private let versions: ReadYourWrites
    /// The signed-in account (its aggregate id): from the context and from the registration.
    private var me: String?
    private var versioned = 0

    public init(client: APIClient, wait: @escaping @Sendable (Duration) async throws -> Void = { try await Task.sleep(for: $0) }) {
        self.client = client
        self.wait = wait
        self.versions = client.written
    }

    public func versionedCommands() async -> Int { versioned }

    // MARK: Transporte

    private func mapped<T>(_ block: () async throws -> T) async throws -> T {
        do { return try await block() } catch let error as APIError { throw Self.domainError(error) }
    }

    static func domainError(_ error: APIError) -> FamilyError {
        switch error {
        case .problem(let p):
            let kind: FamilyError.Kind = switch p.status {
            case 401: .unauthorized
            case 403: .forbidden
            case 404: .notFound
            case 409: .conflict
            case 400, 422: .validation
            default: .network
            }
            return FamilyError(kind, p.code, currentTermsVersion: p.currentTermsVersion)
        case .unexpectedStatus(401): return FamilyError(.unauthorized)
        case .unexpectedStatus(403): return FamilyError(.forbidden)
        case .unexpectedStatus(404): return FamilyError(.notFound)
        default: return FamilyError(.network)
        }
    }

    /// A query of `aggregateId`, with the version a command of this run wrote, until the projection has it.
    private func query<T: Decodable & Sendable>(_ path: String, _ params: [String: String] = [:], of aggregateId: String? = nil) async throws -> T {
        let client = client
        return try await mapped {
            try await versions.read(aggregateId) { minVersion in
                try await client.send(.query(path, queryItems: params.withMinVersion(minVersion).sorted { $0.key < $1.key }.map { URLQueryItem(name: $0.key, value: $0.value) }))
            }
        }
    }

    @discardableResult
    private func command(_ path: String, _ body: [String: String]) async throws -> Data {
        try await recorded(try encoder.encode(body), path)
    }

    /// Sends the command and keeps the versions it wrote (ADR-0078).
    private func recorded(_ body: Data, _ path: String) async throws -> Data {
        let data = try await mapped { try await client.sendRaw(.command(path, body: body)) }
        if let reply = try? JSONDecoder().decode(VersionsReply.self, from: data) {
            if await versions.record(reply.versions) { versioned += 1 }
            if path == FamilyContracts.registerUserAccount, let account = reply.aggregateId { me = account }
        }
        return data
    }

    /// What every command reply says about the aggregates it wrote.
    private struct VersionsReply: Decodable {
        let aggregateId: String?
        let versions: [AggregateVersion]?
    }

    private func command<T: Decodable>(_ path: String, _ body: [String: String], as: T.Type) async throws -> T {
        let data = try await command(path, body)
        return try JSONDecoder().decode(CommandReply<T>.self, from: data).result
    }

    /// Envelope of a command reply: the service answers `{ commandId, status, aggregateId, result }`.
    private struct CommandReply<T: Decodable>: Decodable {
        let result: T
    }

    // MARK: Mapping (unknown values fall back to the most restrictive default)

    static func kind(_ v: String) -> MemberKind { v == "dependent" ? .dependent : .adult }
    static func role(_ v: String?) -> MemberRole? { v == "admin" ? .admin : v == "member" ? .member : nil }
    static func type(_ v: String?) -> InviteType { v == "link" ? .link : .join }
    static func date(_ v: String) -> Date {
        let withFraction = Date.ISO8601FormatStyle(includingFractionalSeconds: true)
        return (try? withFraction.parse(v)) ?? (try? Date.ISO8601FormatStyle().parse(v)) ?? .distantPast
    }

    static func member(_ d: FamilyMemberDTO) -> MemberItem {
        MemberItem(memberId: d.memberId, displayName: d.displayName, kind: kind(d.kind), role: role(d.role),
                   status: d.status == "pending" ? .pending : .active, hasLinkedAccount: d.hasLinkedAccount ?? false,
                   isGuardianOf: d.isGuardianOf ?? false)
    }

    private func link(_ d: InviteLinkDTO) -> InviteLink {
        let link = InviteLink(inviteId: d.inviteId, memberId: d.memberId, type: Self.type(d.type), url: URL(string: d.url)!, expiresAt: Self.date(d.expiresAt))
        return link
    }

    // MARK: Queries

    public func getMyContext() async throws -> MyContext? { try await readContext().context }

    public func readContext() async throws -> ContextReading {
        do {
            let d: MyContextDTO = try await query(FamilyContracts.getMyContextPath, of: me)
            me = d.userId
            let family = d.family.map { ContextFamily(familyId: $0.familyId, name: $0.name, memberId: $0.memberId, kind: Self.kind($0.kind), role: Self.role($0.role)) }
            return ContextReading(MyContext(userId: d.userId, displayName: d.displayName, family: family,
                             termsAcceptedVersion: d.termsAcceptedVersion, termsAcceptedAt: d.termsAcceptedAt,
                             removedFromFamilyName: d.removedFromFamilyName, currentTermsVersion: d.currentTermsVersion))
        } catch let e as FamilyError where e.kind == .notFound {
            return ContextReading(nil, currentTermsVersion: e.currentTermsVersion)
        }
    }

    public func getFamily(_ familyId: String) async throws -> FamilySummary {
        let d: FamilyDTO = try await query(FamilyContracts.getFamilyPath, ["familyId": familyId], of: familyId)
        return FamilySummary(familyId: d.familyId, name: d.name, adminMemberIds: d.adminMemberIds ?? [], activeMemberCount: d.activeMemberCount ?? 0)
    }

    public func listMembers(_ familyId: String) async throws -> [MemberItem] {
        var items: [MemberItem] = []
        var next: String?
        repeat {
            var params = ["familyId": familyId, "limit": "100"]
            if let next { params["nextToken"] = next }
            let page: ListFamilyMembersResponse = try await query(FamilyContracts.listFamilyMembersPath, params, of: familyId)
            items += page.items.filter { $0.status != "removed" }.map(Self.member)
            next = page.nextToken
        } while next != nil
        return items
    }

    public func getMemberProfile(_ familyId: String, memberId: String) async throws -> MemberProfile {
        let d: FamilyMemberDTO = try await query(FamilyContracts.getMemberProfilePath, ["familyId": familyId, "memberId": memberId], of: familyId)
        return MemberProfile(member: Self.member(d), email: d.email)
    }

    public func listPendingInvites(_ familyId: String) async throws -> [PendingInvite] {
        let d: ListPendingInvitesResponse = try await query(FamilyContracts.listPendingInvitesPath, ["familyId": familyId], of: familyId)
        return d.items.map {
            PendingInvite(inviteId: $0.inviteId, type: Self.type($0.type), targetMemberId: $0.targetMemberId, invitedName: $0.invitedName,
                          state: $0.state == "open" ? .open : .expired, expiresAt: Self.date($0.expiresAt))
        }
    }

    /// The link can be opened before the invite is projected, and the service answers "unavailable" for both: it reads
    /// again for up to 2 s, the p95 target for a command to show up in the queries (RNF-CQRS-CONS-001).
    public func getInvitePreview(_ token: String) async throws -> InvitePreview {
        var preview = try await readInvitePreview(token)
        for delay in [Duration.milliseconds(500), .milliseconds(1500)] where preview == .unavailable {
            try await wait(delay)
            preview = try await readInvitePreview(token)
        }
        return preview
    }

    private func readInvitePreview(_ token: String) async throws -> InvitePreview {
        let d: InvitePreviewDTO = try await query(FamilyContracts.getInvitePreviewPath, ["inviteToken": token])
        guard d.state == "valid", let familyName = d.familyName, let inviter = d.inviterFirstName, let invited = d.invitedName else { return .unavailable }
        return .valid(type: Self.type(d.type), familyName: familyName, inviterFirstName: inviter, invitedName: invited)
    }

    public func getInviteShareLink(_ familyId: String, inviteId: String) async throws -> URL {
        let d: InviteShareLinkDTO = try await query(FamilyContracts.getInviteShareLinkPath, ["familyId": familyId, "inviteId": inviteId], of: familyId)
        guard let url = URL(string: d.url) else { throw FamilyError(.network, "invalid-link") }
        return url
    }

    // MARK: Commands

    public func createFamily(name: String) async throws -> String {
        try await command(FamilyContracts.createFamily, ["name": name], as: FamilyIdResult.self).familyId
    }
    public func renameFamily(_ familyId: String, name: String) async throws {
        try await command(FamilyContracts.renameFamily, ["familyId": familyId, "name": name])
    }
    public func changeMemberRole(_ familyId: String, memberId: String, role: MemberRole) async throws {
        try await command(FamilyContracts.changeMemberRole, ["familyId": familyId, "memberId": memberId, "role": role == .admin ? "admin" : "member"])
    }
    public func removeMember(_ familyId: String, memberId: String) async throws {
        try await command(FamilyContracts.removeMember, ["familyId": familyId, "memberId": memberId])
    }
    public func leaveFamily(_ familyId: String) async throws { try await command(FamilyContracts.leaveFamily, ["familyId": familyId]) }
    public func addDependent(_ familyId: String, displayName: String) async throws -> String {
        try await command(FamilyContracts.addDependent, ["familyId": familyId, "displayName": displayName], as: MemberIdResult.self).memberId
    }
    public func updateMemberProfile(_ familyId: String, memberId: String, displayName: String) async throws {
        try await command(FamilyContracts.updateMemberProfile, ["familyId": familyId, "memberId": memberId, "displayName": displayName])
    }
    public func unlinkAccount(_ familyId: String, memberId: String) async throws {
        try await command(FamilyContracts.unlinkAccount, ["familyId": familyId, "memberId": memberId])
    }
    public func convertDependentToAdult(_ familyId: String, memberId: String) async throws {
        try await command(FamilyContracts.convertDependentToAdult, ["familyId": familyId, "memberId": memberId])
    }
    public func createInvite(_ familyId: String, invitedName: String) async throws -> InviteLink {
        link(try await command(FamilyContracts.createInvite, ["familyId": familyId, "invitedName": invitedName], as: InviteLinkDTO.self))
    }
    public func renewInvite(_ familyId: String, memberId: String) async throws -> InviteLink {
        link(try await command(FamilyContracts.renewInvite, ["familyId": familyId, "memberId": memberId], as: InviteLinkDTO.self))
    }
    public func createAccountLinkInvite(_ familyId: String, memberId: String) async throws -> InviteLink {
        link(try await command(FamilyContracts.createAccountLinkInvite, ["familyId": familyId, "memberId": memberId], as: InviteLinkDTO.self))
    }
    public func revokeInvite(_ familyId: String, inviteId: String) async throws {
        try await command(FamilyContracts.revokeInvite, ["familyId": familyId, "inviteId": inviteId])
    }
    public func acceptInvite(token: String, leaveCurrentFamily: Bool) async throws {
        let body = AcceptInviteBody(inviteToken: token, leaveCurrentFamily: leaveCurrentFamily ? true : nil)
        let data = try await recorded(try encoder.encode(body), FamilyContracts.acceptInvite)
        // Who the person is comes from the acceptance too: its versions are the family's and the account's. Without it, the
        // context after joining was read without minVersion, and could answer that there is no family yet.
        if me == nil, let reply = try? JSONDecoder().decode(AcceptReply.self, from: data), let familyId = reply.result?.familyId {
            me = reply.versions?.last { $0.aggregateId != familyId }?.aggregateId
        }
    }

    private struct AcceptReply: Decodable {
        struct Result: Decodable { let familyId: String? }
        let result: Result?
        let versions: [AggregateVersion]?
    }
    public func registerUserAccount(termsVersion: String) async throws {
        try await command(FamilyContracts.registerUserAccount, ["termsVersion": termsVersion])
    }
    public func deleteUserAccount() async throws {
        try await command(FamilyContracts.deleteUserAccount, [:])
        // The account is gone and the app signs out: the next account to sign in in this run must not read its
        // context with the deleted account's version (ADR-0078; review of PR 382).
        me = nil
    }

    // MARK: Training defaults (health service)

    /// The aggregate of the health service is the document, and its reads wait by `versions` (DEC-900).
    public func getTrainingDefaults(_ familyId: String, memberId: String) async throws -> TrainingDefaults {
        let client = client, aggregateId = "trainingdefaults/\(memberId)"
        let d: TrainingDefaultsDTO = try await mapped {
            try await versions.read(aggregateId) { version in
                var items = [URLQueryItem(name: "familyId", value: familyId), URLQueryItem(name: "memberId", value: memberId)]
                if let version { items.append(URLQueryItem(name: "versions", value: "\(aggregateId):\(version)")) }
                return try await client.send(.query(HealthWorkoutsContracts.getTrainingDefaultsPath, queryItems: items))
            }
        }
        return TrainingDefaults(sets: d.sets, reps: d.reps, durationSeconds: d.durationSeconds, restSeconds: d.restSeconds)
    }

    public func setTrainingDefaults(_ familyId: String, memberId: String, _ defaults: TrainingDefaults) async throws {
        let body = SetTrainingDefaultsRequest(familyId: familyId, memberId: memberId, sets: defaults.sets, reps: defaults.reps,
                                              durationSeconds: defaults.durationSeconds, restSeconds: defaults.restSeconds)
        _ = try await recorded(try encoder.encode(body), HealthWorkoutsContracts.setTrainingDefaultsPath)
    }
}

/// CMD-AcceptInvite body; `leaveCurrentFamily` is left out when nil (RF-IDF-CONVITE-013, cr01 IDF-006).
struct AcceptInviteBody: Encodable, Equatable {
    let inviteToken: String
    let leaveCurrentFamily: Bool?
}
