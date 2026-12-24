package com.myfamilypal.feature.onboarding.domain

// What the module tour shows on this device (01-requisitos-funcionais/09-onboarding, ADR-0091 item 5). Pure rules: the
// pages, the destinations launched here and the record go in, the pages to show come out. The web and the iPhone follow
// the same table of cases (codigo/pacotes/web-onboarding/tests/casos-da-decisao.json).

data class NewsEntry(val revision: Int, val titleKey: String, val bodyKey: String)

/** A page of the artifact `apresentacoes.json`. `destination == null` is the welcome page, which is not a module. */
data class PageDefinition(
    val id: String,
    val destination: String?,
    val revision: Int,
    val scene: String,
    val nameKey: String?,
    val titleKey: String,
    val bodyKey: String,
    val news: List<NewsEntry>,
)

data class TourDefinition(val maxNewsPerPage: Int, val pages: List<PageDefinition>)

/** Highest revision seen of each module, and nothing else (RN-ONB-REGISTRO-001): one that is missing was not seen. */
typealias Seen = Map<String, Int>

sealed interface TourPage {
    val page: PageDefinition

    data class Welcome(override val page: PageDefinition) : TourPage
    data class Module(override val page: PageDefinition, val isNew: Boolean) : TourPage
    data class News(override val page: PageDefinition, val news: List<NewsEntry>) : TourPage
}

/**
 * The pages still to be seen on this device; empty: nothing opens. The record cannot tell a first tour left half way from
 * a module that arrived later, so both come back as new (DEC-1375).
 */
fun pendingPages(tour: TourDefinition, launched: Set<String>, seen: Seen): List<TourPage> {
    val started = seen.isNotEmpty()
    val pending = tour.pages.filter { it.destination in launched }.mapNotNull { page ->
        val revision = seen[page.id] ?: return@mapNotNull TourPage.Module(page, isNew = started)
        // RN-ONB-NOVIDADE-004: the most recent first, at most three; the ones that do not fit are recorded all the same.
        val news = page.news
            .filter { it.revision > revision && it.revision <= page.revision }
            .sortedByDescending { it.revision }
            .take(tour.maxNewsPerPage)
        if (news.isEmpty()) null else TourPage.News(page, news)
    }
    if (pending.isEmpty() || started) return pending
    return tour.pages.filter { it.destination == null }.map { TourPage.Welcome(it) } + pending
}

/** Joins two records and never lowers a revision (RN-ONB-REGISTRO-007); a module this version does not know stays. */
fun mergeSeen(current: Seen, change: Seen): Seen =
    current + change.mapValues { (id, revision) -> maxOf(revision, current[id] ?: 0) }

/** What to record when the person leaves [left]: those pages are seen, at their current revision (RN-ONB-REGISTRO-002). */
fun seenAfterLeaving(left: List<TourPage>): Seen =
    left.filter { it !is TourPage.Welcome }.associate { it.page.id to it.page.revision }
