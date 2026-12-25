package com.myfamilypal.feature.workouts.sessao

import android.Manifest
import android.app.Application
import android.app.Notification
import android.app.NotificationManager
import android.media.AudioAttributes
import android.media.AudioManager
import android.os.VibratorManager
import androidx.test.core.app.ApplicationProvider
import com.myfamilypal.feature.workouts.adapters.outbound.session.AndroidRestAlerts
import com.myfamilypal.feature.workouts.adapters.outbound.session.OngoingSession
import com.myfamilypal.feature.workouts.domain.session.SessionPause
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.PULL1
import java.time.Instant
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertNotNull
import kotlin.test.assertNull
import kotlin.test.assertTrue
import kotlinx.coroutines.runBlocking
import org.junit.After
import org.junit.Before
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.Shadows.shadowOf
import org.robolectric.annotation.Config

/** What the device does around the rest with the app out of sight (mocked layer): notification, sound and vibration. */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], qualifiers = "pt-rBR")
class RestAlertsTest {
    private val app = ApplicationProvider.getApplicationContext<Application>()
    private val notifications = app.getSystemService(NotificationManager::class.java)
    private val audio = app.getSystemService(AudioManager::class.java)
    private val vibrator = shadowOf(app.getSystemService(VibratorManager::class.java).defaultVibrator)
    private val alerts = AndroidRestAlerts(app)
    private val now = Instant.parse("2026-12-08T12:00:00Z")
    private val resting = OngoingSession("m", "Puxar 1", "Pullover com halter", 3, 3, now, 60)

    @Before
    fun outOfTheApp() {
        shadowOf(app).grantPermissions(Manifest.permission.POST_NOTIFICATIONS)
        AndroidRestAlerts.channels(app)
        alerts.appVisible(false)
        vibrator.setHasVibrator(true)
    }

    @After
    fun reset() {
        alerts.setSound(true)
        com.myfamilypal.core.navigation.RestSoundInUse.set(com.myfamilypal.core.navigation.RestSound.Classic)
        AndroidRestAlerts.ongoing.value = null
    }

    private fun shown(id: Int): Notification? = shadowOf(notifications).getNotification(id)

    @Test
    fun `(RF-SAU-EXECUCAO-004) C03 Fim do descanso com o app em segundo plano`() {
        AndroidRestAlerts.restEnded(app, resting)
        assertEquals("Descanso acabou: série 3 de Pullover com halter", shown(AndroidRestAlerts.REST_ID)!!.extras.getCharSequence(Notification.EXTRA_TEXT).toString())
        alerts.appVisible(true)
        assertNull(shown(AndroidRestAlerts.REST_ID), "back in the app, the panel says it")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-004) C11 Som com o aparelho no silencioso`() {
        audio.ringerMode = AudioManager.RINGER_MODE_SILENT
        AndroidRestAlerts.restEnded(app, resting)
        val focus = assertNotNull(shadowOf(audio).lastAudioFocusRequest, "the sound plays").audioFocusRequest
        assertEquals(AudioAttributes.USAGE_MEDIA, focus.audioAttributes.usage, "at the media volume")
        assertEquals(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK, focus.focusGain, "the music goes on")
        assertTrue(vibrator.isVibrating, "and the device vibrates")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-004) C12 Som desligado`() {
        alerts.setSound(false)
        AndroidRestAlerts.restEnded(app, resting)
        assertNull(shadowOf(audio).lastAudioFocusRequest, "no sound")
        val channel = notifications.getNotificationChannel(AndroidRestAlerts.CHANNEL_REST)
        assertTrue(channel.shouldVibrate(), "the notification vibrates")
        assertNull(channel.sound, "and is silent by itself")
        assertFalse(vibrator.isVibrating, "the channel vibrates: the app does not do it twice")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-011) C03 Pausa fora do app`() {
        val paused = runBlocking {
            val w = SessionWorld()
            val s = w.sessions.log(w.sessions.goTo(w.start(PULL1), 3), 3, 0)
            SessionPause.pause(s, w.clock.instant())
        }
        alerts.paused(paused)
        val o = AndroidRestAlerts.ongoing.value!!
        assertTrue(o.paused)
        assertNull(o.restEndsAt, "no end of the rest to warn about")
        val n = AndroidRestAlerts.ongoingNotification(app, o, now)
        assertTrue(n.extras.getCharSequence(Notification.EXTRA_TEXT).toString().endsWith(" · Puxar 1"))
        assertTrue(n.extras.getCharSequence(Notification.EXTRA_TEXT).toString().contains("em pausa", ignoreCase = true), n.extras.getCharSequence(Notification.EXTRA_TEXT).toString())
        assertTrue(n.actions.isNullOrEmpty())
    }

    @Test
    fun `(RF-SAU-EXECUCAO-014) C01 Som padrão - sem escolha toca o Clássico, os quatro segundos`() {
        assertEquals(com.myfamilypal.core.navigation.RestSound.Classic, com.myfamilypal.core.navigation.RestSoundInUse.current)
        val classic = com.myfamilypal.core.designsystem.sound.MfpRestSound.raw(low = false)
        assertEquals("rest_countdown", app.resources.getResourceEntryName(classic))
        assertEquals("rest_countdown_grave", app.resources.getResourceEntryName(com.myfamilypal.core.designsystem.sound.MfpRestSound.raw(low = true)))
        AndroidRestAlerts.restEnded(app, resting)
        assertNotNull(shadowOf(audio).lastAudioFocusRequest, "the sound plays")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-014) C04 Som desligado na execução - com o Grave escolhido, nada toca`() {
        com.myfamilypal.core.navigation.RestSoundInUse.set(com.myfamilypal.core.navigation.RestSound.Low)
        alerts.setSound(false)
        AndroidRestAlerts.restEnded(app, resting)
        assertNull(shadowOf(audio).lastAudioFocusRequest, "no sound")
    }
}
