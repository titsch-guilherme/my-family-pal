import SwiftUI

// Stroke glyphs of the design system: the SVG paths the approved prototypes draw (24 grid, 2 pt stroke, round caps
// and joins). SF Symbols have other shapes and weights; components and screens use these to look the same on every
// platform.

/// Glyph paths shared by the screens (24 × 24 grid).
public enum MfpGlyph {
    public static let home = "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"
    public static let food = "M7 3v8M4 3v5a3 3 0 0 0 3 3 3 3 0 0 0 3-3V3M7 11v10M17 21V3c-2.5 1.5-3.5 4-3.5 7.5 0 1.7 1.5 2.5 3.5 2.5"
    public static let health = "M3 12h4l2-6 4 12 2-6h6"
    /// Dumbbell (Workouts), as the Dependent prototype draws it.
    public static let workout = "M6.5 6.5 17.5 17.5M4 9l5-5M15 20l5-5M2 11l2-2M13 22l2-2M11 2l-2 2M22 13l-2 2"
    public static let assistant = "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"
    public static let family = "M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20M10 12a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M20 20v-1.5a3.5 3.5 0 0 0-2.5-3.3M15.5 5.2a3.5 3.5 0 0 1 0 6.6"
    public static let edit = "M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"
    public static let add = "M12 5v14M5 12h14"
    /// Copy (two sheets).
    public static let copy = "M9 9h10a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V10a1 1 0 0 1 1-1zM5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"
    public static let document = "M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M9 13h6M9 17h6"
    /// Alert triangle of destructive dialogs (`mfp-dialog__icon`).
    public static let warning = "M12 3 2 21h20zM12 10v5M12 18v.5"
    /// Broken link (invite unavailable).
    public static let linkBroken = "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1M4 4l16 16"
    public static let check = "M20 6 9 17l-5-5"
    /// Person with a cross (account already in a family).
    public static let personBlocked = "M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20M10 12a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M17 8l4 4M21 8l-4 4"
    public static let wifiOff = "M2 8.8a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M12 20h.01M3 3l18 18"
    public static let link = "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"
    /// No icon (banners drawn without one).
    /// Shield (the Invite "Perfil gerenciado por você" Banner).
    public static let shield = "M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6z"
    /// Share (arrow up out of the box): "Convite por link" Banner and "Compartilhar convite" button.
    public static let share = "M12 15V3M8 7l4-4 4 4M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"
    public static let none = ""
    /// Drag handle (six dots), as in the Customize navigation prototype.
    public static let dragHandle = "M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01"
    public static let info = "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zM12 11v5M12 7.5v.5"
    public static let clock = "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zM12 7v5l3 2"
    public static let lock = "M7 11h10a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2zM8 11V8a4 4 0 0 1 8 0v3"
    public static let alert = "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zM12 7v6M12 16.5v.5"
}

/// A stroke glyph drawn from an SVG path, in the current foreground style.
public struct StrokeGlyph: View {
    let path: String
    let lineWidth: CGFloat
    public init(_ path: String, lineWidth: CGFloat = 2) { self.path = path; self.lineWidth = lineWidth }
    public var body: some View {
        SVGPathShape(path)
            .stroke(style: StrokeStyle(lineWidth: lineWidth, lineCap: .round, lineJoin: .round))
            .aspectRatio(1, contentMode: .fit)
    }
}

/// An SVG path (M L H V C S Q A Z, absolute and relative) on the 24 grid, scaled to the frame.
public struct SVGPathShape: Shape {
    let d: String
    public init(_ d: String) { self.d = d }

    public func path(in rect: CGRect) -> Path {
        let scale = min(rect.width, rect.height) / 24
        let raw = Self.parse(d)
        return raw.applying(CGAffineTransform(scaleX: scale, y: scale).concatenating(CGAffineTransform(translationX: rect.minX, y: rect.minY)))
    }

