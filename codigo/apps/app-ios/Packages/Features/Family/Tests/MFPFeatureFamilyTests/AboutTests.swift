import Foundation
import MFPConfig
import MFPDesignSystem
import MFPNavigation
import MFPNetworking
import MFPStorage
import Testing
@testable import MFPFeatureFamily
import MFPFeatureFamilyFakes

// "Sobre o app" (RF-IDF-SOBRE-001 to -006; prototype identidade-e-familia/SobreApp) on iOS: the model (version,
// accepted terms, links, connection) and the license list, with Guilherme's seed family in the in-memory service.
// What the screens draw (item order, list-detail, the Accordion) is in the captures of FamilySnapshotTests.

private let lucideText = "ISC License\n\nCopyright (c) for portions of Lucide are held by Cole Bemis 2013-2022 as part of Feather (MIT). All other copyright (c) for Lucide are held by Lucide Contributors 2022.\n\nPermission to use, copy, modify, and/or distribute this software for any purpose with or without fee is hereby granted, provided that the above copyright notice and this permission notice appear in all copies.\n\nTHE SOFTWARE IS PROVIDED \"AS IS\" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE."

/// Same entries as the prototype (SobreApp draws the Android example; the iOS app lists its own SwiftPM packages).
let sampleLicenses: [LicenseEntry] = [
    LicenseEntry(name: "Lucide", version: "0.468.0", spdx: "ISC", text: lucideText, website: "https://lucide.dev"),
    LicenseEntry(name: "Ktor", version: "3.3.0", spdx: "Apache-2.0", text: "Apache License\nVersion 2.0"),
    LicenseEntry(name: "DM Sans", version: "4.004", spdx: "OFL-1.1", text: "Copyright 2014 The DM Sans Project Authors"),
    LicenseEntry(name: "AndroidX Compose", version: "1.10.0", spdx: "Apache-2.0", text: "Apache License\nVersion 2.0"),
    LicenseEntry(name: "Hilt", version: "2.57", spdx: "Apache-2.0", text: "Apache License\nVersion 2.0"),
    LicenseEntry(name: "Kotlin Coroutines", version: "1.10.2", spdx: "Apache-2.0", text: "Apache License\nVersion 2.0"),
    LicenseEntry(name: "Fraunces", version: "1.000", spdx: "OFL-1.1", text: "Copyright 2018 The Fraunces Project Authors"),
]

struct SampleLicenses: LicenseSource {
    var entries = sampleLicenses
    func list() async throws -> [LicenseEntry] { AboutRules.merge(entries) }
}

@MainActor
struct AboutWorld {
    let w: World
    let connectivity = FixedConnectivity(online: true)
    let cache = InMemoryCacheStore()
    var opened: [URL] { recorder.urls }
    private let recorder = Recorder()
    final class Recorder { var urls: [URL] = [] }

    init(_ user: String = "u-guilherme") { w = World(user) }

    func model(environment: AppEnvironment = .dev, version: AppVersion = AppVersion(version: "0.1.0", build: "42"),
               licenses: any LicenseSource = SampleLicenses()) -> AboutModel {
        let env = FamilyDataEnvironment(connectivity: connectivity, cache: cache, now: { World.now })
        let model = AboutModel(useCases: w.useCases, flash: w.flash, env: env, licenses: licenses, appVersion: version, environment: environment)
        let recorder = recorder
        model.opener = { recorder.urls.append($0) }
        return model
    }
}

@MainActor @Suite(.serialized) struct AboutTests {
    init() { T.portuguese = true }

    // MARK: RF-IDF-SOBRE-001 Link na tela Família

    @Test("[RF-IDF-SOBRE-001] C01 Link visto por qualquer membro: admin, member and linked dependent open About")
    func everyoneSeesIt() async {
        for user in ["u-guilherme", "u-marina", FakeFamilyGateway.personaDependente] {
            let gateway = FakeFamilyGateway(currentUserId: user, now: { World.now })
            let module = FamilyModule(gateway: gateway, session: World().session, environment: .dev, licenses: SampleLicenses())
            let model = module.aboutModel()
            await model.load()
            #expect(model.family != nil, "sem família para \(user)")
            #expect(Tab.of(.familyAbout) == .family)
        }
        #expect(T.aboutEntry == "Sobre o app")
        #expect(T.aboutEntryMeta == "Perguntas frequentes, termos e licenças")
    }

    @Test("[RF-IDF-SOBRE-001] C02 Abrir a tela Sobre o app: the route opens inside Family and back returns to it")
    func opensInsideFamily() {
        let router = AppRouter()
        router.go(to: .familyAbout)
        #expect(router.selectedTab == .family)
        #expect(router.familyPath == [.familyAbout])
        router.familyPath.removeLast()
        #expect(router.familyPath.isEmpty)
    }

