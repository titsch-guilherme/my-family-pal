import Foundation

// Contracts of servico-identidade-familia (`codigo/contratos/family`, v1), written by hand from the schemas until
// generation (ADR-0018). Enums stay as open Strings: the server may gain new values.

public struct MyContextFamilyDTO: Codable, Equatable, Sendable {
    public let familyId: String
    public let name: String
    public let memberId: String
    /// `adult` | `dependent`
    public let kind: String
    /// `admin` | `member` | nil
    public let role: String?
    public init(familyId: String, name: String, memberId: String, kind: String, role: String?) {
        self.familyId = familyId; self.name = name; self.memberId = memberId; self.kind = kind; self.role = role
    }
}

public struct MyContextDTO: Codable, Equatable, Sendable {
    public let userId: String
    public let displayName: String
    public let family: MyContextFamilyDTO?
    /// Family someone else removed this person from, until they create or join another (RF-IDF-FAMILIA-006 C01).
    public let removedFromFamilyName: String?
    public let guardianOf: [String]?
    public let termsAcceptedVersion: String?
    /// When the accepted version was accepted (ISO 8601), for "Sobre o app" (RF-IDF-SOBRE-003).
    public let termsAcceptedAt: String?
    /// Version in force on the service (RN-IDF-AUTH-011, cr01 IDF-003); absent from older services.
    public let currentTermsVersion: String?
}

public struct FamilyDTO: Codable, Equatable, Sendable {
    public let familyId: String
    public let name: String
    public let adminMemberIds: [String]?
    public let activeMemberCount: Int?
}

public struct FamilyMemberDTO: Codable, Equatable, Sendable {
    public let memberId: String
    public let displayName: String
    public let kind: String
    public let role: String?
    /// `pending` | `active` | `removed`
    public let status: String
    public let hasLinkedAccount: Bool?
    public let isGuardianOf: Bool?
    public let email: String?
}

public struct ListFamilyMembersResponse: Codable, Equatable, Sendable {
    public let items: [FamilyMemberDTO]
    public let nextToken: String?
}

public struct PendingInviteDTO: Codable, Equatable, Sendable {
    public let inviteId: String
    /// `join` | `link`
    public let type: String
    public let targetMemberId: String
    public let invitedName: String
    /// `open` | `expired`
    public let state: String
    public let expiresAt: String
}

public struct ListPendingInvitesResponse: Codable, Equatable, Sendable {
    public let items: [PendingInviteDTO]
}

/// Result of `QRY-GetInviteShareLink`: the same link and the same validity (RF-IDF-CONVITE-006, ADR-0041).
public struct InviteShareLinkDTO: Codable, Equatable, Sendable {
    public let inviteId: String
    public let url: String
    public let expiresAt: String
}

/// `state = valid` brings the other fields; `unavailable` only the state.
public struct InvitePreviewDTO: Codable, Equatable, Sendable {
    public let state: String
    public let type: String?
    public let familyName: String?
    public let inviterFirstName: String?
    public let invitedName: String?
}

/// Resultado de CreateInvite, RenewInvite e CreateAccountLinkInvite.
public struct InviteLinkDTO: Codable, Equatable, Sendable {
    public let inviteId: String
    public let memberId: String
    public let type: String
    public let url: String
    public let expiresAt: String
    public let validityDays: Int?
}

public struct FamilyIdResult: Codable, Sendable { public let familyId: String }
public struct MemberIdResult: Codable, Sendable { public let memberId: String }

public enum FamilyContracts {
    private static func q(_ name: String) -> String { ContractPath.query(.family, name) }
    private static func c(_ name: String) -> String { ContractPath.command(.family, name) }

    public static let listFamilyMembersPath = q("ListFamilyMembers")
    public static let getMyContextPath = q("GetMyContext")
    public static let getFamilyPath = q("GetFamily")
    public static let getMemberProfilePath = q("GetMemberProfile")
    public static let listPendingInvitesPath = q("ListPendingInvites")
    public static let getInvitePreviewPath = q("GetInvitePreview")
    /// Answered without a session: who opens an invite may not have an account yet (RF-IDF-CONVITE-009).
    public static let publicPaths: Set<String> = [getInvitePreviewPath]
    public static let getInviteShareLinkPath = q("GetInviteShareLink")
    /// Member preferences (ADR-0070): navigation order, Home shortcuts, first steps and dismissed notices.
    public static let getMyPreferencesPath = q("GetMyPreferences")

    public static let createFamily = c("CreateFamily")
    public static let renameFamily = c("RenameFamily")
    public static let changeMemberRole = c("ChangeMemberRole")
    public static let removeMember = c("RemoveMember")
    public static let leaveFamily = c("LeaveFamily")
    public static let addDependent = c("AddDependent")
    public static let updateMemberProfile = c("UpdateMemberProfile")
    public static let unlinkAccount = c("UnlinkAccountFromMember")
    public static let convertDependentToAdult = c("ConvertDependentToAdult")
    public static let createInvite = c("CreateInvite")
    public static let renewInvite = c("RenewInvite")
    public static let createAccountLinkInvite = c("CreateAccountLinkInvite")
    public static let revokeInvite = c("RevokeInvite")
    public static let acceptInvite = c("AcceptInvite")
    public static let registerUserAccount = c("RegisterUserAccount")
    public static let deleteUserAccount = c("DeleteUserAccount")
    public static let updateMyPreferences = c("UpdateMyPreferences")
}
