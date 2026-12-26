import MFPNetworking
import Synchronization
import Testing

@Suite("Chaves dos comandos que criam (ADR-0020)") struct CreationKeysTests {
    private static func keys() -> CreationKeys {
        let n = Mutex(0)
        return CreationKeys { "key-\(n.withLock { $0 += 1; return $0 })" }
    }

    @Test("O mesmo pedido sem resposta vai com a mesma chave, seja qual for a ordem dos campos")
    func sameBody() throws {
        var keys = Self.keys()
        let first = try keys.key("CreateGoal", ["title": "Peso", "unit": "kg", "memberId": "m-1", "type": "body"])
        #expect(try keys.key("CreateGoal", ["type": "body", "memberId": "m-1", "unit": "kg", "title": "Peso"]) == first)
    }

    @Test("Outro conteúdo ou outro comando leva outra chave")
    func otherBody() throws {
        var keys = Self.keys()
        let first = try keys.key("CreateGoal", ["title": "Peso"])
        #expect(try keys.key("CreateGoal", ["title": "Peso ideal"]) != first)
        #expect(try keys.key("CopyWorkout", ["title": "Peso"]) != first)
    }

    @Test("Depois de um comando respondido, o mesmo pedido é outra ação")
    func answered() throws {
        var keys = Self.keys()
        let first = try keys.key("CopyWorkout", ["sourceId": "w-1"])
        keys.answered()
        #expect(try keys.key("CopyWorkout", ["sourceId": "w-1"]) != first)
    }

    @Test("A resposta perdida mantém a chave, mesmo que outro comando tenha sido respondido no meio")
    func lost() throws {
        var keys = Self.keys()
        let first = try keys.key("CopyWorkout", ["sourceId": "w-1"])
        keys.answered()
        try keys.lost("CopyWorkout", ["sourceId": "w-1"], key: first)
        #expect(try keys.key("CopyWorkout", ["sourceId": "w-1"]) == first)
    }
}
