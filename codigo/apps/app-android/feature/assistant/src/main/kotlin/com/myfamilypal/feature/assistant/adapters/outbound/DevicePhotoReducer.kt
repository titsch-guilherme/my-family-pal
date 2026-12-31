package com.myfamilypal.feature.assistant.adapters.outbound

import android.content.ContentResolver
import android.content.Context
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.ImageDecoder
import android.net.Uri
import android.provider.OpenableColumns
import androidx.core.net.toUri
import com.myfamilypal.feature.assistant.domain.MAX_SENT_BYTES
import com.myfamilypal.feature.assistant.domain.Photo
import com.myfamilypal.feature.assistant.domain.ReducePhoto
import com.myfamilypal.feature.assistant.domain.ReducedPhoto
import com.myfamilypal.feature.assistant.domain.fittedPhoto
import com.myfamilypal.feature.assistant.domain.isAcceptedPhoto
import dagger.hilt.android.qualifiers.ApplicationContext
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.io.ByteArrayOutputStream
import javax.inject.Inject

/** The first one that fits is used. */
private val QUALITIES = listOf(85, 70, 50)

/**
 * Drawing the photo again leaves behind everything that is not the picture: place, date and device (ADR-0055). One the
 * camera took for the app is deleted as soon as it is read.
 */
class DevicePhotoReducer @Inject constructor(@ApplicationContext private val context: Context) : ReducePhoto {
    override suspend fun invoke(address: String): ReducedPhoto = withContext(Dispatchers.IO) {
        val uri = address.toUri()
        val resolver = context.contentResolver
        try {
            if (!isAcceptedPhoto(resolver.getType(uri)?.lowercase(), resolver.sizeOf(uri))) ReducedPhoto.NotAccepted
            else encoded(resolver, uri)?.let { ReducedPhoto.Ready(Photo(it)) } ?: ReducedPhoto.Unreadable
        } catch (e: CancellationException) {
            throw e
        } catch (_: Exception) {
            // Not a picture, a file that is gone, or one the other app no longer gives.
            ReducedPhoto.Unreadable
        } catch (_: OutOfMemoryError) {
            ReducedPhoto.Unreadable
        } finally {
            if (uri.authority == photoAuthority(context)) runCatching { resolver.delete(uri, null, null) }
        }
    }

    private fun encoded(resolver: ContentResolver, uri: Uri): ByteArray? {
        // The decoder already turns the picture the way it was taken.
        val picture = ImageDecoder.decodeBitmap(ImageDecoder.createSource(resolver, uri)) { decoder, info, _ ->
            val (width, height) = fittedPhoto(info.size.width, info.size.height)
            decoder.setTargetSize(width, height)
            decoder.allocator = ImageDecoder.ALLOCATOR_SOFTWARE
        }
        val opaque = if (picture.hasAlpha()) picture.onWhite() else picture
        try {
            return QUALITIES.firstNotNullOfOrNull { quality ->
                val out = ByteArrayOutputStream()
                if (opaque.compress(Bitmap.CompressFormat.JPEG, quality, out) && out.size() <= MAX_SENT_BYTES) out.toByteArray() else null
            }
        } finally {
            opaque.recycle()
        }
    }

    /** A JPEG has no transparency: what was clear in a PNG would come out black. */
    private fun Bitmap.onWhite(): Bitmap {
        val copy = Bitmap.createBitmap(width, height, Bitmap.Config.ARGB_8888)
        Canvas(copy).run {
            drawColor(Color.WHITE)
            drawBitmap(this@onWhite, 0f, 0f, null)
        }
        recycle()
        return copy
    }

    private fun ContentResolver.sizeOf(uri: Uri): Long? = query(uri, arrayOf(OpenableColumns.SIZE), null, null, null)?.use { row ->
        if (row.moveToFirst() && !row.isNull(0)) row.getLong(0) else null
    }
}

/** The provider that gives the camera a place to write (AndroidManifest.xml of this module). */
internal fun photoAuthority(context: Context) = "${context.packageName}.assistant.photos"
