package com.myfamilypal.feature.menu.adapters.inbound

import android.app.Activity
import android.content.Context
import android.content.ContextWrapper
import android.content.res.Resources
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.requiredSize
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.SnackbarResult
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.compose.LifecycleEventEffect
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.myfamilypal.core.designsystem.components.MfpAccordion
import com.myfamilypal.core.designsystem.components.MfpBanner
import com.myfamilypal.core.designsystem.components.MfpButton
import com.myfamilypal.core.designsystem.components.MfpButtonStyle
import com.myfamilypal.core.designsystem.components.MfpCheckboxMark
import com.myfamilypal.core.designsystem.components.MfpEmptyState
import com.myfamilypal.core.designsystem.components.MfpField
import com.myfamilypal.core.designsystem.components.MfpFirstLoad
import com.myfamilypal.core.designsystem.components.MfpIconButton
import com.myfamilypal.core.designsystem.components.MfpModule
import com.myfamilypal.core.designsystem.components.MfpSheet
import com.myfamilypal.core.designsystem.components.MfpSkeleton
import com.myfamilypal.core.designsystem.components.MfpSkeletonShape
import com.myfamilypal.core.designsystem.components.MfpSnackbarVisuals
import com.myfamilypal.core.designsystem.components.MfpTone
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.core.navigation.LocalMfpNavigator
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.navigation.UnitChoice
import com.myfamilypal.core.navigation.UnitsInUse
import com.myfamilypal.feature.menu.R
import com.myfamilypal.feature.menu.domain.ShoppingItem
import com.myfamilypal.feature.menu.domain.ShoppingList
import java.util.Date
import kotlinx.coroutines.flow.collectLatest

// The family's shopping list (prototype ListaDeCompras): what to buy, written or from the approved menus, and what was
// bought, collapsed at the end. Any member with an account changes it (RN-ALI-COMPRAS-013); offline it is read only.
// RF-ALI-COMPRAS-001 to -007, as the web's ShoppingPage.

private val SKELETON_WIDTHS = listOf(.46f, .34f, .58f, .40f, .52f, .30f)

@Composable
fun ShoppingRoute(viewModel: ShoppingViewModel = hiltViewModel()) {
    val state by viewModel.state.collectAsStateWithLifecycle()
    val online by viewModel.online.collectAsStateWithLifecycle()
    val refreshing by viewModel.refreshing.collectAsStateWithLifecycle()
    val snackbar = remember { SnackbarHostState() }
    LifecycleEventEffect(Lifecycle.Event.ON_START) { viewModel.open() }
    ShowShoppingNotices(viewModel, snackbar)
    MenuFrame(
        stringResource(R.string.shopping_title),
        snackbar,
        snackbarBottom = 24.dp,
        refresh = MenuRefresh(refreshing, viewModel::refresh),
    ) {
        when (val s = state) {
            Load.Loading -> MfpFirstLoad(loading = true) { LoadingRows() }
            is Load.Failed -> if (online) MenuLoadError(viewModel::retry) else MfpEmptyState(title = stringResource(R.string.common_network), tone = MfpTone.Danger)
            is Load.Ready -> ShoppingContent(s.value, online, viewModel)
        }
    }
}

@Composable
private fun ShowShoppingNotices(vm: ShoppingViewModel, snackbar: SnackbarHostState) {
    val res = LocalContext.current.resources
    LaunchedEffect(vm) {
        // The latest message takes the place of the one on screen.
        vm.notices.collectLatest { notice ->
            val undo = notice.undo.isNotEmpty()
            val result = snackbar.showSnackbar(
                MfpSnackbarVisuals(shoppingNoticeText(res, notice), actionLabel = if (undo) res.getString(R.string.nutrition_undo) else null, error = notice is ShoppingNotice.Refused),
            )
            if (undo && result == SnackbarResult.ActionPerformed) vm.undo(notice.undo)
        }
    }
}

private fun shoppingNoticeText(res: Resources, notice: ShoppingNotice): String = when (notice) {
    is ShoppingNotice.Removed -> res.getString(R.string.shopping_removed, notice.name)
    is ShoppingNotice.Cleared -> if (notice.undo.size == 1) res.getString(R.string.shopping_cleared_one) else res.getString(R.string.shopping_cleared_many, notice.undo.size.toString())
    is ShoppingNotice.Refused -> commandErrorText(res, notice.code)
}

