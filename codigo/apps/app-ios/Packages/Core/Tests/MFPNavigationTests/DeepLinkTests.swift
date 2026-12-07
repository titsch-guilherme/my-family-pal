import Foundation
import Testing
@testable import MFPNavigation

@Suite struct DeepLinkTests {
    let hosts: Set<String> = ["my-family-pal.com"]

    @Test func parsesInviteLink() {
        let url = URL(string: "https://my-family-pal.com/invite/abc123")!
        #expect(DeepLinkParser.route(for: url, allowedHosts: hosts) == .invite(token: "abc123"))
    }

    @Test func rejectsOtherHostsAndPaths() {
        #expect(DeepLinkParser.route(for: URL(string: "https://evil.com/invite/x")!, allowedHosts: hosts) == nil)
        #expect(DeepLinkParser.route(for: URL(string: "https://my-family-pal.com/other/x")!, allowedHosts: hosts) == nil)
    }
}
