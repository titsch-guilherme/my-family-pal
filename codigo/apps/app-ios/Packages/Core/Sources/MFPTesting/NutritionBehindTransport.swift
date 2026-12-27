import Foundation
import MFPContracts
import MFPNetworking

/// servico-alimentacao while its projection is one read behind a command (ADR-0078, DEC-900): the commands answer with
/// the version of `document`, the first read that waits for a version gets 409, and only the next ones find what was
/// written. A read that does not wait gets the old answer.
public actor NutritionBehindTransport: HTTPTransport {
    /// `versions` of each query, in order.
    public private(set) var asked: [String?] = []
    private let document: String, reply: String, old: String, new: String

    /// `reply`: the JSON members of the command reply besides `versions`; `old` and `new`: the bodies of the query.
    public init(document: String, reply: String, old: String, new: String) {
        self.document = document; self.reply = reply; self.old = old; self.new = new
    }

    /// A client of this service, with no real wait.
    public nonisolated func client() -> APIClient {
        APIClient(baseURL: URL(string: "https://api.example.test")!, transport: self, written: ReadYourWrites(wait: { _ in }))
    }

    public func send(_ request: URLRequest) async throws -> (Data, HTTPURLResponse) {
        let url = request.url!
        func answer(_ status: Int, _ body: String) -> (Data, HTTPURLResponse) {
            (Data(body.utf8), HTTPURLResponse(url: url, statusCode: status, httpVersion: nil,
                                              headerFields: ["Content-Type": status == 200 ? "application/json" : "application/problem+json"])!)
        }
        if url.path.contains("/commands/") {
            return answer(200, #"{"commandId":"c-1","status":"completed","versions":[{"aggregateId":"\#(document)","version":3}],\#(reply)}"#)
        }
        let versions = URLComponents(url: url, resolvingAgainstBaseURL: false)?.queryItems?.first { $0.name == "versions" }?.value
        asked.append(versions)
        guard versions != nil else { return answer(200, old) }
        if asked.count == 1 {
            return answer(409, #"{"type":"https://my-family-pal.com/errors/projection-behind","title":"Conflict","status":409,"code":"projection-behind"}"#)
        }
        return answer(200, new)
    }
}
