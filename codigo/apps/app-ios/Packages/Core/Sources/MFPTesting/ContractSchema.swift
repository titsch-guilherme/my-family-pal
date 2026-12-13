import Foundation

/// Client-side contract check (PR 68 review, strategy 1): validates a command body sent by an HTTP gateway against the
/// JSON Schema in `codigo/contratos`, with no extra dependency. It covers the subset the contracts use: `type`
/// (including type lists and `null`), `enum`, `required`, `properties`, `additionalProperties: false`, `items`,
/// `minLength`/`maxLength`, `pattern`, `minimum`/`maximum`/`exclusiveMinimum`, `multipleOf`, `minItems`/`maxItems` and
/// `format: date`. `x-*` annotations are ignored.
public enum ContractSchema {
    public enum LoadError: Error, CustomStringConvertible {
        case contractsNotFound(String)
        case missing(String)
        case invalid(String)
        public var description: String {
            switch self {
            case .contractsNotFound(let from): "codigo/contratos not found above \(from)"
            case .missing(let path): "contract not found: \(path)"
            case .invalid(let path): "contract is not a JSON object: \(path)"
            }
        }
    }

    /// `codigo/contratos` of the repository, found by walking up from a test file.
    public static func contractsRoot(from file: String = #filePath) throws -> URL {
        var dir = URL(fileURLWithPath: file).deletingLastPathComponent()
        while dir.path != "/" {
            let candidate = dir.appendingPathComponent("codigo/contratos")
            if FileManager.default.fileExists(atPath: candidate.path) { return candidate }
            dir = dir.deletingLastPathComponent()
        }
        throw LoadError.contractsNotFound(file)
    }

    /// URL of `codigo/contratos/<service>/<kind>/<name>.v1.json` (`kind`: `commands` or `queries`).
    public static func url(_ service: String, _ kind: String, _ name: String, major: Int = 1, file: String = #filePath) throws -> URL {
        try contractsRoot(from: file).appendingPathComponent("\(service)/\(kind)/\(name).v\(major).json")
    }

    public static func exists(_ service: String, _ kind: String, _ name: String, file: String = #filePath) -> Bool {
        (try? url(service, kind, name, file: file)).map { FileManager.default.fileExists(atPath: $0.path) } ?? false
    }

    /// The contract's schema as a JSON object.
    public static func load(_ service: String, _ kind: String, _ name: String, file: String = #filePath) throws -> [String: Any] {
        let u = try url(service, kind, name, file: file)
        guard let data = FileManager.default.contents(atPath: u.path) else { throw LoadError.missing(u.path) }
        guard let object = try JSONSerialization.jsonObject(with: data) as? [String: Any] else { throw LoadError.invalid(u.path) }
        return object
    }

    /// Violations of the JSON `body` (bytes sent on the wire) against `schema`; empty when it conforms.
    public static func violations(of body: Data, against schema: [String: Any]) -> [String] {
        guard let value = try? JSONSerialization.jsonObject(with: body, options: [.fragmentsAllowed]) else { return ["$: body is not JSON"] }
        return violations(value, schema, path: "$")
    }

    // MARK: Validation

