import Foundation

/// A refused or failed call: the kind of the problem and its `code` (problem+json), or `network`.
public struct MenuError: Error, Equatable, Sendable {
    public enum Kind: Sendable, Equatable { case validation, forbidden, notFound, conflict, network }
    public let kind: Kind
    public let code: String?
    public init(_ kind: Kind, _ code: String? = nil) { self.kind = kind; self.code = code }

    /// The account is not in a family.
    public static let noFamily = MenuError(.notFound, "family-not-found")
}

func asMenuError(_ error: Error) -> MenuError { error as? MenuError ?? MenuError(.network) }

/// Outbound port of the menu screens: the family context, the weekly menu and its commands, the recipes to swap with and
/// the restrictions for the warnings. Adapters: HTTP (servico-alimentacao and identity) and fake (Mock variant and tests).
/// A refused command throws `MenuError` with the problem+json `code` (`menu-exists`, `past-week`, `no-recipes`…).
public protocol MenuGateway: Sendable {
    func context() async throws -> MenuContext?
    func weeklyMenu(familyId: String, weekStart: MenuDay) async throws -> WeeklyMenu?
    /// Returns the warnings of the new menu. `choices`: the step by step (RN-ALI-CARDAPIO-022); a meal without a choice stays empty.
    func generateMenu(familyId: String, weekStart: MenuDay, replaceExisting: Bool, includeLateSnack: Bool, choices: [MealChoice]?) async throws -> [String]
    func updateMeal(familyId: String, menuId: String, change: MealChange) async throws
    func approveMenu(familyId: String, menuId: String) async throws
    func duplicateMeal(familyId: String, menuId: String, from: Slot, to: [Slot]) async throws
    func duplicateWeek(familyId: String, sourceWeekStart: MenuDay, targetWeekStart: MenuDay, replaceExisting: Bool) async throws
    /// CMD-ClearMenuDay (RF-ALI-CARDAPIO-019).
    func clearDay(familyId: String, menuId: String, date: MenuDay) async throws
    /// CMD-DiscardWeeklyMenu (RF-ALI-CARDAPIO-020): there is no undo.
    func discardMenu(familyId: String, menuId: String) async throws
    func previewDay(familyId: String, _ input: PreviewInput) async throws -> DayPreview
    /// QRY-GetMemberMacroTargets: nil without a target.
    func targets(familyId: String, memberId: String) async throws -> MacroTargets?
    func recipe(familyId: String, recipeId: String) async throws -> RecipeInfo
    /// QRY-GetFood of a food of the menu, for the warnings of "Ajustar refeição" (RF-ALI-ALIMENTO-019 C05).
    func food(familyId: String, foodId: String) async throws -> RecipeInfo
    func restrictions(familyId: String, memberId: String) async throws -> MemberRestrictions?
    /// The menu's first-use guide (QRY-GetMenuSetupGuide) and its dismissal by the member (CMD-DismissMenuSetupGuide).
    func setupGuide(familyId: String) async throws -> MenuGuide
    func dismissSetupGuide(familyId: String) async throws
    /// Closes a warning of the menu for this member only, on all of their devices, until the menu changes
    /// (CMD-DismissMenuWarnings, RN-ALI-CARDAPIO-015).
    func dismissWarnings(familyId: String, menuId: String, codes: [String]) async throws
}

/// The menus being made step by step, on this device and for whoever started them (RN-ALI-CARDAPIO-022).
public protocol MenuPlans: Sendable {
    func read(familyId: String, memberId: String, weekStart: MenuDay) async -> PlanDraft?
    func write(familyId: String, memberId: String, _ plan: PlanDraft) async
    func remove(familyId: String, memberId: String, weekStart: MenuDay) async
}

/// "Today" of the menu screens: fixed on 12/12/2026 in the Mock variant (the web's `FAKE_TODAY`), the device's date otherwise.
public protocol MenuClock: Sendable { func today() -> MenuDay }

public struct SystemMenuClock: MenuClock {
    let timeZone: TimeZone
    public init(timeZone: TimeZone = .autoupdatingCurrent) { self.timeZone = timeZone }
    public func today() -> MenuDay { MenuDay(Date(), timeZone: timeZone) }
}

public struct FixedMenuClock: MenuClock {
    let day: MenuDay
    public init(_ day: MenuDay) { self.day = day }
    public func today() -> MenuDay { day }
}
