import SwiftUI

/// Large text on a phone, where two columns cut names and break words (RNF-USAB-005, DIV-2635): the screens of Saúde then use
/// one column, and a name goes on to the next line. Nothing changes with the usual text, nor on a tablet.
@propertyWrapper public struct MfpLargeTextOnPhone: DynamicProperty {
    @Environment(\.dynamicTypeSize) private var size
    @Environment(\.horizontalSizeClass) private var width
    @Environment(\.verticalSizeClass) private var height
    public init() {}
    public var wrappedValue: Bool { size.isAccessibilitySize && (width == .compact || height == .compact) }
}

/// RN-SAU-EXECUCAO-019: with the phone on its side, whether the current set, the low strip of the rest or of the clock and
/// the main action fit together. When they do not (a large text), the strip and the action go after the set and scroll.
public enum MfpLowFooter {
    /// - Parameter space: from the end of the fixed top of the screen to its bottom.
    public static func fits(space: CGFloat, textScale: CGFloat) -> Bool {
        // The set with the header of the table (80), the strip (56) and the action (68), of which 40 is padding.
        space >= 164 * max(textScale, 1) + 40
    }
}