/** Time of the stored list, in the device format (14:32 or 2:32 PM). */
private fun dataTime(context: Context, savedAt: Long): String = android.text.format.DateFormat.getTimeFormat(context).format(Date(savedAt))

@Composable
private fun ShoppingContent(s: ShoppingViewModel.State, online: Boolean, vm: ShoppingViewModel) {
    val focus = LocalFocusManager.current
    val navigator = LocalMfpNavigator.current
    var adding by rememberSaveable { mutableStateOf(false) }
    var editing by rememberSaveable { mutableStateOf<String?>(null) }
    var moving by rememberSaveable { mutableStateOf<String?>(null) }
    var showChecked by rememberSaveable { mutableStateOf(false) }
    val list = s.list
    // The rows are known by their key, which does not change when the service's id arrives.
    fun itemId(key: String) = list.toBuy.firstOrNull { vm.keyOf(it.itemId) == key }?.itemId
    val drag = rememberListDrag(list.toBuy.map { vm.keyOf(it.itemId) }) { key, before -> itemId(key)?.let { vm.move(it, before?.let(::itemId)) } }

    if (!online) MfpBanner(stringResource(R.string.shopping_offline, dataTime(LocalContext.current, s.savedAt)), tone = MfpTone.Warning, icon = MenuIcons.Warning)
    if (list.isEmpty && !(adding && online)) {
        MfpEmptyState(
            title = stringResource(R.string.shopping_empty_title),
            body = stringResource(R.string.shopping_empty_body),
            icon = MenuIcons.Cart,
            module = MfpModule.Alimentacao,
            actions = {
                MfpButton(stringResource(R.string.shopping_add), { adding = true }, Modifier.fillMaxWidth(), enabled = online)
                // The list opens from any section (RF-ALI-COMPRAS-008), so the menu may not be the screen below.
                MfpButton(stringResource(R.string.shopping_view_menu), { navigator.replace(MfpRoute.Menu) }, Modifier.fillMaxWidth(), style = MfpButtonStyle.Outline)
            },
        )
        return
    }

    // A tap outside the field leaves it, which saves (RN-ALI-COMPRAS-002).
    Column(Modifier.fillMaxWidth().pointerInput(focus) { detectTapGestures { focus.clearFocus() } }) {
        val toBuyLabel = stringResource(R.string.shopping_to_buy)
        Column(Modifier.fillMaxWidth().semantics { contentDescription = toBuyLabel }) {
            list.toBuy.forEach { item ->
                val row = vm.keyOf(item.itemId)
                key(row) {
                    ItemRow(
                        item,
                        enabled = online,
                        onCheck = { focus.clearFocus(); vm.check(item.itemId, it) },
                        modifier = Modifier.dragRow(drag, row),
                        lifted = drag.isLifted(row),
                        grip = if (online) ({ GripButton(item, Modifier.dragGrip(drag, row)) { focus.clearFocus(); moving = row } }) else null,
                        onEdit = { editing = row },
                        field = if (editing == row && online) ({
                            ItemField(
                                label = stringResource(R.string.shopping_item),
                                initial = item.name,
                                onSave = { text, _ ->
                                    if (editing == row) editing = null
                                    if (text.isNotEmpty() && text != item.name) vm.edit(item.itemId, text)
                                },
                                onRemove = { editing = null; vm.remove(item) },
                            )
                        }) else null,
                    )
                }
            }
            if (adding && online) NewItemRow { text, closing ->
                if (text.isNotEmpty()) vm.add(text)
                if (text.isEmpty() || closing) adding = false
            }
        }
        if (online && !adding) AddRow { if (vm.canAdd()) adding = true }
        if (list.checked.isNotEmpty()) {
            val count = list.checked.size
            MfpAccordion(
                title = if (count == 1) stringResource(R.string.shopping_checked_one) else stringResource(R.string.shopping_checked_many, count.toString()),
                expanded = showChecked,
                onToggle = { showChecked = !showChecked },
                modifier = Modifier.padding(top = 12.dp),
            ) {
                val checkedLabel = stringResource(R.string.shopping_checked)
                Column(Modifier.fillMaxWidth().semantics { contentDescription = checkedLabel }) {
                    list.checked.forEach { item -> key(item.itemId) { ItemRow(item, enabled = online, onCheck = { focus.clearFocus(); vm.check(item.itemId, it) }) } }
                }
                MfpButton(stringResource(R.string.shopping_clear), vm::clear, style = MfpButtonStyle.Text, enabled = online)
            }
        }
    }

    moving?.let { row ->
        val at = list.toBuy.indexOfFirst { vm.keyOf(it.itemId) == row }
        if (at < 0) moving = null else MoveSheet(list, at, onClose = { moving = null }) { before -> moving = null; vm.move(list.toBuy[at].itemId, before) }
    }
}

