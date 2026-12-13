import Foundation
import MFPConfig
import Testing
@testable import MFPNavigation

/// Invite link `{environment domain}/invite/{token}` (RF-IDF-CONVITE-004): the app of each environment opens only the
/// links of its own domain (the same `allowedHosts` the app passes to `DeepLinkParser`) and only claims that
/// domain in the Associated Domains (`applinks:` in project.yml); the rest stays with the browser.
@Suite struct InviteLinkTests {
    private let token = "token-pedro-0000000000000"

    /// What the app of an environment does with the link: the acceptance route or nothing (the system opens it in the browser).
    private func open(_ link: String, inAppOf environment: AppEnvironment) -> Route? {
        DeepLinkParser.route(for: URL(string: link)!, allowedHosts: [environment.host])
    }

    /// `MFP_APPLINKS_HOST` of each configuration (Dev, Prod) in project.yml, where the `.entitlements` comes from.
    private func applinksHosts() throws -> [String: String] {
        let yml = URL(fileURLWithPath: #filePath).deletingLastPathComponent()
            .appendingPathComponent("../../../../project.yml").standardizedFileURL
        var hosts: [String: String] = [:], config: String?
        for line in try String(contentsOf: yml, encoding: .utf8).split(separator: "\n") {
            let text = line.trimmingCharacters(in: .whitespaces)
            if text == "Dev:" || text == "Prod:" { config = String(text.dropLast()) }
            if text.hasPrefix("MFP_APPLINKS_HOST:"), let config {
                hosts[config] = text.dropFirst("MFP_APPLINKS_HOST:".count).trimmingCharacters(in: .whitespaces)
            }
        }
        return hosts
    }

    @Test("(RF-IDF-CONVITE-004) C01 with the app installed, the link opens straight on the invite acceptance")
    func installedAppOpensAccept() throws {
        #expect(open("https://dev.my-family-pal.com/invite/\(token)", inAppOf: .dev) == .invite(token: token))
        #expect(open("https://my-family-pal.com/invite/\(token)", inAppOf: .prod) == .invite(token: token))
        // The app claims the environment domain (universal link), so the system hands the link to it.
        #expect(try applinksHosts() == ["Dev": AppEnvironment.dev.host, "Prod": AppEnvironment.prod.host])
    }

    @Test("(RF-IDF-CONVITE-004) C04 the link of each environment opens the app of the same environment")
    func linkPerEnvironment() {
        let examples: [(AppEnvironment, String)] = [
            (.prod, "https://my-family-pal.com/invite/\(token)"),
            (.dev, "https://dev.my-family-pal.com/invite/\(token)"),
        ]
        for (environment, link) in examples {
            #expect(link.hasPrefix(environment.baseURL.absoluteString + "/invite/"))
            #expect(open(link, inAppOf: environment) == .invite(token: token), "\(environment)")
        }
    }

    @Test("(RF-IDF-CONVITE-004) C05 the app of another environment does not open the link; it stays with the browser")
    func otherEnvironmentApp() throws {
        #expect(open("https://dev.my-family-pal.com/invite/\(token)", inAppOf: .prod) == nil)
        #expect(open("https://my-family-pal.com/invite/\(token)", inAppOf: .dev) == nil)
        // Each app only claims its own domain: the system does not hand it the other environment's link.
        let hosts = try applinksHosts()
        #expect(hosts["Prod"] != AppEnvironment.dev.host && hosts["Dev"] != AppEnvironment.prod.host)
    }
}
