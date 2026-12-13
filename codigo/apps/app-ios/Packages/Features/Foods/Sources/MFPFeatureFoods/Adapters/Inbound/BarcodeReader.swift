import SwiftUI
#if os(iOS)
import AVFoundation
#endif

// The camera of the barcode reader (RF-ALI-DIARIO-004, RF-ALI-ALIMENTO-002, -008; ADR-0048 items 5 and 6). The app
// reads EAN-13, EAN-8, UPC-A and UPC-E with AVFoundation's metadata output, on the device, without keeping or sending
// any image (DEC-111). The reader is an environment value so snapshots and tests draw the frame without a camera.

public enum CameraAccess: Sendable, Equatable { case granted, notAsked, denied }

/// What the reader needs from the platform: the camera permission and the viewfinder.
public protocol BarcodeReader: Sendable {
    @MainActor var access: CameraAccess { get }
    /// Asks the system (the explanation was shown first); the answer comes back through `access`.
    @MainActor func requestAccess() async -> CameraAccess
    /// The live camera: calls `onRead` for each code read and `onLowLight` when it gets dark or light again.
    @MainActor func viewfinder(torch: Bool, onRead: @escaping (String, BarcodeFormat) -> Void, onLowLight: @escaping (Bool) -> Void) -> AnyView
}

/// The reader of snapshots, previews and the mock app: a fixed permission and an empty viewfinder.
public struct StillBarcodeReader: BarcodeReader {
    public let access: CameraAccess
    public init(access: CameraAccess = .granted) { self.access = access }
    public func requestAccess() async -> CameraAccess { access }
    public func viewfinder(torch: Bool, onRead: @escaping (String, BarcodeFormat) -> Void, onLowLight: @escaping (Bool) -> Void) -> AnyView {
        AnyView(Color.clear)
    }
}

private struct BarcodeReaderKey: EnvironmentKey {
    static var defaultValue: any BarcodeReader {
        #if os(iOS)
        CameraBarcodeReader()
        #else
        StillBarcodeReader(access: .denied)
        #endif
    }
}

extension EnvironmentValues {
    public var barcodeReader: any BarcodeReader {
        get { self[BarcodeReaderKey.self] }
        set { self[BarcodeReaderKey.self] = newValue }
    }
}

#if os(iOS)
/// The device camera.
public struct CameraBarcodeReader: BarcodeReader {
    public init() {}

    public var access: CameraAccess {
        switch AVCaptureDevice.authorizationStatus(for: .video) {
        case .authorized: .granted
        case .notDetermined: .notAsked
        default: .denied
        }
    }

    public func requestAccess() async -> CameraAccess {
        await AVCaptureDevice.requestAccess(for: .video) ? .granted : .denied
    }

    public func viewfinder(torch: Bool, onRead: @escaping (String, BarcodeFormat) -> Void, onLowLight: @escaping (Bool) -> Void) -> AnyView {
        AnyView(CameraView(torch: torch, onRead: onRead, onLowLight: onLowLight))
    }
}

private struct CameraView: UIViewRepresentable {
    let torch: Bool
    let onRead: (String, BarcodeFormat) -> Void
    let onLowLight: (Bool) -> Void

    func makeUIView(context: Context) -> PreviewView {
        let view = PreviewView()
        context.coordinator.start(in: view)
        return view
    }

    func updateUIView(_ view: PreviewView, context: Context) {
        context.coordinator.onRead = onRead
        context.coordinator.onLowLight = onLowLight
        context.coordinator.setTorch(torch)
    }

    static func dismantleUIView(_ view: PreviewView, coordinator: Coordinator) { coordinator.stop() }

    func makeCoordinator() -> Coordinator { Coordinator(onRead: onRead, onLowLight: onLowLight) }

    final class PreviewView: UIView {
        override class var layerClass: AnyClass { AVCaptureVideoPreviewLayer.self }
        var preview: AVCaptureVideoPreviewLayer { layer as! AVCaptureVideoPreviewLayer }
    }

    @MainActor
    final class Coordinator: NSObject, AVCaptureMetadataOutputObjectsDelegate {
        var onRead: (String, BarcodeFormat) -> Void
        var onLowLight: (Bool) -> Void
        private let session = AVCaptureSession()
        private var device: AVCaptureDevice?
        private var isoObservation: NSKeyValueObservation?
        private var dark = false

        init(onRead: @escaping (String, BarcodeFormat) -> Void, onLowLight: @escaping (Bool) -> Void) {
            self.onRead = onRead; self.onLowLight = onLowLight
        }

        func start(in view: PreviewView) {
            guard let device = AVCaptureDevice.default(.builtInWideAngleCamera, for: .video, position: .back),
                  let input = try? AVCaptureDeviceInput(device: device), session.canAddInput(input) else { return }
            self.device = device
            session.addInput(input)
            let output = AVCaptureMetadataOutput()
            guard session.canAddOutput(output) else { return }
            session.addOutput(output)
            output.setMetadataObjectsDelegate(self, queue: .main)
            output.metadataObjectTypes = [.ean13, .ean8, .upce].filter { output.availableMetadataObjectTypes.contains($0) }
            view.preview.session = session
            view.preview.videoGravity = .resizeAspectFill
            // Low light: the camera raises the ISO close to its maximum (the flashlight is offered, never turned on by itself).
            let maxISO = device.activeFormat.maxISO
            isoObservation = device.observe(\.iso, options: [.new]) { [weak self] d, _ in
                let isDark = d.iso >= maxISO * 0.8
                Task { @MainActor in
                    guard let self, isDark != self.dark else { return }
                    self.dark = isDark
                    self.onLowLight(isDark)
                }
            }
            // AVCaptureSession starts and stops off the main thread (it blocks); it is not Sendable, hence the unsafe capture.
            nonisolated(unsafe) let session = self.session
            DispatchQueue.global(qos: .userInitiated).async { session.startRunning() }
        }

        func stop() {
            isoObservation = nil
            setTorch(false)
            nonisolated(unsafe) let session = self.session
            DispatchQueue.global(qos: .userInitiated).async { session.stopRunning() }
        }

        func setTorch(_ on: Bool) {
            guard let device, device.hasTorch, (device.torchMode == .on) != on, (try? device.lockForConfiguration()) != nil else { return }
            device.torchMode = on ? .on : .off
            device.unlockForConfiguration()
        }

        nonisolated func metadataOutput(_ output: AVCaptureMetadataOutput, didOutput objects: [AVMetadataObject], from connection: AVCaptureConnection) {
            let codes = objects.compactMap { $0 as? AVMetadataMachineReadableCodeObject }.compactMap { o -> (String, BarcodeFormat)? in
                guard let value = o.stringValue else { return nil }
                switch o.type {
                case .ean13:
                    // iOS reports UPC-A as EAN-13 with a leading 0.
                    return (value, .ean13)
                case .ean8: return (value, .ean8)
                case .upce: return (value, .upcE)
                default: return nil
                }
            }
            MainActor.assumeIsolated { for (value, format) in codes { onRead(value, format) } }
        }
    }
}
#endif
