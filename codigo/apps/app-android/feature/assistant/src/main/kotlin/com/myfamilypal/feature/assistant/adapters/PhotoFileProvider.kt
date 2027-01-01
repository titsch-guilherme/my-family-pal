package com.myfamilypal.feature.assistant.adapters

import android.content.Context
import androidx.core.content.FileProvider

/**
 * Gives the camera a place to write (AndroidManifest.xml of this module). Its own class: a second plain `FileProvider` of
 * another module would take the place of this one in the merged manifest.
 */
class PhotoFileProvider : FileProvider()

internal fun photoAuthority(context: Context) = "${context.packageName}.assistant.photos"
