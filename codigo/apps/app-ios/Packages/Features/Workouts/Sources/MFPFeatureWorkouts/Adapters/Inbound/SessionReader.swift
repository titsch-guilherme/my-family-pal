import MFPDesignSystem
import SwiftUI
#if os(iOS)
import UIKit
#endif

/// Where the screen reader goes when the control it was on leaves the workout by itself (DIV-2414 and DIV-2650). Anywhere
/// else, it stays where the person left it.
enum SessionReader {
    /// What the reader was on as the keyboard closed.
    enum Place: Equatable { case key, field, restLine, elsewhere }

    /// The rest ended: its panel takes the reader that was on the rest or on "Pular descanso". While a set is typed the panel
    /// is a line, and the end is only announced.
    static func restTakes(_ spot: MfpReaderSpot?, typing: Bool) -> Bool { !typing && (spot == .rest || spot == .action) }

    /// The keyboard closed: the main action takes the reader that was left nowhere or whose control is gone. The keys and
    /// the line of the rest always go; the field goes with the set it logged.
    static func actionTakes(from place: Place, lost: Bool, logged: Bool) -> Bool {
        switch place {
        case .key, .restLine: true
        case .field: lost || logged
        case .elsewhere: lost
        }
    }

    static func place(_ spot: MfpReaderSpot?, focused: CGRect?, keyboardTop: CGFloat?) -> Place {
        switch spot {
        case .field: .field
        case .rest: .restLine
        case .action: .elsewhere
        case nil: if let focused, let keyboardTop, focused.midY >= keyboardTop { .key } else { .elsewhere }
        }
    }

    // MARK: VoiceOver

    @MainActor static var isOn: Bool {
        #if os(iOS)
        UIAccessibility.isVoiceOverRunning
        #else
        false
        #endif
    }

    /// The frame on the screen of what VoiceOver is on; nil with it nowhere.
    @MainActor static var focused: CGRect? {
        #if os(iOS)
        (UIAccessibility.focusedElement(using: .notificationVoiceOver) as? NSObject)?.accessibilityFrame
        #else
        nil
        #endif
    }
}
