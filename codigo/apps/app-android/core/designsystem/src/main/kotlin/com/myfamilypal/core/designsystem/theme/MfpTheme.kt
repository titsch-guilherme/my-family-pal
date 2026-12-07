package com.myfamilypal.core.designsystem.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.ColorScheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.ReadOnlyComposable
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.Color

internal val LocalMfpColors = staticCompositionLocalOf { lightTokens }

/** Acesso aos papéis do design system que o Material 3 não tem (`success-*`, `warning-*`, `module-*`, `macro-*`...). */
object MfpTheme {
    val colors: MfpColors
        @Composable @ReadOnlyComposable get() = LocalMfpColors.current
}

// Mapeamento dos papéis M3 conforme 05-design/design-system/plataformas.md §2.2 (sem cor dinâmica, ADR-0027).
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

/** Tema do My Family Pal: Material 3 com a paleta sálvia/abeto (rosé como acento), claro/escuro conforme o sistema. */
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
            content = content,
        )
    }
}
