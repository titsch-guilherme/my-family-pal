import Foundation
import MFPContracts
import MFPNetworking

/// The family service while its projection is one read behind version 2 of the family `f-1` (ADR-0078): the first read of
/// the members does not have "Leo", who was just added, and answers 409 to whoever waits for that version.
public actor FamilyBehindTransport: HTTPTransport {
    /// `minVersion` of each read of the members.
    public private(set) var asked: [String?] = []

    public init() {}

    /// A client of this service, with the version a command of Família wrote and no real wait.
    public static func client() async -> (APIClient, FamilyBehindTransport) {
        let transport = FamilyBehindTransport()
        let written = ReadYourWrites(wait: { _ in })
        await written.record([AggregateVersion(aggregateId: "f-1", version: 2)])
        return (APIClient(baseURL: URL(string: "https://api.example.test")!, transport: transport, written: written), transport)
    }

    public func send(_ request: URLRequest) async throws -> (Data, HTTPURLResponse) {
        let url = request.url!
        func answer(_ status: Int, _ body: String) -> (Data, HTTPURLResponse) {
            (Data(body.utf8), HTTPURLResponse(url: url, statusCode: status, httpVersion: nil,
                                              headerFields: ["Content-Type": status == 200 ? "application/json" : "application/problem+json"])!)
        }
        switch url.lastPathComponent {
        case "GetMyContext":
            return answer(200, #"{"userId":"u-1","displayName":"Guilherme","family":{"familyId":"f-1","name":"Silva","memberId":"m-1","kind":"adult","role":"admin"},"guardianOf":[]}"#)
        case "ListFamilyMembers":
            let minVersion = URLComponents(url: url, resolvingAgainstBaseURL: false)?.queryItems?.first { $0.name == "minVersion" }?.value
            asked.append(minVersion)
            if asked.count == 1, minVersion != nil {
                return answer(409, #"{"type":"https://my-family-pal.com/errors/projection-behind","title":"Conflict","status":409,"code":"projection-behind"}"#)
            }
            let leo = asked.count == 1 ? "" : #",{"memberId":"m-2","displayName":"Leo","kind":"dependent","status":"active"}"#
            return answer(200, #"{"items":[{"memberId":"m-1","displayName":"Guilherme","kind":"adult","role":"admin","status":"active"}\#(leo)],"nextToken":null}"#)
        default:
            return answer(404, #"{"type":"about:blank","title":"Not found","status":404}"#)
        }
    }
}
