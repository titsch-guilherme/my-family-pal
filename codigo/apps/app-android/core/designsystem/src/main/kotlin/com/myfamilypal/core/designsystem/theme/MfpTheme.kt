package com.myfamilypal.core.designsystem.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.ColorScheme
import androidx.compose.material3.LocalContentColor
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.ReadOnlyComposable
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.Color

internal val LocalMfpColors = staticCompositionLocalOf { lightTokens }

/** Access to the design system roles Material 3 does not have (`success-*`, `warning-*`, `module-*`, `macro-*`...). */
object MfpTheme {
    val colors: MfpColors
        @Composable @ReadOnlyComposable get() = LocalMfpColors.current
}

// Mapping of the M3 roles per 05-design/design-system/plataformas.md §2.2 (no dynamic color, ADR-0027).
private fun MfpColors.toColorScheme(dark: Boolean): ColorScheme {
    val base = if (dark) androidx.compose.material3.darkColorScheme() else androidx.compose.material3.lightColorScheme()
    return base.copy(
        primary = actionPrimaryBg,
        onPrimary = actionPrimaryFg,
        primaryContainer = actionSecondaryBg,
        onPrimaryContainer = actionSecondaryFg,
        secondary = bgBrand,
        onSecondary = textOnBrand,
        secondaryContainer = moduleAlimentacaoBg,
        onSecondaryContainer = moduleAlimentacaoFg,
        tertiary = infoFg,
        tertiaryContainer = infoBg,
        error = dangerFg,
        errorContainer = dangerBg,
        onErrorContainer = dangerFg,
        background = bgApp,
        onBackground = textPrimary,
        surface = bgSurface,
        onSurface = textPrimary,
        onSurfaceVariant = textSecondary,
        surfaceTint = Color.Transparent,
        surfaceContainerLowest = bgSurface,
        surfaceContainerLow = bgSurface,
        surfaceContainer = bgSubtle,
        surfaceContainerHigh = bgSurfaceRaised,
        surfaceContainerHighest = bgSurfaceRaised,
        outline = borderControl,
        outlineVariant = borderDefault,
        inverseSurface = bgInverse,
        inverseOnSurface = textInverse,
        inversePrimary = actionInverse,
        scrim = scrim,
    )
}

/** My Family Pal theme: Material 3 with the sage/fir palette (rosé as accent), light/dark following the system. */
@Composable
fun MfpTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    content: @Composable () -> Unit,
) {
    val tokens = if (darkTheme) darkTokens else lightTokens
    CompositionLocalProvider(LocalMfpColors provides tokens) {
        MaterialTheme(
            colorScheme = tokens.toColorScheme(darkTheme),
            typography = MfpTypography,
            shapes = MfpShapes,
        ) {
            // Text without an explicit color outside a Surface (screens drawn on a Box with bgApp) takes textPrimary,
            // not Compose's default black, which vanished on the dark theme (DEC-191).
            CompositionLocalProvider(LocalContentColor provides tokens.textPrimary, content = content)
        }
    }
}
