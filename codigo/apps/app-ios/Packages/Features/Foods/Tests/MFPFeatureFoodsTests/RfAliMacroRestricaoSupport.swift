import Foundation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

// Gherkin scenarios of the member's targets (RF-ALI-MACRO-001 to -005, -008, -009, -011) and restrictions
// (RF-ALI-RESTRICAO-001 to -003) on iOS: the form and the models the screens use, over the in-memory service.

func noTarget(_ s: inout FakeFoodsState) { s.targets["guilherme"] = FakeTargets(targets: nil, history: []) }

func stored(_ w: FoodsWorld, _ member: String = "guilherme") async -> Targets? { await w.state().targets[member]?.targets }

@MainActor func saveForm(_ m: TargetsModel, _ edit: (inout TargetsForm) -> Void) async -> TargetsForm {
    var f = TargetsForm(m.current?.data.targets)
    edit(&f)
    if let input = f.input() { await m.save(input) }
    return f
}

// MARK: - Restrictions

func clear(_ member: String) -> @Sendable (inout FakeFoodsState) -> Void {
    { $0.restrictions[member] = DietaryRestrictions(diet: nil, restrictions: [], excludedAllergens: []) }
}

func restrictions(_ w: FoodsWorld, _ member: String) async -> DietaryRestrictions? { await w.state().restrictions[member] }
