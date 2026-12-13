import Foundation
import Testing
import MFPTelemetry

/// Redação na origem (ADR-0014 §1; padroes-obrigatorios §5 e §7 "teste automatizado de redação").
@Suite struct SanitizingTelemetryTests {
    final class Recorder: Telemetry, @unchecked Sendable {
        var events: [(String, [String: String])] = []
        var errors: [(String, String)] = []
        var lastTrace: String?
        var installation: String?
        func track(event: String, parameters: [String: String]) { events.append((event, parameters)) }
        func record(error: any Error, context: String) { errors.append((String(describing: error), context)) }
        func setLastTraceId(_ traceId: String) { lastTrace = traceId }
        func setInstallationId(_ id: String) { installation = id }
    }

    struct UserFacingError: Error, CustomStringConvertible {
        var description: String { "falhou para joao@example.com" }
    }

    @Test func dropsParametersWithEmailPhoneOrFreeText() {
        let recorder = Recorder()
        SanitizingTelemetry(recorder).track(event: "family.invite_shared", parameters: [
            "channel": "share_sheet", "email": "joao@example.com", "phone": "5511999998888", "note": "texto livre", "Key": "x",
        ])
        #expect(recorder.events.count == 1)
        #expect(recorder.events.first?.1 == ["channel": "share_sheet"])
    }

    @Test func ignoresEventNamesOutsideDomainAction() {
        let recorder = Recorder()
        SanitizingTelemetry(recorder).track(event: "Pedro abriu o app", parameters: [:])
        #expect(recorder.events.isEmpty)
    }

    @Test func errorsGoWithoutTheirMessage() {
        let recorder = Recorder()
        SanitizingTelemetry(recorder).record(error: UserFacingError(), context: "family.load")
        let (sent, context) = try! #require(recorder.errors.first)
        #expect(!sent.contains("joao"))
        #expect(sent.contains("UserFacingError"))
        #expect(context == "family.load")
    }

    @Test func acceptsOnlyW3CTraceIdsAndInstallationUUIDs() {
        let recorder = Recorder()
        let telemetry = SanitizingTelemetry(recorder)
        telemetry.setLastTraceId("joao@example.com")
        telemetry.setInstallationId("joao@example.com")
        #expect(recorder.lastTrace == nil && recorder.installation == nil)
        telemetry.setLastTraceId("4bf92f3577b34da6a3ce929d0e0e4736")
        telemetry.setInstallationId("0E5A3F5E-6C1A-4F7E-9A0E-3B1F0F1D2C3B")
        #expect(recorder.lastTrace == "4bf92f3577b34da6a3ce929d0e0e4736")
        #expect(recorder.installation == "0E5A3F5E-6C1A-4F7E-9A0E-3B1F0F1D2C3B")
    }
}
