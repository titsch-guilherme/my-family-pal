package com.myfamilypal.core.testing

import android.graphics.Insets
import android.view.View
import android.view.WindowInsets

/**
 * The on-screen keyboard for tests on the JVM (RF-APP-TELA-001, RF-APP-TELA-002): tells every open window, the screen
 * and its sheets, that it takes [heightPx] from the bottom. 0 closes it. Call it on the main thread, with the UI idle.
 */
object SimulatedKeyboard {
    /** 291 dp at 2x, the keyboard of the TecladoEFolhas prototype. */
    const val HEIGHT = 582

    /** [statusBarPx]: the status bar of a real phone, which takes from the same height as the keyboard. */
    fun show(heightPx: Int = HEIGHT, statusBarPx: Int = 0) {
        val insets = WindowInsets.Builder()
            .setInsets(WindowInsets.Type.statusBars(), Insets.of(0, statusBarPx, 0, 0))
            .setInsets(WindowInsets.Type.ime(), Insets.of(0, 0, 0, heightPx))
            .setVisible(WindowInsets.Type.ime(), heightPx > 0)
            .build()
        windows().forEach { it.dispatchApplyWindowInsets(insets) }
    }

    fun hide() = show(0)

    @Suppress("UNCHECKED_CAST")
    private fun windows(): List<View> {
        val type = Class.forName("android.view.WindowManagerGlobal")
        val global = type.getMethod("getInstance").invoke(null)
        return (type.getDeclaredField("mViews").apply { isAccessible = true }.get(global) as List<View>).toList()
    }
}
