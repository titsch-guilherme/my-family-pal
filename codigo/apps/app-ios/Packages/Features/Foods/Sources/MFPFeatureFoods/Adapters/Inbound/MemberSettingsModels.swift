import Foundation
import MFPCommon
import Observation

// Screen state of the member's nutrition settings: the macro target (prototype MetaNutricional) and the diet and
// allergies (prototype Restricoes). Both are per member: an adult opens any member's, a dependent only her own.
// Port of the Android MemberSettingsViewModels.

/// Whose settings: the member, the user's context and whether it is the user's own.
public struct MemberData<Value: Equatable & Sendable>: Equatable, Sendable {
    public let context: FoodsContext
    public let memberId: String
    public let data: Value

    public var isSelf: Bool { memberId == context.memberId }
    public var member: FamilyMember? { context.members.first { $0.memberId == memberId } }
    public var memberName: String { member?.displayName ?? context.memberNames[memberId] ?? "" }
    public var dependent: Bool { member?.dependent == true }

    /// "você" for the user, else the member's name (history and "Última alteração"); none when they left the family (DIV-2121).
    public func who(_ id: String, you: String) -> String? { id == context.memberId ? you : context.authorName(id) }
}

/// Loads one member's data and reloads it when another screen changes it.
@Observable @MainActor
public class MemberDataModel<Value: Equatable & Sendable>: FoodsCommandModel {
    public private(set) var state: Load<MemberData<Value>> = .loading
    /// Set once a save is done: the view goes back, and the screen under it says what was saved.
    public private(set) var saved = false
    private var seenVersion: Int
    /// The screen has the member chips. Without them it is about one member only, and closes when that member leaves.
    private let choosesMember: Bool
    private var closed = false
    private let fetch: @MainActor (FoodsUseCases, FoodsContext, String) async throws -> Value

    init(useCases: FoodsUseCases, changes: FoodsChanges, choosesMember: Bool, fetch: @escaping @MainActor (FoodsUseCases, FoodsContext, String) async throws -> Value) {
        self.fetch = fetch
        self.choosesMember = choosesMember
        seenVersion = changes.version
        super.init(useCases: useCases, changes: changes)
    }

    public var current: MemberData<Value>? { state.value }

    /// Loads the diary's member (or the user); a later call only reloads after a change.
    public func load() async {
        // The screen over it may have found that the member left: this one goes on with the user, as the diary (DIV-2148).
        let follows = current.map { (changes.memberId ?? $0.memberId) == $0.memberId } ?? true
        if !follows, choosesMember { state = .loading }
        if state.value != nil, changes.version == seenVersion { return }
        let changed = changes.version != seenVersion
        seenVersion = changes.version
        await refresh()
        if changed { rereadSoon() }
    }

    public func retry() async {
        state = .loading
        await refresh()
    }

    private func rereadSoon() {
        rereadTask?.cancel()
        rereadTask = rereadLater(after: rereadDelay) { [weak self] in await self?.refresh(quiet: true) }
    }

    /// `quiet`: a failure keeps what is on screen.
    private func refresh(quiet: Bool = false) async {
        guard !closed else { return }
        do {
            let context = try await useCases.context()
            let asked = changes.memberId
            let member = try useCases.member(context, asked: asked)
            let gone = useCases.isGone(context, asked: asked)
            if gone { changes.memberLeft(own: member); memberLeft() }
            // What was typed for one member is never saved to another (DIV-2148): the form closes, or stays with whom it was.
            if !choosesMember {
                if gone { closed = true; state = .loading; return }
                if let current, current.memberId != member { return }
            }
            state = .ready(MemberData(context: context, memberId: member, data: try await fetch(useCases, context, member)))
        } catch {
            if !quiet || state.value == nil { state = .failed(asFoodsError(error)) }
        }
    }

    /// The member on screen left the family: what was open for them closes.
    func memberLeft() {}

    /// The member chips: another member's data (RF-ALI-MACRO-002, -006; RF-ALI-RESTRICAO-003).
    public func pick(member: String) async {
        guard member != current?.memberId else { return }
        changes.memberId = member
        await retry()
    }

    func markSaved(_ notice: FoodsNotice?) {
        changes.changed(notice)
        seenVersion = changes.version
        saved = true
    }

