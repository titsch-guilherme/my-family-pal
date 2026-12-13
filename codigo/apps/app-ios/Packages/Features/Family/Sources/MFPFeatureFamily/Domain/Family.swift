import Foundation

// Modelo de leitura do servico-identidade-familia e as regras que as telas usam para decidir o que mostrar.
// O serviço continua sendo a autoridade (RN-IDF-MEMBRO-012): toda ação é verificada de novo lá.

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
    public init(userId: String, displayName: String, family: ContextFamily?) {
        self.userId = userId; self.displayName = displayName; self.family = family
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

/// Quem está olhando a tela (papel e se é dependente).
public struct Viewer: Equatable, Sendable, Codable {
    public let familyId: String, memberId: String, isAdmin: Bool, isDependent: Bool
    public init(familyId: String, memberId: String, isAdmin: Bool, isDependent: Bool) {
        self.familyId = familyId; self.memberId = memberId; self.isAdmin = isAdmin; self.isDependent = isDependent
    }
}

/// Erro de uma chamada: o tipo (para a tela) e o código do serviço (`invalid-name`, `last-admin`...).
public struct FamilyError: Error, Equatable, Sendable {
    public enum Kind: Sendable, Equatable { case validation, unauthorized, forbidden, notFound, conflict, network }
    public let kind: Kind
    public let code: String?
    public init(_ kind: Kind, _ code: String? = nil) { self.kind = kind; self.code = code }

    public static let invalidName = FamilyError(.validation, "invalid-name")
    public static let reauthenticationRequired = "reauthentication-required"
}

public let nameMaxLength = 60

/// Versão dos Termos de Uso e da Política de Privacidade aceita ao criar a conta (PQ-051: textos a definir).
public let currentTermsVersion = "terms-0.1+privacy-0.1"

public enum FamilyRules {
    /// Convites que falharam e exigem ação do administrador (RF-APP-NAV-006, RN-APP-NAV-007): os expirados, que ele
    /// precisa gerar de novo. Quem não é administrador não resolve convite, então não vê selo.
    public static func failedInviteCount(_ invites: [PendingInvite], isAdmin: Bool) -> Int {
        isAdmin ? invites.filter { $0.state == .expired }.count : 0
    }

    public static func normalizeName(_ value: String) -> String {
        value.split(whereSeparator: \.isWhitespace).joined(separator: " ")
    }

    public static func isValidName(_ value: String) -> Bool {
        let name = normalizeName(value)
        return !name.isEmpty && name.count <= nameMaxLength
    }

    public static func firstName(_ name: String) -> String { name.split(whereSeparator: \.isWhitespace).first.map(String.init) ?? "" }

    public static func viewer(of context: MyContext) -> Viewer? {
        context.family.map {
            Viewer(familyId: $0.familyId, memberId: $0.memberId, isAdmin: $0.kind == .adult && $0.role == .admin, isDependent: $0.kind == .dependent)
        }
    }

    /// Você primeiro; depois a ordem do serviço.
    public static func ordered(_ members: [MemberItem], viewer: Viewer) -> [MemberItem] {
        members.filter { $0.memberId == viewer.memberId } + members.filter { $0.memberId != viewer.memberId }
    }

    public static func invite(of invites: [PendingInvite], memberId: String, type: InviteType? = nil) -> PendingInvite? {
        invites.first { $0.targetMemberId == memberId && (type == nil || $0.type == type) }
    }

    public static func isOnlyAdmin(_ family: FamilySummary, memberId: String) -> Bool { family.adminMemberIds == [memberId] }

    public static func activeAdults(_ members: [MemberItem]) -> [MemberItem] { members.filter { $0.kind == .adult && $0.status == .active } }

    public static func isOnlyActiveAdult(_ members: [MemberItem], memberId: String) -> Bool { activeAdults(members).map(\.memberId) == [memberId] }

    /// Um dependente abre só o próprio perfil (RN-IDF-MEMBRO-012).
    public static func canOpen(_ viewer: Viewer, _ member: MemberItem) -> Bool { !viewer.isDependent || member.memberId == viewer.memberId }

    /// Membros que a lista mostra. O dependente vê só os nomes: sem convites pendentes, os adultos primeiro e ele por
    /// último (InicioDependente, estado `familia`; RF-APP-NAV-008, RF-IDF-MEMBRO-005).
    public static func visibleMembers(_ viewer: Viewer, _ members: [MemberItem]) -> [MemberItem] {
        guard viewer.isDependent else { return members }
        let visible = members.filter { $0.status != .pending }
        return visible.filter { $0.memberId != viewer.memberId } + visible.filter { $0.memberId == viewer.memberId }
    }

    /// O dependente vê o Badge de situação só na própria linha.
    public static func showsStatusBadge(_ viewer: Viewer, _ member: MemberItem) -> Bool { !viewer.isDependent || member.memberId == viewer.memberId }
}

/// Porta para o servico-identidade-familia (queries e commands de `codigo/contratos/family`).
public protocol FamilyGateway: Sendable {
    /// `nil` quando ainda não há conta.
    func getMyContext() async throws -> MyContext?
    func getFamily(_ familyId: String) async throws -> FamilySummary
    func listMembers(_ familyId: String) async throws -> [MemberItem]
    func getMemberProfile(_ familyId: String, memberId: String) async throws -> MemberProfile
    func listPendingInvites(_ familyId: String) async throws -> [PendingInvite]
    func getInvitePreview(_ token: String) async throws -> InvitePreview
    /// O mesmo link de um convite válido, para compartilhar de novo (QRY-GetInviteShareLink, RF-IDF-CONVITE-006, ADR-0041).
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
    func acceptInvite(token: String) async throws
    func registerUserAccount(termsVersion: String) async throws
    func deleteUserAccount() async throws
}
