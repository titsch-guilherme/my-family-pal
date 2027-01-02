import Foundation

// Read model of servico-identidade-familia and the rules the screens use to decide what to show.
// The service remains the authority (RN-IDF-MEMBRO-012): every action is checked again there.

public enum MemberKind: Sendable, Equatable, Codable { case adult, dependent }
public enum MemberRole: Sendable, Equatable, Codable { case admin, member }
public enum MemberStatus: Sendable, Equatable, Codable { case pending, active }
public enum InviteType: Sendable, Equatable, Codable { case join, link }
public enum InviteState: Sendable, Equatable, Codable { case open, expired }

public struct ContextFamily: Equatable, Sendable, Codable {
    public let familyId: String, name: String, memberId: String, kind: MemberKind, role: MemberRole?
    public init(familyId: String, name: String, memberId: String, kind: MemberKind, role: MemberRole?) {
        self.familyId = familyId; self.name = name; self.memberId = memberId; self.kind = kind; self.role = role
    }
}

public struct MyContext: Equatable, Sendable, Codable {
    public let userId: String, displayName: String, family: ContextFamily?
    /// Accepted legal version (`terms-0.1+privacy-0.1`) and when (ISO 8601): "Sobre o app" (RF-IDF-SOBRE-003 C01).
    public let termsAcceptedVersion: String?, termsAcceptedAt: String?
    /// Family someone else removed this person from, until they create or join another (RF-IDF-FAMILIA-006 C01).
    public let removedFromFamilyName: String?
    /// The terms in force, when the service says them (RN-IDF-AUTH-011).
    public let currentTermsVersion: String?
    /// New terms still to accept (RF-IDF-AUTH-011 C03).
    public var termsPending: Bool {
        guard let accepted = termsAcceptedVersion else { return false }
        let served = currentTermsVersion ?? ""
        return accepted != (served.isEmpty ? MFPFeatureFamily.currentTermsVersion : served)
    }
    public init(userId: String, displayName: String, family: ContextFamily?, termsAcceptedVersion: String? = nil, termsAcceptedAt: String? = nil,
                removedFromFamilyName: String? = nil, currentTermsVersion: String? = nil) {
        self.currentTermsVersion = currentTermsVersion
        self.userId = userId; self.displayName = displayName; self.family = family; self.removedFromFamilyName = removedFromFamilyName
        self.termsAcceptedVersion = termsAcceptedVersion; self.termsAcceptedAt = termsAcceptedAt
    }
}

/// What a read of the account says: `currentTermsVersion` also comes when there is no account yet, and is `nil` from older services.
public struct ContextReading: Equatable, Sendable {
    public let context: MyContext?, currentTermsVersion: String?
    public init(_ context: MyContext?, currentTermsVersion: String? = nil) {
        self.context = context; self.currentTermsVersion = currentTermsVersion ?? context?.currentTermsVersion
    }
    /// The version whoever accepts now accepts.
    var termsInForce: String {
        guard let served = currentTermsVersion, !served.isEmpty else { return MFPFeatureFamily.currentTermsVersion }
        return served
    }
}

public struct FamilySummary: Equatable, Sendable, Codable {
    public let familyId: String, name: String, adminMemberIds: [String], activeMemberCount: Int
    public init(familyId: String, name: String, adminMemberIds: [String], activeMemberCount: Int) {
        self.familyId = familyId; self.name = name; self.adminMemberIds = adminMemberIds; self.activeMemberCount = activeMemberCount
    }
}

public struct MemberItem: Equatable, Sendable, Identifiable, Codable {
    public let memberId: String, displayName: String, kind: MemberKind, role: MemberRole?, status: MemberStatus
    public let hasLinkedAccount: Bool, isGuardianOf: Bool
    public var id: String { memberId }
    public init(memberId: String, displayName: String, kind: MemberKind, role: MemberRole?, status: MemberStatus,
                hasLinkedAccount: Bool = false, isGuardianOf: Bool = false) {
        self.memberId = memberId; self.displayName = displayName; self.kind = kind; self.role = role; self.status = status
        self.hasLinkedAccount = hasLinkedAccount; self.isGuardianOf = isGuardianOf
    }
}

public struct MemberProfile: Equatable, Sendable, Codable {
    public let member: MemberItem, email: String?
    public init(member: MemberItem, email: String?) { self.member = member; self.email = email }
}

public struct PendingInvite: Equatable, Sendable, Codable {
    public let inviteId: String, type: InviteType, targetMemberId: String, invitedName: String, state: InviteState, expiresAt: Date
    public init(inviteId: String, type: InviteType, targetMemberId: String, invitedName: String, state: InviteState, expiresAt: Date) {
        self.inviteId = inviteId; self.type = type; self.targetMemberId = targetMemberId
        self.invitedName = invitedName; self.state = state; self.expiresAt = expiresAt
    }
}

