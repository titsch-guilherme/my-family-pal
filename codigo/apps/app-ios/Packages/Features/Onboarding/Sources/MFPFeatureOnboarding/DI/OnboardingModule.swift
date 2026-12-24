import SwiftUI

/// Composition of the module tour, the same in every variant. The model lives as long as the app is open: the tour opens
/// once and keeps its page when the device turns (RF-ONB-REGISTRO-003 C03).
@MainActor public final class OnboardingModule {
    public let model: OnboardingModel

    public init(store: any SeenStore = FileSeenStore()) { model = OnboardingModel(tour: .packaged, store: store) }

    /// The tour, drawn by the app over the Home while `model.opening` is `.open`.
    public func makeTourView() -> some View { OnboardingTourView(model: model) }
}
