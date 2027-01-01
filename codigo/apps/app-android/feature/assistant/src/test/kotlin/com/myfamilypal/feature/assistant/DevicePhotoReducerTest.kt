package com.myfamilypal.feature.assistant

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Color
import androidx.core.content.FileProvider
import androidx.core.net.toUri
import androidx.test.core.app.ApplicationProvider
import com.myfamilypal.feature.assistant.adapters.outbound.DevicePhotoReducer
import com.myfamilypal.feature.assistant.adapters.deletePhotosLeftBehind
import com.myfamilypal.feature.assistant.adapters.photoAuthority
import com.myfamilypal.feature.assistant.domain.MAX_FILE_BYTES
import com.myfamilypal.feature.assistant.domain.ReducedPhoto
import com.myfamilypal.feature.assistant.domain.fittedPhoto
import com.myfamilypal.feature.assistant.domain.isAcceptedPhoto
import kotlinx.coroutines.runBlocking
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import java.io.File
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertIs
import kotlin.test.assertTrue

/** What leaves the device (RN-IA-CONVERSA-018, ADR-0055): a smaller JPEG with nothing but the picture. */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36])
class DevicePhotoReducerTest {
    private val context = ApplicationProvider.getApplicationContext<Context>()
    private val folder = File(context.cacheDir, "assistant-photos").apply { mkdirs() }
    private val reduce = DevicePhotoReducer(context)

    private fun chosen(write: (File) -> Unit): ReducedPhoto = File(folder, "photo").also(write).let { runBlocking { reduce(it.toUri().toString()) } }

    private fun picture(width: Int, height: Int, color: Int = Color.RED) = Bitmap.createBitmap(width, height, Bitmap.Config.ARGB_8888).apply { eraseColor(color) }

    @Test
    fun `(RF-IA-CONVERSA-014) a large photo goes smaller, as a JPEG without metadata, and the file of the camera is deleted`() {
        val file = File(folder, "photo.jpg").also { place ->
            place.outputStream().use { picture(3000, 1500).compress(Bitmap.CompressFormat.JPEG, 90, it) }
            // The mark of the metadata of a camera, right after the start of the file.
            val jpeg = place.readBytes()
            val camera = "Exif\u0000\u0000rua das flores".toByteArray()
            place.writeBytes(jpeg.copyOfRange(0, 2) + byteArrayOf(-1, 0xE1.toByte(), 0, (camera.size + 2).toByte()) + camera + jpeg.copyOfRange(2, jpeg.size))
        }
        // Where the app asks the camera for it. Only here: the provider keeps the folder of the first test that uses it.
        val reduced = runBlocking { reduce(FileProvider.getUriForFile(context, photoAuthority(context), file).toString()) }
        val sent = assertIs<ReducedPhoto.Ready>(reduced).photo.jpeg
        val seen = BitmapFactory.decodeByteArray(sent, 0, sent.size)
        assertEquals(2048 to 1024, seen.width to seen.height)
        assertFalse("rua das flores" in sent.decodeToString())
        assertFalse(file.exists())
    }

    @Test
    fun `(RF-IA-CONVERSA-014) a photo of the camera left behind is deleted, and one just taken stays`() {
        val now = System.currentTimeMillis()
        val old = File(folder, "old.jpg").apply { writeText("x"); setLastModified(now - 2 * 60 * 60 * 1000) }
        val fresh = File(folder, "fresh.jpg").apply { writeText("x") }
        deletePhotosLeftBehind(context, now)
        assertEquals(false to true, old.exists() to fresh.exists())
    }

    @Test
    fun `(RF-IA-CONVERSA-014) what was clear in a PNG goes white, not black`() {
        val reduced = chosen { place -> place.outputStream().use { picture(10, 10, Color.TRANSPARENT).compress(Bitmap.CompressFormat.PNG, 100, it) } }
        val sent = assertIs<ReducedPhoto.Ready>(reduced).photo.jpeg
        assertEquals(Color.WHITE, BitmapFactory.decodeByteArray(sent, 0, sent.size).getPixel(5, 5))
    }

    @Test
    fun `(RF-IA-RECEITA-001) what is not a picture, or is gone, cannot be read`() {
        assertEquals(ReducedPhoto.Unreadable, chosen { it.writeText("isto não é uma foto") })
        assertEquals(ReducedPhoto.Unreadable, runBlocking { reduce("content://elsewhere/1".toUri().toString()) })
    }

    @Test
    fun `(RF-IA-CONVERSA-014) the limits of a photo`() {
        assertTrue(isAcceptedPhoto("image/heic", MAX_FILE_BYTES))
        assertTrue(isAcceptedPhoto(null, null))
        assertFalse(isAcceptedPhoto("image/jpeg", MAX_FILE_BYTES + 1))
        assertFalse(isAcceptedPhoto("image/jpeg", 0))
        assertFalse(isAcceptedPhoto("image/gif", 10))
        assertEquals(100 to 50, fittedPhoto(100, 50))
        assertEquals(1 to 2048, fittedPhoto(1, 9000))
    }
}
