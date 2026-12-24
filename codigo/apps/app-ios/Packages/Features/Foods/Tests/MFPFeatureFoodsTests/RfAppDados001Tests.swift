import Foundation
@testable import MFPDesignSystem
import SwiftUI
import Testing
import ViewInspector
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

/// RF-APP-DADOS-001 in Alimentos and in the Diário (RN-APP-DADOS-007): the first load draws the skeleton of the screen's
/// own content. Mocked layer: the SwiftUI screens and the models over the in-memory service, read with ViewInspector, on
/// the Mac (DEC-291).
@MainActor @Suite(.serialized) struct RfAppDados001Tests {
    init() { T.portuguese = true }

    private func list(_ model: FoodsListModel) -> FoodsListView {
        FoodsListView(model: model, sectionNav: nil, snackbar: MfpSnackbarCenter(), onOpen: { _ in }, onCreate: {})
    }

    private func diary(_ model: DiaryModel) -> DiaryDayView {
        DiaryDayView(model: model, sectionNav: nil, snackbar: MfpSnackbarCenter(), navigator: nil, onNavigate: { _ in })
    }

    private func firstLoad(_ view: some View) throws -> MfpFirstLoad<FoodsSkeleton> {
        try view.inspect().find(MfpFirstLoad<FoodsSkeleton>.self).actualView()
    }

    @Test("[RF-APP-DADOS-001] C02 Primeira vez no aparelho: Alimentos mostra a busca e o esqueleto da lista")
    func listSkeleton() throws {
        let w = FoodsWorld()
        let screen = list(FoodsListModel(useCases: w.useCases, changes: w.changes))
        let first = try firstLoad(screen)
        #expect(first.loading)
        #expect(first.delay == mfpSkeletonDelay, "it waits 300 ms before it shows")
        #expect(first.skeleton.shape == .list)
        #expect(first.skeleton.label == "Carregando Alimentos…")
        _ = try screen.inspect().find(MfpSearchField.self)
    }

    @Test("[RF-APP-DADOS-001] C02 Primeira vez no aparelho: o esqueleto sai quando os alimentos chegam")
    func listLeaves() async throws {
        let model = await FoodsWorld().list()
        #expect(throws: (any Error).self) { try firstLoad(list(model)) }
    }

    @Test("[RF-APP-DADOS-001] C02 Primeira vez no aparelho: o que se digita durante a carga vale na primeira busca")
    func typedWhileLoading() async {
        let w = FoodsWorld()
        let model = FoodsListModel(useCases: w.useCases, changes: w.changes)
        model.setText("banana")
        #expect(model.shownText == "banana")
        await model.load()
        #expect(model.shownText == "banana")
        let names = model.current?.results.value?.items.map(\.name) ?? []
        #expect(names.contains { $0.hasPrefix("Banana") })
        #expect(!names.contains("Pão italiano"))
    }

    @Test("[RF-APP-DADOS-001] C02 Primeira vez no aparelho: o Diário e o detalhe do alimento têm o esqueleto deles")
    func diaryAndDetail() throws {
        let w = FoodsWorld()
        let day = try firstLoad(diary(DiaryModel(useCases: w.useCases, changes: w.changes)))
        #expect(day.skeleton.shape == .day)
        #expect(day.skeleton.label == "Carregando Diário…")
        let food = FoodDetailModel(foodId: "pao-italiano", useCases: w.useCases, changes: w.changes)
        #expect(try firstLoad(FoodDetailView(model: food, snackbar: MfpSnackbarCenter(), onBack: {}, onNavigate: { _ in })).skeleton.shape == .item)
    }

    @Test("[RF-APP-DADOS-001] C02 Primeira vez no aparelho: o esqueleto sai quando o dia chega")
    func diaryLeaves() async throws {
        let model = await FoodsWorld().diary()
        #expect(!model.loadingDay)
        #expect(throws: (any Error).self) { try firstLoad(diary(model)) }
    }

    @Test("[RF-APP-DADOS-001] C02 Primeira vez no aparelho: um só rótulo do VoiceOver para o esqueleto")
    func oneLabel() throws {
        let node = try FoodsSkeleton(shape: .day, label: "Carregando Diário…").inspect().find(viewWithAccessibilityLabel: "Carregando Diário…")
        #expect(try node.accessibilityIdentifier() == "mfp-skeleton-shine")
    }
}