@Composable
private fun MoveSheet(list: ShoppingList, at: Int, onClose: () -> Unit, onMove: (beforeItemId: String?) -> Unit) {
    MfpSheet(onDismiss = onClose, title = stringResource(R.string.shopping_move, list.toBuy[at].name), closeLabel = stringResource(R.string.common_close)) {
        Column(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            SheetAction(MenuIcons.MoveUp, stringResource(R.string.shopping_move_up), enabled = at > 0) { onMove(list.toBuy[at - 1].itemId) }
            SheetAction(MenuIcons.MoveDown, stringResource(R.string.shopping_move_down), enabled = at < list.toBuy.lastIndex) { onMove(list.toBuy.getOrNull(at + 2)?.itemId) }
        }
    }
}

@Composable
private fun LoadingRows() {
    MfpSkeleton(stringResource(R.string.shopping_loading)) { still ->
        Column {
            SKELETON_WIDTHS.forEach { width ->
                Row(Modifier.fillMaxWidth().heightIn(min = 52.dp).padding(start = 38.dp), horizontalArrangement = Arrangement.spacedBy(14.dp), verticalAlignment = Alignment.CenterVertically) {
                    MfpSkeletonShape(MfpSkeletonShape.Box, still)
                    MfpSkeletonShape(MfpSkeletonShape.Text, still, fraction = width)
                }
            }
        }
    }
}

/** 16/1.4 of the prototype, in the font of the theme. */
private val ITEM_TEXT: TextStyle
    @Composable get() = MaterialTheme.typography.bodyLarge.copy(lineHeight = 22.4.sp)

/** The grip hangs 12 dp out of the column, as in the prototype: 44 dp to touch in the 32 it takes of the row. */
@Composable
private fun GripButton(item: ShoppingItem, modifier: Modifier, onClick: () -> Unit) {
    MfpIconButton(MenuIcons.Grip, stringResource(R.string.shopping_move, item.name), onClick, Modifier.offset(x = (-6).dp).requiredSize(44.dp).then(modifier), quiet = true)
}

/** One line: the grip (only of what is to buy), the box and the text, or the [field] while it is edited. */
@Composable
private fun ItemRow(
    item: ShoppingItem,
    enabled: Boolean,
    onCheck: (Boolean) -> Unit,
    modifier: Modifier = Modifier,
    lifted: Boolean = false,
    grip: (@Composable () -> Unit)? = null,
    onEdit: (() -> Unit)? = null,
    field: (@Composable () -> Unit)? = null,
) {
    val c = MfpTheme.colors
    val shape = RoundedCornerShape(12.dp)
    val units by UnitsInUse.state.collectAsStateWithLifecycle()
    val bought = item.checkedAt != null
    Row(
        modifier.fillMaxWidth().heightIn(min = 52.dp)
            .then(if (lifted) Modifier.shadow(8.dp, shape).background(c.bgSurface, shape).border(1.dp, c.borderDefault, shape) else Modifier),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Box(Modifier.width(32.dp), contentAlignment = Alignment.Center) { grip?.invoke() }
        Box(Modifier.width(36.dp), contentAlignment = Alignment.Center) {
            MfpCheckboxMark(bought, item.name, onCheck, Modifier.requiredSize(44.dp), enabled = enabled)
        }
        if (field != null) {
            Box(Modifier.weight(1f).padding(start = 6.dp)) { field() }
        } else {
            Row(
                Modifier.weight(1f).heightIn(min = 44.dp)
                    .then(if (onEdit != null) Modifier.clickable(enabled = enabled, role = Role.Button, onClick = onEdit) else Modifier)
                    .semantics(mergeDescendants = true) {}
                    .padding(start = 6.dp, top = 11.dp, bottom = 11.dp),
                horizontalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                Text(
                    item.name,
                    Modifier.weight(1f).alignByBaseline(),
                    color = if (bought) c.textSecondary else c.textPrimary,
                    style = ITEM_TEXT.copy(textDecoration = if (bought) TextDecoration.LineThrough else null),
                )
                (item as? ShoppingItem.FromMenu)?.amount?.let { amount ->
                    Text(
                        MenuFormat.shoppingAmount(LocalContext.current.resources, amount, us = units.food == UnitChoice.Food.Us),
                        Modifier.alignByBaseline(),
                        color = c.textSecondary,
                        style = ITEM_TEXT.copy(fontSize = 15.sp, lineHeight = 21.sp, fontFeatureSettings = "tnum"),
                    )
                }
            }
        }
    }
}

