import Foundation

/// The `Idempotency-Key` of the commands that create something (ADR-0020). When the answer is lost, the service may have done
/// the command: the person trying again sends the same body, so it goes with the same key and the service answers with what it
/// made, instead of making another one. Another body is another action and gets its own key (the service refuses a known key
/// with another body).
///
/// The key is forgotten when the creation is answered: from there on, the same body is a new wish, such as copying the same
/// workout again. It is also forgotten when a command that may undo what was made is answered. The other commands leave it: one
/// save may send several, such as the health profile before the body assessment. Kept in memory only, one per signed-in account.
public struct CreationKeys: Sendable {
    private struct Creation: Hashable { let command: String, body: Data }
    private var unanswered: [Creation: String] = [:]
    private let newKey: @Sendable () -> String

    public init(newKey: @escaping @Sendable () -> String = { UUID().uuidString.lowercased() }) { self.newKey = newKey }

    /// The key of the attempt without an answer, or a new one. Kept before sending, for who leaves the screen meanwhile.
    public mutating func key(_ command: String, _ body: some Encodable) throws -> String {
        let creation = try Self.creation(command, body)
        if let key = unanswered[creation] { return key }
        let key = newKey()
        unanswered[creation] = key
        return key
    }

    /// The answer was lost: the key stays, even if it was forgotten since it was sent.
    public mutating func lost(_ command: String, _ body: some Encodable, key: String) throws {
        unanswered[try Self.creation(command, body)] = key
    }

    /// The creation was answered.
    public mutating func made(_ command: String, _ body: some Encodable) throws {
        unanswered[try Self.creation(command, body)] = nil
    }

    /// `command`, a name or a path, was answered: after a deletion, an edit, or another plan in use, making the same thing again
    /// is a new wish. With the old key the service would answer with the item already changed, and nothing new would be made.
    public mutating func answered(_ command: String) {
        let name = command.split(separator: "/").last ?? ""
        if Self.undoes.contains(where: name.hasPrefix) { unanswered = [:] }
    }

    private static let undoes = ["Delete", "Remove", "Archive", "Choose", "Set", "Copy", "UpdateWorkout", "UpdateCustomExercise", "UpdateGoal",
                                 "UpdateProgressEntry"]

    private static func creation(_ command: String, _ body: some Encodable) throws -> Creation {
        let encoder = JSONEncoder()
        // The keys of a dictionary come in any order: the same body must be the same bytes.
        encoder.outputFormatting = .sortedKeys
        return Creation(command: command, body: try encoder.encode(body))
    }
}
