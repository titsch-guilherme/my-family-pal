package com.myfamilypal.feature.foods.adapters.inbound

import android.Manifest
import android.content.pm.PackageManager
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.camera.core.Camera
import androidx.camera.core.CameraSelector
import androidx.camera.core.ImageAnalysis
import androidx.camera.core.Preview
import androidx.camera.lifecycle.ProcessCameraProvider
import androidx.camera.view.PreviewView
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.viewinterop.AndroidView
import androidx.core.content.ContextCompat
import androidx.lifecycle.compose.LocalLifecycleOwner
import com.google.mlkit.vision.barcode.BarcodeScannerOptions
import com.google.mlkit.vision.barcode.BarcodeScanning
import com.google.mlkit.vision.barcode.common.Barcode
import com.google.mlkit.vision.common.InputImage
import com.myfamilypal.feature.foods.domain.BarcodeFormat
import java.util.concurrent.Executors

// The camera of the barcode reader (RF-ALI-DIARIO-004, RF-ALI-ALIMENTO-002; ADR-0048): CameraX and ML Kit with the
// bundled model. The reading happens on the device; no image is stored or sent, only the number leaves this file.

/** Camera access: asked on the first reading, after the app's explanation (ADR-0048 item 4). */
enum class CameraAccess { Granted, NotAsked, Denied }

data class CameraPermission(val access: CameraAccess, val request: () -> Unit)

/** The reader the screen uses; the tests provide one without a camera. */
interface BarcodeReader {
    @Composable
    fun permission(): CameraPermission

    /**
     * The camera image with the reading. [onRead] gets each code read (several times while it is in front of the
     * camera); [onLowLight] says when it is dark and the flashlight can help (never turns it on: ADR-0048 item 5).
     */
    @Composable
    fun Viewfinder(torch: Boolean, onRead: (String, BarcodeFormat) -> Unit, onLowLight: (Boolean) -> Unit, modifier: Modifier)
}

val LocalBarcodeReader = staticCompositionLocalOf<BarcodeReader> { CameraXBarcodeReader }

/** Average luminance (0–255) below which the reader offers the flashlight. */
private const val LOW_LIGHT = 45

object CameraXBarcodeReader : BarcodeReader {
    @Composable
    override fun permission(): CameraPermission {
        val context = LocalContext.current
        val granted = ContextCompat.checkSelfPermission(context, Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED
        var answer by rememberSaveable { mutableStateOf<Boolean?>(null) }
        val launcher = rememberLauncherForActivityResult(ActivityResultContracts.RequestPermission()) { answer = it }
        val access = when {
            granted || answer == true -> CameraAccess.Granted
            answer == false -> CameraAccess.Denied
            else -> CameraAccess.NotAsked
        }
        return CameraPermission(access) { launcher.launch(Manifest.permission.CAMERA) }
    }

    @androidx.annotation.OptIn(androidx.camera.core.ExperimentalGetImage::class)
    @Composable
    override fun Viewfinder(torch: Boolean, onRead: (String, BarcodeFormat) -> Unit, onLowLight: (Boolean) -> Unit, modifier: Modifier) {
        val context = LocalContext.current
        val owner = LocalLifecycleOwner.current
        val read by rememberUpdatedState(onRead)
        val dark by rememberUpdatedState(onLowLight)
        val previewView = remember { PreviewView(context).apply { scaleType = PreviewView.ScaleType.FILL_CENTER } }
        var camera by remember { mutableStateOf<Camera?>(null) }
        DisposableEffect(owner) {
            val executor = Executors.newSingleThreadExecutor()
            val main = ContextCompat.getMainExecutor(context)
            val options = BarcodeScannerOptions.Builder()
                .setBarcodeFormats(Barcode.FORMAT_EAN_13, Barcode.FORMAT_EAN_8, Barcode.FORMAT_UPC_A, Barcode.FORMAT_UPC_E)
                .build()
            val scanner = BarcodeScanning.getClient(options)
            val future = ProcessCameraProvider.getInstance(context)
            var provider: ProcessCameraProvider? = null
            var lastDark: Boolean? = null
            future.addListener({
                val p = runCatching { future.get() }.getOrNull() ?: return@addListener
                provider = p
                val preview = Preview.Builder().build().also { it.setSurfaceProvider(previewView.surfaceProvider) }
                val analysis = ImageAnalysis.Builder().setBackpressureStrategy(ImageAnalysis.STRATEGY_KEEP_ONLY_LATEST).build()
                analysis.setAnalyzer(executor) { proxy ->
                    val y = proxy.planes.firstOrNull()?.buffer
                    if (y != null && y.remaining() > 0) {
                        var sum = 0L
                        var n = 0
                        var i = 0
                        while (i < y.remaining()) {
                            sum += y.get(i).toInt() and 0xFF
                            n++
                            i += 64
                        }
                        val isDark = n > 0 && sum / n < LOW_LIGHT
                        if (isDark != lastDark) {
                            lastDark = isDark
                            main.execute { dark(isDark && camera?.cameraInfo?.hasFlashUnit() == true) }
                        }
                    }
                    val media = proxy.image
                    if (media == null) {
                        proxy.close()
                        return@setAnalyzer
                    }
                    scanner.process(InputImage.fromMediaImage(media, proxy.imageInfo.rotationDegrees))
                        .addOnSuccessListener(main) { codes ->
                            codes.firstNotNullOfOrNull { b -> formatOf(b.format)?.let { f -> b.rawValue?.let { it to f } } }?.let { (code, f) -> read(code, f) }
                        }
                        .addOnCompleteListener { proxy.close() }
                }
                runCatching {
                    p.unbindAll()
                    camera = p.bindToLifecycle(owner, CameraSelector.DEFAULT_BACK_CAMERA, preview, analysis)
                }
            }, main)
            onDispose {
                provider?.unbindAll()
                scanner.close()
                executor.shutdown()
            }
        }
        LaunchedEffect(torch, camera) { camera?.takeIf { it.cameraInfo.hasFlashUnit() }?.cameraControl?.enableTorch(torch) }
        AndroidView({ previewView }, modifier.fillMaxSize())
    }

    private fun formatOf(format: Int) = when (format) {
        Barcode.FORMAT_EAN_13 -> BarcodeFormat.Ean13
        Barcode.FORMAT_EAN_8 -> BarcodeFormat.Ean8
        Barcode.FORMAT_UPC_A -> BarcodeFormat.UpcA
        Barcode.FORMAT_UPC_E -> BarcodeFormat.UpcE
        else -> null
    }
}
