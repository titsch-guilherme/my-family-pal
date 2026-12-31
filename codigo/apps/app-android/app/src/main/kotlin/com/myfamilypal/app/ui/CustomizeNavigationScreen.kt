package com.myfamilypal.app.ui

import androidx.compose.foundation.gestures.detectVerticalDragGestures
import com.myfamilypal.core.designsystem.components.MfpCheckbox
import com.myfamilypal.core.navigation.HomeShortcuts
import com.myfamilypal.core.navigation.MemberPreferencesStore
import com.myfamilypal.core.navigation.PreferencesState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.MutableState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.CustomAccessibilityAction
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.customActions
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.myfamilypal.app.R
import com.myfamilypal.core.designsystem.components.MfpActionDock
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpButtonStyle
import com.myfamilypal.core.designsystem.components.MfpDialog
import com.myfamilypal.core.designsystem.components.MfpIconButton
import com.myfamilypal.core.designsystem.components.MfpGlyphs
import com.myfamilypal.core.designsystem.components.MfpListItem
import com.myfamilypal.core.designsystem.components.MfpListItemIcon
import com.myfamilypal.core.designsystem.components.MfpTopBar
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.MfpDestination
import com.myfamilypal.core.navigation.AvailableDestinations
import com.myfamilypal.core.navigation.NavigationOrderStore
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.launch

/**
 * Personalizar navegação (RF-APP-NAV-010, RN-APP-NAV-013): arrastar pela alça (ou "Mover para cima/baixo", também como
 * ações do TalkBack) muda a ordem; o Início fica fixo em primeiro; "Salvar" grava e "Restaurar padrão" volta à ordem de
 * fábrica, com confirmação. Protótipo NavegacaoPrincipal, estado personalizar: TopBar, ListItem, IconButton, Button, ActionDock e Dialog.
 */
