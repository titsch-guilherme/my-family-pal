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

    @Test("Depois de respondido, o mesmo pedido é outra ação, e os outros pedidos sem resposta guardam a chave")
    func made() throws {
        var keys = Self.keys()
        let first = try keys.key("CopyWorkout", ["sourceId": "w-1"])
        let other = try keys.key("CreateGoal", ["title": "Peso"])
        try keys.made("CopyWorkout", ["sourceId": "w-1"])
        #expect(try keys.key("CreateGoal", ["title": "Peso"]) == other)
        #expect(try keys.key("CopyWorkout", ["sourceId": "w-1"]) != first)
    }

    @Test("Excluir, editar ou trocar o plano esquece a chave: fazer o mesmo de novo é outra ação",
          arguments: ["DeleteGoal", "UpdateGoal", "UpdateProgressEntry", "/api/health/v1/commands/UpdateWorkout", "SetWorkoutPlan", "RemoveWorkoutFromPlan"])
    func undone(_ command: String) throws {
        var keys = Self.keys()
        let first = try keys.key("CreateGoal", ["title": "Peso"])
        keys.answered(command)
        #expect(try keys.key("CreateGoal", ["title": "Peso"]) != first)
    }

    @Test("Os outros comandos respondidos não apagam a chave",
          arguments: ["UpdateHealthProfile", "RecordProgress", "FinishWorkoutSession", "/api/health/v1/commands/UpdateHealthProfile"])
    func unrelated(_ command: String) throws {
        var keys = Self.keys()
        let first = try keys.key("CreateGoal", ["title": "Peso"])
        keys.answered(command)
        #expect(try keys.key("CreateGoal", ["title": "Peso"]) == first)
    }

    @Test("A resposta perdida mantém a chave, mesmo que outro comando tenha sido respondido no meio")
    func lost() throws {
        var keys = Self.keys()
        let first = try keys.key("CopyWorkout", ["sourceId": "w-1"])
        keys.answered("DeleteWorkout")
        try keys.lost("CopyWorkout", ["sourceId": "w-1"], key: first)
        #expect(try keys.key("CopyWorkout", ["sourceId": "w-1"]) == first)
    }
}
