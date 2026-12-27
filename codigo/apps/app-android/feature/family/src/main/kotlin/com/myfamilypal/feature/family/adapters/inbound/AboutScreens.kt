package com.myfamilypal.feature.family.adapters.inbound

import androidx.browser.customtabs.CustomTabsIntent
import androidx.compose.ui.layout.layout
import androidx.compose.material3.LocalMinimumInteractiveComponentSize
import androidx.compose.runtime.CompositionLocalProvider
import android.content.ActivityNotFoundException
import android.content.Intent
import android.net.Uri
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.myfamilypal.core.config.LegalPage
import com.myfamilypal.core.designsystem.components.MfpAccordion
import com.myfamilypal.core.designsystem.components.MfpAccordionItem
import com.myfamilypal.core.designsystem.components.MfpBrandSymbol
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpButtonSize
import com.myfamilypal.core.designsystem.components.MfpButtonStyle
import com.myfamilypal.core.designsystem.components.MfpCard
import com.myfamilypal.core.designsystem.components.MfpDividedList
import com.myfamilypal.core.designsystem.components.MfpEmptyState
import com.myfamilypal.core.designsystem.components.MfpGlyphs
import com.myfamilypal.core.designsystem.components.MfpListItem
import com.myfamilypal.core.designsystem.components.MfpListItemIcon
import com.myfamilypal.core.designsystem.components.MfpProgressBar
import com.myfamilypal.core.designsystem.components.MfpTone
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalAvailableDestinations
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpDestination
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.feature.family.R
import com.myfamilypal.feature.family.domain.AboutRules
import com.myfamilypal.feature.family.domain.DataSource
import com.myfamilypal.feature.family.domain.FaqTopic
import com.myfamilypal.feature.family.domain.LicenseEntry
import java.time.Instant
import java.time.ZoneId
import java.time.format.DateTimeFormatter
import java.util.Locale

// About the app (prototype identidade-e-familia/SobreApp; RF-IDF-SOBRE-001 to -006). Internal screens of Family:
// no TabBar on the phone (RF-APP-NAV-005, DEC-215); from 840 dp the hub is the detail of the family list-detail.

/** "Sobre o app" at the end of the Family list, for everyone who sees it (RF-IDF-SOBRE-001). */
@Composable
internal fun AboutEntry(selected: Boolean = false) {
    val navigator = LocalMfpNavigator.current
    MfpListItem(
        title = stringResource(R.string.about_entry),
        meta = stringResource(R.string.about_entry_meta),
        leading = { MfpListItemIcon(MfpGlyphs.Info) },
        chevron = true,
        selected = selected,
        onClick = { navigator.navigate(MfpRoute.FamilyAbout) },
    )
}

/** Accepted date in the language's short numeric form: 08/12/2026 in pt-BR, 12/08/2026 in en-US. */
internal fun formatAcceptedDate(iso: String, locale: Locale = Locale.getDefault(), zone: ZoneId = ZoneId.systemDefault()): String =
    runCatching {
        val pattern = if (locale.language == "pt") "dd/MM/yyyy" else "MM/dd/yyyy"
        DateTimeFormatter.ofPattern(pattern, locale).format(Instant.parse(iso).atZone(zone))
    }.getOrDefault("")

/**
 * Opens a page without leaving the app, only with a connection (RF-APP-DADOS-004): a web page goes to the system
 * browser as a tab inside the app (Custom Tab), and closing it comes back to this screen (RF-IDF-SOBRE-003 C02); an
 * e-mail address goes to the e-mail app.
 */
