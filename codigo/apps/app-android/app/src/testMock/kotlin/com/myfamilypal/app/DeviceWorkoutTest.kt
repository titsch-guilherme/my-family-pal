package com.myfamilypal.app

import com.myfamilypal.app.di.AppModule
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.feature.home.domain.OpenWorkout
import com.myfamilypal.feature.workouts.domain.ActiveSessionInfo
import com.myfamilypal.feature.workouts.domain.ActiveSessionProbe
import java.time.LocalTime
import kotlinx.coroutines.runBlocking
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

/** The Home asks the workout module for the session open on this device (RN-INI-PAINEL-005, ADR-0038). */
class DeviceWorkoutTest {
    private val probe = object : ActiveSessionProbe {
        override suspend fun active(memberId: String) =
            if (memberId == "M-GUILHERME") ActiveSessionInfo("S-1", memberId, "Treino A", 1, 6, LocalTime.of(18, 0), "W-A") else null

        override suspend fun discard(sessionId: String) = MfpResult.Success(Unit)
    }

    @Test
    fun `RF-INI-PAINEL-004 C02 o Início recebe a sessão aberta neste aparelho, só do membro pedido`() = runBlocking {
        val device = AppModule.provideDeviceWorkout(probe)
        assertEquals(OpenWorkout("S-1", "W-A"), device.open("M-GUILHERME"))
        assertNull(device.open("M-MARINA"))
    }
}
