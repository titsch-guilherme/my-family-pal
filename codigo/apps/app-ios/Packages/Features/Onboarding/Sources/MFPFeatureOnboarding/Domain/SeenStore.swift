/// The record of this installation (ADR-0091 item 3). It holds nothing about the person, and signing out keeps it.
public protocol SeenStore: Sendable {
    func read() async -> Seen
    /// Adds to the record; a revision already recorded never goes down. Never fails: see RF-ONB-REGISTRO-001 C05.
    func record(_ change: Seen) async
}