@Composable
private fun rememberExternalOpener(vm: AboutViewModel): (String) -> Unit {
    val context = LocalContext.current
    return remember(vm, context) {
        { url ->
            if (vm.canOpenExternal()) {
                try {
                    val uri = Uri.parse(url)
                    if (uri.scheme == "http" || uri.scheme == "https") {
                        CustomTabsIntent.Builder().setShowTitle(true).build().launchUrl(context, uri)
                    } else {
                        context.startActivity(Intent(Intent.ACTION_VIEW, uri).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
                    }
                } catch (_: ActivityNotFoundException) {
                    // No browser or e-mail app: nothing to open.
                }
            }
        }
    }
}

/** Frame shared by the About screens: back to the previous one, the family list beside from 840 dp. */
@Composable
private fun AboutFrame(vm: AboutViewModel, title: String, snackbar: SnackbarHostState, content: @Composable ColumnScope.() -> Unit) {
    val family by vm.family.collectAsStateWithLifecycle()
    CollectEffects(vm.effect, snackbar)
    val wide = familyListDetail() && family != null
    FamilyFrame(
        title = title,
        snackbar = snackbar,
        back = true,
        gap = 20.dp,
        maxWidth = 560.dp,
        snackbarBottom = 24.dp,
        side = if (wide) ({ FamilyListPane(family!!, selected = null, aboutSelected = true) }) else null,
        content = content,
    )
}

@Composable
private fun SectionTitle(text: String, modifier: Modifier = Modifier) {
    Text(
        text.uppercase(Locale.getDefault()),
        modifier.padding(bottom = 8.dp).semantics { heading() },
        style = MaterialTheme.typography.labelSmall.copy(letterSpacing = 0.6.sp),
        color = MfpTheme.colors.textSecondary,
    )
}

/** Hub: name, version and build, and the four items (RF-IDF-SOBRE-002, -003). */
@Composable
fun AboutRoute(vm: AboutViewModel = hiltViewModel()) {
    val snackbar = remember { SnackbarHostState() }
    val navigator = LocalMfpNavigator.current
    val accepted by vm.accepted.collectAsStateWithLifecycle()
    val open = rememberExternalOpener(vm)
    val termsMeta = accepted?.let { stringResource(R.string.about_legal_accepted, it.versions.terms, formatAcceptedDate(it.acceptedAt)) }
    val privacyMeta = accepted?.let { stringResource(R.string.about_legal_accepted, it.versions.privacy, formatAcceptedDate(it.acceptedAt)) }
    val opensInBrowser = stringResource(R.string.about_opens_in_browser)
    AboutFrame(vm, stringResource(R.string.about_title), snackbar) {
        Row(horizontalArrangement = Arrangement.spacedBy(12.dp), verticalAlignment = Alignment.CenterVertically) {
            MfpBrandSymbol(size = 48.dp)
            Column {
                Text(stringResource(R.string.brand), style = MaterialTheme.typography.titleMedium)
                Text(
                    stringResource(R.string.about_version, vm.version, vm.buildNumber),
                    style = MaterialTheme.typography.bodyMedium,
                    color = MfpTheme.colors.textSecondary,
                )
            }
        }
        MfpDividedList(
            items = listOf(
                {
                    MfpListItem(
                        title = stringResource(R.string.about_faq),
                        meta = stringResource(R.string.about_faq_meta),
                        leading = { MfpListItemIcon(MfpGlyphs.Help) },
                        chevron = true,
                        divided = true,
                        onClick = { navigator.navigate(MfpRoute.FamilyAboutFaq) },
                    )
                },
                {
                    MfpListItem(
                        title = stringResource(R.string.terms_terms),
                        meta = termsMeta,
                        leading = { MfpListItemIcon(MfpGlyphs.Doc) },
                        trailing = { Icon(MfpGlyphs.External, contentDescription = opensInBrowser, tint = MfpTheme.colors.textSecondary) },
                        divided = true,
                        onClick = { open(vm.legalUrl(LegalPage.Terms)) },
                    )
                },
                {
                    MfpListItem(
                        title = stringResource(R.string.terms_policy),
                        meta = privacyMeta,
                        leading = { MfpListItemIcon(MfpGlyphs.Doc) },
                        trailing = { Icon(MfpGlyphs.External, contentDescription = opensInBrowser, tint = MfpTheme.colors.textSecondary) },
                        divided = true,
                        onClick = { open(vm.legalUrl(LegalPage.Privacy)) },
                    )
                },
                {
                    MfpListItem(
                        title = stringResource(R.string.about_licenses),
                        meta = stringResource(R.string.about_licenses_meta),
                        leading = { MfpListItemIcon(MfpGlyphs.ShieldCheck) },
                        chevron = true,
                        divided = true,
                        onClick = { navigator.navigate(MfpRoute.FamilyAboutLicenses) },
                    )
                },
            ),
        )
    }
}

private val FAQ_TEXTS: Map<FaqTopic, Pair<List<Int>, List<Int>>> = mapOf(
    FaqTopic.Family to (listOf(R.string.about_faq_family_questions_item1, R.string.about_faq_family_questions_item2, R.string.about_faq_family_questions_item3) to
        listOf(R.string.about_faq_family_answers_item1, R.string.about_faq_family_answers_item2, R.string.about_faq_family_answers_item3)),
    FaqTopic.Food to (listOf(R.string.about_faq_food_questions_item1, R.string.about_faq_food_questions_item2, R.string.about_faq_food_questions_item3) to
        listOf(R.string.about_faq_food_answers_item1, R.string.about_faq_food_answers_item2, R.string.about_faq_food_answers_item3)),
    FaqTopic.Health to (listOf(R.string.about_faq_health_questions_item1, R.string.about_faq_health_questions_item2) to
        listOf(R.string.about_faq_health_answers_item1, R.string.about_faq_health_answers_item2)),
    FaqTopic.Assistant to (listOf(R.string.about_faq_assistant_questions_item1, R.string.about_faq_assistant_questions_item2) to
        listOf(R.string.about_faq_assistant_answers_item1, R.string.about_faq_assistant_answers_item2)),
    FaqTopic.Account to (listOf(R.string.about_faq_account_questions_item1, R.string.about_faq_account_questions_item2) to
        listOf(R.string.about_faq_account_answers_with_password_item1, R.string.about_faq_account_answers_with_password_item2)),
)

private val TOPIC_NAMES = mapOf(
    FaqTopic.Family to R.string.about_faq_topics_item1,
    FaqTopic.Food to R.string.about_faq_topics_item2,
    FaqTopic.Health to R.string.about_faq_topics_item3,
    FaqTopic.Assistant to R.string.about_faq_topics_item4,
    FaqTopic.Account to R.string.about_faq_topics_item5,
)

/** Questions grouped by topic, all closed; several answers may stay open (RF-IDF-SOBRE-006). Bundled: opens offline. */
@Composable
fun AboutFaqRoute(vm: AboutViewModel = hiltViewModel()) {
    val snackbar = remember { SnackbarHostState() }
    val navigator = LocalMfpNavigator.current
    val available = LocalAvailableDestinations.current
    val open = rememberExternalOpener(vm)
    var expanded by rememberSaveable { mutableStateOf(setOf<String>()) }
    val topics = AboutRules.visibleTopics(available.destinations.map { it.name }.toSet())
    AboutFrame(vm, stringResource(R.string.about_faq), snackbar) {
        topics.forEach { topic ->
            val (questions, answers) = FAQ_TEXTS.getValue(topic)
            Column {
                SectionTitle(stringResource(TOPIC_NAMES.getValue(topic)))
                MfpAccordion(
                    items = questions.indices.map { i -> MfpAccordionItem("${topic.name}-$i", stringResource(questions[i]), stringResource(answers[i])) },
                    expanded = expanded,
                    onToggle = { key -> expanded = if (key in expanded) expanded - key else expanded + key },
                )
            }
        }
        Column(Modifier.padding(top = 8.dp), verticalArrangement = Arrangement.spacedBy(8.dp), horizontalAlignment = Alignment.Start) {
            Text(stringResource(R.string.about_faq_more), style = MaterialTheme.typography.titleMedium)
            if (MfpDestination.Assistant in available.destinations) {
                MfpButton(stringResource(R.string.about_faq_ask_assistant), onClick = { navigator.navigate(MfpRoute.Assistant) }, style = MfpButtonStyle.Secondary)
            }
            MfpButton(stringResource(R.string.about_faq_contact), onClick = { open("mailto:${AboutRules.SUPPORT_EMAIL}") }, style = MfpButtonStyle.Text)
        }
    }
}

/** Data and content first, then the open source libraries of this build (RF-IDF-SOBRE-004, -005). */
@Composable
fun AboutLicensesRoute(vm: AboutViewModel = hiltViewModel()) {
    val snackbar = remember { SnackbarHostState() }
    val navigator = LocalMfpNavigator.current
    val licenses by vm.licenses.collectAsStateWithLifecycle()
    val open = rememberExternalOpener(vm)
    AboutFrame(vm, stringResource(R.string.about_licenses), snackbar) {
        Column {
            SectionTitle(stringResource(R.string.about_data_section))
            Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                DataSource.entries.forEach { source ->
                    val (name, body) = when (source) {
                        DataSource.OpenFoodFacts -> R.string.about_off_name to R.string.about_off_body
                        DataSource.Usda -> R.string.about_usda_name to R.string.about_usda_body
                    }
                    MfpCard(Modifier.fillMaxWidth()) {
                        Text(stringResource(name), style = MaterialTheme.typography.titleMedium)
                        Text(stringResource(body), Modifier.padding(top = 2.dp), style = MaterialTheme.typography.bodyMedium, color = MfpTheme.colors.textSecondary)
                        if (source.openCopy != null) {
                            Text(stringResource(R.string.about_off_open_copy_body), Modifier.padding(top = 2.dp), style = MaterialTheme.typography.bodyMedium, color = MfpTheme.colors.textSecondary)
                        }
                        // The Small button already keeps a 48 dp touch target around its 40 dp pill; without this the
                        // Material minimum adds another 8 dp and the card grows past the prototype's (.sobre-links).
                        CompositionLocalProvider(LocalMinimumInteractiveComponentSize provides 0.dp) {
                            // The 4 dp of touch area under the pill overlaps the card padding, as the ::before of
                            // mfp-button--sm does: the card ends 16 dp under the pill.
                            FlowRow(
                                Modifier.layout { m, c ->
                                    val p = m.measure(c)
                                    layout(p.width, p.height - 4.dp.roundToPx()) { p.place(0, 0) }
                                },
                                horizontalArrangement = Arrangement.spacedBy(8.dp),
                            ) {
                                MfpButton(stringResource(R.string.about_source_link), onClick = { open(source.source) }, style = MfpButtonStyle.Text, size = MfpButtonSize.Small)
                                MfpButton(stringResource(R.string.about_license_link), onClick = { open(source.license) }, style = MfpButtonStyle.Text, size = MfpButtonSize.Small)
                                source.openCopy?.let { copy ->
                                    MfpButton(stringResource(R.string.about_open_data_link), onClick = { open(copy) }, style = MfpButtonStyle.Text, size = MfpButtonSize.Small)
                                }
                            }
                        }
                    }
                }
            }
        }
        Column {
            SectionTitle(stringResource(R.string.about_libraries_section))
            Text(
                stringResource(R.string.about_libraries_lead),
                Modifier.padding(bottom = 12.dp),
                style = MaterialTheme.typography.bodyMedium,
                color = MfpTheme.colors.textSecondary,
            )
            when (val s = licenses) {
                Load.Loading -> MfpProgressBar(stringResource(R.string.common_loading))
                is Load.Failed -> MfpEmptyState(
                    title = stringResource(R.string.common_network),
                    tone = MfpTone.Danger,
                    actions = { MfpButton(stringResource(R.string.common_retry), onClick = vm::loadLicenses) },
                )
                is Load.Ready -> MfpDividedList(
                    items = s.value.map { entry ->
                        {
                            MfpListItem(
                                title = entry.name,
                                meta = stringResource(R.string.about_library_meta, entry.version, entry.spdx),
                                chevron = true,
                                divided = true,
                                onClick = { navigator.navigate(MfpRoute.FamilyAboutLicense(entry.id)) },
                            )
                        }
                    },
                )
            }
        }
    }
}

