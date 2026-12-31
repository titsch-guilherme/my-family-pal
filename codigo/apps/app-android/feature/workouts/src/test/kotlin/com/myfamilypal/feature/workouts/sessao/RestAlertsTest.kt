package com.myfamilypal.feature.workouts.sessao

import android.Manifest
import android.app.Application
import android.app.Notification
import android.app.NotificationManager
import android.media.AudioAttributes
import android.media.AudioManager
import android.net.Uri
import android.os.Looper
import android.os.VibratorManager
import androidx.test.core.app.ApplicationProvider
import com.myfamilypal.feature.workouts.adapters.outbound.session.AndroidRestAlerts
import com.myfamilypal.feature.workouts.adapters.outbound.session.OngoingSession
import com.myfamilypal.feature.workouts.domain.session.SessionPause
import com.myfamilypal.feature.workouts.domain.session.TimerCue
import com.myfamilypal.feature.workouts.fake.SessionSeed
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.PULL1
import com.myfamilypal.core.designsystem.sound.MfpRestSound
import java.time.Duration
import java.time.Instant
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertNotEquals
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
import org.robolectric.shadows.ShadowMediaPlayer
import org.robolectric.shadows.util.DataSource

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
        MfpRestSound.stop()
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
    fun `(RF-SAU-EXECUCAO-016) C11 Relogio fora do app`() {
        val w = SessionWorld().apply { SessionSeed.timed(store) }
        val running = runBlocking { w.sessions.startTimer(w.start(SessionSeed.CARDIO_CORE), 0, 1200) }
        w.clock.advance(12 * 60 + 46)
        val o = AndroidRestAlerts.of(running, rest = null)
        val n = AndroidRestAlerts.ongoingNotification(app, o, w.clock.instant())
        assertEquals("Corrida · Série 1 de 1", n.extras.getCharSequence(Notification.EXTRA_TITLE).toString())
        assertEquals("12:46 de 20:00 · Cardio e core", n.extras.getCharSequence(Notification.EXTRA_TEXT).toString())
        assertEquals(listOf("Concluir série", "Pausar"), n.actions.map { it.title.toString() })
        assertTrue(n.extras.getBoolean(Notification.EXTRA_SHOW_CHRONOMETER))
        // The target reached: the sound, the vibration and the notification.
        AndroidRestAlerts.timerSignal(app, o, TimerCue.Kind.Target)
        assertEquals("Corrida · Alvo de 20:00 alcançado", shown(AndroidRestAlerts.REST_ID)!!.extras.getCharSequence(Notification.EXTRA_TEXT).toString())
        assertNotNull(shadowOf(audio).lastAudioFocusRequest)
        assertTrue(vibrator.isVibrating)
    }

    private fun Notification.text() = extras.getCharSequence(Notification.EXTRA_TEXT).toString()

    @Test
    fun `(RF-SAU-EXECUCAO-004) C04 com leitor de tela a notificacao so muda quando ha o que dizer (DIV-2630)`() {
        val o = resting.copy(restEndsAt = now.plusSeconds(60))
        val at = { s: Long, x: OngoingSession -> AndroidRestAlerts.contentForReader(x, now.plusSeconds(s)) }
        assertEquals(at(0, o), at(59, o), "the seconds do not post it again")
        assertNotEquals(at(59, o), at(60, o), "the end of the rest does")
        assertNotEquals(at(5, o), at(5, o.copy(restEndsAt = now.plusSeconds(75))), "and so does +15 s")
        val n = AndroidRestAlerts.ongoingNotification(app, o, now, reader = true)
        assertEquals("Descanso · Puxar 1", n.text())
        assertTrue(n.extras.getBoolean(Notification.EXTRA_SHOW_CHRONOMETER), "the system counts")
        assertEquals(0, n.extras.getInt(Notification.EXTRA_PROGRESS_MAX), "no bar standing still")
        assertEquals(listOf("Pular descanso", "+15 s"), n.actions.map { it.title.toString() })
        assertEquals("Descanso: 01:00 · Puxar 1", AndroidRestAlerts.ongoingNotification(app, o, now).text())
    }

    @Test
    fun `(RF-SAU-EXECUCAO-016) C11 com leitor de tela o relogio da serie tambem nao muda a cada segundo (DIV-2630)`() {
        val w = SessionWorld().apply { SessionSeed.timed(store) }
        val o = AndroidRestAlerts.of(runBlocking { w.sessions.startTimer(w.start(SessionSeed.CARDIO_CORE), 0, 1200) }, rest = null)
        val start = w.clock.instant()
        assertEquals(AndroidRestAlerts.contentForReader(o, start.plusSeconds(10)), AndroidRestAlerts.contentForReader(o, start.plusSeconds(700)))
        assertNotEquals(AndroidRestAlerts.contentForReader(o, start.plusSeconds(700)), AndroidRestAlerts.contentForReader(o, start.plusSeconds(1200)))
        assertEquals("Alvo: 20:00 · Cardio e core", AndroidRestAlerts.ongoingNotification(app, o, start.plusSeconds(10), reader = true).text())
        assertEquals("Alvo de 20:00 alcançado · Cardio e core", AndroidRestAlerts.ongoingNotification(app, o, start.plusSeconds(1200), reader = true).text())
    }

    @Test
    fun `(RF-SAU-EXECUCAO-016) C11 a contagem que chega ao fim fora do app avisa que registrou`() {
        val w = SessionWorld().apply { SessionSeed.timed(store) }
        val plank = runBlocking { w.sessions.startTimer(w.sessions.goTo(w.start(SessionSeed.CARDIO_CORE), 1), 1, 30) }
        val o = AndroidRestAlerts.of(plank, rest = null)
        assertEquals("Prepare-se · Cardio e core", AndroidRestAlerts.ongoingNotification(app, o, w.clock.instant()).extras.getCharSequence(Notification.EXTRA_TEXT).toString())
        AndroidRestAlerts.timerEnded(app, o)
        assertEquals("Tempo! Série 1 de Prancha registrada.", shown(AndroidRestAlerts.REST_ID)!!.extras.getCharSequence(Notification.EXTRA_TEXT).toString())
    }

    @Test
    fun `(RF-SAU-EXECUCAO-016) C11 o relogio volta a notificacao quando acaba o descanso de outro exercicio`() {
        val w = SessionWorld().apply { SessionSeed.timed(store) }
        val s = runBlocking { w.sessions.log(w.sessions.goTo(w.sessions.startTimer(w.start(SessionSeed.CARDIO_CORE), 0, 1200), 1), 1, 0) }
        val rest = assertNotNull(s.rest)
        val o = AndroidRestAlerts.of(s, rest)
        assertNull(o.timer, "the rest shows")
        assertEquals("Corrida", o.clock!!.exerciseName, "with the clock counting behind it")
        assertEquals(o, o.at(rest.endsAt.minusSeconds(1)))
        assertEquals("Corrida", o.at(rest.endsAt).exerciseName)
        assertNotNull(o.at(rest.endsAt).timer)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-016) C11 retomar o treino devolve o descanso a notificacao, com o relogio por tras`() {
        val w = SessionWorld().apply { SessionSeed.timed(store) }
        val s = runBlocking { w.sessions.log(w.sessions.goTo(w.sessions.startTimer(w.start(SessionSeed.CARDIO_CORE), 0, 1200), 1), 1, 0) }
        val paused = SessionPause.pause(s, w.clock.instant())
        // The notification is set before the work is enqueued, and there is no WorkManager here.
        runCatching { alerts.paused(paused) }
        assertNotNull(AndroidRestAlerts.ongoing.value!!.timer, "paused, the clock shows with \"Retomar\"")
        runCatching { alerts.paused(SessionPause.resume(paused, w.clock.instant())) }
        assertNotNull(AndroidRestAlerts.ongoing.value!!.restEndsAt, "the end of the rest is said out of the app")
        assertEquals("Corrida", AndroidRestAlerts.ongoing.value!!.behind!!.exerciseName)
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

    /** The two sounds as Android plays them: 4 s. */
    private fun soundsOfTheDevice() = listOf(true, false).forEach { low ->
        val uri = Uri.parse("android.resource://${app.packageName}/${MfpRestSound.raw(low)}")
        ShadowMediaPlayer.addMediaInfo(DataSource.toDataSource(app, uri), ShadowMediaPlayer.MediaInfo(4000, 0))
    }

    private fun focusBack() = shadowOf(audio).lastAbandonedAudioFocusRequest

    @Test
    fun `(RF-SAU-EXECUCAO-014) C01 Som padrão - a música volta ao volume dela quando o som acaba`() {
        soundsOfTheDevice()
        AndroidRestAlerts.restEnded(app, resting)
        val focus = assertNotNull(shadowOf(audio).lastAudioFocusRequest).audioFocusRequest
        shadowOf(Looper.getMainLooper()).idleFor(Duration.ofMillis(3500))
        assertNull(focusBack(), "the long tone is still playing")
        shadowOf(Looper.getMainLooper()).idleFor(Duration.ofSeconds(1))
        assertEquals(focus, focusBack())
    }

    @Test
    fun `(RF-SAU-EXECUCAO-004) o som para e o aviso sai quando o descanso deixa de acabar`() {
        soundsOfTheDevice()
        AndroidRestAlerts.restEnded(app, resting)
        val focus = assertNotNull(shadowOf(audio).lastAudioFocusRequest).audioFocusRequest
        shadowOf(Looper.getMainLooper()).idleFor(Duration.ofSeconds(1))
        alerts.silence()
        assertEquals(focus, focusBack(), "the sound stopped and the music is back")
        assertNull(shown(AndroidRestAlerts.REST_ID), "the rest is not over")
    }

    @Test
    fun `(RF-SAU-EXECUCAO-014) C04 Som desligado na execução - desligar para o som que está tocando`() {
        soundsOfTheDevice()
        AndroidRestAlerts.restEnded(app, resting)
        alerts.setSound(false)
        assertNotNull(focusBack())
    }

    @Test
    fun `(RF-SAU-EXECUCAO-014) C02 Escolher o som grave - o segundo som para o primeiro`() {
        soundsOfTheDevice()
        MfpRestSound.play(app, low = false)
        val first = shadowOf(audio).lastAudioFocusRequest.audioFocusRequest
        MfpRestSound.play(app, low = true)
        assertEquals(first, focusBack())
        assertNotEquals(first, shadowOf(audio).lastAudioFocusRequest.audioFocusRequest)
    }
}
