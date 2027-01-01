package com.myfamilypal.app

import android.Manifest
import android.app.Application
import android.content.pm.PackageManager
import androidx.test.core.app.ApplicationProvider
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config

@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], application = Application::class)
class ProdPermissionsTest {
    @Test
    fun `prod declara o microfone, que o ditado do Assistente pede ao ser tocado (DEC-2790)`() {
        val app = ApplicationProvider.getApplicationContext<Application>()
        val asked = app.packageManager.getPackageInfo(app.packageName, PackageManager.GET_PERMISSIONS).requestedPermissions.orEmpty().toList()
        assertTrue("$asked", Manifest.permission.INTERNET in asked)
        assertTrue("$asked", Manifest.permission.RECORD_AUDIO in asked)
    }
}
