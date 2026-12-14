import Foundation
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

@MainActor @Suite struct RfAliAlimento008Tests {
    @Test("[RF-ALI-ALIMENTO-008] C01 Código desconhecido") func rfAliAlimento008C01() async throws {
        let w = FoodsWorld()
        let m = await w.add(meal: .dinner)
        m.typeCode()
        m.setCode(unknownCode)
        await m.searchTyped()
        #expect(m.current?.scan == .notFound(code: unknownCode, canCreate: true))
        let form = await w.form(barcode: unknownCode)
        #expect(form.content?.form.barcode == unknownCode)
    }
}