    @Test("[RF-IDF-SOBRE-001] C03 Telas grandes: About is the detail of the list-detail, with its own stack")
    func wideDetail() {
        let router = AppRouter()
        router.go(to: .familyAboutLicense(id: "Lucide@0.468.0"))
        #expect(router.familyPath == [.familyAbout, .familyAboutLicenses, .familyAboutLicense(id: "Lucide@0.468.0")])
        #expect(router.familyPath.first == .familyAbout)
    }

    @Test("[RF-IDF-SOBRE-001] C04 Carregando ou sem conexão: About opens with the family still loading or offline")
    func availableOffline() async {
        let a = AboutWorld()
        await a.w.gateway.setNetworkDown(true)
        a.connectivity.set(false)
        let model = a.model()
        await model.load()
        #expect(model.family == nil)
        #expect(model.appVersion.version == "0.1.0")
        #expect(model.licenses.value?.isEmpty == false)
    }

    // MARK: RF-IDF-SOBRE-002 Tela Sobre o app

    @Test("[RF-IDF-SOBRE-002] C01 Conteúdo da tela: name, version and build and the four items")
    func content() async {
        let model = AboutWorld().model()
        #expect(T.aboutVersion(model.appVersion.version, model.appVersion.build) == "Versão 0.1.0 (42)")
        #expect([T.aboutFaq, T.termsTerms, T.termsPolicy, T.aboutLicenses] == ["Perguntas frequentes", "Termos de Uso", "Política de Privacidade", "Licenças e atribuições"])
    }

    @Test("[RF-IDF-SOBRE-002] C02 Versão do build instalado (iOS): CFBundleShortVersionString and CFBundleVersion of the bundle")
    func versionFromBundle() throws {
        let folder = FileManager.default.temporaryDirectory.appendingPathComponent("about-\(UUID().uuidString).bundle")
        try FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
        let plist: [String: Any] = ["CFBundleIdentifier": "test.about", "CFBundleShortVersionString": "1.4.2", "CFBundleVersion": "317"]
        try PropertyListSerialization.data(fromPropertyList: plist, format: .xml, options: 0)
            .write(to: folder.appendingPathComponent("Info.plist"))
        let bundle = try #require(Bundle(url: folder))
        #expect(AppVersion.of(bundle) == AppVersion(version: "1.4.2", build: "317"))
        #expect(T.aboutVersion("1.4.2", "317") == "Versão 1.4.2 (317)")
    }

    @Test("[RF-IDF-SOBRE-002] C03 Idioma: every text follows the app language (en-US)")
    func language() {
        T.portuguese = false
        defer { T.portuguese = true }
        #expect(T.aboutTitle == "About the app")
        #expect(T.aboutVersion("0.1.0", "42") == "Version 0.1.0 (42)")
        #expect(T.aboutFaq == "Frequently asked questions")
        #expect(formatAcceptedDate("2026-12-08T14:00:00Z", portuguese: false, timeZone: TimeZone(identifier: "UTC")!) == "12/08/2026")
    }

    @Test("[RF-IDF-SOBRE-002] C04 Sem conexão: the hub, the FAQ and the licenses open offline")
    func aboutOpensOffline() async {
        let a = AboutWorld()
        await a.model().load()
        a.connectivity.set(false)
        await a.w.gateway.setNetworkDown(true)
        let model = a.model()
        await model.load()
        #expect(model.family != nil)
        #expect(model.licenses.value?.count == sampleLicenses.count)
        #expect(!T.aboutFaqFamilyQuestionsItem1.isEmpty)
    }

    // MARK: RF-IDF-SOBRE-003 Termos e Política

    @Test("[RF-IDF-SOBRE-003] C01 Versão aceita visível: version and date in the language's format")
    func acceptedVisible() async throws {
        let model = AboutWorld().model()
        await model.load()
        let accepted = try #require(model.accepted)
        #expect(accepted.versions == LegalVersions(terms: "0.1", privacy: "0.1"))
        #expect(formatAcceptedDate("2026-12-08T14:00:00Z", portuguese: true, timeZone: TimeZone(identifier: "UTC")!) == "08/12/2026")
        #expect(T.aboutLegalAccepted("0.1", "08/12/2026") == "Versão 0.1 · aceita em 08/12/2026")
    }

    @Test("[RF-IDF-SOBRE-003] C02 Abrir os Termos de Uso: the landing page in pt-BR, in the browser")
    func openTerms() {
        let a = AboutWorld()
        let model = a.model()
        model.open(model.legalURL(.terms))
        #expect(a.opened == [URL(string: "https://dev.my-family-pal.com/pt-br/terms/")!])
    }