@Composable
internal fun CustomizeNavigationScreen(
    store: NavigationOrderStore?,
    available: AvailableDestinations = AvailableDestinations.All,
    /** Home shortcuts (RF-INI-ATALHO-002) live in the member preferences; `null` hides the section. */
    preferences: MemberPreferencesStore? = null,
    /** The order or the shortcuts were kept: the app confirms it on the screen the person goes back to. */
    onSaved: () -> Unit = {},
    onBack: () -> Unit,
) {
    val factory = available.ordered
    val c = MfpTheme.colors
    val fallback = remember { MutableStateFlow<List<String>?>(null) }
    val saved by (store?.order ?: fallback).collectAsStateWithLifecycle()
    val order = MfpDestination.normalize(saved, factory)
    var draft by rememberDraft(order)
    var confirming by rememberSaveable { mutableStateOf(false) }
    val scope = rememberCoroutineScope()
    // Shortcuts: the ones shown today are the starting point (default included); saved only if the member changed them.
    val prefsFallback = remember { MutableStateFlow(PreferencesState()) }
    val prefs by (preferences?.state ?: prefsFallback).collectAsStateWithLifecycle()
    val chosenShortcuts = prefs.preferences.homeShortcuts?.value
    val shownShortcuts = HomeShortcuts.resolve(chosenShortcuts, order).map { it.id }
    var picked by rememberDraft(shownShortcuts)
    val shortcutsChanged = picked != shownShortcuts
    val arranged = MfpDestination.arrange(draft)
    val density = LocalDensity.current

    var pendingAnnounce by remember { mutableStateOf<MfpDestination?>(null) }
    val announcement = pendingAnnounce?.let { d ->
        stringResource(R.string.navigation_moved, stringResource(TopLevelDestination.of(d).label), (draft.indexOf(d) + 1).toString())
    }.orEmpty()

    fun move(d: MfpDestination, delta: Int) {
        draft = MfpDestination.move(draft, d, delta)
        pendingAnnounce = d
    }

    Column(Modifier.fillMaxSize()) {
        MfpTopBar(title = stringResource(R.string.navigation_customize), onBack = onBack, backLabel = stringResource(R.string.common_back))
        Column(
            Modifier.weight(1f).fillMaxWidth().verticalScroll(rememberScrollState()).padding(horizontal = 16.dp, vertical = 8.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Text(stringResource(R.string.navigation_customize_body), style = MaterialTheme.typography.bodyMedium, color = c.textSecondary)
            // One list for both groups, each row under its own key: the row that moves, also from one group to the other,
            // stays the same one, with the finger or the TalkBack focus on it (DIV-2670, DIV-2671).
            Column {
                val rows = arranged.bar + arranged.more
                rows.forEachIndexed { place, d ->
                    val title = when {
                        arranged.more.isEmpty() -> null
                        place == 0 -> R.string.navigation_in_bar
                        place == arranged.bar.size -> R.string.navigation_in_more
                        else -> null
                    }
                    if (title != null) {
                        Text(
                            stringResource(title),
                            modifier = Modifier.padding(top = if (place == 0) 0.dp else 12.dp, bottom = 12.dp),
                            style = MaterialTheme.typography.labelMedium,
                            color = c.textSecondary,
                        )
                    } else if (place > 0) {
                        Spacer(Modifier.height(8.dp))
                    }
                    key(d) {
                        val look = TopLevelDestination.of(d)
                        val name = stringResource(look.label)
                        val index = draft.indexOf(d)
                        val fixed = d == MfpDestination.fixedFirst
                        val upLabel = stringResource(R.string.navigation_move_up, name)
                        val downLabel = stringResource(R.string.navigation_move_down, name)
                        var dragged by remember(d) { mutableFloatStateOf(0f) }
                        var dragging by remember(d) { mutableStateOf(false) }
                        // A larger font makes the row taller: a place is the row and the gap after it, 72 dp at least.
                        var rowHeight by remember(d) { mutableFloatStateOf(with(density) { 72.dp.toPx() }) }
                        MfpListItem(
                            title = name,
                            meta = if (fixed) stringResource(R.string.navigation_fixed) else null,
                            leading = { MfpListItemIcon(look.icon, module = look.module) },
                            modifier = Modifier
                                .onSizeChanged { rowHeight = with(density) { maxOf(72.dp.toPx(), it.height + 8.dp.toPx()) } }
                                .alpha(if (dragging) 0.6f else 1f)
                                .semantics {
                                    if (!fixed) {
                                        customActions = listOfNotNull(
                                            CustomAccessibilityAction(upLabel) { move(d, -1); true }.takeIf { index > 1 },
                                            CustomAccessibilityAction(downLabel) { move(d, 1); true }.takeIf { index < draft.lastIndex },
                                        )
                                    }
                                },
                            trailing = if (fixed) null else ({
                                MfpIconButton(MfpGlyphs.ArrowUp, upLabel, { move(d, -1) }, enabled = index > 1)
                                MfpIconButton(MfpGlyphs.ArrowDown, downLabel, { move(d, 1) }, enabled = index < draft.lastIndex)
                                Box(
                                    Modifier.size(44.dp).pointerInput(d) {
                                        detectVerticalDragGestures(
                                            onDragStart = { dragging = true },
                                            onDragEnd = { dragging = false; dragged = 0f },
                                            onDragCancel = { dragging = false; dragged = 0f },
                                        ) { change, amount ->
                                            change.consume()
                                            dragged += amount
                                            if (dragged > rowHeight) { move(d, 1); dragged -= rowHeight }
                                            if (dragged < -rowHeight) { move(d, -1); dragged += rowHeight }
                                        }
                                    },
                                    contentAlignment = Alignment.Center,
                                ) { Icon(MfpGlyphs.DragHandle, contentDescription = null, tint = c.textSecondary) }
                            }),
                        )
                    }
                }
            }
            if (preferences != null) {
                Column(Modifier.padding(top = 16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text(stringResource(R.string.navigation_home_shortcuts_title), style = MaterialTheme.typography.titleMedium, color = c.textPrimary)
                    Text(stringResource(R.string.navigation_home_shortcuts_limit), style = MaterialTheme.typography.bodyMedium, color = c.textSecondary)
                    HomeShortcuts.options(draft).forEach { option ->
                        val checked = option.id in picked
                        val destinationName = stringResource(TopLevelDestination.of(option.destination).label)
                        MfpCheckbox(
                            label = option.section?.let { stringResource(TopLevelDestination.sectionLabel(it)) } ?: destinationName,
                            description = if (option.section != null) destinationName else null,
                            checked = checked,
                            enabled = checked || picked.size < HomeShortcuts.MAX,
                            onCheckedChange = { picked = HomeShortcuts.toggle(picked, option.id) },
                        )
                    }
                }
            }
            MfpButton(
                stringResource(R.string.navigation_restore),
                { confirming = true },
                style = MfpButtonStyle.Secondary,
                enabled = draft != factory || order != factory || chosenShortcuts != null,
                modifier = Modifier.widthIn(min = 0.dp),
            )
        }
        // Outside the part that scrolls: out of sight, TalkBack would not read the new place (DIV-2671).
        Text(announcement, modifier = Modifier.semantics { liveRegion = LiveRegionMode.Polite }.size(1.dp))
        MfpActionDock {
            MfpButton(
                stringResource(R.string.common_save),
                {
                    scope.launch {
                        if (draft != order) store?.save(draft.map { it.name })
                        if (shortcutsChanged) preferences?.update(homeShortcuts = MemberPreferencesStore.Change.Set(picked))
                        onSaved()
                        onBack()
                    }
                },
                enabled = draft != order || shortcutsChanged,
            )
        }
    }

    if (confirming) {
        MfpDialog(
            title = stringResource(R.string.navigation_restore_title),
            body = stringResource(R.string.navigation_restore_body),
            confirm = stringResource(R.string.navigation_restore_confirm),
            dismiss = stringResource(R.string.common_cancel),
            onConfirm = {
                confirming = false
                // With nothing saved yet, no answer of the store would undo what was changed here.
                draft = factory
                picked = HomeShortcuts.resolve(null, factory).map { it.id }
                scope.launch {
                    store?.save(null)
                    // "Restaurar padrão" also puts the shortcuts back to the default (RN-INI-ATALHO-003).
                    if (chosenShortcuts != null) preferences?.update(homeShortcuts = MemberPreferencesStore.Change.Set(null))
                }
            },
            onDismiss = { confirming = false },
        )
    }
}

/** What is being changed over [source]: it outlives the turning of the device (DIV-2672), and starts again when [source] changes. */
@Composable
private fun <T : Any> rememberDraft(source: T): MutableState<T> {
    val draft = rememberSaveable { mutableStateOf(source) }
    var base by rememberSaveable { mutableStateOf(source) }
    LaunchedEffect(source) {
        if (base != source) {
            base = source
            draft.value = source
        }
    }
    return draft
}
