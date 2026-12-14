import Foundation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

// Gherkin scenarios of the food catalog (RF-ALI-ALIMENTO-001 to -016; RF-ALI-RESTRICAO-006) and of the barcode reader of
// "Adicionar alimento" (RF-ALI-DIARIO-004) on iOS, over the in-memory service.

let yogurtCode = "7891234567895"

let unknownCode = "7891000100103"

@MainActor func settle(_ m: FoodsListModel) async { await m.searchTask?.value }

@MainActor func items(_ m: FoodsListModel) -> FoodsListModel.Results? { m.current?.results.value }

func family(_ w: FoodsWorld, _ id: String) async -> FakeFood? { await w.state().family.first { $0.foodId == id } }
