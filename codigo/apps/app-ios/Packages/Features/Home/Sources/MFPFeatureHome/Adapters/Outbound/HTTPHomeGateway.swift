import Foundation
import MFPContracts
import MFPNetworking

/// The Home over HTTP: each owning service's own query (RN-INI-RESUMO-009), the same calls as the web-app and Android.
public struct HTTPHomeGateway: HomeGateway {
    private let client: APIClient
    public init(client: APIClient) { self.client = client }

    public func myContext() async throws -> HomeContext {
        let c: MyContextDTO = try await client.send(.query(FamilyContracts.getMyContextPath))
        return HomeContext(displayName: c.displayName, familyId: c.family?.familyId, memberId: c.family?.memberId, isAdmin: c.family?.role == "admin",
                           isDependent: c.family?.kind == "dependent")
    }

    public func weekMenu(familyId: String, weekStart: LocalDate) async throws -> WeekMenu? {
        let r: WeeklyMenuResponse = try await client.send(.query(NutritionContracts.getWeeklyMenu, queryItems: [
            URLQueryItem(name: "familyId", value: familyId), URLQueryItem(name: "weekStart", value: weekStart.iso),
        ]))
        guard let m = r.menu, let start = LocalDate(iso: m.weekStart) else { return nil }
        let meals = (m.meals ?? []).compactMap { meal -> MenuMeal? in
            guard let slot = MealSlot(rawValue: meal.meal), let date = LocalDate(iso: meal.date) else { return nil }
            return MenuMeal(date: date, slot: slot, recipeId: meal.recipeId, recipeName: meal.recipeName)
        }
        return WeekMenu(menuId: m.menuId, weekStart: start, draft: m.status == "draft", meals: meals)
    }

    public func failedInvites(familyId: String) async throws -> [FailedInvite] {
        let r: ListPendingInvitesResponse = try await familyRead(familyId, FamilyContracts.listPendingInvitesPath, ["familyId": familyId])
        return r.items.filter { $0.state == "expired" }
            .map { FailedInvite(inviteId: $0.inviteId, invitedName: $0.invitedName, targetMemberId: $0.targetMemberId) }
    }

    public func members(familyId: String) async throws -> [PanelMember] {
        var members: [PanelMember] = [], next: String?
        repeat {
            var params = ["familyId": familyId, "limit": "100"]
            if let next { params["nextToken"] = next }
            let page: ListFamilyMembersResponse = try await familyRead(familyId, FamilyContracts.listFamilyMembersPath, params)
            members += page.items.compactMap { m in
                guard let kind = MemberKind(rawValue: m.kind), let status = MemberStatus(rawValue: m.status) else { return nil }
                return PanelMember(memberId: m.memberId, displayName: m.displayName, kind: kind, status: status)
            }
            next = page.nextToken
        } while next != nil
        return members
    }

    /// A read of the family that waits for what this run wrote in it: whoever was just added in Família counts at once (ADR-0078).
    private func familyRead<T: Decodable & Sendable>(_ familyId: String, _ path: String, _ params: [String: String]) async throws -> T {
        try await client.written.read(familyId) { [client] minVersion in
            try await client.send(.query(path, queryItems: params.withMinVersion(minVersion).sorted { $0.key < $1.key }.map { URLQueryItem(name: $0.key, value: $0.value) }))
        }
    }

    public func nutritionSummary(familyId: String, period: SummaryPeriod) async throws -> HomeNutritionSummary {
        try await client.send(.query(NutritionContracts.getHomeNutritionSummary, queryItems: Self.items(familyId, period)))
    }

    public func healthSummary(familyId: String, period: SummaryPeriod) async throws -> HomeHealthSummary {
        try await client.send(.query(HealthWorkoutsContracts.getHomeHealthSummaryPath, queryItems: Self.items(familyId, period)))
    }

    private static func items(_ familyId: String, _ period: SummaryPeriod) -> [URLQueryItem] {
        [URLQueryItem(name: "familyId", value: familyId), URLQueryItem(name: "date", value: period.date.iso), URLQueryItem(name: "from", value: period.from.iso)]
    }

    /// INI-P-10: the assistant does not serve QRY-ListConversations yet; the step stays not done.
    public func ownConversations() async throws -> Int? { nil }
}
