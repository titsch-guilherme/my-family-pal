import Foundation
import MFPCommon
import Synchronization
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

// The example family of the prototypes (Guilherme, Marina and Lia) over the in-memory gateway, "now" on
// 12 December 2026 at 16:10 in São Paulo, as the Android `FoodsWorld`.

/// A clock the test moves, to go past midnight.
final class MovingFoodsClock: MFPClock {
    private let moment: Mutex<Date>
    init(_ now: Date) { moment = Mutex(now) }
    var now: Date { moment.withLock { $0 } }
    func go(to date: Date) { moment.withLock { $0 = date } }
}

@MainActor
final class FoodsWorld {
    let clock: MovingFoodsClock
    let gateway: FakeFoodsGateway
    let useCases: FoodsUseCases
    let changes = FoodsChanges()

    init(persona: FakePersona = .adult, now: Date = FakeFoodsGateway.now, edit: (@Sendable (inout FakeFoodsState) -> Void)? = nil) {
        T.portuguese = true
        var state = FakeFoodsState(persona: persona)
        edit?(&state)
        gateway = FakeFoodsGateway(state: state)
        clock = MovingFoodsClock(now)
        useCases = FoodsUseCases(gateway: gateway, clock: clock, timeZone: FakeFoodsGateway.timeZone)
    }

    func state() async -> FakeFoodsState { await gateway.state }

    func diary(member: String? = nil, date: DiaryDay? = nil) async -> DiaryModel {
        changes.memberId = member
        changes.date = date
        let m = DiaryModel(useCases: useCases, changes: changes)
        await m.load()
        return m
    }

    func add(member: String? = nil, date: DiaryDay? = nil, meal: Meal? = nil, recipe: String? = nil) async -> AddFoodModel {
        let m = AddFoodModel(useCases: useCases, changes: changes, memberId: member, date: date, meal: meal, recipeId: recipe)
        m.debounce = .zero
        m.lookupRetryDelay = .zero
        await m.load()
        return m
    }

    func list() async -> FoodsListModel {
        let m = FoodsListModel(useCases: useCases, changes: changes)
        m.debounce = .zero
        await m.load()
        return m
    }

    func detail(_ id: String) async -> FoodDetailModel {
        let m = FoodDetailModel(foodId: id, useCases: useCases, changes: changes)
        await m.load()
        return m
    }

    func form(_ id: String? = nil, barcode: String? = nil) async -> FoodFormModel {
        let m = FoodFormModel(foodId: id, barcode: barcode, useCases: useCases, changes: changes)
        await m.load()
        return m
    }

    func family(_ id: String) async -> FamilyFoodModel {
        let m = FamilyFoodModel(foodId: id, useCases: useCases, changes: changes)
        await m.load()
        return m
    }

    func targets(member: String? = nil) async -> TargetsModel {
        changes.memberId = member
        let m = TargetsModel(useCases: useCases, changes: changes)
        await m.load()
        return m
    }

    func suggest(member: String? = nil) async -> TargetsSuggestModel {
        changes.memberId = member
        let m = TargetsSuggestModel(useCases: useCases, changes: changes)
        await m.load()
        return m
    }

    func restrictions(member: String? = nil) async -> RestrictionsModel {
        changes.memberId = member
        let m = RestrictionsModel(useCases: useCases, changes: changes)
        await m.load()
        return m
    }
}

let today = DiaryDay(2026, 12, 12)

extension DiaryModel {
    var d: FoodDiary { day!.diary.value! }
}
