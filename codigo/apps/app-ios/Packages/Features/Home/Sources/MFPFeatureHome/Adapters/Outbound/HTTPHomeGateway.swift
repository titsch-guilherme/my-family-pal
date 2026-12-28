import Foundation
import MFPContracts
import MFPNetworking

/// The Home over HTTP: each owning service's own query (RN-INI-RESUMO-009), the same calls as the web-app and Android.
public struct HTTPHomeGateway: HomeGateway {
    private let client: APIClient
    public init(client: APIClient) { self.client = client }

    /// The account waits for the version this run wrote (ADR-0078): right after "Criar família" the read could still come
    /// without the family, and the Home took the admin for a member without one (DIV-1616). The first read says whose
    /// account it is.
    public func myContext() async throws -> HomeContext {
        let mark = await client.written.mark()
        let first: MyContextDTO = try await client.send(.query(FamilyContracts.getMyContextPath))
        let c = await !client.written.mayBeOld(first.userId, since: mark) ? first : try await client.written.read(first.userId) { [client] minVersion in
            let params = [String: String]().withMinVersion(minVersion)
            return try await client.send(.query(FamilyContracts.getMyContextPath, queryItems: params.map { URLQueryItem(name: $0.key, value: $0.value) }))
        }
        return HomeContext(displayName: c.displayName, familyId: c.family?.familyId, memberId: c.family?.memberId, isAdmin: c.family?.role == "admin")
    }

    public func weekMenu(familyId: String, weekStart: LocalDate) async throws -> WeekMenu? {
        let r: WeeklyMenuResponse = try await client.queryNutrition(NutritionContracts.getWeeklyMenu, ["familyId": familyId, "weekStart": weekStart.iso])
        guard let m = r.menu, let start = LocalDate(iso: m.weekStart) else { return nil }
        let meals = (m.meals ?? []).compactMap { meal -> MenuMeal? in
            guard let slot = MealSlot(rawValue: meal.meal), let date = LocalDate(iso: meal.date) else { return nil }
            return MenuMeal(date: date, slot: slot, recipeId: meal.recipeId, recipeName: meal.recipeName)
        }
        return WeekMenu(menuId: m.menuId, weekStart: start, draft: m.status == "draft", meals: meals)
    }

    public func failedInvites(familyId: String) async throws -> [FailedInvite] {
        let r: ListPendingInvitesResponse = try await client.send(.query(FamilyContracts.listPendingInvitesPath, queryItems: [
            URLQueryItem(name: "familyId", value: familyId),
        ]))
        return r.items.filter { $0.state == "expired" }
            .map { FailedInvite(inviteId: $0.inviteId, invitedName: $0.invitedName, targetMemberId: $0.targetMemberId) }
    }

    public func workoutPlan(familyId: String, memberId: String) async throws -> WorkoutPlanView? {
        let r: GetWorkoutPlanResponse = try await client.send(.query(HealthWorkoutsContracts.getWorkoutPlanPath, queryItems: [
            URLQueryItem(name: "familyId", value: familyId), URLQueryItem(name: "memberId", value: memberId),
        ]))
        guard let active = r.active else { return nil }
        let days = (active.days ?? []).compactMap { d in Self.weekday(d.weekday).map { PlanDay(weekday: $0, workoutId: d.workoutId, time: d.time) } }
        let next = r.next.map { WorkoutPlanView.Next(weekday: $0.weekday.flatMap(Self.weekday), workoutId: $0.workoutId, workoutName: $0.workoutName) }
        return WorkoutPlanView(days: days, next: next)
    }

    public func otherMembers(familyId: String, memberId: String) async throws -> Int {
        // Whoever was just added in Família counts at once (ADR-0078).
        let r: ListFamilyMembersResponse = try await client.written.read(familyId) { [client] minVersion in
            let params = ["familyId": familyId, "limit": "10"].withMinVersion(minVersion)
            return try await client.send(.query(FamilyContracts.listFamilyMembersPath,
                                                queryItems: params.sorted { $0.key < $1.key }.map { URLQueryItem(name: $0.key, value: $0.value) }))
        }
        return r.items.filter { $0.memberId != memberId && $0.status != "removed" }.count
    }

    public func recipes(familyId: String) async throws -> Int {
        let r: Page = try await client.queryNutrition(NutritionContracts.searchRecipes, ["familyId": familyId])
        return r.items.count
    }

    public func ownWorkouts(familyId: String, memberId: String) async throws -> Int {
        let r: Page = try await client.send(.query(HealthWorkoutsContracts.listWorkoutsPath, queryItems: [
            URLQueryItem(name: "familyId", value: familyId), URLQueryItem(name: "memberId", value: memberId),
            URLQueryItem(name: "limit", value: "1"),
        ]))
        return r.items.count
    }

    /// INI-P-10: the assistant does not serve QRY-ListConversations yet; the step stays not done.
    public func ownConversations() async throws -> Int? { nil }

    /// `mon` … `sun`, as the health service stores them → ISO weekday (1 = Monday).
    static func weekday(_ value: String) -> Int? {
        ["mon", "tue", "wed", "thu", "fri", "sat", "sun"].firstIndex(of: String(value.lowercased().prefix(3))).map { $0 + 1 }
    }

    /// Only the number of items matters here.
    private struct Page: Decodable, Sendable {
        let items: [Ignored]
        struct Ignored: Decodable, Sendable { init(from decoder: any Decoder) throws {} }
    }
}
