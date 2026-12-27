import Foundation
import MFPDesignSystem
import MFPNavigation

/// Som do fim do descanso com o app aberto (ADR-0039): três pulsos e o sinal longo, 4 s, no som da conta (Clássico ou
/// Grave, RF-SAU-EXECUCAO-014). Toca por cima da música, baixando o volume dela.
@MainActor enum RestSoundPlayer {
    static func vibrate() { MfpRestSoundPlayer.vibrate() }

    static func play(_ sound: MFPNavigation.RestSound = RestSoundInUse.shared.sound) {
        MfpRestSoundPlayer.play(fileName: sound.fileName)
    }

    /// The signals of the clock of a set are the ones of the rest, and follow the same option: off, only the vibration stays
    /// (RN-SAU-EXECUCAO-017).
    static func signal(_ cue: SetTimerCue, soundOn: Bool) {
        switch cue {
        case .lastSeconds: if soundOn { play() }
        case .switchSides, .end: vibrate()
        case .target: if soundOn { play() }; vibrate()
        }
    }

    /// Descanso pulado, ajustado ou em pausa: o som que já começou para (RN-SAU-EXECUCAO-013 e -014).
    static func cancel() { MfpRestSoundPlayer.cancel() }
}
