import Foundation
import MFPTesting
import Testing
@testable import MFPFeatureOnboarding

// Unit layer of the module tour on iOS (09-onboarding): what is still to be seen, the record and when the tour opens.

let everything: Set<String> = ["home", "nutrition", "health", "tasks", "assistant", "family"]
let seenAll: Seen = ["family": 1, "nutrition": 1, "health": 1, "tasks-calendar": 1, "assistant": 1]

/// The artifact with the revisions of a case: every revision after the first brings one news entry.
func tour(at revisions: Seen) -> TourDefinition {
    var tour = TourDefinition.packaged
    tour.pages = tour.pages.map { page in
        var page = page
        page.revision = revisions[page.id] ?? page.revision
        page.news = (1..<page.revision).map { NewsEntry(revision: $0 + 1, titleKey: "t\($0 + 1)", bodyKey: "b\($0 + 1)") }
        return page
    }
    return tour
}

func label(_ item: TourPage) -> String {
    switch item {
    case .welcome(let p): p.id
    case .module(let p, let isNew): isNew ? "new:\(p.id)" : p.id
    case .news(let p, let news): "news:\(p.id):\(news.map { "\($0.revision)" }.joined(separator: ","))"
    }
}

/// A case of the table the web and Android also run (ADR-0091 item 5).
struct DecisionCase: Decodable, Sendable, CustomTestStringConvertible {
    let rf: String?
    let caso: String?
    let regra: String?
    let nome: String
    let disponiveis: [String]?
    let revisoes: Seen?
    let registro: Seen
    let paginas: [String]
    var testDescription: String { (["[\(rf ?? regra ?? "")]"] + [caso, nome].compactMap { $0 }).joined(separator: " ") }

    private struct Table: Decodable { let casos: [DecisionCase] }

    static func load() throws -> [DecisionCase] {
        let file = try ContractSchema.contractsRoot().deletingLastPathComponent().appending(path: "pacotes/web-onboarding/tests/casos-da-decisao.json")
        return try JSONDecoder().decode(Table.self, from: Data(contentsOf: file)).casos
    }
}

/// A new folder for each test, removed at the end.
final class TemporaryFolder {
    let url = URL.temporaryDirectory.appending(path: "onboarding-\(UUID().uuidString)")
    deinit { try? FileManager.default.removeItem(at: url) }
}

@Suite struct TourRulesTests {
    private func check(_ rf: String, _ number: String) throws {
        let cases = try DecisionCase.load().filter { $0.rf == rf && $0.caso == number }
        #expect(!cases.isEmpty, "the table has \(rf) \(number)")
        for c in cases { decide(c) }
    }

    private func decide(_ c: DecisionCase) {
        let pages = tour(at: c.revisoes ?? [:]).pendingPages(launched: c.disponiveis.map(Set.init) ?? everything, seen: c.registro)
        #expect(pages.map(label) == c.paginas, "\(c.testDescription)")
    }

    @Test("every case of the shared table") func table() throws {
        let cases = try DecisionCase.load()
        #expect(cases.count >= 17)
        for c in cases { decide(c) }
    }

