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

    @Test("[RF-APP-DADOS-001] C01 Abrir com o que está guardado: a lista fica na tela enquanto o que mudou é lido de novo")
    func reloadKeepsList() async throws {
        let w = FoodsWorld()
        let model = await w.list()
        let before = try #require(model.current?.results.value)
        await w.gateway.setSearchHangs(true)
        w.changes.changed()
        let load = Task { await model.load() }
        while await !w.gateway.searchWaiting { await Task.yield() }
        #expect(model.current?.results.value == before)
        #expect(throws: (any Error).self) { try firstLoad(list(model)) }
        // Left before the answer: the next time it appears, it reads again; a read that fails keeps the list too.
        load.cancel()
        await load.value
        await w.gateway.setSearchHangs(false)
        await w.gateway.fail(with: FoodsError(.network))
        await model.load()
        #expect(model.current?.results.value == before)
        await w.gateway.fail(with: nil)
        await w.gateway.update { $0.family.removeAll() }
        // The change was not read yet: opening the screen again reads it, with no new change.
        await model.load()
        #expect(model.current?.results.value?.family.isEmpty == true)
    }

    @Test("[RF-APP-DADOS-001] C02 Primeira vez no aparelho: sair durante a primeira busca não deixa o esqueleto para sempre")
    func leftWhileLoading() async {
        let w = FoodsWorld()
        await w.gateway.setSearchHangs(true)
        let model = FoodsListModel(useCases: w.useCases, changes: w.changes)
        let load = Task { await model.load() }
        while await !w.gateway.searchWaiting { await Task.yield() }
        load.cancel()
        await load.value
        #expect(model.current?.results == .loading)
        await w.gateway.setSearchHangs(false)
        await model.load()
        #expect(model.current?.results.value?.items.isEmpty == false)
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