    @Test("[RF-IDF-SOBRE-003] C03 Abrir a Política de Privacidade no idioma primário: no prefix in en-US")
    func openPrivacyEnglish() {
        T.portuguese = false
        defer { T.portuguese = true }
        let a = AboutWorld()
        let model = a.model()
        model.open(model.legalURL(.privacy))
        #expect(a.opened == [URL(string: "https://dev.my-family-pal.com/privacy/")!])
    }

    @Test("[RF-IDF-SOBRE-003] C04 Mesmo ambiente: the links use the installed environment")
    func sameEnvironment() {
        let a = AboutWorld()
        let model = a.model(environment: .prod)
        model.open(model.legalURL(.privacy))
        #expect(a.opened == [URL(string: "https://my-family-pal.com/pt-br/privacy/")!])
    }

    @Test("[RF-IDF-SOBRE-003] C05 Sem conexão: nothing opens and the notice shows")
    func legalOffline() {
        let a = AboutWorld()
        a.connectivity.set(false)
        let model = a.model()
        model.open(model.legalURL(.terms))
        #expect(a.opened.isEmpty)
        #expect(a.w.flash.toast == "Sem conexão. Esta página abre quando a internet voltar.")
    }

    @Test("[RF-IDF-SOBRE-003] C06 Nova versão ainda não aceita: only the version the person accepted")
    func onlyAccepted() {
        #expect(AboutRules.legalVersions("terms-0.0+privacy-0.0") == LegalVersions(terms: "0.0", privacy: "0.0"))
        #expect(AboutRules.legalVersions(nil) == nil)
        #expect(AboutRules.legalVersions("qualquer") == nil)
    }

    // MARK: RF-IDF-SOBRE-004 Licenças

    @Test("[RF-IDF-SOBRE-004] C01 Lista de bibliotecas: name, version and license, alphabetical")
    func librariesSorted() async throws {
        let model = AboutWorld().model()
        await model.loadLicenses()
        let list = try #require(model.licenses.value)
        #expect(list.map(\.name) == ["AndroidX Compose", "DM Sans", "Fraunces", "Hilt", "Kotlin Coroutines", "Ktor", "Lucide"])
        #expect(T.aboutLibraryMeta(list[0].version, list[0].spdx) == "1.10.0 · Apache-2.0")
    }

    @Test("[RF-IDF-SOBRE-004] C02 Fontes e ícones empacotados: DM Sans and Fraunces (OFL-1.1) and Lucide (ISC)")
    func bundledAssets() throws {
        let assets = try MfpBundledLicenses.all()
        #expect(assets.map { "\($0.name) \($0.spdx)" } == ["DM Sans OFL-1.1", "Fraunces OFL-1.1", "Lucide ISC"])
        #expect(assets.allSatisfy { $0.text.count > 100 })
        #expect(assets.first { $0.name == "Lucide" }?.text.contains("Cole Bemis") == true)
    }

    @Test("[RF-IDF-SOBRE-004] C03 Texto completo da licença: the text with the copyright notice")
    func fullText() async throws {
        let model = AboutWorld().model()
        await model.loadLicenses()
        let lucide = try #require(model.licenses.value?.first { $0.id == "Lucide@0.468.0" })
        #expect(lucide.text.contains("Copyright (c) for portions of Lucide are held by Cole Bemis"))
    }

    @Test("[RF-IDF-SOBRE-004] C04 Lista fiel ao que foi instalado: the build's licenses.json plus the bundled assets")
    func generatedList() async throws {
        let json = #"[{"name":"Firebase","version":"13.3.0","spdx":"Apache-2.0","text":"Apache License\nVersion 2.0","website":"https://github.com/firebase/firebase-ios-sdk"}]"#
        let source = BundleLicenseSource(packages: { Data(json.utf8) })
        let list = try await source.list()
        #expect(list.map { "\($0.name) \($0.spdx)" } == ["DM Sans OFL-1.1", "Firebase Apache-2.0", "Fraunces OFL-1.1", "Lucide ISC"])
        // Without the generated file (a build without the phase, such as the Mock target), only the bundled assets.
        #expect(try await BundleLicenseSource(packages: { nil }).list().count == 3)
    }

    @Test("[RF-IDF-SOBRE-004] C05 Sem conexão: the list and the full texts open offline")
    func licensesOffline() async {
        let a = AboutWorld()
        a.connectivity.set(false)
        await a.w.gateway.setNetworkDown(true)
        let model = a.model()
        await model.loadLicenses()
        #expect(model.licenses.value?.first { $0.name == "Fraunces" }?.text == "Copyright 2018 The Fraunces Project Authors")
    }

    // MARK: RF-IDF-SOBRE-005 Dados e conteúdo

    @Test("[RF-IDF-SOBRE-005] C01 Seção de dados acima das bibliotecas")
    func dataSection() {
        #expect(T.aboutDataSection == "Dados e conteúdo")
        #expect(DataSource.allCases == [.openFoodFacts, .usda])
    }

