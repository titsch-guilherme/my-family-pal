import Foundation
import MFPConfig
import Testing
@testable import MFPNavigation

/// Link do convite `{domínio do ambiente}/invite/{token}` (RF-IDF-CONVITE-004): o app de cada ambiente abre só os
/// links do próprio domínio (o mesmo `allowedHosts` que o app passa ao `DeepLinkParser`) e só reivindica esse
/// domínio nos Associated Domains (`applinks:` do project.yml); o resto fica com o navegador.
@Suite struct InviteLinkTests {
    private let token = "token-pedro-0000000000000"

    /// O que o app de um ambiente faz com o link: a rota do aceite ou nada (o sistema abre no navegador).
    private func open(_ link: String, inAppOf environment: AppEnvironment) -> Route? {
        DeepLinkParser.route(for: URL(string: link)!, allowedHosts: [environment.host])
    }

    /// `MFP_APPLINKS_HOST` de cada configuração (Dev, Prod) do project.yml, de onde sai o `.entitlements`.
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

    @Test("(RF-IDF-CONVITE-004) C01 com o app instalado, o link abre direto o aceite do convite")
    func installedAppOpensAccept() throws {
        #expect(open("https://dev.my-family-pal.com/invite/\(token)", inAppOf: .dev) == .invite(token: token))
        #expect(open("https://my-family-pal.com/invite/\(token)", inAppOf: .prod) == .invite(token: token))
        // O app reivindica o domínio do ambiente (universal link), então o sistema entrega o link a ele.
        #expect(try applinksHosts() == ["Dev": AppEnvironment.dev.host, "Prod": AppEnvironment.prod.host])
    }

    @Test("(RF-IDF-CONVITE-004) C04 o link de cada ambiente abre o app do mesmo ambiente")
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

    @Test("(RF-IDF-CONVITE-004) C05 o app de outro ambiente não abre o link; fica com o navegador")
    func otherEnvironmentApp() throws {
        #expect(open("https://dev.my-family-pal.com/invite/\(token)", inAppOf: .prod) == nil)
        #expect(open("https://my-family-pal.com/invite/\(token)", inAppOf: .dev) == nil)
        // Cada app só reivindica o próprio domínio: o link do outro ambiente não é entregue a ele pelo sistema.
        let hosts = try applinksHosts()
        #expect(hosts["Prod"] != AppEnvironment.dev.host && hosts["Dev"] != AppEnvironment.prod.host)
    }
}
