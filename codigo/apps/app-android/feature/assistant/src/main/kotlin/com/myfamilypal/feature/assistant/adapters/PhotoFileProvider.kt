package com.myfamilypal.feature.assistant.adapters

import android.content.Context
import androidx.core.content.FileProvider
import java.io.File

/**
 * Gives the camera a place to write (AndroidManifest.xml of this module). Its own class: a second plain `FileProvider` of
 * another module would take the place of this one in the merged manifest.
 */
class PhotoFileProvider : FileProvider()

/** Longer than anyone keeps the camera open: a photo this old belongs to nothing any more. */
private const val LEFT_BEHIND_MS = 60 * 60 * 1000L

internal fun photoFolder(context: Context) = File(context.cacheDir, "assistant-photos")

/** The app may be closed between the camera and the reading of its photo, which would then stay on the device. */
internal fun deletePhotosLeftBehind(context: Context, now: Long = System.currentTimeMillis()) {
    photoFolder(context).listFiles()?.filter { now - it.lastModified() > LEFT_BEHIND_MS }?.forEach { it.delete() }
}

internal fun photoAuthority(context: Context) = "${context.packageName}.assistant.photos"
