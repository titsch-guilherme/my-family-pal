import Foundation
import MFPNetworking
import Testing
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

/// DIV-2123: while the member list could not be read, a screen opened for another member says it could not load. It never
/// shows, or changes, the data of the person who is using the app in that member's place.
@MainActor @Suite struct Div2123MemberListTests {
    /// The example family, before (or after) the member list could be read.
    private func members(_ w: FoodsWorld, known: Bool) async {
        await w.gateway.update { s in
            let c = FakeFoodsState().context!
            s.context = FoodsContext(familyId: c.familyId, memberId: c.memberId, canEdit: c.canEdit, memberNames: known ? c.memberNames : [:],
                                     members: known ? c.members : [], membersKnown: known)
        }
    }

    private let unavailable = FoodsError(.network, "members-unavailable")

    @Test("[RF-ALI-MACRO-002] C01 DIV-2123: sem a lista de membros, a meta da Lia não vira a de quem está usando; tentar de novo abre a dela")
    func targets() async throws {
        let w = FoodsWorld()
        await members(w, known: false)
        let before = await stored(w, "guilherme")
        let m = await w.targets(member: "lia")
        #expect(m.state == .failed(unavailable))
        _ = await saveForm(m) { $0.percentMode = false; $0.protein = "30" }
        #expect(await stored(w, "guilherme") == before)
        await members(w, known: true)
        await m.retry()
        #expect(m.current?.memberId == "lia")
    }

    @Test("[RF-ALI-DIARIO-011] C04 DIV-2123: sem a lista de membros, o diário da Lia não vira o de quem está usando; tentar de novo abre o dela")
    func diary() async throws {
        let w = FoodsWorld()
        await members(w, known: false)
        let m = DiaryModel(useCases: w.useCases, changes: w.changes)
        await m.load(memberId: "lia")
        #expect(m.state == .failed(unavailable))
        #expect(await w.gateway.diaryReads == 0)
        await members(w, known: true)
        await m.retry()
        #expect(m.day?.memberId == "lia")
    }

    @Test("[RF-ALI-DIARIO-011] C01 DIV-2123: registrar para a Lia, calcular a meta e as restrições dela também esperam a lista")
    func otherScreens() async throws {
        let w = FoodsWorld()
        await members(w, known: false)
        let add = await w.add(member: "lia")
        #expect(add.state == .failed(unavailable))
        #expect(await w.suggest(member: "lia").state == .failed(unavailable))
        #expect(await w.restrictions(member: "lia").state == .failed(unavailable))
        await members(w, known: true)
        await add.retry()
        #expect(add.current?.memberId == "lia")
    }

    @Test("[RF-ALI-MACRO-002] C02 DIV-2123: as telas da própria pessoa abrem sem a lista")
    func own() async throws {
        let w = FoodsWorld()
        await members(w, known: false)
        #expect(await w.targets().current?.memberId == "guilherme")
        #expect(await w.targets(member: "guilherme").current?.isSelf == true)
        #expect(await w.diary().day?.isSelf == true)
    }

    // MARK: Going around while the list is not there

    @Test("[RF-ALI-DIARIO-011] C04 DIV-2123: outro dia, com a lista ainda por carregar, continua na Lia")
    func anotherDayWhileLoading() async throws {
        let w = FoodsWorld()
        await members(w, known: false)
        w.changes.memberId = "lia"
        let m = DiaryModel(useCases: w.useCases, changes: w.changes)
        await m.go(date: today.adding(days: -1))
        #expect(m.day == nil && w.changes.memberId == "lia")
        await m.load()
        await m.go(date: today.adding(days: -1))
        #expect(m.state == .failed(unavailable) && w.changes.memberId == "lia")
        await members(w, known: true)
        await m.retry()
        await m.go(date: today.adding(days: -1))
        #expect(m.day?.memberId == "lia" && m.day?.date == today.adding(days: -1))
    }

