import Foundation
import MFPNetworking
import Testing
@testable import MFPFeatureWorkouts

/// ADR-0076: a busca por relevância contra as buscas de referência que os testes do web, do serviço e do Android também leem.
@Suite struct ExerciseRelevanceTests {
    private struct Reference: Decodable {
        struct Case: Decodable { let locale: String, text: String, expected: String, top: Int }
        let cases: [Case]
    }

    private static func repoFile(_ path: String) throws -> Data {
        var dir = URL(filePath: #filePath).deletingLastPathComponent()
        while dir.path != "/" {
            let file = dir.appending(path: path)
            if FileManager.default.fileExists(atPath: file.path) { return try Data(contentsOf: file) }
            dir.deleteLastPathComponent()
        }
        throw CocoaError(.fileNoSuchFile)
    }

    private func exercise(_ id: String, _ name: String, synonyms: [String] = [], curated: Bool? = nil,
                          primary: MuscleGroup = .back, secondary: [MuscleGroup] = []) -> Exercise {
        Exercise(id: id, names: .init(name), synonyms: .init(synonyms), primary: [primary], secondary: secondary,
                 equipment: .barbell, logType: .weightReps, origin: .base, curated: curated)
    }

    private func ids(_ all: [Exercise], _ text: String, used: Set<String> = []) -> [String] {
        ExerciseRelevance.rank(all, text: text, used: used, language: .ptBR).map(\.id)
    }

    private func match(_ typed: String, _ word: String) -> Double { ExerciseRelevance.wordMatch(Array(typed.utf16), Array(word.utf16)) }

    @Test("[RF-SAU-EXERCICIO-001] ADR-0076 buscas de referência")
    func referenceSearches() throws {
        let catalog = try BaseExerciseCatalog.parse(Self.repoFile("01-requisitos-funcionais/_artefatos/catalogo-de-exercicios/catalogo-de-exercicios.json"))
        let reference = try JSONDecoder().decode(Reference.self, from: Self.repoFile("codigo/contratos/health/exercise-search.reference.json"))
        #expect(!reference.cases.isEmpty)
        for c in reference.cases {
            let found = ExerciseRules.search(catalog, query: c.text, language: c.locale == "pt-BR" ? .ptBR : .enUS).map(\.id)
            #expect(found.prefix(c.top).contains(c.expected), "\(c.locale) \(c.text): \(found.prefix(5))")
        }
    }

    private struct SwapReference: Decodable {
        struct Case: Decodable { let locale: String, source: String, expected: [String] }
        let cases: [Case]
    }

    @Test("[RF-SAU-TREINO-014] Trocas de referência da RN")
    func referenceSwaps() throws {
        let catalog = try BaseExerciseCatalog.parse(Self.repoFile("01-requisitos-funcionais/_artefatos/catalogo-de-exercicios/catalogo-de-exercicios.json"))
        let reference = try JSONDecoder().decode(SwapReference.self, from: Self.repoFile("codigo/contratos/health/exercise-swap.reference.json"))
        #expect(!reference.cases.isEmpty)
        for c in reference.cases {
            let source = try #require(catalog.first { $0.id == c.source })
            let found = ExerciseRules.swapSuggestions(for: source, in: catalog, language: c.locale == "pt-BR" ? .ptBR : .enUS).map(\.id)
            #expect(Array(found.prefix(c.expected.count)) == c.expected, "\(c.source): \(found.prefix(5))")
        }
    }

    @Test("[RF-SAU-EXERCICIO-001] ADR-0076 termos sem acento e com plural simples")
    func terms() {
        #expect(ExerciseRelevance.terms("Remadas") == ["remada"])
        #expect(ExerciseRelevance.terms("Elásticos") == ["elastico"])
        #expect(ExerciseRelevance.terms("-").isEmpty)
        #expect(ExerciseRelevance.terms("Pull-up (barra)") == ["pull", "up", "barra"])
    }

    @Test("[RF-SAU-EXERCICIO-001] ADR-0076 palavra inteira > começo > erro de digitação, só com 5 letras ou mais")
    func wordMatch() {
        #expect(match("supino", "supino") > match("sup", "supino"))
        #expect(match("sup", "supino") > match("supno", "supino"))
        #expect(match("supno", "supino") > 0)
        #expect(match("rsca", "rosca") == 0)
        #expect(ExerciseRelevance.withinOneEdit(Array("agachameto".utf16), Array("agachamento".utf16)))
        #expect(!ExerciseRelevance.withinOneEdit(Array("abc".utf16), Array("axz".utf16)))
    }

    @Test("[RF-SAU-EXERCICIO-001] ADR-0076 todas as palavras, igual primeiro, usados e curados sobem")
    func boosts() {
        let a = exercise("a", "Remada curvada"), b = exercise("b", "Remada baixa")
        #expect(ids([a, b], "remada xyz").isEmpty)
        #expect(ids([a, exercise("b", "Remada baixa", synonyms: ["remada"])], "remada") == ["b", "a"])
        #expect(ids([a, b], "remada") == ["b", "a"])
        #expect(ids([b, a], "remada", used: ["a"]) == ["a", "b"])
        #expect(ids([b, exercise("a", "Remada curvada", curated: true)], "remada") == ["a", "b"])
        #expect(ids([a, b], "  ") == ["a", "b"])
    }

    @Test("[RF-SAU-EXERCICIO-001] ADR-0076 filtros sobre o catálogo e ordem sem texto")
    func filters() {
        let all = [exercise("a", "Remada curvada"), exercise("b", "Remada alta", primary: .shoulders, secondary: [.back]),
                   exercise("c", "Remada no peito", primary: .chest)]
        #expect(Set(ExerciseRules.search(all, query: "remadas", filter: .init(regions: [.back]), language: .ptBR).map(\.id)) == ["a", "b"])
        #expect(ExerciseRules.search(all, query: "", language: .ptBR, recent: ["c"]).map(\.id) == ["c", "b", "a"])
    }

    /// Duas páginas; o usado pelo membro está na segunda.
    private final class PagedTransport: HTTPTransport, @unchecked Sendable {
        private let lock = NSLock()
        private var _searches = 0
        var searches: Int { lock.withLock { _searches } }
        func send(_ request: URLRequest) async throws -> (Data, HTTPURLResponse) {
            let url = request.url!
            func item(_ id: String, _ used: String) -> String {
                #"{"exerciseId":"\#(id)","origin":"family","name":"\#(id)","primaryMuscles":["chest"],"secondaryMuscles":["back"],"equipment":"barbell","logType":"weight_reps","lastUsedAt":\#(used)}"#
            }
            let body: String
            if url.path.hasSuffix("/GetMyContext") {
                body = #"{"userId":"u","displayName":"G","family":{"familyId":"f","name":"F","memberId":"m","kind":"adult","role":"member"},"guardianOf":[]}"#
            } else {
                lock.withLock { _searches += 1 }
                let second = url.query()?.contains("nextToken=p2") == true
                let member = url.query()?.contains("memberId=m") == true
                body = second ? #"{"items":[\#(item("e2", member ? #""2026-12-10T10:00:00Z""# : "null"))],"nextToken":null}"#
                    : #"{"items":[\#(item("e1", "null"))],"nextToken":"p2"}"#
            }
            return (Data(body.utf8), HTTPURLResponse(url: url, statusCode: 200, httpVersion: nil, headerFields: ["Content-Type": "application/json"])!)
        }
    }

    @Test("[RF-SAU-EXERCICIO-001] ADR-0076 os usados vêm de todas as páginas e a biblioteca é baixada uma vez")
    func everyPageOnce() async throws {
        let t = PagedTransport()
        let gw = HTTPWorkoutsGateway(client: APIClient(baseURL: URL(string: "https://api.example.test")!, transport: t))
        #expect(try await gw.recentExerciseIds(memberId: "m") == ["e2"])
        let all = try await gw.exercises()
        #expect(all.map(\.id) == ["e1", "e2"])
        #expect(all.allSatisfy { $0.secondary == [.back] })
        _ = try await gw.recentExerciseIds(memberId: "m")
        #expect(t.searches == 2)
    }
}