    @Test("[RF-ONB-MODULOS-001] C01 Primeira abertura depois de criar a família") func firstOpening() throws { try check("RF-ONB-MODULOS-001", "C01") }
    @Test("[RF-ONB-MODULOS-001] C04 Só módulos disponíveis") func onlyLaunched() throws { try check("RF-ONB-MODULOS-001", "C04") }
    @Test("[RF-ONB-NOVIDADE-001] C01 Um módulo com novidade") func oneNews() throws { try check("RF-ONB-NOVIDADE-001", "C01") }
    @Test("[RF-ONB-NOVIDADE-001] C02 Dois módulos com novidade") func twoNews() throws { try check("RF-ONB-NOVIDADE-001", "C02") }
    @Test("[RF-ONB-NOVIDADE-001] C03 Atualização sem novidade") func noNews() throws { try check("RF-ONB-NOVIDADE-001", "C03") }
    @Test("[RF-ONB-NOVIDADE-001] C04 Novidade já vista") func newsSeen() throws { try check("RF-ONB-NOVIDADE-001", "C04") }
    @Test("[RF-ONB-NOVIDADE-001] C05 Quem já usava o app antes da apresentação") func oldUser() throws { try check("RF-ONB-NOVIDADE-001", "C05") }
    @Test("[RF-ONB-NOVIDADE-002] C01 Módulo que chega com a atualização") func newModule() throws { try check("RF-ONB-NOVIDADE-002", "C01") }
    @Test("[RF-ONB-NOVIDADE-002] C02 Módulo liberado sem atualizar o app") func releasedModule() throws { try check("RF-ONB-NOVIDADE-002", "C02") }
    @Test("[RF-ONB-NOVIDADE-002] C03 Módulo novo já na segunda revisão") func newAtSecond() throws { try check("RF-ONB-NOVIDADE-002", "C03") }
    @Test("[RF-ONB-NOVIDADE-003] C01 Duas novidades no mesmo módulo") func twoInOne() throws { try check("RF-ONB-NOVIDADE-003", "C01") }
    @Test("[RF-ONB-NOVIDADE-003] C02 Muitas novidades") func manyNews() throws { try check("RF-ONB-NOVIDADE-003", "C02") }
    @Test("[RF-ONB-REGISTRO-002] C02 Outro canal") func otherChannel() throws { try check("RF-ONB-REGISTRO-002", "C02") }

    @Test("[RF-ONB-MODULOS-007] C03 Uma vez por abertura: depois de fechada, voltar ao Início não a mostra de novo")
    func oncePerOpening() {
        let home = OpeningSituation(atHome: true, free: true, workoutInProgress: false)
        var away = home, covered = home, unknown = home, training = home
        away.atHome = false; covered.free = false; unknown.workoutInProgress = nil; training.workoutInProgress = true
        #expect(nextOpening(.waiting, home, hasPages: true) == .open)
        #expect(nextOpening(.done, away, hasPages: true) == .done)
        #expect(nextOpening(.done, home, hasPages: true) == .done)
        for other in [away, covered, unknown] { #expect(nextOpening(.waiting, other, hasPages: true) == .waiting) }
        #expect(nextOpening(.waiting, training, hasPages: true) == .done)
        #expect(nextOpening(.waiting, home, hasPages: false) == .done)
    }
}

/// The record of this installation (ADR-0091 item 3): each `FileSeenStore` is one run of the app over the same file.
@Suite struct RecordTests {
    private let folder = TemporaryFolder()
    private func run() -> FileSeenStore { FileSeenStore(folder: folder.url) }
    private func pending() async -> [TourPage] { TourDefinition.packaged.pendingPages(launched: everything, seen: await run().read()) }
    private func source(_ path: String) throws -> String {
        try String(contentsOf: ContractSchema.contractsRoot().deletingLastPathComponent().appending(path: "apps/app-ios/\(path)"), encoding: .utf8)
    }

    @Test("[RF-ONB-REGISTRO-001] C01 Ver até o fim: tudo fica gravado e a próxima abertura não mostra nada")
    func seenToTheEnd() async {
        let store = run()
        for page in await pending() { await store.record(seenAfterLeaving([page])) }
        #expect(await run().read() == seenAll)
        #expect(await pending().isEmpty)
    }

    // The record is a file of its own, which the clean-up of the session does not know: whoever signs in next reads it.
    @Test("[RF-ONB-REGISTRO-001] C02 Sair da conta: o registro fica")
    func signOut() async throws {
        await run().record(seenAll)
        let dependencies = try source("MyFamilyPal/App/AppDependencies.swift")
        let cleanup = try #require(dependencies.components(separatedBy: "AppSession(inner: inner) {").last?.components(separatedBy: "}").first)
        #expect(cleanup.contains("cache.removeAll"))
        #expect(!cleanup.contains("onboarding"))
        #expect(await pending().isEmpty)
    }

