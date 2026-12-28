import Foundation
import MFPNavigation
import SwiftUI
import Testing
import ViewInspector
@testable import MFPFeatureFamily
import MFPFeatureFamilyFakes

// Preferências on the iPhone, mocked layer (TELA-IDF-PREFERENCIAS, r27 and r28; RF-IDF-MEMBRO-011, -012, RF-IDF-MEMBRO-008
// C03/C04 and RF-APP-NAV-010 C04): what each person reads, where each row leads, and what is saved. The texts are written
// here as the person reads them.

private final class RecordingNavigator: Navigator, @unchecked Sendable {
    var routes: [Route] = []
    func go(to route: Route) { routes.append(route) }
}

@MainActor private func texts(_ view: some View) throws -> [String] {
    try view.inspect().findAll(ViewType.Text.self).map { try $0.string().replacingOccurrences(of: "\u{00A0}", with: " ") }
}

@MainActor private func tap(_ title: String, in view: some View) throws {
    let button = try view.inspect().findAll(ViewType.Button.self).first { b in
        b.findAll(ViewType.Text.self).contains { (try? $0.string()) == title }
    }
    try #require(button).tap()
}

@MainActor @Suite(.serialized) struct RfIdfMembro011Tests {
    init() { T.portuguese = true }

    private func screen(dependent: Bool = false, hasFamily: Bool = true, store: MemberPreferencesStore = MemberPreferencesStore(),
                        navigator: RecordingNavigator = RecordingNavigator(), system: AppLanguage = .portuguese) -> PreferencesView {
        PreferencesView(model: .fixed(dependent: dependent, hasFamily: hasFamily), preferences: store, navigator: navigator,
                        systemLanguage: system)
    }

    @Test("[RF-IDF-MEMBRO-011] C03 Escolher o idioma no iPhone: Idioma shows the language in use and opens the system Settings")
    func languageOpensSettings() throws {
        let drawn = try texts(screen())
        #expect(drawn.contains("Idioma"))
        #expect(drawn.contains("Português (Brasil) · abre os Ajustes do iPhone"))
        #expect(!drawn.contains("Idioma do sistema"), "no choice inside the app on the iPhone")
        #expect(try texts(screen(system: .english)).contains("English (US) · abre os Ajustes do iPhone"))
    }

    @Test("[RF-APP-NAV-010] C04 Preferências: Idioma, Unidades and Personalizar navegação, in this order")
    func adultRows() throws {
        let navigator = RecordingNavigator()
        let view = screen(navigator: navigator)
        let drawn = try texts(view)
        #expect(drawn.first == "Valem para você, em todos os seus aparelhos.")
        let order = ["Idioma", "Unidades", "Personalizar navegação"].compactMap { drawn.firstIndex(of: $0) }
        #expect(order.count == 3 && order == order.sorted())
        #expect(drawn.contains("Ordem das abas e atalhos do Início"))
        #expect(!drawn.contains("Mudam só o que você vê. Os adultos da família continuam cuidando do seu perfil."))
        try tap("Personalizar navegação", in: view)
        #expect(navigator.routes == [.navigationSettings])
    }