/** Full license text of one component, with its copyright notice (RF-IDF-SOBRE-004 C03). */
@Composable
fun AboutLicenseRoute(licenseId: String, vm: AboutViewModel = hiltViewModel()) {
    val snackbar = remember { SnackbarHostState() }
    val licenses by vm.licenses.collectAsStateWithLifecycle()
    AboutFrame(vm, stringResource(R.string.about_license_title), snackbar) {
        when (val s = licenses) {
            Load.Loading -> MfpProgressBar(stringResource(R.string.common_loading))
            is Load.Failed -> MfpEmptyState(title = stringResource(R.string.common_network), tone = MfpTone.Danger)
            is Load.Ready -> {
                val entry: LicenseEntry? = s.value.firstOrNull { it.id == licenseId }
                if (entry == null) {
                    MfpEmptyState(title = stringResource(R.string.common_network), tone = MfpTone.Danger)
                } else {
                    Column {
                        Text(entry.name, style = MaterialTheme.typography.titleMedium)
                        Text(stringResource(R.string.about_library_meta, entry.version, entry.spdx), style = MaterialTheme.typography.bodyMedium, color = MfpTheme.colors.textSecondary)
                    }
                    Text(entry.text, style = MaterialTheme.typography.bodyMedium.copy(lineHeight = 22.4.sp), color = MfpTheme.colors.textSecondary)
                }
            }
        }
    }
}
