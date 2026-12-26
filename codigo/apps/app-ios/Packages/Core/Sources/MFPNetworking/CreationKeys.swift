import Foundation

/// The `Idempotency-Key` of the commands that create something (ADR-0020). When the answer is lost, the service may have done
/// the command: the person trying again sends the same body, so it goes with the same key and the service answers with what it
/// made, instead of making another one. Another body is another action and gets its own key (the service refuses a known key
/// with another body).
///
/// The keys are forgotten on the first command that is answered: from there on, the same body is a new wish, such as copying
/// the same workout again. Kept in memory only, one per signed-in account.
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

    /// The answer was lost: the key stays, even if another command was answered since it was sent.
    public mutating func lost(_ command: String, _ body: some Encodable, key: String) throws {
        unanswered[try Self.creation(command, body)] = key
    }

    /// A command was answered.
    public mutating func answered() { unanswered = [:] }

    private static func creation(_ command: String, _ body: some Encodable) throws -> Creation {
        let encoder = JSONEncoder()
        // The keys of a dictionary come in any order: the same body must be the same bytes.
        encoder.outputFormatting = .sortedKeys
        return Creation(command: command, body: try encoder.encode(body))
    }
}
