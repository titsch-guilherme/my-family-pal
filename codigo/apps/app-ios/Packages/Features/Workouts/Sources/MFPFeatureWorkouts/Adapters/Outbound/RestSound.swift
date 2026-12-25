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
}