    func changedHere() async {
        changes.changed()
        seenVersion = changes.version
        await refresh()
        rereadSoon()
    }
}

/// RF-ALI-MACRO-001 to -005, -008, -009, -011. `@Observable` here too: the parent's macro does not reach `goalSplit` and
/// `kept`, and the view would not redraw when they change (review of PR 752).
@Observable @MainActor
public final class TargetsModel: MemberDataModel<MemberTargets> {
    /// `choosesMember`: false on "Alterar meta", which has no member chips.
    public init(useCases: FoodsUseCases, changes: FoodsChanges, choosesMember: Bool = true) {
        super.init(useCases: useCases, changes: changes, choosesMember: choosesMember) { u, c, m in try await u.targets(c, member: m, history: true) }
    }

    /// CMD-SetMemberMacroTargets; back to the target, which says it was saved.
    public func save(_ input: TargetsInput) async {
        guard let s = current else { return }
        if await run({ try await useCases.setTargets(s.context, member: s.memberId, input) }) { markSaved(.targetsSaved) }
    }

    /// "Manter" of the stale notice (RF-ALI-MACRO-012): hidden until the weight changes again, for this app session.
    public private(set) var kept: Set<String> = TargetsModel.keptStale
    private static var keptStale: Set<String> = []
    public func keep(_ key: String) { Self.keptStale.insert(key); kept = Self.keptStale }

    /// Split of the member's weight goal (RN-ALI-MACRO-012, DIV-1952): "Restaurar a distribuição do objetivo" and the
    /// `default_split` origin use it. Without an active goal, and for a dependent, the "Manter peso" split.
    public private(set) var goalSplit: PercentSplit = DiaryRules.defaultSplit

    public func loadGoalSplit() async {
        guard let s = current, !s.dependent else { goalSplit = DiaryRules.defaultSplit; return }
        let goal = try? await useCases.suggest(s.context, member: s.memberId, SuggestionParams()).prefill?.goal
        goalSplit = goalSplitOf(goal)
    }

    /// The draft of "Alterar meta": the suggestion "Ajustar" opened it with, once, else the target in force.
    public func takeDraft() -> Targets? { defer { changes.draftTargets = nil }; return changes.draftTargets }

    /// "Adicionar alimento" of the day to day (RF-ALI-MACRO-013), while it is open; it stays open on a refusal.
    public private(set) var picker: FoodPickerModel?
    public func pickDailyFood() {
        guard let s = current else { return }
        clearError()
        picker = FoodPickerModel(context: s.context, exclude: nil, taken: [], useCases: useCases) { [weak self] food in
            guard let self else { return }
            guard let food else { clearError(); picker = nil; return }
            Task { await self.setDaily(food) }
        }
    }
    override func memberLeft() { picker = nil }
    func setDaily(_ food: FoodIngredient) async {
        guard let s = current, await run({ try await useCases.setDailyFood(s.context, member: s.memberId, food) }) else { return }
        picker = nil
        await changedHere()
    }
    public func removeDaily(_ item: DailyFood) async {
        guard let s = current, await run({ try await useCases.removeDailyFood(s.context, member: s.memberId, item.food) }) else { return }
        await changedHere()
    }

    /// CMD-DeleteMemberMacroTargets (RF-ALI-MACRO-005). Returns whether it was removed (the view shows the Snackbar).
    public func remove() async -> Bool {
        guard let s = current else { return false }
        guard await run({ try await useCases.deleteTargets(s.context, member: s.memberId) }) else { return false }
        await changedHere()
        return true
    }
}

/// Calcular meta (RF-ALI-MACRO-010, DEC-744): an adult's suggested target from the weight goal, the pace and the activity
/// level, over what the health area knows of the member. The account is the service's; "Usar esta meta" writes in the
/// health area only what it lacked (RN-ALI-MACRO-014, -015) and then the target with origin `suggested`.
@Observable @MainActor
public final class TargetsSuggestModel: FoodsCommandModel {
    public struct Ready: Equatable, Sendable {
        public let context: FoodsContext, memberId: String, prefill: SuggestionPrefill, goalTitle: String?
        public var dependent: Bool { context.members.first { $0.memberId == memberId }?.dependent == true }
    }
    public private(set) var state: Load<Ready> = .loading
    public private(set) var result: Suggestion?
    public private(set) var saved = false