    @Test("[RF-ONB-REGISTRO-001] C03 Outra pessoa no mesmo aparelho: o registro não diz de quem é")
    func otherPerson() async throws {
        await run().record(seenAll)
        #expect(try String(contentsOf: run().file, encoding: .utf8)
            == #"{"seen":{"assistant":1,"family":1,"health":1,"nutrition":1,"tasks-calendar":1},"version":1}"#)
        #expect(await pending().isEmpty)
    }

    @Test("[RF-ONB-REGISTRO-001] C04 O registro não sai do aparelho: o módulo não tem como chegar à rede")
    func noNetwork() throws {
        let sources = try ContractSchema.contractsRoot().deletingLastPathComponent()
            .appending(path: "apps/app-ios/Packages/Features/Onboarding/Sources")
        let files = try #require(FileManager.default.enumerator(at: sources, includingPropertiesForKeys: nil)?.allObjects as? [URL])
            .filter { $0.pathExtension == "swift" }
        #expect(files.count > 5)
        for file in files {
            let text = try String(contentsOf: file, encoding: .utf8)
            for word in ["MFPNetworking", "MFPContracts", "URLSession"] { #expect(!text.contains(word), "\(file.lastPathComponent)") }
        }
    }

    @Test("[RF-ONB-REGISTRO-002] C03 Celular novo com backup restaurado: o arquivo fica fora do backup, também depois de regravado")
    func outOfTheBackup() async throws {
        for change in [["family": 1], ["nutrition": 1]] {
            await run().record(change)
            #expect(try run().file.resourceValues(forKeys: [.isExcludedFromBackupKey]).isExcludedFromBackup == true)
        }
        #expect(FileSeenStore().file.deletingLastPathComponent().standardizedFileURL == URL.applicationSupportDirectory.standardizedFileURL)
    }

    @Test("[RF-ONB-REGISTRO-003] C01 Fechar no meio: a próxima abertura continua na primeira página que faltou")
    func closedHalfWay() async {
        await run().record(seenAfterLeaving(await pending().prefix(3)))
        #expect(await pending().map(label) == ["new:health", "new:tasks-calendar", "new:assistant"])
    }

    @Test("[RF-ONB-REGISTRO-003] C02 Fechar nas boas-vindas: nada é gravado e começa do início")
    func closedAtTheWelcome() async {
        await run().record(seenAfterLeaving(await pending().prefix(1)))
        #expect(!FileManager.default.fileExists(atPath: run().file.path))
        #expect(await pending().first.map(label) == "welcome")
    }

    @Test("[RF-ONB-MODULOS-003] C02 Pular não traz de volta: pular grava todas as páginas que faltavam")
    func skipping() async {
        await run().record(seenAfterLeaving(await pending()))
        #expect(await pending().isEmpty)
    }

    @Test("[RN-ONB-REGISTRO-007] a revision never goes down and an unknown module stays") func neverDown() async {
        await run().record(["nutrition": 3, "garden": 2])
        await run().record(["nutrition": 1, "family": 1])
        #expect(await run().read() == ["nutrition": 3, "garden": 2, "family": 1])
    }

    @Test("a damaged record, or one of another format, reads as nothing seen",
          arguments: ["", "{", "null", "[]", #"{"version":2,"seen":{"family":1}}"#, #"{"version":1,"seen":null}"#])
    func damaged(_ raw: String) async throws {
        try FileManager.default.createDirectory(at: folder.url, withIntermediateDirectories: true)
        try Data(raw.utf8).write(to: run().file)
        #expect(await run().read() == [:])
    }

    @Test("only whole positive revisions count") func oddRevisions() async throws {
        try FileManager.default.createDirectory(at: folder.url, withIntermediateDirectories: true)
        try Data(#"{"version":1,"seen":{"family":1,"health":"2","menu":-1,"assistant":0,"tasks":1.5}}"#.utf8).write(to: run().file)
        #expect(await run().read() == ["family": 1])
    }

    @Test("what cannot be written still counts until the app closes") func unwritable() async {
        // A folder that is a file: nothing can be written inside it.
        let store = FileSeenStore(folder: URL(filePath: "/dev/null"))
        await store.record(["family": 1])
        await store.record(["health": 1])
        #expect(await store.read() == ["family": 1, "health": 1])
    }
}
