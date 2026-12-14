import SwiftUI
import Testing
@testable import MFPDesignSystem

/// Skeleton of the first load (RF-APP-DADOS-001 C02 to C04, RN-APP-DADOS-007; component
/// 05-design/design-system/componentes/3-aprovado/Skeleton): the wait before it shows and how it moves.
@Suite struct SkeletonTests {
    @Test("[RF-APP-DADOS-001] C02 Primeira vez no aparelho: a load longer than 300 ms shows the skeleton")
    func slowLoadShows() async {
        #expect(mfpSkeletonDelay == .milliseconds(300))
        #expect(await mfpSkeletonWait(.milliseconds(20)), "the load is still under way after the wait")
    }

    @Test("[RF-APP-DADOS-001] C03 Primeira vez com movimento reduzido: the shapes stand still, without the shine")
    func reducedMotionIsStill() {
        #expect(MfpSkeletonMotion.of(reduceMotion: true) == .still)
        #expect(MfpSkeletonMotion.of(reduceMotion: false) == .shine)
        #expect(MfpSkeletonMotion.still.identifier == "mfp-skeleton-still")
        #expect(MfpSkeletonMotion.shine.identifier == "mfp-skeleton-shine")
    }

    @Test("[RF-APP-DADOS-001] C04 Carga rápida não pisca: a load that ends within 300 ms never shows the skeleton")
    func fastLoadNeverShows() async {
        let wait = Task { await mfpSkeletonWait() }
        try? await Task.sleep(for: .milliseconds(30))
        wait.cancel() // the data arrived: the screen stops waiting
        #expect(await wait.value == false)
    }

    @Test("[RF-APP-DADOS-001] C02 the shapes have the sizes of mfp-components.css")
    func shapeSizes() {
        #expect(MfpSkeletonShape.circle.size.height == 40)
        #expect(MfpSkeletonShape.text.size.height == 12)
        #expect(MfpSkeletonShape.chip.size.fixed == 64)
        #expect(MfpSkeletonShape.block.size.radius == 12)
    }
}
