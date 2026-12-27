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

    /// Descanso pulado, ajustado ou em pausa: o som que já começou para (RN-SAU-EXECUCAO-013 e -014).
    static func cancel() { MfpRestSoundPlayer.cancel() }
}
