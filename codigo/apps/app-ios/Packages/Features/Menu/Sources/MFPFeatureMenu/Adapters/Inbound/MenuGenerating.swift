import MFPDesignSystem
import SwiftUI

// "Gerando o cardápio" (RF-ALI-CARDAPIO-018, RN-ALI-CARDAPIO-023; prototype Cardapio, states gerando, gerandoDemorado and
// gerandoMovimentoReduzido): the scene of the module tour, one light phrase at a time and a bar that never promises the end.

struct WaitingPhrase: Equatable {
    let text: String, scene: MfpScene

    /// The first one always opens; the others are drawn again at each generation.
    static func shuffled(using random: inout some RandomNumberGenerator) -> [WaitingPhrase] { [all[0]] + all.dropFirst().shuffled(using: &random) }

    static var all: [WaitingPhrase] {
        [.init(text: T.menuWaitingRecipes, scene: .menuRecipes), .init(text: T.menuWaitingBroccoli, scene: .nutrition),
         .init(text: T.menuWaitingRice, scene: .menuScale), .init(text: T.menuWaitingSeconds, scene: .family),
         .init(text: T.menuWaitingPot, scene: .menuPot), .init(text: T.menuWaitingDessert, scene: .menuWeek),
         .init(text: T.menuWaitingBread, scene: .nutrition), .init(text: T.menuWaitingProtein, scene: .menuScale),
         .init(text: T.menuWaitingDifferent, scene: .menuRecipes), .init(text: T.menuWaitingSeasoning, scene: .menuPot),
         .init(text: T.menuWaitingLunchbox, scene: .family), .init(text: T.menuWaitingTable, scene: .menuWeek)]
    }
    static var slow: WaitingPhrase { .init(text: T.menuWaitingSlow, scene: .menuPot) }
}

/// Where the wait is: how many phrases went by and whether it is taking long.
struct WaitingPace: Equatable {
    static let phrase = Duration.milliseconds(1600), slowAfter = Duration.seconds(15)
    /// Long enough to see the bar complete.
    static let fullBar = Duration.milliseconds(400)
    static let leastPhrases = 3

    var turn = 0
    var slow = false

    /// With less motion there is no least time: the menu shows as soon as it is ready.
    func isComplete(ready: Bool, still: Bool) -> Bool { ready && (still || slow || turn >= Self.leastPhrases) }

    /// Each phrase takes a fifth of what is left; only the end fills the bar.
    func progress(complete: Bool) -> Double { complete ? 1 : slow ? 0.92 : min(0.92, (1 - pow(0.8, Double(turn + 1)))) }
}

extension EnvironmentValues {
    /// The states of the captures that depend on the clock and on the device (gerandoDemorado, gerandoMovimentoReduzido).
    @Entry var menuWaitingSlow = false
    @Entry var menuWaitingStill = false
}

/// On screen from the request to `onDone`, which comes after `ready` and the least number of phrases.
struct GeneratingPanel: View {
    let ready: Bool
    let onDone: () -> Void
    @State private var phrases: [WaitingPhrase]
    @State private var clock: WaitingPace
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.menuWaitingSlow) private var alreadySlow
    @Environment(\.menuWaitingStill) private var alwaysStill

    private var still: Bool { reduceMotion || alwaysStill }
    private var pace: WaitingPace { WaitingPace(turn: clock.turn, slow: clock.slow || alreadySlow) }

    init(ready: Bool, pace: WaitingPace = WaitingPace(), onDone: @escaping () -> Void) {
        self.ready = ready; self.onDone = onDone
        var random = SystemRandomNumberGenerator()
        _clock = State(initialValue: pace)
        _phrases = State(initialValue: WaitingPhrase.shuffled(using: &random))
    }

    var body: some View {
        let complete = pace.isComplete(ready: ready, still: still)
        let phrase = pace.slow ? WaitingPhrase.slow : phrases[pace.turn % phrases.count]
        VStack(spacing: MfpSpace.s4) {
            MfpModuleScene(phrase.scene, still: still)
                .padding(MfpSpace.s6)
                .frame(maxWidth: 480).frame(height: 280)
                .background(MfpColor.bgSubtle, in: .rect(cornerRadius: MfpRadius.xl))
                .accessibilityHidden(true)
            Text(pace.slow ? phrase.text : phrase.text + "…")
                .font(MfpFont.serif(24, .title2)).foregroundStyle(MfpColor.textPrimary).mfpLineHeight(1.25, size: 24, serif: true)
                .multilineTextAlignment(.center)
                .id(pace.slow ? -1 : pace.turn)
                .transition(still ? .identity : .asymmetric(insertion: .opacity.combined(with: .offset(y: 8)), removal: .identity))
                .frame(maxWidth: 360, minHeight: 62)
                .accessibilityHidden(true)
            MfpProgressBar(T.menuGeneratingTitle, value: pace.progress(complete: complete), showLabel: false)
                .frame(maxWidth: 320)
                .animation(still ? nil : .easeOut(duration: 0.7), value: pace.progress(complete: complete))
                .accessibilityHidden(true)
            ZStack {
                if ready, !complete { MfpButton(T.menuWaitingSeeNow, variant: .text, fullWidth: false, action: onDone) }
            }
            .frame(minHeight: 48)
        }
        .animation(still ? nil : .easeOut(duration: 0.32), value: pace)
        .padding(.top, 4).padding(.bottom, MfpSpace.s2)
        .frame(maxWidth: .infinity)
        // VoiceOver hears that it started and that it is ready, not the phrases.
        .overlay(alignment: .top) {
            Color.clear.frame(height: 1).accessibilityElement().accessibilityLabel(ready ? T.menuWaitingReady : T.menuGeneratingTitle)
        }
        .onAppear { AccessibilityNotification.Announcement(ready ? T.menuWaitingReady : T.menuGeneratingTitle).post() }
        .onChange(of: ready) { _, now in if now { AccessibilityNotification.Announcement(T.menuWaitingReady).post() } }
        .task {
            while !Task.isCancelled {
                try? await Task.sleep(for: WaitingPace.phrase)
                if !Task.isCancelled { clock.turn += 1 }
            }
        }
        .task {
            try? await Task.sleep(for: WaitingPace.slowAfter)
            if !Task.isCancelled { clock.slow = true }
        }
        .task(id: complete) {
            guard complete else { return }
            if !still { try? await Task.sleep(for: WaitingPace.fullBar) }
            if !Task.isCancelled { onDone() }
        }
    }
}