public enum InvitePreview: Equatable, Sendable {
    case valid(type: InviteType, familyName: String, inviterFirstName: String, invitedName: String)
    case unavailable
}

public struct InviteLink: Equatable, Sendable {
    public let inviteId: String, memberId: String, type: InviteType, url: URL, expiresAt: Date
    public init(inviteId: String, memberId: String, type: InviteType, url: URL, expiresAt: Date) {
        self.inviteId = inviteId; self.memberId = memberId; self.type = type; self.url = url; self.expiresAt = expiresAt
    }
}

/// Who is looking at the screen (role and whether a dependent).
public struct Viewer: Equatable, Sendable, Codable {
    public let familyId: String, memberId: String, isAdmin: Bool, isDependent: Bool
    /// Every active adult (admin or member) is a guardian of every dependent (RN-IDF-MEMBRO-004, DIV-015).
    public var isGuardian: Bool { !isDependent }
    public init(familyId: String, memberId: String, isAdmin: Bool, isDependent: Bool) {
        self.familyId = familyId; self.memberId = memberId; self.isAdmin = isAdmin; self.isDependent = isDependent
    }
}

/// Error of a call: the kind (for the screen) and the service code (`invalid-name`, `last-admin`...).
public struct FamilyError: Error, Equatable, Sendable {
    public enum Kind: Sendable, Equatable { case validation, unauthorized, forbidden, notFound, conflict, network }
    public let kind: Kind
    public let code: String?
    /// The terms in force; only comes when it is the account that does not exist yet (`account-not-registered`).
    public let currentTermsVersion: String?
    public init(_ kind: Kind, _ code: String? = nil, currentTermsVersion: String? = nil) {
        self.kind = kind; self.code = code; self.currentTermsVersion = currentTermsVersion
    }

    public static let invalidName = FamilyError(.validation, "invalid-name")
    public static let reauthenticationRequired = "reauthentication-required"
    /// The service refuses an acceptance of a version of the terms that is no longer in force.
    static let termsOutdated = "terms-version-outdated"
    /// The sign-in of "Excluir conta" was refused or of another account (RF-IDF-AUTH-010 C08); made by the app.
    static let reauthenticationRefused = FamilyError(.unauthorized, "reauthentication-refused")
    /// The family created on this device that no read shows yet; made by the app.
    static let familyNotProjected = FamilyError(.notFound, "family-not-projected")

    /// The service said that the member is not there (404), or no longer for who is looking (403): only then does a profile
    /// say "Membro não encontrado". Any other failure passes, and says nothing about the member (DIV-2490).
    var memberIsGone: Bool { (kind == .notFound || kind == .forbidden) && self != .familyNotProjected }
}

public let nameMaxLength = 60

/// Version of the legal texts this build knows: only for a service that does not say the one in force (DIV-2765).
public let currentTermsVersion = "terms-0.1+privacy-0.1"

public enum FamilyRules {
    /// Invites that failed and need the admin's action (RF-APP-NAV-006, RN-APP-NAV-007): the expired ones, which they
    /// have to create again. A non-admin does not handle invites, so they see no badge.
    public static func failedInviteCount(_ invites: [PendingInvite], isAdmin: Bool) -> Int {
        isAdmin ? invites.filter { $0.state == .expired }.count : 0
    }

    /// The format of the token of an invite link, the one of the QRY-GetInvitePreview contract (the web's `isInviteToken`).
    public static func isInviteToken(_ token: String) -> Bool { token.wholeMatch(of: /[A-Za-z0-9_-]{22,128}/) != nil }

    public static func normalizeName(_ value: String) -> String {
        value.split(whereSeparator: \.isWhitespace).joined(separator: " ")
    }

    /// 1 to 60 after normalizing, counted in UTF-16 code units as the service, Android and web count them
    /// (`String.length`), not in grapheme clusters: a name with a composed emoji is longer than it looks (cr01 IDF-011).
    public static func isValidName(_ value: String) -> Bool {
        let name = normalizeName(value)
        return !name.isEmpty && name.utf16.count <= nameMaxLength
    }

    public static func firstName(_ name: String) -> String { name.split(whereSeparator: \.isWhitespace).first.map(String.init) ?? "" }

    public static func viewer(of context: MyContext) -> Viewer? {
        context.family.map {
            Viewer(familyId: $0.familyId, memberId: $0.memberId, isAdmin: $0.kind == .adult && $0.role == .admin, isDependent: $0.kind == .dependent)
        }
    }

    /// You first; then the service order.
    public static func ordered(_ members: [MemberItem], viewer: Viewer) -> [MemberItem] {
        members.filter { $0.memberId == viewer.memberId } + members.filter { $0.memberId != viewer.memberId }
    }

