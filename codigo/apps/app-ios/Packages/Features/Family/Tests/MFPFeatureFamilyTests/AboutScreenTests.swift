import Foundation
import MFPDesignSystem
import MFPNavigation
import SwiftUI
import Testing
import ViewInspector
@testable import MFPFeatureFamily
import MFPFeatureFamilyFakes

// "Sobre o app" on iOS, mocked layer (DEC-261, DEC-291): the SwiftUI screens are built with the model and the in-memory
// adapters (seed family, fixed connection, recorded opener) and read and tapped with ViewInspector, on the Mac,
// without a simulator. The model rules are in AboutTests (unit layer); the drawing is in the captures (screenshot).

/// The list item keeps "version · license" on one line with a no-break space; compare with the catalog's plain space.
private func plain(_ s: String) -> String { s.replacingOccurrences(of: "\u{00A0}", with: " ") }

/// Strings of every `Text` of a view, in the order they are drawn.
@MainActor
private func texts(_ view: some View) throws -> [String] {
    try view.inspect().findAll(ViewType.Text.self).map { plain(try $0.string()) }
}

/// Strings of every `Text` inside the `NavigationLink`s of a view, one list per link.
@MainActor
private func linkTexts(_ view: some View) throws -> [[String]] {
    try view.inspect().findAll(ViewType.NavigationLink.self).map { try $0.labelView().findAll(ViewType.Text.self).map { plain(try $0.string()) } }
}

private struct NoNavigation: Navigator {
    func go(to route: Route) {}
}

@MainActor @Suite(.serialized) struct AboutScreenTests {
    init() { T.portuguese = true }

    private func family(_ user: String = "u-guilherme", load: Bool = true, networkDown: Bool = false) async -> FamilyListView {
        let w = World(user)
        await w.gateway.setNetworkDown(networkDown)
        let model = FamilyListModel(useCases: w.useCases, flash: w.flash)
        if load { await model.refresh() }
        return FamilyListView(model: model, navigator: NoNavigation())
    }

    // MARK: RF-IDF-SOBRE-001 Link na tela Família

    @Test("[RF-IDF-SOBRE-001] C01 Link visto por qualquer membro: the Family screen of admin, member and dependent has the item after the members")
    func linkForEveryone() async throws {
        for user in ["u-guilherme", "u-marina", FakeFamilyGateway.personaDependente] {
            let screen = await family(user)
            let links = try linkTexts(screen)
            let entry = try #require(links.firstIndex(of: [T.aboutEntry, T.aboutEntryMeta]), "sem o item para \(user)")
            // After the member list: every member row comes before the item (only the dock action may follow).
            #expect(links[..<entry].contains { $0.contains { $0.hasPrefix("Guilherme") || $0.hasPrefix("Marina") || $0.hasPrefix("Lia") } }, "item antes dos membros para \(user)")
            #expect(!links[(entry + 1)...].contains { $0.contains { $0.hasPrefix("Guilherme") || $0.hasPrefix("Marina") } })
        }
    }

    @Test("[RF-IDF-SOBRE-001] C04 Carregando ou sem conexão: the item is there while the family loads and when it fails to load")
    func linkWhileLoadingOrOffline() async throws {
        let loading = await family(load: false)
        #expect(try linkTexts(loading).contains([T.aboutEntry, T.aboutEntryMeta]))
        let failed = await family(networkDown: true)
        #expect(try texts(failed).contains(T.familyLoadError))
        #expect(try linkTexts(failed).contains([T.aboutEntry, T.aboutEntryMeta]))
    }

    // MARK: RF-IDF-SOBRE-002 Tela Sobre o app

    @Test("[RF-IDF-SOBRE-002] C01 Conteúdo da tela: name, version and build, then FAQ, Terms, Privacy and Licenses in this order")
    func hubContent() async throws {
        let a = AboutWorld()
        let model = a.model(version: AppVersion(version: "1.4.2", build: "317"))
        await model.load()
        let screen = AboutView(model: model)
        let all = try texts(screen)
        #expect(Array(all.prefix(2)) == [T.brand, "Versão 1.4.2 (317)"])
        // FAQ and Licenses navigate inside About; Terms and Privacy are buttons that open the browser, between them.
        #expect(try linkTexts(screen).map(\.first) == [T.aboutFaq, T.aboutLicenses])
        let terms = try #require(all.firstIndex(of: T.termsTerms))
        let policy = try #require(all.firstIndex(of: T.termsPolicy))
        #expect(terms < policy)
        _ = try screen.inspect().find(button: T.termsTerms)
        _ = try screen.inspect().find(button: T.termsPolicy)
    }

