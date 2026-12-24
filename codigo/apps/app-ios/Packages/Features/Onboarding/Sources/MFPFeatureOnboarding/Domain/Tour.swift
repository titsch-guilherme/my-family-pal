// What the module tour shows on this device (01-requisitos-funcionais/09-onboarding, ADR-0091 item 5). Pure rules: the
// pages, the destinations launched here and the record go in, the pages to show come out. The web and Android follow the
// same table of cases (codigo/pacotes/web-onboarding/tests/casos-da-decisao.json).

public struct NewsEntry: Equatable, Sendable {
    public let revision: Int
    public let titleKey: String
    public let bodyKey: String
}

/// A page of the artifact `apresentacoes.json`. `destination == nil` is the welcome page, which is not a module.
public struct PageDefinition: Equatable, Sendable {
    public let id: String
    public let destination: String?
    public var revision: Int
    public let scene: String
    public let nameKey: String?
    public let titleKey: String
    public let bodyKey: String
    public var news: [NewsEntry]
}

public struct TourDefinition: Equatable, Sendable {
    public let maxNewsPerPage: Int
    public var pages: [PageDefinition]
}

/// Highest revision seen of each module, and nothing else (RN-ONB-REGISTRO-001): one that is missing was not seen.
public typealias Seen = [String: Int]

public enum TourPage: Equatable, Sendable {
    case welcome(PageDefinition)
    case module(PageDefinition, isNew: Bool)
    case news(PageDefinition, [NewsEntry])

    public var page: PageDefinition {
        switch self { case .welcome(let p), .module(let p, _), .news(let p, _): p }
    }
}

extension TourDefinition {
    /// The pages still to be seen on this device; empty: nothing opens. The record cannot tell a first tour left half way
    /// from a module that arrived later, so both come back as new (DEC-1375).
    public func pendingPages(launched: Set<String>, seen: Seen) -> [TourPage] {
        let started = !seen.isEmpty
        let pending = pages.compactMap { page -> TourPage? in
            guard let destination = page.destination, launched.contains(destination) else { return nil }
            guard let revision = seen[page.id] else { return .module(page, isNew: started) }
            // RN-ONB-NOVIDADE-004: the most recent first, at most three; the ones that do not fit are recorded all the same.
            let news = page.news.filter { $0.revision > revision && $0.revision <= page.revision }
                .sorted { $0.revision > $1.revision }.prefix(maxNewsPerPage)
            return news.isEmpty ? nil : .news(page, Array(news))
        }
        if pending.isEmpty || started { return pending }
        return pages.filter { $0.destination == nil }.map { .welcome($0) } + pending
    }
}

/// Joins two records and never lowers a revision (RN-ONB-REGISTRO-007); a module this version does not know stays.
public func mergeSeen(_ current: Seen, _ change: Seen) -> Seen { current.merging(change, uniquingKeysWith: max) }

/// What to record when the person leaves `left`: those pages are seen, at their current revision (RN-ONB-REGISTRO-002).
public func seenAfterLeaving(_ left: some Sequence<TourPage>) -> Seen {
    left.reduce(into: [:]) { seen, item in
        if case .welcome = item { return }
        seen[item.page.id] = item.page.revision
    }
}