    @Test("[RF-IDF-MEMBRO-011] C07 Dependente com conta vinculada escolhe o próprio idioma: the same screen, a note and no family action")
    func dependent() throws {
        let drawn = try texts(screen(dependent: true))
        #expect(drawn.contains("Português (Brasil) · abre os Ajustes do iPhone"))
        #expect(drawn.contains("Mudam só o que você vê. Os adultos da família continuam cuidando do seu perfil."))
        for family in ["Adicionar membro", "Remover da família", "Sair da família"] { #expect(!drawn.contains(family)) }
    }

    @Test("[RF-IDF-MEMBRO-011] without a family: only Idioma and Unidades")
    func noFamily() throws {
        let drawn = try texts(screen(hasFamily: false))
        #expect(drawn.contains("Unidades"))
        #expect(!drawn.contains("Personalizar navegação"))
    }

    @Test("[RF-IDF-MEMBRO-011] C07 the dependent with a linked account opens Preferências from the Family tab")
    func dependentEntry() async throws {
        let w = World(FakeFamilyGateway.personaDependente)
        let model = FamilyListModel(useCases: w.useCases, flash: w.flash)
        await model.refresh()
        let list = FamilyListView(model: model, navigator: RecordingNavigator())
        let links = try list.inspect().findAll(ViewType.NavigationLink.self).map {
            try $0.labelView().findAll(ViewType.Text.self).map { try $0.string().replacingOccurrences(of: "\u{00A0}", with: " ") }
        }
        let preferences = try #require(links.firstIndex { $0.contains("Preferências") })
        #expect(links[preferences].contains("Idioma, unidades e navegação"))
        let about = try #require(links.firstIndex { $0.contains("Sobre o app") })
        #expect(preferences < about, "before Sobre o app")
        // The adult does not see it in the list: the entry is on the own profile.
        let adult = FamilyListModel(useCases: World().useCases, flash: World().flash)
        await adult.refresh()
        let adultLinks = try FamilyListView(model: adult, navigator: RecordingNavigator()).inspect().findAll(ViewType.NavigationLink.self)
            .map { try $0.labelView().findAll(ViewType.Text.self).map { try $0.string() } }
        #expect(!adultLinks.contains { $0.contains("Preferências") })
    }

    @Test("[RF-APP-NAV-010] C04 the own profile opens Preferências, after the account actions")
    func profileEntry() async throws {
        let navigator = RecordingNavigator()
        let view = MemberView(model: await World().loaded("m-guilherme"), navigator: navigator)
        let drawn = try texts(view)
        #expect(drawn.contains("Preferências") && drawn.contains("Idioma, unidades e navegação"))
        #expect(!drawn.contains("Personalizar navegação"), "the entry moved into Preferências (DEC-761)")
        let signOut = try #require(drawn.firstIndex(of: "Sair da conta"))
        let entry = try #require(drawn.firstIndex(of: "Preferências"))
        let danger = try #require(drawn.firstIndex(of: "ZONA DE PERIGO"))
        #expect(signOut < entry && entry < danger)
        try tap("Preferências", in: view)
        #expect(navigator.routes == [.familyPreferences])
    }
}

@MainActor @Suite(.serialized) struct RfIdfMembro012Tests {
    init() { T.portuguese = true }

    @Test("[RF-IDF-MEMBRO-012] C01 Padrão segue o idioma: the row says International in pt-BR and Imperial in en-US")
    func defaultRow() throws {
        let pt = PreferencesView(model: .fixed(), preferences: MemberPreferencesStore(), navigator: RecordingNavigator(),
                                 systemLanguage: .portuguese)
        #expect(try texts(pt).contains("Internacional (kg, cm, g)"))
        let en = PreferencesView(model: .fixed(), preferences: MemberPreferencesStore(), navigator: RecordingNavigator(),
                                 systemLanguage: .english)
        #expect(try texts(en).contains("Imperial (EUA) (lb, in, oz)"))
    }

    @Test("[RF-IDF-MEMBRO-012] C02 Modo simples: Internacional, Imperial (EUA) or by type; picking one saves it at once")
    func simple() throws {
        var picked: [UnitChoice] = []
        let sheet = UnitsSheet(units: .international, onPick: { picked.append($0) }, onClose: {})
        let drawn = try texts(sheet)
        for line in ["Unidades", "Valem para tudo o que você vê e registra, inclusive os dados dos outros membros. Os valores guardados não mudam.",
                     "Internacional", "kg, cm, g e ml", "Imperial (EUA)", "lb, in, oz e fl oz",
                     "Personalizar por tipo de medida", "Escolha uma unidade para cada tipo"] {
            #expect(drawn.contains(line), "\(line)")
        }
        #expect(!drawn.contains("Peso corporal"), "the groups show only in the granular mode")
        try sheet.inspect().find(ViewType.Toggle.self, where: { try $0.labelView().find(text: "Imperial (EUA)") != nil }).tap()
        #expect(picked == [.imperial])
    }

    @Test("[RF-IDF-MEMBRO-012] C03 Modo granular: one unit per type of measure, and the fixed units noted")
    func granular() throws {
        var picked: [UnitChoice] = []
        let mixed = UnitChoice(bodyWeight: .kg, bodyMeasures: .cm, trainingLoad: .lb, food: .metric)
        let sheet = UnitsSheet(units: mixed, onPick: { picked.append($0) }, onClose: {})
        let drawn = try texts(sheet)
        for line in ["Peso corporal", "Medidas do corpo", "Carga dos treinos", "Alimentos", "g, ml", "oz, fl oz",
                     "Energia fica sempre em kcal, e dobras cutâneas, em mm."] {
            #expect(drawn.contains(line), "\(line)")
        }
        // "oz, fl oz" for food: the other three groups stay.
        try tap("oz, fl oz", in: sheet)
        #expect(picked == [UnitChoice(bodyWeight: .kg, bodyMeasures: .cm, trainingLoad: .lb, food: .us)])
        #expect(PreferencesText.unitsMeta(mixed) == "Personalizado")
    }
}

@MainActor @Suite(.serialized) struct RfIdfMembro008DangerZoneTests {
    init() { T.portuguese = true }

