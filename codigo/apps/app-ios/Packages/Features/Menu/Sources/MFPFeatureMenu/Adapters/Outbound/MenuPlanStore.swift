import Foundation
import MFPStorage

/// The menu being made step by step, stored on the device through `CacheStore` (RN-ALI-CARDAPIO-022): it is of whoever
/// started it and leaves with the rest of the cache when the session ends or the person leaves the family (RN-IDF-AUTH-007).
public struct MenuPlanStore: MenuPlans {
    let cache: any CacheStore
    public init(cache: any CacheStore) { self.cache = cache }

    private struct Stored: Codable {
        struct Choice: Codable { let date: String, meal: Meal, recipeId: String? }
        let weekStart: String, meals: [Meal], choices: [Choice], accepted: [String], savedOn: String
    }

    static func key(_ familyId: String, _ memberId: String, _ weekStart: MenuDay) -> String { "menu.plan.v1.\(familyId).\(memberId).\(weekStart.iso)" }

    public func read(familyId: String, memberId: String, weekStart: MenuDay) async -> PlanDraft? {
        guard let data = await cache.value(forKey: Self.key(familyId, memberId, weekStart)), let s = try? JSONDecoder().decode(Stored.self, from: data),
              let week = MenuDay(iso: s.weekStart), let savedOn = MenuDay(iso: s.savedOn), !s.meals.isEmpty else { return nil }
        return PlanDraft(weekStart: week, meals: s.meals, choices: s.choices.compactMap { c in MenuDay(iso: c.date).map { MealChoice($0, c.meal, c.recipeId) } },
                         accepted: s.accepted, savedOn: savedOn)
    }

    public func write(familyId: String, memberId: String, _ plan: PlanDraft) async {
        let stored = Stored(weekStart: plan.weekStart.iso, meals: plan.meals, choices: plan.choices.map { .init(date: $0.date.iso, meal: $0.meal, recipeId: $0.recipeId) },
                            accepted: plan.accepted, savedOn: plan.savedOn.iso)
        guard let data = try? JSONEncoder().encode(stored) else { return }
        await cache.set(data, forKey: Self.key(familyId, memberId, plan.weekStart))
    }

    /// The cache only deletes everything at once: an empty value reads as no plan.
    public func remove(familyId: String, memberId: String, weekStart: MenuDay) async { await cache.set(Data(), forKey: Self.key(familyId, memberId, weekStart)) }
}