    @Test("[RF-IDF-SOBRE-002] C04 Sem conexão: the hub, the FAQ and the license list draw offline")
    func hubOffline() async throws {
        let a = AboutWorld()
        await a.w.gateway.setNetworkDown(true)
        a.connectivity.set(false)
        let model = a.model()
        await model.load()
        #expect(try texts(AboutView(model: model)).contains("Versão 0.1.0 (42)"))
        #expect(try linkTexts(AboutView(model: model)).map(\.first) == [T.aboutFaq, T.aboutLicenses])
        #expect(try texts(AboutFaqView(model: model, navigator: NoNavigation())).contains("Como convido alguém para a família?"))
        await model.loadLicenses()
        #expect(try linkTexts(AboutLicensesView(model: model)).map(\.first).contains("Lucide"))
    }

    // MARK: RF-IDF-SOBRE-003 Termos e Política

    @Test("[RF-IDF-SOBRE-003] C01 Versão aceita visível: Terms and Privacy show the version and date accepted")
    func acceptedOnScreen() async throws {
        let model = AboutWorld().model()
        await model.load()
        let all = try texts(AboutView(model: model))
        let terms = try #require(all.firstIndex(of: T.termsTerms))
        let policy = try #require(all.firstIndex(of: T.termsPolicy))
        #expect(all[terms + 1] == T.aboutLegalAccepted("0.1", "08/12/2026"))
        #expect(all[policy + 1] == T.aboutLegalAccepted("0.1", "08/12/2026"))
    }

    @Test("[RF-IDF-SOBRE-003] C05 Sem conexão: tapping Terms or Privacy opens nothing and shows the notice")
    func legalTapOffline() async throws {
        let a = AboutWorld()
        let model = a.model()
        await model.load()
        a.connectivity.set(false)
        let screen = AboutView(model: model)
        try screen.inspect().find(button: T.termsTerms).tap()
        try screen.inspect().find(button: T.termsPolicy).tap()
        #expect(a.opened.isEmpty)
        #expect(a.w.flash.toast == T.aboutOffline)
        a.connectivity.set(true)
        try screen.inspect().find(button: T.termsPolicy).tap()
        #expect(a.opened.map(\.absoluteString) == ["https://dev.my-family-pal.com/pt-br/privacy/"])
    }

    @Test("[RF-IDF-SOBRE-003] C06 Nova versão ainda não aceita: the screen shows the version the person accepted, not the one in force")
    func onlyAcceptedOnScreen() async throws {
        let a = AboutWorld()
        await a.w.gateway.setAcceptedTerms("terms-0.0+privacy-0.0", at: "2026-12-01T10:00:00Z")
        let model = a.model()
        await model.load()
        let all = try texts(AboutView(model: model))
        #expect(all.filter { $0 == T.aboutLegalAccepted("0.0", "01/12/2026") }.count == 2)
        #expect(!all.contains(T.aboutLegalAccepted("0.1", "08/12/2026")))
    }

    // MARK: RF-IDF-SOBRE-004 Licenças

    @Test("[RF-IDF-SOBRE-004] C01 Lista de bibliotecas: the section, the explanation and each library with version and license, alphabetical")
    func libraryList() async throws {
        let model = AboutWorld().model()
        await model.loadLicenses()
        let screen = AboutLicensesView(model: model)
        let all = try texts(screen)
        let section = try #require(all.firstIndex(of: T.aboutLibrariesSection.uppercased()))
        #expect(all[section + 1] == T.aboutLibrariesLead)
        let rows = try linkTexts(screen)
        #expect(rows.map(\.first) == ["AndroidX Compose", "DM Sans", "Fraunces", "Hilt", "Kotlin Coroutines", "Ktor", "Lucide"])
        #expect(rows.first?.last == T.aboutLibraryMeta("1.10.0", "Apache-2.0"))
    }

