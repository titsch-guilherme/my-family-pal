package com.myfamilypal.feature.assistant.adapters.inbound

import android.Manifest
import android.content.ActivityNotFoundException
import android.content.Context
import android.content.pm.PackageManager
import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts.PickVisualMedia
import androidx.activity.result.contract.ActivityResultContracts.RequestPermission
import androidx.activity.result.contract.ActivityResultContracts.TakePicture
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.core.content.ContextCompat
import androidx.core.content.FileProvider
import androidx.core.net.toUri
import com.myfamilypal.core.designsystem.components.MfpDividedList
import com.myfamilypal.core.designsystem.components.MfpListItem
import com.myfamilypal.core.designsystem.components.MfpListItemIcon
import com.myfamilypal.core.designsystem.components.MfpSheet
import com.myfamilypal.core.designsystem.components.mfpStrokeIcon
import com.myfamilypal.feature.assistant.R
import com.myfamilypal.feature.assistant.adapters.deletePhotosLeftBehind
import com.myfamilypal.feature.assistant.adapters.photoAuthority
import com.myfamilypal.feature.assistant.adapters.photoFolder
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.io.File
import java.util.UUID

internal val CAMERA: ImageVector by lazy { mfpStrokeIcon("Camera", "M4 7h3l2-2h6l2 2h3v12H4zM12 16a3 3 0 1 0 0-6 3 3 0 0 0 0 6") }
private val GALLERY: ImageVector by lazy { mfpStrokeIcon("Gallery", "M4 5h16v14H4zM4 16l5-5 4 4 2-2 5 5M15.5 9.5h.01") }

/** Ways of the device to choose a photo. The camera is `null` on a device without one. */
class PhotoWays(val camera: (() -> Unit)?, val gallery: () -> Unit)

/** The camera and the gallery of the system; the tests provide others. */
fun interface PhotoSource {
    /** [onLeave]: the person was taken to the camera or to the gallery. [onPicked] receives the address of the photo. */
    @Composable
    fun ways(onLeave: () -> Unit, onPicked: (address: String) -> Unit): PhotoWays
}

val LocalPhotoSource = staticCompositionLocalOf<PhotoSource> { SystemPhotoSource }

/** The gallery opens with no permission: the person gives the app only the photo they touch. */
internal object SystemPhotoSource : PhotoSource {
    @Composable
    override fun ways(onLeave: () -> Unit, onPicked: (address: String) -> Unit): PhotoWays {
        val context = LocalContext.current
        LaunchedEffect(context) { withContext(Dispatchers.IO) { deletePhotosLeftBehind(context) } }
        // The app may be closed while the camera is open: the answer still finds where the photo is.
        var taking by rememberSaveable { mutableStateOf<String?>(null) }
        val camera = rememberLauncherForActivityResult(TakePicture()) { taken ->
            taking?.takeIf { taken }?.let(onPicked)
            taking = null
        }
        fun take() {
            val place = context.newPhotoPlace()
            taking = place.toString()
            try {
                camera.launch(place)
                onLeave()
            } catch (_: ActivityNotFoundException) {
                taking = null
            }
        }
        // Refused, the sheet stays open, with the gallery. Android asks for it because the app reads barcodes with the camera.
        val permission = rememberLauncherForActivityResult(RequestPermission()) { granted -> if (granted) take() }
        val gallery = rememberLauncherForActivityResult(PickVisualMedia()) { uri -> if (uri != null) onPicked(uri.toString()) }
        return PhotoWays(
            camera = if (!context.packageManager.hasSystemFeature(PackageManager.FEATURE_CAMERA_ANY)) null else {
                {
                    if (ContextCompat.checkSelfPermission(context, Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) take()
                    else permission.launch(Manifest.permission.CAMERA)
                }
            },
            gallery = {
                gallery.launch(PickVisualMediaRequest(PickVisualMedia.ImageOnly))
                onLeave()
            },
        )
    }

    /** An empty file of the app for the camera to write. One left behind by a photo never used goes away now. */
    private fun Context.newPhotoPlace(): Uri {
        val folder = photoFolder(this).apply {
            deleteRecursively()
            mkdirs()
        }
        return FileProvider.getUriForFile(this, photoAuthority(this), File(folder, "${UUID.randomUUID()}.jpg"))
    }
}

/** "Tirar foto" or "Escolher da galeria" (RF-IA-CONVERSA-014). */
@Composable
internal fun PhotoChooser(isOpen: Boolean, onClose: () -> Unit, onPicked: (address: String) -> Unit) {
    val ways = LocalPhotoSource.current.ways(onLeave = onClose, onPicked = onPicked)
    if (!isOpen) return
    MfpSheet(onDismiss = onClose, title = stringResource(R.string.assistant_photo_attach), closeLabel = stringResource(R.string.assistant_confirm_cancel)) {
        val rows = listOfNotNull<@Composable () -> Unit>(
            ways.camera?.let { take -> { MfpListItem(stringResource(R.string.assistant_photo_take), leading = { MfpListItemIcon(CAMERA) }, divided = true, onClick = take) } },
            { MfpListItem(stringResource(R.string.assistant_photo_choose), leading = { MfpListItemIcon(GALLERY) }, divided = true, onClick = ways.gallery) },
        )
        MfpDividedList(items = rows)
    }
}
