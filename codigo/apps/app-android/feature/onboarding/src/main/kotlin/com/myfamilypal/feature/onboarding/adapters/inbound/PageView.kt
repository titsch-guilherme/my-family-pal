package com.myfamilypal.feature.onboarding.adapters.inbound

import androidx.compose.runtime.Composable
import androidx.compose.ui.res.stringResource
import com.myfamilypal.core.designsystem.components.MfpScene
import com.myfamilypal.feature.onboarding.R
import com.myfamilypal.feature.onboarding.domain.TourPage

data class PageText(val title: String, val body: String)

/** What a page of the tour shows, in the language of the app. */
data class PageView(
    val scene: MfpScene,
    /** Module, or "Novidade em Alimentação"; nothing on the welcome page. */
    val kicker: String? = null,
    val isNew: Boolean = false,
    /** One entry: title and text of the page. Two or three: the news of a module, under a common title. */
    val entries: List<PageText>,
    /** `false` for news and new modules: a tour made only of them ends with "Entendi". */
    val firstTime: Boolean,
)

@Composable
private fun text(key: String): String = stringResource(TOUR_TEXTS.getValue(key))

@Composable
internal fun pageView(item: TourPage): PageView {
    val page = item.page
    val scene = MfpScene.of(page.scene)
    val name = page.nameKey?.let { text(it) }
    val own = listOf(PageText(text(page.titleKey), text(page.bodyKey)))
    return when (item) {
        is TourPage.Welcome -> PageView(scene, entries = own, firstTime = true)
        is TourPage.Module -> PageView(scene, name, item.isNew, own, firstTime = !item.isNew)
        is TourPage.News -> PageView(
            scene,
            stringResource(if (item.news.size > 1) R.string.onboarding_many_news_in else R.string.onboarding_news_in, name.orEmpty()),
            entries = item.news.map { PageText(text(it.titleKey), text(it.bodyKey)) },
            firstTime = false,
        )
    }
}
