import Foundation

// Quem vê e altera os treinos (RN-SAU-TREINO-002, RN-SAU-EXECUCAO-011): o próprio membro adulto, qualquer adulto da
// família (sem delegação, PQ-028/PQ-144), todo adulto ativo para os dependentes (DIV-015) e o dependente com conta (os próprios).

public enum HealthMemberKind: Sendable, Equatable { case adult, dependent }

/// Membro da família como o serviço de saúde o enxerga.
public struct HealthMember: Sendable, Equatable, Identifiable, Hashable {
    public let id: String
    public let name: String
    public let kind: HealthMemberKind
    /// Dependente com conta vinculada.
    public let hasAccount: Bool
    /// Responsáveis do dependente como o serviço de família informa; since DIV-015 the access rule no longer reads it.
    public let guardians: [String]
    /// Tom do avatar (1 a 4), como na família semente.
    public let avatarTone: Int
    public init(id: String, name: String, kind: HealthMemberKind, hasAccount: Bool = true, guardians: [String] = [], avatarTone: Int = 1) {
        self.id = id; self.name = name; self.kind = kind; self.hasAccount = hasAccount; self.guardians = guardians; self.avatarTone = avatarTone
    }
    public var isDependent: Bool { kind == .dependent }
}

/// Quem está usando o app.
public struct Viewer: Sendable, Equatable {
    public let familyId: String
    public let memberId: String
    public let kind: HealthMemberKind
    public let isAdmin: Bool
    public init(familyId: String, memberId: String, kind: HealthMemberKind, isAdmin: Bool) {
        self.familyId = familyId; self.memberId = memberId; self.kind = kind; self.isAdmin = isAdmin
    }
    public var isAdult: Bool { kind == .adult }
}

public enum WorkoutAccess {
    /// Pode ver e alterar os treinos de `target` (RN-SAU-TREINO-002).
    public static func canManage(_ target: HealthMember, viewer: Viewer) -> Bool {
        if target.id == viewer.memberId { return true }
        switch (viewer.kind, target.kind) {
        case (.adult, .adult): return true
        // DIV-015 (approved in r11/r13): every active adult is a guardian of the family's dependents, admin or not.
        case (.adult, .dependent): return true
        case (.dependent, _): return false
        }
    }

    /// Membros cujos treinos aparecem no seletor ("Você" primeiro).
    public static func visibleMembers(_ all: [HealthMember], viewer: Viewer) -> [HealthMember] {
        let allowed = all.filter { canManage($0, viewer: viewer) }
        return allowed.filter { $0.id == viewer.memberId } + allowed.filter { $0.id != viewer.memberId }
    }

    /// Destinos de "Copiar para…" (RN-SAU-TREINO-016): outro adulto, dependente de quem é responsável, ou o próprio perfil.
    /// A dependent only has their own profile, also for a workout of theirs (DIV-2290).
    public static func copyTargets(_ all: [HealthMember], viewer: Viewer, source: String) -> [HealthMember] {
        if !viewer.isAdult { return all.filter { $0.id == viewer.memberId } }
        return visibleMembers(all, viewer: viewer).filter { $0.id != source }
    }

    /// Dependente com conta não exclui sessões salvas (RN-SAU-EXECUCAO-011).
    public static func canDeleteSession(viewer: Viewer) -> Bool { viewer.isAdult }
}