    public static func violations(_ value: Any, _ schema: [String: Any], path: String) -> [String] {
        var out: [String] = []
        if let types = typeList(schema["type"]), !types.contains(where: { matches(value, type: $0) }) {
            return ["\(path): expected \(types.joined(separator: "|")), got \(describe(value))"]
        }
        if let options = schema["enum"] as? [Any], !options.contains(where: { equal($0, value) }) {
            out.append("\(path): \(describe(value)) is not one of the enum values")
        }
        if let s = value as? String {
            if let min = int(schema["minLength"]), s.count < min { out.append("\(path): shorter than \(min)") }
            if let max = int(schema["maxLength"]), s.count > max { out.append("\(path): longer than \(max)") }
            if let p = schema["pattern"] as? String, s.range(of: p, options: .regularExpression) == nil { out.append("\(path): does not match \(p)") }
            if schema["format"] as? String == "date", !isDate(s) { out.append("\(path): not a YYYY-MM-DD date") }
        }
        if let n = number(value) {
            if let min = double(schema["minimum"]), n < min { out.append("\(path): below \(min)") }
            if let max = double(schema["maximum"]), n > max { out.append("\(path): above \(max)") }
            if let min = double(schema["exclusiveMinimum"]), n <= min { out.append("\(path): not above \(min)") }
            if let step = double(schema["multipleOf"]), abs((n / step).rounded() - n / step) > 1e-6 { out.append("\(path): not a multiple of \(step)") }
        }
        if let object = value as? [String: Any] {
            let properties = schema["properties"] as? [String: Any] ?? [:]
            for key in (schema["required"] as? [String] ?? []) where object[key] == nil { out.append("\(path): missing required \(key)") }
            for (key, child) in object.sorted(by: { $0.key < $1.key }) {
                if let sub = properties[key] as? [String: Any] {
                    out += violations(child, sub, path: "\(path).\(key)")
                } else if (schema["additionalProperties"] as? Bool) == false {
                    out.append("\(path): unexpected property \(key)")
                }
            }
        }
        if let array = value as? [Any] {
            if let min = int(schema["minItems"]), array.count < min { out.append("\(path): fewer than \(min) items") }
            if let max = int(schema["maxItems"]), array.count > max { out.append("\(path): more than \(max) items") }
            if let items = schema["items"] as? [String: Any] {
                for (i, child) in array.enumerated() { out += violations(child, items, path: "\(path)[\(i)]") }
            }
        }
        return out
    }

    private static func typeList(_ raw: Any?) -> [String]? {
        if let one = raw as? String { return [one] }
        return raw as? [String]
    }

    private static func isBool(_ value: Any) -> Bool {
        guard let n = value as? NSNumber else { return false }
        return CFGetTypeID(n) == CFBooleanGetTypeID()
    }

    private static func number(_ value: Any) -> Double? {
        guard !isBool(value), let n = value as? NSNumber else { return nil }
        return n.doubleValue
    }

    private static func matches(_ value: Any, type: String) -> Bool {
        switch type {
        case "null": return value is NSNull
        case "boolean": return isBool(value)
        case "string": return value is String
        case "number": return number(value) != nil
        case "integer": return number(value).map { $0 == $0.rounded() } ?? false
        case "object": return value is [String: Any]
        case "array": return value is [Any]
        default: return true
        }
    }

    private static func equal(_ a: Any, _ b: Any) -> Bool {
        switch (a, b) {
        case (is NSNull, is NSNull): return true
        case (let x as String, let y as String): return x == y
        case (let x as NSNumber, let y as NSNumber): return isBool(x) == isBool(y) && x == y
        default: return false
        }
    }

    private static func isDate(_ s: String) -> Bool {
        guard s.range(of: #"^\d{4}-\d{2}-\d{2}$"#, options: .regularExpression) != nil else { return false }
        let f = DateFormatter()
        f.locale = Locale(identifier: "en_US_POSIX")
        f.timeZone = TimeZone(identifier: "UTC")
        f.dateFormat = "yyyy-MM-dd"
        return f.date(from: s).map { f.string(from: $0) == s } ?? false
    }

    private static func int(_ raw: Any?) -> Int? { (raw as? NSNumber)?.intValue }
    private static func double(_ raw: Any?) -> Double? { (raw as? NSNumber)?.doubleValue }

    private static func describe(_ value: Any) -> String {
        if value is NSNull { return "null" }
        if let n = value as? NSNumber, isBool(n) { return n.boolValue ? "true" : "false" }
        if let s = value as? String { return "\"\(s)\"" }
        if let n = number(value) { return String(n) }
        if value is [Any] { return "array" }
        if value is [String: Any] { return "object" }
        return String(describing: value)
    }
}
