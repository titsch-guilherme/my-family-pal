package com.myfamilypal.feature.assistant.adapters.inbound

import android.graphics.Bitmap
import android.graphics.BitmapFactory
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.material3.Icon
import androidx.compose.material3.LocalContentColor
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.produceState
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.DpSize
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.foundation.shape.RoundedCornerShape
import com.myfamilypal.core.designsystem.components.MfpGlyphs
import com.myfamilypal.core.designsystem.components.MfpIconButton
import com.myfamilypal.core.designsystem.theme.MfpTheme
import com.myfamilypal.feature.assistant.R
import com.myfamilypal.feature.assistant.domain.Photo
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

/** Shortest side of what is opened to draw a thumbnail, in pixels: enough for the densest screens. */
private const val THUMB_SIDE = 400

/** Decorative: the text beside it says what it is. Until the photo is open, its place is held by a camera. */
@Composable
private fun PhotoThumb(photo: Photo, size: DpSize, background: Color, tint: Color, modifier: Modifier = Modifier) {
    val picture by produceState<Bitmap?>(null, photo) { value = withContext(Dispatchers.Default) { thumbOf(photo) } }
    Box(modifier.size(size).clip(RoundedCornerShape(12.dp)).background(background), contentAlignment = Alignment.Center) {
        val shown = picture
        if (shown == null) Icon(CAMERA, null, Modifier.size(28.dp), tint)
        else Image(shown.asImageBitmap(), null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop)
    }
}

private fun thumbOf(photo: Photo): Bitmap? {
    val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
    BitmapFactory.decodeByteArray(photo.jpeg, 0, photo.jpeg.size, bounds)
    if (bounds.outWidth <= 0) return null
    val sample = Integer.highestOneBit(maxOf(1, minOf(bounds.outWidth, bounds.outHeight) / THUMB_SIDE))
    return BitmapFactory.decodeByteArray(photo.jpeg, 0, photo.jpeg.size, BitmapFactory.Options().apply { inSampleSize = sample })
}

/** Over the text of the request that took it. */
@Composable
internal fun SentPhoto(photo: Photo) = LocalContentColor.current.let { PhotoThumb(photo, DpSize(112.dp, 84.dp), it.copy(alpha = .18f), it, Modifier.padding(bottom = 8.dp)) }

/** Over the field: the photo that goes with the message, and the way to take it off. */
@Composable
internal fun AttachedPhoto(photo: Photo, onRemove: () -> Unit) {
    val c = MfpTheme.colors
    Row(Modifier.fillMaxWidth().padding(horizontal = 8.dp), horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
        PhotoThumb(photo, DpSize(56.dp, 44.dp), c.bgSubtle, c.textSecondary)
        Text(
            stringResource(R.string.assistant_photo_not_stored),
            Modifier.weight(1f).semantics { liveRegion = LiveRegionMode.Polite },
            style = MaterialTheme.typography.bodySmall.copy(fontSize = 13.sp, lineHeight = 18.85.sp),
            color = c.textSecondary,
        )
        MfpIconButton(MfpGlyphs.Close, stringResource(R.string.assistant_photo_remove), onRemove)
    }
}
