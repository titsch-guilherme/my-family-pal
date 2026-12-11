package com.myfamilypal.core.designsystem.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedCard
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import com.myfamilypal.core.designsystem.theme.MfpTheme

// Card (05-design/design-system/componentes/3-aprovado/Card).

/**
 * Variantes do Card: contorno (padrão), preenchido (grupos secundários), elevado (o item em foco, um por vista) e marca
 * (destaque da semana, um por tela).
 */
enum class MfpCardVariant { Outlined, Filled, Elevated, Brand }

/**
 * Cartão do design system. Com `onClick` o cartão inteiro é o alvo (cartão interativo: sem botões dentro dele; se o
 * cartão tem ações próprias, passe `onClick = null`). No escuro a elevação vem da cor (`bg-surface-raised`), não da sombra.
 */
@Composable
fun MfpCard(
    modifier: Modifier = Modifier,
    variant: MfpCardVariant = MfpCardVariant.Outlined,
    onClick: (() -> Unit)? = null,
    content: @Composable ColumnScope.() -> Unit,
) {
    val c = MfpTheme.colors
    val shape = RoundedCornerShape(if (variant == MfpCardVariant.Brand) 28.dp else 16.dp)
    val inner: @Composable ColumnScope.() -> Unit = {
        // CSS padding sits inside the 1 dp border; a Compose border takes no room, so the padding carries it (+1).
        Column(Modifier.padding(if (variant == MfpCardVariant.Brand) 21.dp else 17.dp), verticalArrangement = Arrangement.spacedBy(4.dp), content = content)
    }
    when (variant) {
        MfpCardVariant.Outlined -> {
            val colors = CardDefaults.outlinedCardColors(containerColor = c.bgSurface, contentColor = c.textPrimary)
            val border = BorderStroke(1.dp, c.borderDefault)
            if (onClick != null) OutlinedCard(onClick, modifier, shape = shape, colors = colors, border = border, content = inner)
            else OutlinedCard(modifier, shape = shape, colors = colors, border = border, content = inner)
        }
        MfpCardVariant.Filled -> {
            val colors = CardDefaults.cardColors(containerColor = c.bgSubtle, contentColor = c.textPrimary)
            if (onClick != null) Card(onClick, modifier, shape = shape, colors = colors, content = inner)
            else Card(modifier, shape = shape, colors = colors, content = inner)
        }
        MfpCardVariant.Elevated -> {
            val colors = CardDefaults.cardColors(containerColor = c.bgSurfaceRaised, contentColor = c.textPrimary)
            // Shadow only in light: in dark the lighter surface carries the elevation.
            val elevation = CardDefaults.cardElevation(defaultElevation = if (isSystemInDarkTheme()) 0.dp else 3.dp)
            if (onClick != null) Card(onClick, modifier, shape = shape, colors = colors, elevation = elevation, content = inner)
            else Card(modifier, shape = shape, colors = colors, elevation = elevation, content = inner)
        }
        MfpCardVariant.Brand -> {
            val colors = CardDefaults.cardColors(containerColor = c.bgBrand, contentColor = c.textOnBrand)
            if (onClick != null) Card(onClick, modifier, shape = shape, colors = colors, content = inner)
            else Card(modifier, shape = shape, colors = colors, content = inner)
        }
    }
}

/** Overline do cartão: 12 sp 700, caixa alta, `text-secondary` ("Objetivo de Guilherme", "Jantar · 19:30"). */
@Composable
fun MfpCardOverline(text: String, modifier: Modifier = Modifier) {
    Text(
        text.uppercase(),
        modifier,
        style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold, letterSpacing = MaterialTheme.typography.labelSmall.letterSpacing),
        color = MfpTheme.colors.textSecondary,
    )
}

/** Título do cartão: DM Sans 17/700 ou, em destaques (`display`), Fraunces como cabeçalho. */
@Composable
fun MfpCardTitle(text: String, modifier: Modifier = Modifier, display: Boolean = false) {
    Text(
        text,
        modifier.semantics { heading() },
        style = if (display) MaterialTheme.typography.headlineSmall else MaterialTheme.typography.titleMedium,
    )
}

/** Corpo do cartão (mfp-card__body): 14/1,45 em `text-secondary`, 6 dp abaixo do título (4 do cartão + 2). */
@Composable
fun MfpCardBody(text: String, modifier: Modifier = Modifier) {
    Text(text, modifier.padding(top = 2.dp), style = MaterialTheme.typography.bodyMedium, color = MfpTheme.colors.textSecondary)
}

/**
 * Ações do cartão (mfp-card__actions): 16 dp acima (4 do cartão + 12), 8 entre os botões; até dois botões, no máximo um
 * primário por vista. `stacked` empilha os botões na largura do cartão (Conta Google do dependente).
 */
@Composable
fun MfpCardActions(modifier: Modifier = Modifier, stacked: Boolean = false, content: @Composable () -> Unit) {
    if (stacked) Column(modifier.padding(top = 12.dp).fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(8.dp)) { content() }
    else Row(modifier.padding(top = 12.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) { content() }
}

@Preview
@Composable
private fun MfpCardPreview() {
    MfpTheme {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            MfpCard {
                MfpCardOverline("Objetivo de Guilherme")
                MfpCardTitle("Correr 5 km")
                MfpCardBody("3 de 4 treinos nesta semana.")
            }
            MfpCard(variant = MfpCardVariant.Filled) { MfpCardBody("Explicação secundária.") }
            MfpCard(variant = MfpCardVariant.Elevated, onClick = {}) { MfpCardTitle("Próximo treino") }
            MfpCard(variant = MfpCardVariant.Brand) {
                MfpCardTitle("O rascunho do cardápio está pronto", display = true)
                MfpCardActions { MfpButton("Revisar", onClick = {}, style = MfpButtonStyle.Secondary) }
            }
        }
    }
}
