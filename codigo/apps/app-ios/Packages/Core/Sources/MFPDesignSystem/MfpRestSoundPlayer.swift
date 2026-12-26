import Foundation
#if os(iOS)
import AudioToolbox
import AVFoundation
#endif

/// Plays one of the rest end sounds of the design system (05-design/design-system/sons, RN-SAU-EXECUCAO-013): three
/// warning pulses and the long "rest complete" tone, 4 s. Over the music, lowering its volume only while it plays. The
/// workout session plays it 3 s before the end of a rest; Preferências plays it once when the person picks it
/// (RF-SAU-EXECUCAO-014 C02).
@MainActor public enum MfpRestSoundPlayer {
    /// Where the long tone starts in the file: the end of the rest.
    static let toneAt: TimeInterval = 3
    /// The audio session is active, so the music of other apps is low.
    public private(set) static var holdsAudio = false

    #if os(iOS)
    private static var player: AVAudioPlayer?
    private static let ending = Ending()

    private final class Ending: NSObject, AVAudioPlayerDelegate {
        nonisolated func audioPlayerDidFinishPlaying(_ player: AVAudioPlayer, successfully flag: Bool) {
            let ended = ObjectIdentifier(player)
            // Another sound may have started since: the session is its own now.
            Task { @MainActor in if let now = MfpRestSoundPlayer.player, ObjectIdentifier(now) == ended { MfpRestSoundPlayer.letGo() } }
        }
    }

    /// The music goes back to its volume.
    private static func letGo() {
        player?.stop()
        player = nil
        try? AVAudioSession.sharedInstance().setActive(false, options: .notifyOthersOnDeactivation)
        holdsAudio = false
    }
    #endif

    /// `fileName` is a file of the app bundle (`rest-countdown.wav`, `rest-countdown-grave.wav`). Says whether it started.
    @discardableResult public static func play(fileName: String, bundle: Bundle = .main) -> Bool {
        #if os(iOS)
        let name = (fileName as NSString).deletingPathExtension
        guard let url = bundle.url(forResource: name, withExtension: "wav") else { return false }
        player?.stop()
        let session = AVAudioSession.sharedInstance()
        try? session.setCategory(.playback, options: [.mixWithOthers, .duckOthers])
        try? session.setActive(true)
        holdsAudio = true
        player = try? AVAudioPlayer(contentsOf: url)
        player?.delegate = ending
        if player?.play() == true { return true }
        letGo()
        return false
        #else
        return false
        #endif
    }

    /// The rest was skipped, adjusted or paused: the pulses stop and "rest complete" does not sound. Once the long tone has
    /// started the rest is over, and it plays to its end.
    public static func cancel() {
        #if os(iOS)
        if let player, player.currentTime < toneAt { MfpRestSoundPlayer.letGo() }
        #endif
    }

    /// End of the rest with the app open (RN-SAU-EXECUCAO-005); out of it, the local notice vibrates.
    public static func vibrate() {
        #if os(iOS)
        AudioServicesPlaySystemSound(kSystemSoundID_Vibrate)
        #endif
    }
}
