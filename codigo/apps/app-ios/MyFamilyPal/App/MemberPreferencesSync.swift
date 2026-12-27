import Foundation
import MFPContracts
import MFPNavigation
import MFPNetworking

/// The member's preferences in servico-identidade-familia (QRY-GetMyPreferences, CMD-UpdateMyPreferences; ADR-0070).
/// The body has the store's own shape: only the fields that changed, each with its time, and `null` for the default.
struct HTTPPreferencesBackend: PreferencesBackend {
    let client: APIClient

    func load() async throws -> MemberPreferences {
        try await client.send(.query(FamilyContracts.getMyPreferencesPath))
    }

    func save(_ update: PreferencesUpdate) async throws {
        let body = try JSONEncoder().encode(Body(update))
        _ = try await client.sendRaw(.command(FamilyContracts.updateMyPreferences, body: body, idempotencyKey: UUID().uuidString))
    }

    /// `notices` only when there are some (the service accepts the field absent).
    private struct Body: Encodable {
        let navigationOrder: Timed<[String]?>?
        let homeShortcuts: Timed<[String]?>?
        let firstStepsDismissed: Timed<Bool>?
        let language: Timed<AppLanguage?>?
        let units: Timed<UnitChoice?>?
        let homeBestStreak: Timed<Int>?
        let restSound: Timed<RestSound?>?
        let notices: [NoticeChange]?
        init(_ u: PreferencesUpdate) {
            navigationOrder = u.navigationOrder; homeShortcuts = u.homeShortcuts
            firstStepsDismissed = u.firstStepsDismissed; language = u.language; units = u.units
            homeBestStreak = u.homeBestStreak; restSound = u.restSound
            notices = u.notices.isEmpty ? nil : u.notices
        }
    }
}