/** "Adicionar item": 38 from the edge, over the boxes. */
@Composable
private fun AddRow(onClick: () -> Unit) {
    val c = MfpTheme.colors
    Row(
        Modifier.fillMaxWidth().heightIn(min = 52.dp).clickable(role = Role.Button, onClick = onClick).padding(start = 38.dp),
        horizontalArrangement = Arrangement.spacedBy(12.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Icon(MenuIcons.Plus, contentDescription = null, tint = c.textLink, modifier = Modifier.size(22.dp))
        Text(stringResource(R.string.shopping_add), color = c.textLink, style = ITEM_TEXT.copy(fontWeight = FontWeight.Medium))
    }
}

/** The new item at the end of the list: an empty box, not to be checked yet, and the field. */
@Composable
private fun NewItemRow(onSave: (text: String, closing: Boolean) -> Unit) {
    val c = MfpTheme.colors
    Row(Modifier.fillMaxWidth().heightIn(min = 52.dp), verticalAlignment = Alignment.CenterVertically) {
        Box(Modifier.padding(start = 32.dp).width(36.dp), contentAlignment = Alignment.Center) {
            Box(Modifier.size(24.dp).background(c.bgSurface, RoundedCornerShape(7.dp)).border(2.dp, c.borderControl, RoundedCornerShape(7.dp)))
        }
        Box(Modifier.weight(1f).padding(start = 6.dp)) {
            ItemField(stringResource(R.string.shopping_new_item), initial = "", placeholder = stringResource(R.string.shopping_new_item_placeholder), keepOpen = true, onSave = onSave)
        }
    }
}

/**
 * The field of an item, new or edited: the keyboard's "Concluído" or leaving it saves (RN-ALI-COMPRAS-002). [keepOpen]:
 * after "Concluído" it stays, empty, for the next item (RF-ALI-COMPRAS-004 C01). [onSave] gets the trimmed text and
 * whether the field was left.
 */
@Composable
private fun ItemField(
    label: String,
    initial: String,
    onSave: (text: String, closing: Boolean) -> Unit,
    placeholder: String? = null,
    keepOpen: Boolean = false,
    onRemove: (() -> Unit)? = null,
) {
    var text by rememberSaveable { mutableStateOf(initial) }
    val save by rememberUpdatedState(onSave)
    val requester = remember { FocusRequester() }
    val activity = LocalContext.current.activity()
    val field = remember { FieldLife() }
    fun close(closing: Boolean) {
        if (field.closed) return
        val trimmed = text.trim()
        field.closed = closing || !keepOpen || trimmed.isEmpty()
        if (!field.closed) text = ""
        save(trimmed, closing)
    }
    LaunchedEffect(requester) { requester.requestFocus() }
    // Leaving the screen, or opening another item, leaves the field too. Turning the device does not: the text is restored.
    DisposableEffect(Unit) { onDispose { if (activity?.isChangingConfigurations != true) close(closing = true) } }
    Row(
        Modifier.fillMaxWidth().onFocusChanged {
            if (it.hasFocus) field.focused = true else if (field.focused && activity?.isChangingConfigurations != true) close(closing = true)
        },
        verticalAlignment = Alignment.CenterVertically,
    ) {
        MfpField(
            label = label,
            value = text,
            onValueChange = { text = it },
            modifier = Modifier.weight(1f).focusRequester(requester),
            placeholder = placeholder,
            maxLength = ShoppingList.MAX_TEXT,
            hideLabel = true,
            capitalization = KeyboardCapitalization.Sentences,
            onSubmit = { close(closing = false) },
        )
        if (onRemove != null) MfpIconButton(MenuIcons.Remove, stringResource(R.string.shopping_remove), { field.closed = true; onRemove() })
    }
}

/** What happened to a field: it is saved once, and only after it had the focus. */
private class FieldLife {
    var focused = false
    var closed = false
}

private tailrec fun Context.activity(): Activity? = when (this) {
    is Activity -> this
    is ContextWrapper -> baseContext.activity()
    else -> null
}
