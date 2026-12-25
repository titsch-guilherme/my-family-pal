import Foundation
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

    /// "você" for the user, else the member's name (history and "Última alteração").
    public func who(_ id: String, you: String) -> String { id == context.memberId ? you : context.memberNames[id] ?? id }
}

/// Loads one member's data and reloads it when another screen changes it.
@Observable @MainActor
public class MemberDataModel<Value: Equatable & Sendable>: FoodsCommandModel {
    public private(set) var state: Load<MemberData<Value>> = .loading
    /// Set once a save is done: the view goes back, and the screen under it says what was saved.
    public private(set) var saved = false
    private var seenVersion: Int
    private let fetch: @MainActor (FoodsUseCases, FoodsContext, String) async throws -> Value

    init(useCases: FoodsUseCases, changes: FoodsChanges, fetch: @escaping @MainActor (FoodsUseCases, FoodsContext, String) async throws -> Value) {
        self.fetch = fetch
        seenVersion = changes.version
        super.init(useCases: useCases, changes: changes)
    }

    public var current: MemberData<Value>? { state.value }

    /// Loads the diary's member (or the user); a later call only reloads after a change.
    public func load() async {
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
        do {
            let context = try await useCases.context()
            let member = useCases.member(context, asked: changes.memberId)
            state = .ready(MemberData(context: context, memberId: member, data: try await fetch(useCases, context, member)))
        } catch {
            if !quiet || state.value == nil { state = .failed(asFoodsError(error)) }
        }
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

/// RF-ALI-MACRO-001 to -005, -008, -009, -011.
@MainActor
public final class TargetsModel: MemberDataModel<MemberTargets> {
    public init(useCases: FoodsUseCases, changes: FoodsChanges) {
        super.init(useCases: useCases, changes: changes) { u, c, m in try await u.targets(c, member: m, history: true) }
    }

    /// CMD-SetMemberMacroTargets; back to the target, which says it was saved.
    public func save(_ input: TargetsInput) async {
        guard let s = current else { return }
        if await run({ try await useCases.setTargets(s.context, member: s.memberId, input) }) { markSaved(.targetsSaved) }
    }

    /// CMD-DeleteMemberMacroTargets (RF-ALI-MACRO-005). Returns whether it was removed (the view shows the Snackbar).
    public func remove() async -> Bool {
        guard let s = current else { return false }
        guard await run({ try await useCases.deleteTargets(s.context, member: s.memberId) }) else { return false }
        await changedHere()
        return true
    }
}

/// RF-ALI-RESTRICAO-001, -002, -003.
@MainActor
public final class RestrictionsModel: MemberDataModel<DietaryRestrictions> {
    public init(useCases: FoodsUseCases, changes: FoodsChanges) {
        super.init(useCases: useCases, changes: changes) { u, c, m in try await u.restrictions(c, member: m) }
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
        kcal = wholeText(current?.effectiveKcal ?? 2000)
        pctCarbs = String(split.carbs); pctProtein = String(split.protein); pctFat = String(split.fat)
    }

    /// nil when empty, NaN when not a whole number ≥ 0.
    static func whole(_ s: String) -> Double? {
        let t = s.trimmingCharacters(in: .whitespaces)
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
            kcal = wholeText(gramsKcal); pctCarbs = String(sp.carbs); pctProtein = String(sp.protein); pctFat = String(sp.fat)
        }
        if !toPercent, let g = fromPercent, sum == 100 {
            carbs = String(g.carbs); protein = String(g.protein); fat = String(g.fat)
        }
        percentMode = toPercent
        tried = false
    }

    public mutating func restoreSplit() {
        let d = DiaryRules.defaultSplit
        pctCarbs = String(d.carbs); pctProtein = String(d.protein); pctFat = String(d.fat)
    }

    /// The command's input, or nil with `tried` set to show what is wrong.
    public mutating func input() -> TargetsInput? {
        tried = true
        if !percentMode {
            guard gramsOk, anyMacro else { return nil }
            return TargetsInput(percentMode: false, kcal: nil, proteinG: p, carbsG: c, fatG: f, origin: .manual)
        }
        guard kcalOk, sum == 100, let g = fromPercent else { return nil }
        return TargetsInput(percentMode: true, kcal: k, proteinG: Double(g.protein), carbsG: Double(g.carbs), fatG: Double(g.fat), percent: split,
                            origin: split == DiaryRules.defaultSplit ? .defaultSplit : .manual)
    }
}