    static func parse(_ d: String) -> Path {
        var p = Path()
        var tokens = tokenize(d)[...]
        var cmd: Character = "M"
        var cur = CGPoint.zero, start = CGPoint.zero, lastCtrl: CGPoint?
        func num() -> CGFloat { guard case .number(let n)? = tokens.first else { return 0 }; tokens = tokens.dropFirst(); return n }
        func flag() -> Bool { num() != 0 }
        while let t = tokens.first {
            if case .command(let c) = t { cmd = c; tokens = tokens.dropFirst() }
            let rel = cmd.isLowercase
            let o = rel ? cur : .zero
            switch cmd.uppercased().first! {
            case "M":
                cur = CGPoint(x: o.x + num(), y: o.y + num()); start = cur; p.move(to: cur)
                cmd = rel ? "l" : "L"; lastCtrl = nil
            case "L": cur = CGPoint(x: o.x + num(), y: o.y + num()); p.addLine(to: cur); lastCtrl = nil
            case "H": cur.x = (rel ? cur.x : 0) + num(); p.addLine(to: cur); lastCtrl = nil
            case "V": cur.y = (rel ? cur.y : 0) + num(); p.addLine(to: cur); lastCtrl = nil
            case "C":
                let c1 = CGPoint(x: o.x + num(), y: o.y + num()), c2 = CGPoint(x: o.x + num(), y: o.y + num())
                cur = CGPoint(x: o.x + num(), y: o.y + num()); p.addCurve(to: cur, control1: c1, control2: c2); lastCtrl = c2
            case "S":
                let c1 = lastCtrl.map { CGPoint(x: 2 * cur.x - $0.x, y: 2 * cur.y - $0.y) } ?? cur
                let c2 = CGPoint(x: o.x + num(), y: o.y + num())
                cur = CGPoint(x: o.x + num(), y: o.y + num()); p.addCurve(to: cur, control1: c1, control2: c2); lastCtrl = c2
            case "Q":
                let c = CGPoint(x: o.x + num(), y: o.y + num())
                cur = CGPoint(x: o.x + num(), y: o.y + num()); p.addQuadCurve(to: cur, control: c); lastCtrl = nil
            case "A":
                let rx = num(), ry = num(), rot = num(), large = flag(), sweep = flag()
                let end = CGPoint(x: o.x + num(), y: o.y + num())
                arc(&p, from: cur, to: end, rx: rx, ry: ry, rotation: rot, large: large, sweep: sweep)
                cur = end; lastCtrl = nil
            case "Z": p.closeSubpath(); cur = start; lastCtrl = nil
            default: tokens = tokens.dropFirst()
            }
        }
        return p
    }

    private enum Token { case command(Character), number(CGFloat) }

    private static func tokenize(_ d: String) -> [Token] {
        var out: [Token] = [], buf = ""
        func flush() { if let n = Double(buf) { out.append(.number(CGFloat(n))) }; buf = "" }
        for ch in d {
            if ch.isLetter && ch != "e" { flush(); out.append(.command(ch)) }
            else if ch == "-" && !buf.isEmpty && buf.last != "e" { flush(); buf = "-" }
            else if ch == "." && buf.contains(".") { flush(); buf = "." }
            else if ch == " " || ch == "," { flush() }
            else { buf.append(ch) }
        }
        flush()
        return out
    }

    /// SVG elliptical arc (endpoint parameterization) as cubic Béziers.
    private static func arc(_ p: inout Path, from p0: CGPoint, to p1: CGPoint, rx: CGFloat, ry: CGFloat, rotation: CGFloat, large: Bool, sweep: Bool) {
        var rx = abs(rx), ry = abs(ry)
        guard rx > 0, ry > 0, p0 != p1 else { p.addLine(to: p1); return }
        let phi = rotation * .pi / 180, cosP = cos(phi), sinP = sin(phi)
        let dx = (p0.x - p1.x) / 2, dy = (p0.y - p1.y) / 2
        let x1 = cosP * dx + sinP * dy, y1 = -sinP * dx + cosP * dy
        let lambda = (x1 * x1) / (rx * rx) + (y1 * y1) / (ry * ry)
        if lambda > 1 { rx *= sqrt(lambda); ry *= sqrt(lambda) }
        let num = rx * rx * ry * ry - rx * rx * y1 * y1 - ry * ry * x1 * x1
        let den = rx * rx * y1 * y1 + ry * ry * x1 * x1
        var coef = sqrt(max(0, num / den))
        if large == sweep { coef = -coef }
        let cxp = coef * rx * y1 / ry, cyp = -coef * ry * x1 / rx
        let cx = cosP * cxp - sinP * cyp + (p0.x + p1.x) / 2, cy = sinP * cxp + cosP * cyp + (p0.y + p1.y) / 2
        func angle(_ ux: CGFloat, _ uy: CGFloat, _ vx: CGFloat, _ vy: CGFloat) -> CGFloat {
            let a = atan2(ux * vy - uy * vx, ux * vx + uy * vy); return a
        }
        let theta1 = angle(1, 0, (x1 - cxp) / rx, (y1 - cyp) / ry)
        var delta = angle((x1 - cxp) / rx, (y1 - cyp) / ry, (-x1 - cxp) / rx, (-y1 - cyp) / ry)
        if !sweep && delta > 0 { delta -= 2 * .pi } else if sweep && delta < 0 { delta += 2 * .pi }
        let segments = Int(ceil(abs(delta) / (.pi / 2)))
        let step = delta / CGFloat(segments)
        let t = 4 / 3 * tan(step / 4)
        var a1 = theta1
        func point(_ a: CGFloat) -> CGPoint {
            CGPoint(x: cx + rx * cos(a) * cosP - ry * sin(a) * sinP, y: cy + rx * cos(a) * sinP + ry * sin(a) * cosP)
        }
        func deriv(_ a: CGFloat) -> CGPoint {
            CGPoint(x: -rx * sin(a) * cosP - ry * cos(a) * sinP, y: -rx * sin(a) * sinP + ry * cos(a) * cosP)
        }
        for _ in 0..<segments {
            let a2 = a1 + step
            let s = point(a1), e = point(a2), d1 = deriv(a1), d2 = deriv(a2)
            p.addCurve(to: e, control1: CGPoint(x: s.x + t * d1.x, y: s.y + t * d1.y), control2: CGPoint(x: e.x - t * d2.x, y: e.y - t * d2.y))
            a1 = a2
        }
    }
}