    @Test("[RF-ALI-DIARIO-011] C04 DIV-2123: voltar da meta da Lia abre o diário da Lia, também quando a lista ainda não carregou")
    func backFromTargets() async throws {
        let w = FoodsWorld()
        await members(w, known: false)
        // Her own diary is open; the menu leads to Lia's target, and "Voltar" to the diary.
        let diary = await w.diary(date: today.adding(days: -1))
        #expect(diary.day?.isSelf == true)
        #expect(await w.targets(member: "lia").state == .failed(unavailable))
        await diary.load()
        #expect(diary.state == .failed(unavailable))
        await members(w, known: true)
        await diary.retry()
        #expect(diary.day?.memberId == "lia" && diary.day?.date == today.adding(days: -1))
    }

    @Test("[RF-ALI-DIARIO-011] C01 DIV-2123: depois de escolher a Lia na meta, o diário e \"Adicionar\" são da mesma pessoa")
    func pickedInTargets() async throws {
        let w = FoodsWorld()
        let diary = await w.diary()
        let targets = await w.targets()
        await targets.pick(member: "lia")
        await diary.load()
        let add = await w.add()
        #expect(diary.day?.memberId == "lia" && add.current?.memberId == "lia")
    }

    // MARK: The service

    /// The identity service, with a member list that can fail.
    private actor Family: HTTPTransport {
        private let kind: String
        private var fails: Bool
        init(kind: String = "adult", fails: Bool) { self.kind = kind; self.fails = fails }
        func set(fails: Bool) { self.fails = fails }
        func send(_ request: URLRequest) async throws -> (Data, HTTPURLResponse) {
            let list = request.url!.lastPathComponent == "ListFamilyMembers"
            let body = list
                ? #"{"items":[{"memberId":"m-1","displayName":"Guilherme","kind":"adult","role":"admin","status":"active"},{"memberId":"m-2","displayName":"Lia","kind":"dependent","status":"active"}],"nextToken":null}"#
                : #"{"userId":"u-1","displayName":"Guilherme","family":{"familyId":"f-1","name":"Silva","memberId":"m-1","kind":"\#(kind)","role":"admin"},"guardianOf":[]}"#
            let status = list && fails ? 429 : 200
            return (Data((status == 200 ? body : "{}").utf8),
                    HTTPURLResponse(url: request.url!, statusCode: status, httpVersion: nil, headerFields: ["Content-Type": "application/json"])!)
        }
        nonisolated func gateway() -> HTTPFoodsGateway {
            HTTPFoodsGateway(client: APIClient(baseURL: URL(string: "https://api.example.test")!, transport: self, wait: { _ in }))
        }
    }

    @Test("[RF-ALI-DIARIO-011] C04 DIV-2123: a lista que falhou não vira lista vazia, e a última lida vale enquanto a leitura falha")
    func gateway() async throws {
        let service = Family(fails: true)
        let gateway = service.gateway()
        let first = try #require(try await gateway.context())
        #expect(first.familyId == "f-1" && !first.membersKnown)
        await service.set(fails: false)
        #expect(try await gateway.context()?.membersKnown == true)
        await service.set(fails: true)
        let last = try #require(try await gateway.context())
        #expect(last.members.map(\.displayName) == ["Guilherme", "Lia"] && last.memberNames["m-2"] == "Lia")
        // Who is in the old list opens; who is not may have just joined, so the screen says it could not load.
        let useCases = FoodsUseCases(gateway: gateway)
        #expect(!last.membersKnown)
        #expect(try useCases.member(last, asked: "m-2") == "m-2")
        #expect(throws: FoodsError(.network, "members-unavailable")) { try useCases.member(last, asked: "m-3") }
    }

    @Test("[RF-ALI-DIARIO-011] C03 DIV-2123: a dependente abre só o próprio diário, com ou sem a lista")
    func dependent() async throws {
        let c = try #require(try await Family(kind: "dependent", fails: true).gateway().context())
        #expect(c.membersKnown)
        #expect(try FoodsUseCases(gateway: FakeFoodsGateway()).member(c, asked: "m-2") == "m-1")
    }
}
