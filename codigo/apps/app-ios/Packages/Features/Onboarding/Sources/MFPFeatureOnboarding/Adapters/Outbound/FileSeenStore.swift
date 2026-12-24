import Foundation

/// The record in a small JSON file of its own in Application Support, `{"version":1,"seen":{"nutrition":2}}`, kept out of
/// the backup (ADR-0091 item 3): a new phone restored from the old one shows the tour again.
public actor FileSeenStore: SeenStore {
    static let fileName = "onboarding-seen.json"
    private static let formatVersion = 1

    nonisolated let file: URL
    /// What could not be written still counts until the app closes (RF-ONB-REGISTRO-001 C05).
    private var unsaved: Seen = [:]

    public init(folder: URL = .applicationSupportDirectory) { file = folder.appending(path: Self.fileName) }

    public func read() -> Seen { mergeSeen(stored(), unsaved) }

    public func record(_ change: Seen) {
        if change.isEmpty { return }
        let seen = mergeSeen(read(), change)
        do {
            try write(seen)
            unsaved = [:]
        } catch {
            unsaved = seen
        }
    }

    /// A missing or damaged file, or one of another format, is a record with nothing seen.
    private func stored() -> Seen {
        guard let data = try? Data(contentsOf: file),
              let record = try? JSONSerialization.jsonObject(with: data) as? [String: Any],
              record["version"] as? Int == Self.formatVersion, let seen = record["seen"] as? [String: Any] else { return [:] }
        return seen.compactMapValues { $0 as? Int }.filter { $0.value > 0 }
    }

    private func write(_ seen: Seen) throws {
        try FileManager.default.createDirectory(at: file.deletingLastPathComponent(), withIntermediateDirectories: true)
        let data = try JSONSerialization.data(withJSONObject: ["version": Self.formatVersion, "seen": seen], options: .sortedKeys)
        try data.write(to: file, options: .atomic)
        // An atomic write makes a new file, so the mark goes on again each time.
        var url = file
        var values = URLResourceValues()
        values.isExcludedFromBackup = true
        try url.setResourceValues(values)
    }
}
