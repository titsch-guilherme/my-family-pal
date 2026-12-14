import Synchronization

/// The account was created in this run of the app (terms accepted, RF-IDF-AUTH-011) and no read has shown it yet.
/// RegisterUserAccount answers before GetMyContext has the account; while this is set, "Criar sua família" reads
/// again instead of taking "no account" as true and sending the person back to the terms (E2E journey 01 against
/// dev, 2026-12-14: the projection took 9.5 s).
public enum NewAccount {
    private static let flag = Mutex(false)

    public static var awaitingRead: Bool {
        get { flag.withLock { $0 } }
        set { flag.withLock { $0 = newValue } }
    }
}
