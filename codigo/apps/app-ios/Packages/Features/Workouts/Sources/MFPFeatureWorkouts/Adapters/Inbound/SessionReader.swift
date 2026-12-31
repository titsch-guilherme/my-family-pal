import MFPDesignSystem
import SwiftUI
#if os(iOS)
import UIKit
#endif

/// Where the screen reader goes when the control it was on leaves the workout by itself (DIV-2414 and DIV-2650). Anywhere
/// else, it stays where the person left it.
enum SessionReader {
    /// What the reader was on as the keyboard closed.
    enum Place: Equatable { case key, field, restLine, moved(String), elsewhere }

    /// The rest ended: its panel takes the reader that was on the rest or on "Pular descanso". While a set is typed the panel
    /// is a line, and the end is only announced.
    static func restTakes(_ spot: MfpReaderSpot?, typing: Bool) -> Bool { !typing && (spot == .rest || spot == .action) }

    /// The keyboard closed: where the reader goes, nil to leave it. The main action takes the reader that was left nowhere or
    /// whose control is gone: the keys and the line of the rest always go, and the field goes with the set it logged. A
    /// control that was made again somewhere else gets the reader back.
    static func destination(from place: Place, lost: Bool, logged: Bool) -> MfpReaderSpot? {
        switch place {
        case .key, .restLine: .action
        case .field: lost || logged ? .action : nil
        case .moved(let id): lost ? .moved(id) : nil
        case .elsewhere: lost ? .action : nil
        }
    }

    static func place(_ spot: MfpReaderSpot?, onKey: Bool) -> Place {
        switch spot {
        case .field: .field
        case .rest: .restLine
        case .moved(let id): .moved(id)
        case .action: .elsewhere
        case nil: onKey ? .key : .elsewhere
        }
    }

    /// Asked as the reader gets to a control, with the keyboard still open: as it closes, the footer comes down to its place.
    static func isKey(_ focused: CGRect?, keyboardTop: CGFloat?) -> Bool {
        guard let focused, let keyboardTop else { return false }
        return focused.midY >= keyboardTop
    }

    // MARK: VoiceOver

    @MainActor static var isOn: Bool {
        #if os(iOS)
        UIAccessibility.isVoiceOverRunning
        #else
        false
        #endif
    }

    /// VoiceOver got to another control.
    static var moves: NotificationCenter.Publisher {
        #if os(iOS)
        NotificationCenter.default.publisher(for: UIAccessibility.elementFocusedNotification)
        #else
        NotificationCenter.default.publisher(for: Notification.Name("SessionReader.none"))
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
