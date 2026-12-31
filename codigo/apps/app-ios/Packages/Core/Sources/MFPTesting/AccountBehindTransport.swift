import Foundation
import MFPContracts
import MFPNetworking

/// The identity service while its projection is behind the account `u-1`, which just accepted an invite (ADR-0078): who does
/// not wait for the version of the account still gets the previous family, `f-0`.
public actor AccountBehindTransport: HTTPTransport {
    /// `minVersion` of each read of the account.
    public private(set) var asked: [String?] = []
    /// While the first read travels, another one waits for the version and forgets it (DIV-1999): the projection has it by then.
    private var overtaking: ReadYourWrites?
    private var caughtUp = false

    public init(overtaking: ReadYourWrites? = nil) { self.overtaking = overtaking }

    /// A client of this service and no real wait. `accepted`: the version the accepted invite wrote; nil when nothing was written.
    /// `overtaken`: another module reads the account while the first read travels.
    public static func client(accepted: Int? = 5, overtaken: Bool = false) async -> (APIClient, AccountBehindTransport) {
        let written = ReadYourWrites(wait: { _ in })
        let transport = AccountBehindTransport(overtaking: overtaken ? written : nil)
        if let accepted { await written.record([AggregateVersion(aggregateId: "u-1", version: accepted)]) }
        return (APIClient(baseURL: URL(string: "https://api.example.test")!, transport: transport, written: written), transport)
    }

    public func send(_ request: URLRequest) async throws -> (Data, HTTPURLResponse) {
        let url = request.url!
        func answer(_ status: Int, _ body: String) -> (Data, HTTPURLResponse) {
            (Data(body.utf8), HTTPURLResponse(url: url, statusCode: status, httpVersion: nil,
                                              headerFields: ["Content-Type": status == 200 ? "application/json" : "application/problem+json"])!)
        }
        guard url.lastPathComponent == "GetMyContext" else {
            return answer(404, #"{"type":"about:blank","title":"Not found","status":404}"#)
        }
        let minVersion = URLComponents(url: url, resolvingAgainstBaseURL: false)?.queryItems?.first { $0.name == "minVersion" }?.value
        asked.append(minVersion)
        let (family, member) = minVersion == nil && !caughtUp ? ("f-0", "m-0") : ("f-1", "m-1")
        if let written = overtaking {
            overtaking = nil
            try await written.read("u-1") { _ in }
            caughtUp = true
        }
        return answer(200, #"{"userId":"u-1","displayName":"Guilherme","family":{"familyId":"\#(family)","name":"Silva","memberId":"\#(member)","kind":"adult","role":"member"},"guardianOf":[]}"#)
    }
}