    public static func invite(of invites: [PendingInvite], memberId: String, type: InviteType? = nil) -> PendingInvite? {
        invites.first { $0.targetMemberId == memberId && (type == nil || $0.type == type) }
    }

    public static func isOnlyAdmin(_ family: FamilySummary, memberId: String) -> Bool { family.adminMemberIds == [memberId] }

    public static func activeAdults(_ members: [MemberItem]) -> [MemberItem] { members.filter { $0.kind == .adult && $0.status == .active } }

    public static func isOnlyActiveAdult(_ members: [MemberItem], memberId: String) -> Bool { activeAdults(members).map(\.memberId) == [memberId] }

    /// A dependent opens only their own profile (RN-IDF-MEMBRO-012).
    public static func canOpen(_ viewer: Viewer, _ member: MemberItem) -> Bool { !viewer.isDependent || member.memberId == viewer.memberId }

    /// Members the list shows. The dependent only sees the names: no pending invites, adults first and themself
    /// last (InicioDependente, `familia` state; RF-APP-NAV-008, RF-IDF-MEMBRO-005).
    public static func visibleMembers(_ viewer: Viewer, _ members: [MemberItem]) -> [MemberItem] {
        guard viewer.isDependent else { return members }
        let visible = members.filter { $0.status != .pending }
        return visible.filter { $0.memberId != viewer.memberId } + visible.filter { $0.memberId == viewer.memberId }
    }

    /// The dependent sees the status Badge only on their own row.
    public static func showsStatusBadge(_ viewer: Viewer, _ member: MemberItem) -> Bool { !viewer.isDependent || member.memberId == viewer.memberId }
}

/// Port to servico-identidade-familia (queries and commands of `codigo/contratos/family`).
public protocol FamilyGateway: Sendable {
    /// `nil` when there is no account yet.
    func getMyContext() async throws -> MyContext?
    /// `getMyContext` with the terms in force, also when there is no account yet (DIV-2765).
    func readContext() async throws -> ContextReading
    func getFamily(_ familyId: String) async throws -> FamilySummary
    func listMembers(_ familyId: String) async throws -> [MemberItem]
    func getMemberProfile(_ familyId: String, memberId: String) async throws -> MemberProfile
    func listPendingInvites(_ familyId: String) async throws -> [PendingInvite]
    func getInvitePreview(_ token: String) async throws -> InvitePreview
    /// The same link of a valid invite, to share again (QRY-GetInviteShareLink, RF-IDF-CONVITE-006, ADR-0041).
    func getInviteShareLink(_ familyId: String, inviteId: String) async throws -> URL

    func createFamily(name: String) async throws -> String
    func renameFamily(_ familyId: String, name: String) async throws
    func changeMemberRole(_ familyId: String, memberId: String, role: MemberRole) async throws
    func removeMember(_ familyId: String, memberId: String) async throws
    func leaveFamily(_ familyId: String) async throws
    func addDependent(_ familyId: String, displayName: String) async throws -> String
    func updateMemberProfile(_ familyId: String, memberId: String, displayName: String) async throws
    func unlinkAccount(_ familyId: String, memberId: String) async throws
    func convertDependentToAdult(_ familyId: String, memberId: String) async throws
    func createInvite(_ familyId: String, invitedName: String) async throws -> InviteLink
    func renewInvite(_ familyId: String, memberId: String) async throws -> InviteLink
    func createAccountLinkInvite(_ familyId: String, memberId: String) async throws -> InviteLink
    func revokeInvite(_ familyId: String, inviteId: String) async throws
    /// RF-IDF-CONVITE-010/-013. `leaveCurrentFamily`: leave the current family and accept in one transaction (cr01 IDF-006);
    /// if the invite can no longer be accepted, nothing changes in the current family.
    func acceptInvite(token: String, leaveCurrentFamily: Bool) async throws
    func registerUserAccount(termsVersion: String) async throws
    func deleteUserAccount() async throws
    /// What an exercise that enters a workout of the member starts with (RF-SAU-TREINO-019), from the health service.
    func getTrainingDefaults(_ familyId: String, memberId: String) async throws -> TrainingDefaults
    /// One's own, or a dependent's by an adult; anyone else is refused (RN-SAU-TREINO-019).
    func setTrainingDefaults(_ familyId: String, memberId: String, _ defaults: TrainingDefaults) async throws
    /// Commands of this run that answered with versions (ADR-0078); the default is 0.
    func versionedCommands() async -> Int
}

public extension FamilyGateway {
    func readContext() async throws -> ContextReading { ContextReading(try await getMyContext()) }

    func acceptInvite(token: String) async throws { try await acceptInvite(token: token, leaveCurrentFamily: false) }

    /// How many commands of this run answered with the versions they wrote (ADR-0078). While it grows, the reads that
    /// follow already wait for the projection, and the screens stop guessing by time. A gateway without versions: never.
    func versionedCommands() async -> Int { 0 }
}