    // The choices; nil = what the health area knows (prefill).
    public var goal: WeightGoal?
    public var pace: Double?
    public var level: ActivityLevel?
    public var resting: Bool?  // true = informed
    public var restingText = ""
    public var weightText = ""
    public var targetText = ""
    public var heightText = ""
    public var sex = ""
    public var birthDate = ""
    private var asked: SuggestionParams?
    private var closed = false
    private var pending: Task<Void, Never>?

    public func load() async {
        guard !closed else { return }
        do {
            let context = try await useCases.context()
            let member = try useCases.member(context, asked: changes.memberId)
            // Without the member chips, it closes when that member left the family (DIV-2148).
            if useCases.isGone(context, asked: changes.memberId) {
                closed = true
                state = .loading
                changes.memberLeft(own: member)
                return
            }
            if context.members.first(where: { $0.memberId == member })?.dependent == true {
                state = .ready(Ready(context: context, memberId: member, prefill: SuggestionPrefill(goal: nil, currentWeightKg: nil, targetWeightKg: nil,
                    hasWeightGoal: false, activityLevel: nil, restingKcal: nil), goalTitle: nil))
                return
            }
            guard let prefill = try await useCases.suggest(context, member: member, SuggestionParams()).prefill else { throw FoodsError(.network, "invalid-response") }
            let title = prefill.hasWeightGoal ? (try? await useCases.activeWeightGoalTitle(context, member: member)) ?? nil : nil
            state = .ready(Ready(context: context, memberId: member, prefill: prefill, goalTitle: title))
            await calculate()
        } catch {
            state = .failed(asFoodsError(error))
        }
    }

    public var g: WeightGoal { goal ?? state.value?.prefill.goal ?? .lose }
    public var lv: ActivityLevel { level ?? state.value?.prefill.activityLevel ?? .moderate }
    public var informed: Bool { resting ?? (state.value?.prefill.restingKcal != nil) }
    public var recommended: Double { NutritionNames.goals.first { $0.id == g.catalogId }?.recommendedPace ?? 0.5 }
    public var paceInUse: Double? { g == .maintain ? nil : (pace ?? recommended) }

    /// A number typed in a field, or nil when empty or out of `[min, max]` (the contract's limits).
    static func typed(_ text: String, _ min: Double, _ max: Double, integer: Bool = false, toStored: (Double) -> Double = { $0 }) -> Double? {
        // A whole number shown with its thousands separator ("1.750") is read back as 1750, not as 1,75.
        let t = integer ? withoutThousands(text) : text.trimmingCharacters(in: .whitespaces)
        guard !t.isEmpty, let raw = Double(t.replacingOccurrences(of: ",", with: ".")) else { return nil }
        let n = toStored(raw)
        return n >= min && n <= max && (!integer || n == n.rounded()) ? n : nil
    }

    /// Weights are typed in the unit of the preferences and kept in kg; the limits are the contract's, in kg.
    public var weightKg: Double? { state.value?.prefill.currentWeightKg ?? Self.typed(weightText, 20, 500, toStored: FoodWeight.stored) }
    public var targetKg: Double? {
        guard let p = state.value?.prefill else { return nil }
        return p.hasWeightGoal ? p.targetWeightKg : Self.typed(targetText, 20, 500, toStored: FoodWeight.stored)
    }
    public var restingKcal: Double? {
        guard informed else { return nil }
        return Self.typed(restingText, 500, 10000, integer: true) ?? (resting == nil ? state.value?.prefill.restingKcal : nil)
    }

    public var params: SuggestionParams {
        let p = state.value?.prefill
        var a = SuggestionParams(goal: g, activityLevel: lv, pacePercentPerWeek: paceInUse, restingKcal: restingKcal)
        if p?.currentWeightKg == nil { a.weightKg = weightKg }
        if p?.hasWeightGoal != true && g != .maintain { a.targetWeightKg = targetKg }
        a.heightCm = Self.typed(heightText, 50, 272)
        a.sex = sex.isEmpty ? nil : sex
        a.birthDate = birthDate.isEmpty ? nil : birthDate
        return a
    }

    /// The view calls it when `params` changes: the account again, 250 ms after the last change.
    public func paramsChanged() {
        guard state.value != nil, params != asked else { return }
        pending?.cancel()
        pending = Task { [weak self] in
            try? await Task.sleep(for: .milliseconds(250))
            guard !Task.isCancelled else { return }
            await self?.calculate()
        }
    }

