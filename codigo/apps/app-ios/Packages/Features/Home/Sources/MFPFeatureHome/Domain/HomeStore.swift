import Foundation

/// What the Home showed last on this device: it opens with it at once and reads again (RF-APP-DADOS-001, RF-INI-RESUMO-007
/// C03). A read that failed the last time is `nil`.
public struct HomeSnapshot: Codable, Equatable, Sendable {
    public var context: HomeContext
    public var members: [PanelMember]?
    public var menus: [WeekMenu]?
    public var nutrition: HomeNutritionSummary?
    public var health: HomeHealthSummary?
    public var invites: [FailedInvite]?
    public var earlierDays: Int?
    /// When it came from the services: the time of "Sem conexão, mostrando dados de {hora}".
    public var savedAt: Date
}

/// What the Home keeps on the device.
public protocol HomeStore: Sendable {
    func snapshot() async -> HomeSnapshot?
    func keep(_ snapshot: HomeSnapshot) async
    /// The last state goes with the family it is of (DIV-1998); the days celebrated stay with their member.
    func erase() async
    /// The last day whose completion was celebrated on this device (RN-INI-PAINEL-008).
    func lastCelebrated(memberId: String) async -> LocalDate?
    func celebrated(memberId: String, on date: LocalDate) async
}
