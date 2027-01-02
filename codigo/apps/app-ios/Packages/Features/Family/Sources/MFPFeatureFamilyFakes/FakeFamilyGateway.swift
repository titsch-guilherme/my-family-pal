import Foundation
import MFPFeatureFamily

/// Serviço em memória da variante Mock e dos testes (ADR-0051): mesma família semente do web-app e do Android, com as regras
/// principais e os códigos de erro do servico-identidade-familia, que continua sendo a autoridade.
public actor FakeFamilyGateway: FamilyGateway {
    public final class User: @unchecked Sendable {
        public let userId: String, name: String, email: String
        public var familyId: String?
        public var removedFromFamilyName: String?
        public init(_ userId: String, _ name: String, _ email: String, familyId: String? = nil) {
            self.userId = userId; self.name = name; self.email = email; self.familyId = familyId
        }
    }

    public final class Member: @unchecked Sendable {
        public let memberId: String
        public var displayName: String, kind: MemberKind, role: MemberRole?, status: MemberStatus, userId: String?
        public init(_ memberId: String, _ displayName: String, _ kind: MemberKind, _ role: MemberRole?, _ status: MemberStatus, userId: String? = nil) {
            self.memberId = memberId; self.displayName = displayName; self.kind = kind; self.role = role; self.status = status; self.userId = userId
        }
    }

    public final class Invite: @unchecked Sendable {
        public let inviteId: String, type: InviteType, targetMemberId: String, token: String
        public var status: String, expiresAt: Date
        init(_ inviteId: String, _ type: InviteType, _ target: String, _ token: String, _ status: String, _ expiresAt: Date) {
            self.inviteId = inviteId; self.type = type; self.targetMemberId = target; self.token = token; self.status = status; self.expiresAt = expiresAt
        }
    }

    public final class Family: @unchecked Sendable {
        public let familyId: String
        public var name: String, members: [Member], invites: [Invite]
        init(_ familyId: String, _ name: String, _ members: [Member], _ invites: [Invite]) {
            self.familyId = familyId; self.name = name; self.members = members; self.invites = invites
        }
    }

    /// Usuário da persona "nova" dos testes E2E e das capturas: Guilherme ainda sem família.
    public static let personaNova = "u-persona-nova"
    /// Usuário da persona "dependente" (RF-APP-NAV-008): a Lia com a conta vinculada de dependente.
    public static let personaDependente = "u-lia"
    public static let pedroToken = "token-pedro-0000000000000"
    public static let anaToken = "token-ana-00000000000000000"

    public var users: [String: User]
    public var families: [String: Family]
    public var currentUserId: String
    public var recentSignIn = true
    /// By member; who has none gets the app's own (RF-SAU-TREINO-019 C03).
    public private(set) var trainingDefaults: [String: TrainingDefaults] = [:]
    /// Reading or saving the training defaults fails, and only that (tests).
    public var trainingDown = false
    public func setTrainingDown(_ value: Bool) { trainingDown = value }
    public func seedTrainingDefaults(_ memberId: String, _ defaults: TrainingDefaults) { trainingDefaults[memberId] = defaults }
    private let now: @Sendable () -> Date
    private var sequence = 0

    /// Família de Guilherme: Guilherme (admin, logado), Marina, Pedro (pendente), Ana (expirado), Lia (dependente).
    /// Relógio da família semente no app sem serviço: o "hoje" dos protótipos aprovados (8 de dezembro de 2026, meio-dia
    /// em Brasília), que corre a partir da abertura. Assim o convite do Pedro "Vale até 13 de dezembro" e o da Ana
    /// "Expirou em 5 de dezembro", como no MembroPendente, e a captura compara a mesma data.
    public static func prototypeClock() -> @Sendable () -> Date {
        let start = Date(), base = Date(timeIntervalSince1970: 1_796_742_000) // 2026-12-08T15:00:00Z
        return { base.addingTimeInterval(Date().timeIntervalSince(start)) }
    }

    public init(currentUserId: String = "u-guilherme", now: @escaping @Sendable () -> Date = { Date() }) {
        self.now = now
        self.currentUserId = currentUserId
        let at = now()
        func days(_ n: Double) -> Date { at.addingTimeInterval(n * 86_400) }
        users = [
            "u-guilherme": User("u-guilherme", "Guilherme Silva", "guilherme@example.test", familyId: "f-1"),
            "u-marina": User("u-marina", "Marina Souza", "marina@example.test", familyId: "f-1"),
            "u-casey": User("u-casey", "Casey Lima", "casey@example.test"),
            "u-pedro": User("u-pedro", "Pedro Alves", "pedro@example.test"),
        ]
        // Persona "nova" dos testes E2E (ADR-0044): pessoa sem família (os termos ficam com o FakeAccountGateway).
        if currentUserId == Self.personaNova { users[Self.personaNova] = User(Self.personaNova, "Guilherme Silva", "nova@example.test") }
        let liaLinked = currentUserId == Self.personaDependente
        if liaLinked { users[Self.personaDependente] = User(Self.personaDependente, "Lia Silva", "lia@example.test", familyId: "f-1") }
        families = ["f-1": Family("f-1", "Família de Guilherme", [
            Member("m-guilherme", "Guilherme", .adult, .admin, .active, userId: "u-guilherme"),
            Member("m-marina1", "Marina", .adult, .member, .active, userId: "u-marina"),
            Member("m-pedro2", "Pedro", .adult, .member, .pending),
            Member("m-ana3", "Ana", .adult, .member, .pending),
            Member("m-lia1", "Lia", .dependent, nil, .active, userId: liaLinked ? Self.personaDependente : nil),
        ], [
            Invite("i-pedro", .join, "m-pedro2", Self.pedroToken, "open", days(5)),
            Invite("i-ana", .join, "m-ana3", Self.anaToken, "open", days(-3)),
        ])]
    }

    // MARK: Ajustes para testes

    public func setCurrentUser(_ id: String) { currentUserId = id }
    public func setRecentSignIn(_ value: Bool) { recentSignIn = value }
    /// Leituras da família (cada carga começa por `getMyContext`) e queda de rede simulada (RF-APP-DADOS, testes).
    public private(set) var contextReads = 0
    public var networkDown = false
    public func setNetworkDown(_ value: Bool) { networkDown = value }
    /// Terms the current user accepted (`terms-X+privacy-Y` and when): the prototype's 0.1 on 8 December by default.
    public var acceptedTerms = (version: "terms-0.1+privacy-0.1", at: "2026-12-08T14:00:00Z")
    public func setAcceptedTerms(_ version: String, at: String) { acceptedTerms = (version, at) }
    /// The terms the service says are in force to who has no account yet; `nil` as an older service.
    private var termsInForce: String?
    public func setTermsInForce(_ version: String?) { termsInForce = version }
    public private(set) var registeredTerms: String?
    /// Reading the context never answers (a refresh that stays in progress: Familia · carregando captures).
    public var contextHangs = false
    public func setContextHangs(_ value: Bool) { contextHangs = value }
    /// The members never arrive, with the family already known (DadosEConexao · primeiraVez).
    public var membersHang = false
    public func setMembersHang(_ value: Bool) { membersHang = value }
    public func member(_ id: String, in familyId: String = "f-1") -> Member? { families[familyId]?.members.first { $0.memberId == id } }
    public func familyId(ofUser id: String) -> String? { users[id]?.familyId }
    public func linkAccount(memberId: String, userId: String) {
        member(memberId)?.userId = userId
        users[userId]?.familyId = "f-1"
    }

    // MARK: Regras

    private func nextId(_ prefix: String) -> String { sequence += 1; return "\(prefix)-new-\(sequence)" }
    private func me() throws -> User { guard let u = users[currentUserId] else { throw FamilyError(.notFound, "account-not-registered") }; return u }
    private func family(_ id: String) throws -> Family { guard let f = families[id] else { throw FamilyError(.forbidden, "not-a-family-member") }; return f }
    private func viewer(in f: Family) throws -> Member {
        guard let m = f.members.first(where: { $0.userId == currentUserId && $0.status == .active }) else { throw FamilyError(.forbidden, "not-a-family-member") }
        return m
    }
    private func isAdmin(_ m: Member) -> Bool { m.kind == .adult && m.role == .admin && m.status == .active }
    @discardableResult private func requireAdmin(_ f: Family) throws -> Member {
        let v = try viewer(in: f)
        guard isAdmin(v) else { throw FamilyError(.forbidden, "admin-required") }
        return v
    }
    // Every active adult is a guardian of every dependent (RN-IDF-MEMBRO-004, DIV-015).
    private func isGuardian(_ m: Member) -> Bool { m.kind == .adult && m.status == .active }
    @discardableResult private func requireGuardian(_ f: Family) throws -> Member {
        let v = try viewer(in: f)
        guard isGuardian(v) else { throw FamilyError(.forbidden, "adult-required") }
        return v
    }
    private func memberOf(_ f: Family, _ id: String) throws -> Member {
        guard let m = f.members.first(where: { $0.memberId == id }) else { throw FamilyError(.notFound, "member-not-found") }
        return m
    }
    private func isOpen(_ i: Invite) -> Bool { i.status == "open" && i.expiresAt > now() }
    private func name(_ value: String) throws -> String {
        guard FamilyRules.isValidName(value) else { throw FamilyError.invalidName }
        return FamilyRules.normalizeName(value)
    }
    private func item(_ viewer: Member, _ m: Member) -> MemberItem {
        MemberItem(memberId: m.memberId, displayName: m.displayName, kind: m.kind, role: m.kind == .adult ? m.role : nil, status: m.status,
                   hasLinkedAccount: m.userId != nil, isGuardianOf: isGuardian(viewer) && m.kind == .dependent)
    }
    private func admins(_ f: Family) -> [Member] { f.members.filter(isAdmin) }
    private func activeAdults(_ f: Family) -> [Member] { f.members.filter { $0.kind == .adult && $0.status == .active } }

    private func issue(_ f: Family, _ type: InviteType, _ target: String) -> InviteLink {
        f.invites.filter { $0.targetMemberId == target && $0.status == "open" }.forEach { $0.status = "replaced" }
        let token = "\(nextId("tok"))-\(String(repeating: "x", count: 24))"
        let invite = Invite(nextId("i"), type, target, token, "open", now().addingTimeInterval(7 * 86_400))
        f.invites.append(invite)
        let url = URL(string: "https://dev.my-family-pal.com/invite/\(token)")!
        return InviteLink(inviteId: invite.inviteId, memberId: target, type: type, url: url, expiresAt: invite.expiresAt)
    }

    private func dissolve(_ f: Family) {
        f.members.compactMap(\.userId).forEach { users[$0]?.familyId = nil }
        families[f.familyId] = nil
    }

    private func remove(_ m: Member, from f: Family) {
        f.members.removeAll { $0 === m }
        f.invites.filter { $0.targetMemberId == m.memberId && $0.status == "open" }.forEach { $0.status = "revoked" }
        if let user = m.userId { users[user]?.familyId = nil }
        if activeAdults(f).isEmpty { dissolve(f) }
    }

    private func find(token: String) -> (Family, Invite)? {
        for f in families.values { if let i = f.invites.first(where: { $0.token == token }) { return (f, i) } }
        return nil
    }

    // MARK: Queries

    public func readContext() async throws -> ContextReading {
        let context = try await getMyContext()
        return context == nil ? ContextReading(nil, currentTermsVersion: termsInForce) : ContextReading(context)
    }

    public func getMyContext() async throws -> MyContext? {
        contextReads += 1
        if contextHangs { try await Task.sleep(for: .seconds(3600)) }
        if networkDown { throw FamilyError(.network) }
        guard let user = users[currentUserId] else { return nil }
        let f = user.familyId.flatMap { families[$0] }
        let m = f?.members.first { $0.userId == user.userId }
        let ctx = f.flatMap { f in m.map { ContextFamily(familyId: f.familyId, name: f.name, memberId: $0.memberId, kind: $0.kind, role: $0.role) } }
        // Accepted on the prototype's day (SobreApp): terms and policy 0.1 on 8 December.
        return MyContext(userId: user.userId, displayName: user.name, family: ctx,
                         termsAcceptedVersion: acceptedTerms.version, termsAcceptedAt: acceptedTerms.at,
                         removedFromFamilyName: m == nil ? user.removedFromFamilyName : nil)
    }

    public func getFamily(_ familyId: String) async throws -> FamilySummary {
        let f = try family(familyId)
        _ = try viewer(in: f)
        return FamilySummary(familyId: f.familyId, name: f.name, adminMemberIds: admins(f).map(\.memberId),
                             activeMemberCount: f.members.filter { $0.status == .active }.count)
    }

    public func listMembers(_ familyId: String) async throws -> [MemberItem] {
        if membersHang { try await Task.sleep(for: .seconds(3600)) }
        let f = try family(familyId)
        let v = try viewer(in: f)
        // Like the service: pending members only for admins (RN-IDF-FAMILIA-010).
        return f.members.filter { $0.status == .active || isAdmin(v) }.map { item(v, $0) }
    }

    public func getMemberProfile(_ familyId: String, memberId: String) async throws -> MemberProfile {
        let f = try family(familyId)
        let v = try viewer(in: f)
        let m = try memberOf(f, memberId)
        if v.kind == .dependent && v.memberId != memberId { throw FamilyError(.forbidden, "not-allowed") }
        // E-mail: o do próprio perfil e, para o responsável, o da conta vinculada ao dependente.
        let showsEmail = m.memberId == v.memberId || (isGuardian(v) && m.kind == .dependent)
        return MemberProfile(member: item(v, m), email: showsEmail ? m.userId.flatMap { users[$0]?.email } : nil)
    }

    public func listPendingInvites(_ familyId: String) async throws -> [PendingInvite] {
        let f = try family(familyId)
        let v = try requireGuardian(f)
        return try f.invites.filter { $0.status == "open" && (isAdmin(v) || $0.type == .link) }.map {
            PendingInvite(inviteId: $0.inviteId, type: $0.type, targetMemberId: $0.targetMemberId,
                          invitedName: try memberOf(f, $0.targetMemberId).displayName, state: isOpen($0) ? .open : .expired, expiresAt: $0.expiresAt)
        }
    }

    public func getInvitePreview(_ token: String) async throws -> InvitePreview {
        guard case let (f, invite)? = find(token: token), isOpen(invite) else { return .unavailable }
        let inviter = admins(f).first?.displayName ?? f.name
        return .valid(type: invite.type, familyName: f.name, inviterFirstName: FamilyRules.firstName(inviter),
                      invitedName: try memberOf(f, invite.targetMemberId).displayName)
    }

    public func getInviteShareLink(_ familyId: String, inviteId: String) async throws -> URL {
        let f = try family(familyId)
        guard let invite = f.invites.first(where: { $0.inviteId == inviteId }) else { throw FamilyError(.notFound, "invite-not-found") }
        if invite.type == .join { try requireAdmin(f) } else { try requireGuardian(f) }
        guard isOpen(invite) else { throw FamilyError(.conflict, "invite-not-open") }
        return URL(string: "https://dev.my-family-pal.com/invite/\(invite.token)")!
    }

    // MARK: Commands

    public func createFamily(name raw: String) async throws -> String {
        let user = try me()
        if user.familyId != nil { throw FamilyError(.conflict, "already-in-family") }
        let f = Family(nextId("f"), try name(raw), [Member(nextId("m"), FamilyRules.firstName(user.name), .adult, .admin, .active, userId: user.userId)], [])
        families[f.familyId] = f
        user.familyId = f.familyId
        user.removedFromFamilyName = nil
        return f.familyId
    }

    public func renameFamily(_ familyId: String, name raw: String) async throws {
        let f = try family(familyId)
        try requireAdmin(f)
        f.name = try name(raw)
    }

    public func changeMemberRole(_ familyId: String, memberId: String, role: MemberRole) async throws {
        let f = try family(familyId)
        try requireAdmin(f)
        let target = try memberOf(f, memberId)
        if target.kind != .adult || target.status != .active { throw FamilyError(.validation, "not-an-active-adult") }
        if role == .member && admins(f).map(\.memberId) == [memberId] { throw FamilyError(.conflict, "last-admin") }
        target.role = role
    }

    public func removeMember(_ familyId: String, memberId: String) async throws {
        let f = try family(familyId)
        let target = try memberOf(f, memberId)
        let v = target.kind == .dependent ? try requireGuardian(f) : try requireAdmin(f)
        if v.memberId == memberId { throw FamilyError(.validation, "use-leave-family") }
        remove(target, from: f)
        if let user = target.userId { users[user]?.removedFromFamilyName = f.name }
    }

    public func leaveFamily(_ familyId: String) async throws { try leave(try family(familyId)) }

    private func leave(_ f: Family) throws {
        let v = try viewer(in: f)
        if v.kind == .dependent { throw FamilyError(.forbidden, "dependent-cannot-leave") }
        let onlyAdult = activeAdults(f).map(\.memberId) == [v.memberId]
        if isAdmin(v) && admins(f).count == 1 && !onlyAdult { throw FamilyError(.conflict, "last-admin") }
        if onlyAdult { dissolve(f) } else { remove(v, from: f) }
    }

    public func addDependent(_ familyId: String, displayName: String) async throws -> String {
        let f = try family(familyId)
        try requireGuardian(f)
        let m = Member(nextId("m"), try name(displayName), .dependent, nil, .active)
        f.members.append(m)
        return m.memberId
    }

    public func updateMemberProfile(_ familyId: String, memberId: String, displayName: String) async throws {
        let f = try family(familyId)
        let v = try viewer(in: f)
        let target = try memberOf(f, memberId)
        // An active adult edits their own name; a guardian (every active adult), a dependent's; an admin, a pending
        // member's (RN-IDF-MEMBRO-010, DIV-015).
        let own = v.memberId == memberId && v.kind == .adult
        if !own && !(isGuardian(v) && target.kind == .dependent) && !(isAdmin(v) && target.status == .pending) {
            throw FamilyError(.forbidden, "profile-edit-not-allowed")
        }
        target.displayName = try name(displayName)
    }

    public func unlinkAccount(_ familyId: String, memberId: String) async throws {
        let f = try family(familyId)
        try requireGuardian(f)
        let target = try memberOf(f, memberId)
        guard let linked = target.userId else { throw FamilyError(.conflict, "account-not-linked") }
        users[linked]?.familyId = nil
        target.userId = nil
    }

    public func convertDependentToAdult(_ familyId: String, memberId: String) async throws {
        let f = try family(familyId)
        try requireGuardian(f)
        let target = try memberOf(f, memberId)
        if target.kind != .dependent { throw FamilyError(.validation, "not-a-dependent") }
        if target.userId == nil { throw FamilyError(.conflict, "account-not-linked") }
        target.kind = .adult
        target.role = .member
    }

    public func createInvite(_ familyId: String, invitedName: String) async throws -> InviteLink {
        let f = try family(familyId)
        try requireAdmin(f)
        let m = Member(nextId("m"), try name(invitedName), .adult, .member, .pending)
        f.members.append(m)
        return issue(f, .join, m.memberId)
    }

    public func renewInvite(_ familyId: String, memberId: String) async throws -> InviteLink {
        let f = try family(familyId)
        let m = try memberOf(f, memberId)
        try requireAdmin(f)
        // Like the service: only a pending member's invite is renewed. A dependent's link invite is created again.
        if m.status != .pending { throw FamilyError(.validation, "not-a-pending-member") }
        return issue(f, .join, memberId)
    }

    public func createAccountLinkInvite(_ familyId: String, memberId: String) async throws -> InviteLink {
        let f = try family(familyId)
        try requireGuardian(f)
        let m = try memberOf(f, memberId)
        if m.kind != .dependent { throw FamilyError(.validation, "not-a-dependent") }
        if m.userId != nil { throw FamilyError(.conflict, "account-already-linked") }
        return issue(f, .link, memberId)
    }

    public func revokeInvite(_ familyId: String, inviteId: String) async throws {
        let f = try family(familyId)
        guard let invite = f.invites.first(where: { $0.inviteId == inviteId }) else { throw FamilyError(.notFound, "invite-not-found") }
        if invite.type == .join { try requireAdmin(f) } else { try requireGuardian(f) }
        invite.status = "revoked"
        let target = try memberOf(f, invite.targetMemberId)
        if invite.type == .join && target.status == .pending { f.members.removeAll { $0 === target } }
    }

    public func acceptInvite(token: String, leaveCurrentFamily: Bool) async throws {
        let user = try me()
        guard case let (f, invite)? = find(token: token) else { throw FamilyError(.validation, "invite-unavailable") }
        if user.familyId == f.familyId { throw FamilyError(.conflict, "already-member-of-this-family") }
        if invite.status == "accepted" { throw FamilyError(.conflict, "invite-already-used") }
        if !isOpen(invite) { throw FamilyError(.validation, "invite-unavailable") }
        // Like the service: every check on the invite passes before the current family changes (cr01 IDF-006).
        if leaveCurrentFamily, let current = user.familyId { try leave(try family(current)) }
        if user.familyId != nil { throw FamilyError(.conflict, "already-in-family") }
        let target = try memberOf(f, invite.targetMemberId)
        target.userId = user.userId
        target.status = .active
        invite.status = "accepted"
        user.familyId = f.familyId
        user.removedFromFamilyName = nil
    }

    public func registerUserAccount(termsVersion: String) async throws {
        if termsVersion != termsInForce ?? currentTermsVersion { throw FamilyError(.validation, "terms-version-outdated") }
        registeredTerms = termsVersion
        if users[currentUserId] == nil { users[currentUserId] = User(currentUserId, "Pessoa de Teste", "pessoa@example.test") }
    }

    public func deleteUserAccount() async throws {
        let user = try me()
        if !recentSignIn { throw FamilyError(.forbidden, FamilyError.reauthenticationRequired) }
        if let id = user.familyId, let f = families[id], let m = f.members.first(where: { $0.userId == user.userId }) {
            let sole = admins(f).map(\.memberId) == [m.memberId] || activeAdults(f).map(\.memberId) == [m.memberId]
            if sole { dissolve(f) } else { remove(m, from: f) }
        }
        users[user.userId] = nil
    }

    public func getTrainingDefaults(_ familyId: String, memberId: String) async throws -> TrainingDefaults {
        if trainingDown || networkDown { throw FamilyError(.network) }
        let f = try family(familyId)
        let me = try viewer(in: f)
        _ = try memberOf(f, memberId)
        if me.kind == .dependent && me.memberId != memberId { throw FamilyError(.forbidden, "not-allowed") }
        return trainingDefaults[memberId] ?? TrainingDefaults(sets: 3, reps: 12, durationSeconds: 60, restSeconds: 90)
    }

    /// RN-SAU-TREINO-019: one's own, or a dependent's by a guardian; the dependent only reads.
    public func setTrainingDefaults(_ familyId: String, memberId: String, _ defaults: TrainingDefaults) async throws {
        if trainingDown || networkDown { throw FamilyError(.network) }
        let f = try family(familyId)
        let me = try viewer(in: f)
        let target = try memberOf(f, memberId)
        if me.kind == .dependent { throw FamilyError(.forbidden, "dependent-not-allowed") }
        if me.memberId != memberId && target.kind != .dependent { throw FamilyError(.forbidden, "own-training-defaults-only") }
        trainingDefaults[memberId] = defaults
    }
}