    public func calculate() async {
        guard let s = state.value, !s.dependent else { return }
        let a = params
        asked = a
        if let r = try? await useCases.suggest(s.context, member: s.memberId, a), asked == a { result = r }
    }

    public var suggested: Targets? { result?.problem == nil ? result?.suggested : nil }

    /// "Usar esta meta": what the health area lacked, then the target; back to "Meta nutricional", which says so.
    public func use(defaultTitle: (Double) -> String) async {
        guard let s = state.value, let suggested else { return }
        let p = s.prefill
        var profile = SuggestionHealthWrites.Profile()
        let a = params
        profile.heightCm = a.heightCm; profile.sex = a.sex; profile.birthDate = a.birthDate
        if lv != p.activityLevel { profile.activityLevel = lv }
        if let r = restingKcal, r != p.restingKcal { profile.restingEnergyKcal = r }
        var writes = SuggestionHealthWrites()
        if !profile.isEmpty { writes.profile = profile }
        if !p.hasWeightGoal, g != .maintain, let t = targetKg, let w = weightKg {
            writes.weightGoal = (w, t, defaultTitle(t))
        } else if p.currentWeightKg == nil, let w = weightKg {
            writes.weightKg = w
        }
        if await run({ try await useCases.useSuggestion(s.context, member: s.memberId, writes: writes, targets: suggested, today: useCases.today().iso) }) {
            changes.changed(.targetsSaved)
            saved = true
        }
    }

    /// "Ajustar": "Alterar meta" with the suggestion in place of the target in force.
    public func adjust() { changes.draftTargets = suggested }
}

/// RF-ALI-RESTRICAO-001, -002, -003.
@MainActor
public final class RestrictionsModel: MemberDataModel<DietaryRestrictions> {
    /// `choosesMember`: false on the diet and the allergies, which have no member chips.
    public init(useCases: FoodsUseCases, changes: FoodsChanges, choosesMember: Bool = true) {
        super.init(useCases: useCases, changes: changes, choosesMember: choosesMember) { u, c, m in try await u.restrictions(c, member: m) }
    }

    public func save(diet: String?, restrictions: [String]) async {
        guard let s = current else { return }
        if await run({ try await useCases.setRestrictions(s.context, member: s.memberId, diet: diet, restrictions: restrictions) }) {
            markSaved(.restrictionsSaved)
        }
    }
}

// MARK: - Target form

/// % of each macro: the stored split in percent mode, else from the grams' calories.
func splitOf(_ t: Targets) -> PercentSplit {
    if t.percentMode, let p = t.percent { return p }
    let s = FoodRules.calorieSplit(Macros(0, t.proteinG ?? 0, t.carbsG ?? 0, t.fatG ?? 0))
    return PercentSplit(carbs: s.carbs, protein: s.protein, fat: s.fat)
}

func splitText(_ s: PercentSplit) -> String { "\(s.carbs)/\(s.protein)/\(s.fat)" }

