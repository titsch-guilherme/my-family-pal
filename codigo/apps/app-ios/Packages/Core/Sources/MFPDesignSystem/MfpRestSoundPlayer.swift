import Foundation
#if os(iOS)
import AudioToolbox
import AVFoundation
#endif

/// Plays one of the rest end sounds of the design system (05-design/design-system/sons, RN-SAU-EXECUCAO-013): three
/// warning pulses and the long "rest complete" tone, 4 s. Over the music, lowering its volume. The workout session plays
/// it 3 s before the end of a rest; Preferências plays it once when the person picks it (RF-SAU-EXECUCAO-014 C02).
@MainActor public enum MfpRestSoundPlayer {
    #if os(iOS)
    private static var player: AVAudioPlayer?
    #endif

    /// `fileName` is a file of the app bundle (`rest-countdown.wav`, `rest-countdown-grave.wav`). Says whether it started.
    @discardableResult public static func play(fileName: String, bundle: Bundle = .main) -> Bool {
        #if os(iOS)
        let name = (fileName as NSString).deletingPathExtension
        guard let url = bundle.url(forResource: name, withExtension: "wav") else { return false }
        let session = AVAudioSession.sharedInstance()
        try? session.setCategory(.playback, options: [.mixWithOthers, .duckOthers])
        try? session.setActive(true)
        player = try? AVAudioPlayer(contentsOf: url)
        return player?.play() ?? false
        #else
        return false
        #endif
    }

    /// End of the rest with the app open (RN-SAU-EXECUCAO-005); out of it, the local notice vibrates.
    public static func vibrate() {
        #if os(iOS)
        AudioServicesPlaySystemSound(kSystemSoundID_Vibrate)
        #endif
    }
}