    @Test("[RF-IDF-SOBRE-005] C02 Open Food Facts: ODbL and Database Contents License, with source and license")
    func openFoodFacts() {
        let a = AboutWorld()
        let model = a.model()
        #expect(T.aboutOffBody.contains("Open Database License (ODbL)"))
        #expect(T.aboutOffBody.contains("Database Contents License"))
        model.open(DataSource.openFoodFacts.source)
        model.open(DataSource.openFoodFacts.license)
        #expect(a.opened.map(\.absoluteString) == ["https://world.openfoodfacts.org/", "https://opendatacommons.org/licenses/odbl/1-0/"])
    }

    @Test("[RF-IDF-SOBRE-005] C03 USDA FoodData Central: public domain (CC0 1.0), with source and license")
    func usda() {
        let a = AboutWorld()
        let model = a.model()
        #expect(T.aboutUsdaBody.contains("domínio público (CC0 1.0)"))
        model.open(DataSource.usda.source)
        model.open(DataSource.usda.license)
        #expect(a.opened.map(\.absoluteString) == ["https://fdc.nal.usda.gov/", "https://creativecommons.org/publicdomain/zero/1.0/"])
    }

    @Test("[RF-IDF-SOBRE-005] C04 Links externos: offline, the notice and nothing opens")
    func externalOffline() {
        let a = AboutWorld()
        a.connectivity.set(false)
        a.model().open(DataSource.usda.source)
        #expect(a.opened.isEmpty)
        #expect(a.w.flash.toast == T.aboutOffline)
    }

    @Test("[RF-IDF-SOBRE-005] C05 Nova fonte de dados: every source has its name and text in both languages and https links")
    func everySourceHasItsItem() {
        defer { T.portuguese = true }
        for portuguese in [true, false] {
            T.portuguese = portuguese
            for source in DataSource.allCases {
                #expect(!source.name.isEmpty)
                #expect(!source.body.isEmpty)
            }
            #expect(Set(DataSource.allCases.map(\.name)).count == DataSource.allCases.count)
        }
        for source in DataSource.allCases {
            #expect(source.source.scheme == "https")
            #expect(source.license.scheme == "https")
        }
    }

    @Test("[RF-IDF-SOBRE-005] C06 Baixar a cópia aberta: only Open Food Facts, one public address")
    func openCopyAddress() {
        #expect(DataSource.allCases.compactMap(\.openCopy).map(\.absoluteString) == ["https://my-family-pal.com/api/nutrition/v1/open-data/open-food-facts"])
        #expect(T.aboutOffOpenCopyBody.contains("aberta para baixar, sob a mesma licença"))
    }

    // MARK: RF-IDF-SOBRE-006 Perguntas frequentes

    @Test("[RF-IDF-SOBRE-006] C01 Perguntas agrupadas por assunto")
    func grouped() {
        let all = Set(Tab.allCases.map(\.rawValue))
        #expect(AboutRules.visibleTopics(available: all) == [.family, .food, .health, .assistant, .account])
        #expect([T.aboutFaqTopicsItem1, T.aboutFaqTopicsItem5] == ["Família e convites", "Conta e privacidade"])
    }

    @Test("[RF-IDF-SOBRE-006] C03 Só o que existe na versão: a destination the variant lacks hides its topic")
    func faqOnlyAvailable() {
        let live: Set<String> = [Tab.home.rawValue, Tab.health.rawValue, Tab.family.rawValue]
        #expect(AboutRules.visibleTopics(available: live) == [.family, .health, .account])
    }

    @Test("[RF-IDF-SOBRE-006] C04 Idioma e sem conexão: the questions in the app language, bundled in the app")
    func faqLanguage() {
        T.portuguese = false
        defer { T.portuguese = true }
        #expect(T.aboutFaqFamilyQuestionsItem1 == "How do I invite someone to my family?")
        #expect(T.aboutFaqTopicsItem1 == "Family and invites")
    }

    @Test("[RF-IDF-SOBRE-006] C05 Não encontrou a resposta: the support e-mail opens only online")
    func contact() {
        let a = AboutWorld()
        a.model().open(URL(string: "mailto:\(AboutRules.supportEmail)")!)
        #expect(a.opened.map(\.absoluteString) == ["mailto:support@my-family-pal.com"])
        #expect(T.aboutFaqAskAssistant == "Pergunte ao assistente")
    }

    @Test("[RF-IDF-SOBRE-004] merge keeps one entry per name and version")
    func mergeDistinct() {
        let a = LicenseEntry(name: "b", version: "1", spdx: "MIT", text: "x")
        let b = LicenseEntry(name: "A", version: "2", spdx: "MIT", text: "y")
        #expect(AboutRules.merge([a, b], [a]).map(\.id) == ["A@2", "b@1"])
    }
}
