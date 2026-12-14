import Foundation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

// Gherkin scenarios of the diary (RF-ALI-DIARIO-001, -002, -006, -008, -010 to -016) on iOS, with the prototypes'
// family in the in-memory service. What the screen shows comes from the model and the formatting the views use.

func summary(_ d: FoodDiary) -> DiaryFmt.SummaryNumbers { DiaryFmt.summaryNumbers(d.targets, d.totals) }