    @Test("[RF-IDF-SOBRE-004] C05 Sem conexão: the list and a full license text draw offline")
    func licensesOffline() async throws {
        let a = AboutWorld()
        a.connectivity.set(false)
        await a.w.gateway.setNetworkDown(true)
        let model = a.model()
        await model.loadLicenses()
        #expect(try linkTexts(AboutLicensesView(model: model)).count == sampleLicenses.count)
        let detail = try texts(AboutLicenseView(model: model, licenseId: "Lucide@0.468.0"))
        #expect(detail.first == "Lucide")
        #expect(detail.contains { $0.contains("Copyright (c) for portions of Lucide are held by Cole Bemis") })
    }

    // MARK: RF-IDF-SOBRE-005 Dados e conteúdo

    @Test("[RF-IDF-SOBRE-005] C04 Links externos: the source and license buttons open the browser; offline, the notice and nothing opens")
    func dataLinks() async throws {
        let a = AboutWorld()
        let model = a.model()
        let screen = AboutLicensesView(model: model)
        let sources = try screen.inspect().findAll(ViewType.Button.self).filter { (try? $0.labelView().find(text: T.aboutSourceLink)) != nil }
        #expect(sources.count == DataSource.allCases.count)
        try sources[0].tap()
        #expect(a.opened.map(\.absoluteString) == ["https://world.openfoodfacts.org/"])
        a.connectivity.set(false)
        try sources[1].tap()
        #expect(a.opened.count == 1)
        #expect(a.w.flash.toast == T.aboutOffline)
    }

    @Test("[RF-IDF-SOBRE-005] C06 Baixar a cópia aberta: the button opens the browser; offline, the notice and nothing opens")
    func openCopy() async throws {
        let a = AboutWorld()
        let screen = AboutLicensesView(model: a.model())
        let links = try screen.inspect().findAll(ViewType.Button.self).filter { (try? $0.labelView().find(text: T.aboutOpenDataLink)) != nil }
        #expect(links.count == 1)
        try links[0].tap()
        #expect(a.opened.map(\.absoluteString) == ["https://my-family-pal.com/api/nutrition/v1/open-data/open-food-facts"])
        a.connectivity.set(false)
        try links[0].tap()
        #expect(a.opened.count == 1)
        #expect(a.w.flash.toast == T.aboutOffline)
    }

    // MARK: RF-IDF-SOBRE-006 Perguntas frequentes

    @Test("[RF-IDF-SOBRE-006] C02 Abrir uma resposta: the question is a disclosure that opens its answer below it, several stay open")
    func openAnswer() async throws {
        let model = AboutWorld().model()
        var expanded: Set<String> = []
        let binding = Binding(get: { expanded }, set: { expanded = $0 })
        let items = [MfpAccordionItem(id: "food-2", question: "De onde vêm os dados nutricionais?", answer: "Do USDA"),
                     MfpAccordionItem(id: "food-0", question: "Como monto o cardápio da semana?", answer: "Em Alimentação")]
        let accordion = MfpAccordion(items: items, expanded: binding)
        let groups = try accordion.inspect().findAll(ViewType.DisclosureGroup.self)
        #expect(groups.count == 2)
        #expect(try groups.allSatisfy { try !$0.isExpanded() })
        try groups[0].expand()
        try groups[1].expand()
        #expect(expanded == ["food-2", "food-0"])
        let opened = try MfpAccordion(items: items, expanded: binding).inspect().findAll(ViewType.DisclosureGroup.self)
        #expect(try opened.allSatisfy { try $0.isExpanded() })
        // On the FAQ screen every question is a disclosure, all closed when it opens.
        let faq = try AboutFaqView(model: model, navigator: NoNavigation()).inspect().findAll(ViewType.DisclosureGroup.self)
        #expect(faq.count == 12)
        #expect(try faq.allSatisfy { try !$0.isExpanded() })
    }

    @Test("[RF-IDF-SOBRE-006] C04 Idioma e sem conexão: the questions draw in the app language, offline")
    func faqLanguageOffline() async throws {
        defer { T.portuguese = true }
        let a = AboutWorld()
        a.connectivity.set(false)
        await a.w.gateway.setNetworkDown(true)
        let model = a.model()
        T.portuguese = false
        let english = try texts(AboutFaqView(model: model, navigator: NoNavigation()))
        #expect(english.contains("FAMILY AND INVITES") || english.contains { $0.hasPrefix("FAMILY") })
        #expect(english.contains { $0.hasPrefix("How do I invite") })
        T.portuguese = true
        #expect(try texts(AboutFaqView(model: model, navigator: NoNavigation())).contains("Como convido alguém para a família?"))
    }
}