/// A whole number as the field shows it, with the thousands separator of either language ("2.200" in Portuguese,
/// "2,200" in English), back to plain digits; any other text is returned as typed (review of PR 402).
func withoutThousands(_ text: String) -> String {
    let t = text.trimmingCharacters(in: .whitespaces)
    guard t.range(of: #"^\d{1,3}([.,]\d{3})+$"#, options: .regularExpression) != nil else { return t }
    return t.replacingOccurrences(of: ".", with: "").replacingOccurrences(of: ",", with: "")
}

/// Text of a whole number field ("" when empty).
func wholeText(_ v: Double?) -> String {
    guard let v else { return "" }
    return v == v.rounded(.down) ? String(Int(v)) : String(v)
}

/// The fields of "Alterar meta": grams, or calories and % (RN-ALI-MACRO-011), with the switch between them.
public struct TargetsForm: Equatable, Sendable {
    public var percentMode: Bool
    public var carbs: String, protein: String, fat: String
    public var kcal: String, pctCarbs: String, pctProtein: String, pctFat: String
    public var tried = false

    public init(_ current: Targets?) {
        let split = current.map(splitOf) ?? DiaryRules.defaultSplit
        percentMode = current?.percentMode == true
        carbs = wholeText(current?.carbsG); protein = wholeText(current?.proteinG); fat = wholeText(current?.fatG)
        kcal = DiaryFmt.kcal(current?.effectiveKcal ?? 2000)
        pctCarbs = String(split.carbs); pctProtein = String(split.protein); pctFat = String(split.fat)
    }

    /// nil when empty, NaN when not a whole number ≥ 0.
    static func whole(_ s: String) -> Double? {
        // "2.200" or "2,200": the field shows the calories with the language's thousands separator (prototype
        // MetaNutricional `percentual`).
        let t = withoutThousands(s)
        if t.isEmpty { return nil }
        guard let v = Double(t.replacingOccurrences(of: ",", with: ".")), v >= 0, v == v.rounded(.down) else { return .nan }
        return v
    }
    private static func z(_ v: Double?) -> Double { v.map { $0.isNaN ? 0 : $0 } ?? 0 }

    var c: Double? { Self.whole(carbs) }
    var p: Double? { Self.whole(protein) }
    var f: Double? { Self.whole(fat) }
    public var gramsOk: Bool {
        ![c, p, f].contains { $0?.isNaN == true } && Self.z(c) <= 1000 && Self.z(p) <= 500 && Self.z(f) <= 400
    }
    public var anyMacro: Bool { c != nil || p != nil || f != nil }
    public var gramsKcal: Double { 4 * Self.z(c) + 4 * Self.z(p) + 9 * Self.z(f) }

    var k: Double? { Self.whole(kcal) }
    public var split: PercentSplit { PercentSplit(carbs: Int(Self.z(Self.whole(pctCarbs))), protein: Int(Self.z(Self.whole(pctProtein))), fat: Int(Self.z(Self.whole(pctFat)))) }
    public var sum: Int { split.carbs + split.protein + split.fat }
    public var kcalOk: Bool { k.map { !$0.isNaN && $0 >= 800 && $0 <= 6000 } ?? false }
    public var fromPercent: (carbs: Int, protein: Int, fat: Int)? { kcalOk ? DiaryRules.gramsFromPercent(kcal: k!, split) : nil }

    /// Switching keeps the target: grams become calories and %, and back (RF-ALI-MACRO-009).
    public mutating func switchMode(toPercent: Bool) {
        guard toPercent != percentMode else { return }
        if toPercent, anyMacro, gramsOk, gramsKcal > 0 {
            let sp = FoodRules.calorieSplit(Macros(0, Self.z(p), Self.z(c), Self.z(f)))
            kcal = DiaryFmt.kcal(gramsKcal); pctCarbs = String(sp.carbs); pctProtein = String(sp.protein); pctFat = String(sp.fat)
        }
        if !toPercent, let g = fromPercent, sum == 100 {
            carbs = String(g.carbs); protein = String(g.protein); fat = String(g.fat)
        }
        percentMode = toPercent
        tried = false
    }

    public mutating func restoreSplit(_ d: PercentSplit = DiaryRules.defaultSplit) {
        pctCarbs = String(d.carbs); pctProtein = String(d.protein); pctFat = String(d.fat)
    }

    /// The command's input, or nil with `tried` set to show what is wrong.
    public mutating func input(goal: PercentSplit = DiaryRules.defaultSplit) -> TargetsInput? {
        tried = true
        if !percentMode {
            guard gramsOk, anyMacro else { return nil }
            return TargetsInput(percentMode: false, kcal: nil, proteinG: p, carbsG: c, fatG: f, origin: .manual)
        }
        guard kcalOk, sum == 100, let g = fromPercent else { return nil }
        return TargetsInput(percentMode: true, kcal: k, proteinG: Double(g.protein), carbsG: Double(g.carbs), fatG: Double(g.fat), percent: split,
                            origin: split == goal ? .defaultSplit : .manual)
    }
}

/// The split of a weight goal in catalogo-de-objetivos-nutricionais (perder peso 45/25/30); nil is "Manter peso".
func goalSplitOf(_ goal: WeightGoal?) -> PercentSplit {
    guard let goal, let s = NutritionNames.goals.first(where: { $0.id == goal.catalogId })?.split, s.count == 3 else { return DiaryRules.defaultSplit }
    return PercentSplit(carbs: s[0], protein: s[1], fat: s[2])
}