    private func drawn(_ id: String, seenBy user: String) async throws -> [String] {
        try texts(MemberView(model: await World(user).loaded(id), navigator: RecordingNavigator()))
    }

    @Test("[RF-IDF-MEMBRO-008] C03 Zona de perigo separa as ações que apagam ou tiram o acesso: own profile and another adult's")
    func dangerZone() async throws {
        let own = try await drawn("m-marina1", seenBy: "u-marina")
        let zone = try #require(own.firstIndex(of: "ZONA DE PERIGO"))
        for (action, note) in [("Sair da família", "Você perde o acesso ao cardápio, às metas e aos registros da família."),
                               ("Excluir conta", "Apaga a sua conta e os seus dados. Não dá para desfazer.")] {
            let at = try #require(own.firstIndex(of: action), "\(action)")
            #expect(at > zone && own.firstIndex(of: note) == at + 1, "\(action)")
        }
        #expect(try #require(own.firstIndex(of: "Sair da conta")) < zone, "signing out deletes nothing: outside the zone")

        let marina = try await drawn("m-marina1", seenBy: "u-guilherme")
        let other = try #require(marina.firstIndex(of: "ZONA DE PERIGO"))
        #expect(try #require(marina.firstIndex(of: "Tornar administrador")) < other)
        #expect(marina.firstIndex(of: "Remover da família").map { $0 > other } == true)
        #expect(marina.contains("Marina perde o acesso, e os dados pessoais de Marina deixam a família."))
    }

    @Test("[RF-IDF-MEMBRO-008] C03 the only admin: the notes say what leaving and deleting take with them")
    func onlyAdmin() async throws {
        let own = try await drawn("m-guilherme", seenBy: "u-guilherme")
        #expect(own.contains("Antes de sair, torne outro adulto administrador."))
        #expect(own.contains("Apaga a sua conta, os seus dados e a família. Não dá para desfazer."))
    }

    @Test("[RF-IDF-MEMBRO-008] C04 Perfil sem ação destrutiva não mostra a zona: a member sees another adult")
    func noZone() async throws {
        let guilherme = try await drawn("m-guilherme", seenBy: "u-marina")
        #expect(!guilherme.contains("ZONA DE PERIGO"))
        #expect(!guilherme.contains("Remover da família"))
    }
}

// RF-SAU-EXECUCAO-014 Escolher o som do fim do descanso, in Preferências on the iPhone (mocked layer, r31 of module 01).

@MainActor @Suite(.serialized) struct RfSauExecucao014Tests {
    init() { T.portuguese = true }

    @Test("[RF-SAU-EXECUCAO-014] C01 Som padrão: with no choice, the row says Clássico, after Unidades")
    func defaultSound() throws {
        let drawn = try texts(PreferencesView(model: .fixed(), preferences: MemberPreferencesStore(), navigator: RecordingNavigator(),
                                              systemLanguage: .portuguese))
        let order = ["Unidades", "Som do fim do descanso", "Personalizar navegação"].compactMap { drawn.firstIndex(of: $0) }
        #expect(order.count == 3 && order == order.sorted())
        #expect(drawn.contains("Clássico"))
        let sheet = try texts(RestSoundSheet(sound: .classic, onPick: { _ in }, onClose: {}))
        for line in ["Som do fim do descanso", "Toca nos últimos 3 segundos do descanso. Para desligar, use o menu da execução do treino.",
                     "Clássico", "Três toques e um sinal longo no fim. É o padrão.", "Grave", "Os mesmos toques, em tons mais baixos."] {
            #expect(sheet.contains(line), "\(line)")
        }
    }

    @Test("[RF-SAU-EXECUCAO-014] C02 Escolher o som grave: it plays once and goes to the account")
    func pickLow() throws {
        var picked: [RestSound] = []
        let sheet = RestSoundSheet(sound: .classic, onPick: { picked.append($0) }, onClose: {})
        try sheet.inspect().find(ViewType.Toggle.self, where: { try $0.labelView().find(text: "Grave") != nil }).tap()
        #expect(picked == [.low])

        var played: [RestSound] = []
        let store = MemberPreferencesStore()
        let view = PreferencesView(model: .fixed(), preferences: store, navigator: RecordingNavigator(), systemLanguage: .portuguese,
                                   playRestSound: { played.append($0) })
        view.pickRestSound(.low)
        #expect(played == [.low])
        #expect(store.preferences.restSound?.value == .low)
        #expect(RestSound.low.fileName == "rest-countdown-grave.wav" && RestSound.classic.fileName == "rest-countdown.wav")
    }
}
