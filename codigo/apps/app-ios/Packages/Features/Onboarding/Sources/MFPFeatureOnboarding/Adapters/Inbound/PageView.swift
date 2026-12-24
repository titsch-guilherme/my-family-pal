import MFPDesignSystem

struct PageText: Equatable {
    let title: String
    let body: String
}

/// What a page of the tour shows, in the language of the app.
struct PageView: Equatable {
    let scene: MfpScene
    /// Module, or "Novidade em Alimentação"; nothing on the welcome page.
    var kicker: String?
    var isNew = false
    /// One entry: title and text of the page. Two or three: the news of a module, under a common title.
    let entries: [PageText]
    /// `false` for news and new modules: a tour made only of them ends with "Entendi".
    let firstTime: Bool
}

extension PageView {
    init(_ item: TourPage) {
        let page = item.page
        let scene = MfpScene(rawValue: page.scene) ?? .welcome
        let name = page.nameKey.map(TourTexts.text)
        let own = [PageText(title: TourTexts.text(page.titleKey), body: TourTexts.text(page.bodyKey))]
        switch item {
        case .welcome:
            self.init(scene: scene, entries: own, firstTime: true)
        case .module(_, let isNew):
            self.init(scene: scene, kicker: name, isNew: isNew, entries: own, firstTime: !isNew)
        case .news(_, let news):
            self.init(scene: scene, kicker: news.count > 1 ? T.onboardingManyNewsIn(name ?? "") : T.onboardingNewsIn(name ?? ""),
                      entries: news.map { PageText(title: TourTexts.text($0.titleKey), body: TourTexts.text($0.bodyKey)) }, firstTime: false)
        }
    }
}
