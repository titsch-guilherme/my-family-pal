package com.myfamilypal.feature.menu

import androidx.lifecycle.Lifecycle
import androidx.compose.runtime.CompositionLocalProvider
import androidx.lifecycle.LifecycleOwner
import androidx.lifecycle.LifecycleRegistry
import androidx.lifecycle.compose.LocalLifecycleOwner
import com.myfamilypal.feature.menu.adapters.inbound.ShoppingRoute
import com.myfamilypal.feature.menu.adapters.inbound.ShoppingViewModel
import com.myfamilypal.feature.menu.domain.ShoppingAmount
import com.myfamilypal.feature.menu.domain.ShoppingItem
import kotlin.test.Test
import kotlin.test.assertEquals

/** RF-ALI-COMPRAS-003: the list follows the menu; the app shows it on coming back (RN-ALI-COMPRAS-014). */
class RfAliCompras003Test : MenuScreenTest() {
    private class Owner : LifecycleOwner {
        override val lifecycle = LifecycleRegistry(this)
    }

    @Test
    fun `(RF-ALI-COMPRAS-003) C01 Tirar uma refeição do cardápio - ao voltar para o app, Peito de frango passa a 440 g no mesmo lugar`() {
        val s = screens()
        val owner = Owner()
        compose.runOnUiThread { owner.lifecycle.currentState = Lifecycle.State.RESUMED }
        val vm = ShoppingViewModel(s.world.shopping, s.world.connectivity)
        s.show { CompositionLocalProvider(LocalLifecycleOwner provides owner) { ShoppingRoute(vm) } }
        assertEquals("Peito de frango · 875 g", s.toBuy()[5])
        // Marina swapped Saturday's curry on another device.
        val list = s.world.state.shopping
        s.world.state.shopping = list.copy(toBuy = list.toBuy.map { if (it is ShoppingItem.FromMenu && it.itemId == "peito-de-frango") it.copy(amount = ShoppingAmount(437.5)) else it })
        compose.runOnUiThread {
            owner.lifecycle.currentState = Lifecycle.State.CREATED
            owner.lifecycle.currentState = Lifecycle.State.RESUMED
        }
        s.idle()
        assertEquals("Peito de frango · 440 g", s.toBuy()[5])
    }
}
