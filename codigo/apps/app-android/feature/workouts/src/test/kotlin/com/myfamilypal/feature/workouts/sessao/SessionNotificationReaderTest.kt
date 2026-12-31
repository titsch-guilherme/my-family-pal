package com.myfamilypal.feature.workouts.sessao

import android.Manifest
import android.app.Application
import android.app.Notification
import android.app.NotificationManager
import android.view.accessibility.AccessibilityManager
import androidx.test.core.app.ApplicationProvider
import androidx.work.testing.TestListenableWorkerBuilder
import com.myfamilypal.feature.workouts.adapters.outbound.session.AndroidRestAlerts
import com.myfamilypal.feature.workouts.adapters.outbound.session.OngoingSession
import com.myfamilypal.feature.workouts.adapters.outbound.session.SessionForegroundWorker
import java.time.Instant
import java.util.concurrent.CopyOnWriteArrayList
import kotlin.test.assertEquals
import kotlin.test.assertNotNull
import kotlin.test.assertTrue
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.runBlocking
import org.junit.After
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.Shadows.shadowOf
import org.robolectric.annotation.Config
import org.robolectric.annotation.Implementation
import org.robolectric.annotation.Implements
import org.robolectric.shadows.ShadowNotificationManager

/** Keeps the text of each notification posted, not only of the last one. */
@Implements(NotificationManager::class)
class PostsNotificationManager : ShadowNotificationManager() {
    @Implementation
    override fun notify(tag: String?, id: Int, notification: Notification) {
        if (id == AndroidRestAlerts.ONGOING_ID) posts += notification.extras.getCharSequence(Notification.EXTRA_TEXT).toString()
        super.notify(tag, id, notification)
    }

    companion object {
        val posts = CopyOnWriteArrayList<String>()
    }
}

/** The worker of the workout notification with TalkBack on and off (DIV-2630), in real time. */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], qualifiers = "pt-rBR", shadows = [PostsNotificationManager::class])
class SessionNotificationReaderTest {
    private val app = ApplicationProvider.getApplicationContext<Application>()
    private val notifications = app.getSystemService(NotificationManager::class.java)
    private val posts get() = PostsNotificationManager.posts

    private fun resting(seconds: Long) = OngoingSession("m", "Puxar 1", "Pullover com halter", 3, 3, Instant.now().plusSeconds(seconds), 60)
    private fun reader(on: Boolean) = shadowOf(app.getSystemService(AccessibilityManager::class.java)).setTouchExplorationEnabled(on)

    private fun working(reader: Boolean, steps: suspend () -> Unit) = runBlocking {
        posts.clear()
        shadowOf(app).grantPermissions(Manifest.permission.POST_NOTIFICATIONS)
        reader(reader)
        AndroidRestAlerts.ongoing.value = resting(60)
        val job = launch(Dispatchers.IO) { TestListenableWorkerBuilder<SessionForegroundWorker>(app).build().doWork() }
        try {
            steps()
        } finally {
            AndroidRestAlerts.ongoing.value = null
            job.join()
        }
    }

    @After
    fun reset() = reader(false)

    @Test
    fun `(RF-SAU-EXECUCAO-004) C04 com leitor de tela a notificacao e publicada uma vez, e de novo com mais 15 s`() = working(reader = true) {
        delay(3300)
        assertEquals(1, posts.size)
        AndroidRestAlerts.ongoing.value = resting(75)
        delay(2300)
        assertEquals(2, posts.size)
    }

    @Test
    fun `(RF-SAU-EXECUCAO-004) C04 a notificacao segue o leitor de tela ligado e desligado no meio do descanso`() = working(reader = false) {
        delay(2300)
        assertTrue(posts.size >= 2, "a cada segundo")
        reader(true)
        delay(1500)
        assertEquals("Descanso · Puxar 1", posts.last())
        reader(false)
        delay(1500)
        assertTrue(posts.last().startsWith("Descanso: "), posts.last())
    }

    @Test
    fun `(RF-SAU-EXECUCAO-004) C04 com leitor de tela a notificacao dispensada volta`() = working(reader = true) {
        delay(1500)
        notifications.cancel(AndroidRestAlerts.ONGOING_ID)
        delay(2300)
        assertNotNull(shadowOf(notifications).getNotification(AndroidRestAlerts.ONGOING_ID))
    }
}
