package com.myfamilypal.feature.workouts.capturas

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp

/** The keyboard of a phone on its side, as the prototypes draw it. */
internal val LYING_KEYBOARD = 200.dp

/** The system draws the keyboard, not the app: the same plain block as in the prototype marks its place. */
@Composable
internal fun KeyboardPlace() = Box(Modifier.fillMaxSize(), contentAlignment = Alignment.BottomCenter) {
    Box(Modifier.fillMaxWidth().height(LYING_KEYBOARD).background(Color(0xFFD9D9DE)), contentAlignment = Alignment.Center) {
        Text("Teclado do celular", color = Color(0xFF55555C), style = MaterialTheme.typography.labelLarge)
    }
}
