import Observation
import SwiftUI

/// The pages are fixed when the tour opens: recording one while the person advances does not take it out from under them.
@MainActor @Observable public final class OnboardingModel {
    public private(set) var opening = Opening.waiting
    private(set) var pages: [TourPage] = []
    private(set) var index = 0

    @ObservationIgnored private let tour: TourDefinition
    @ObservationIgnored private let store: any SeenStore
    /// The last write, for whoever needs to wait for it.
    @ObservationIgnored private(set) var recording: Task<Void, Never>?

    init(tour: TourDefinition, store: any SeenStore) { self.tour = tour; self.store = store }

    /// The Home changed: decides whether the tour opens now. `launched`: ids of the navigation destinations.
    public func onSituation(_ situation: OpeningSituation, launched: Set<String>) async {
        guard opening == .waiting else { return }
        let pending = tour.pendingPages(launched: launched, seen: await store.read())
        // The Home may have gone while the record was read, or another call may have decided.
        guard !Task.isCancelled, opening == .waiting else { return }
        pages = pending
        opening = nextOpening(opening, situation, hasPages: !pending.isEmpty)
    }

    func next() {
        guard index < pages.count - 1 else { return }
        record(pages[index...index])
        index += 1
    }

    /// Going back does not undo what was recorded.
    func back() { index = max(0, index - 1) }

    /// "Pular" and the button of the last page: the pages left are seen too (RN-ONB-REGISTRO-002).
    func close() {
        guard opening == .open else { return }
        record(pages[index...])
        opening = .done
    }

    private func record(_ left: ArraySlice<TourPage>) {
        let seen = seenAfterLeaving(left)
        recording = Task { [store, recording] in
            await recording?.value
            await store.record(seen)
        }
    }
}

struct OnboardingTourView: View {
    let model: OnboardingModel

    var body: some View {
        ModuleTour(pages: model.pages.map(PageView.init), index: model.index, onNext: model.next, onBack: model.back, onClose: model.close)
    }
}
