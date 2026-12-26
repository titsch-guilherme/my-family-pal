import Foundation
#if os(iOS)
import AudioToolbox
import AVFoundation
#endif

/// Som de contagem do fim do descanso com o app aberto (ADR-0039): toca por cima da música, baixando o volume dela.
@MainActor enum RestSound {
    #if os(iOS)
    private static var player: AVAudioPlayer?
    #endif

    /// Fim do descanso com o app aberto (RN-SAU-EXECUCAO-005); fora dele, o aviso local vibra.
    static func vibrate() {
        #if os(iOS)
        AudioServicesPlaySystemSound(kSystemSoundID_Vibrate)
        #endif
    }

    static func play(bundle: Bundle = .main) {
        #if os(iOS)
        guard let url = bundle.url(forResource: "rest-countdown", withExtension: "wav") else { return }
        let session = AVAudioSession.sharedInstance()
        try? session.setCategory(.playback, options: [.mixWithOthers, .duckOthers])
        try? session.setActive(true)
        player = try? AVAudioPlayer(contentsOf: url)
        player?.play()
        #endif
    }
}
