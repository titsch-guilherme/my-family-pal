package com.myfamilypal.app.ui

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import com.myfamilypal.app.R
import com.myfamilypal.core.designsystem.components.MfpListItem
import com.myfamilypal.core.designsystem.components.MfpListItemIcon
import com.myfamilypal.core.designsystem.components.MfpNavDestination
import com.myfamilypal.core.designsystem.components.MfpSheet
import com.myfamilypal.core.navigation.MfpDestination
import androidx.compose.foundation.layout.padding
import androidx.compose.ui.unit.dp

/**
 * "Mais" (RN-APP-NAV-002): the destinations that do not fit in the bar, in member order, and "Personalizar navegação".
 * No approved prototype yet: Sheet and ListItem from the design system.
 */
@Composable
internal fun MoreSheet(
    destinations: List<MfpNavDestination>,
    current: MfpDestination,
    onSelect: (MfpDestination) -> Unit,
    onCustomize: () -> Unit,
    onDismiss: () -> Unit,
) {
    MfpSheet(onDismiss = onDismiss, title = stringResource(R.string.nav_more), closeLabel = stringResource(R.string.common_close)) {
        Column(verticalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.padding(bottom = 8.dp)) {
            destinations.forEach { d ->
                val destination = d.key as MfpDestination
                MfpListItem(
                    title = d.label,
                    meta = d.badgeLabel,
                    leading = { MfpListItemIcon(d.icon, module = d.module) },
                    chevron = true,
                    selected = destination == current,
                    onClick = { onSelect(destination) },
                )
            }
            MfpListItem(title = stringResource(R.string.navigation_customize), chevron = true, onClick = onCustomize)
        }
    }
}
