import Foundation
import MFPContracts
import MFPNetworking
import MFPTesting
import Testing

/// ADR-0078 in servico-saude (DEC-900): the reads carry the versions the health commands of this run wrote.
@Suite struct HealthReadsTests {
    private struct Answer: Decodable, Sendable { let value: Int }
    private static let goals = ContractPath.query(.health, "ListGoals")

    private func service(_ document: String) -> NutritionBehindTransport {
        NutritionBehindTransport(document: document, reply: #""aggregateId":"x""#, old: #"{"value":1}"#, new: #"{"value":2}"#)
    }

    @Test("[RNF-CQRS-CONS-001] ADR-0078: a leitura da Saúde leva a versão do que o comando gravou e repete enquanto a projeção está atrás")
    func waitsForItsOwnWrite() async throws {
        let transport = service("goal/g-1"), client = transport.client()
        _ = try await client.commandHealth(ContractPath.command(.health, "DeleteGoal"), body: Data("{}".utf8))
        let read: Answer = try await client.queryHealth(Self.goals, [:])
        #expect(read.value == 2)
        #expect(await transport.asked == ["goal/g-1:3", "goal/g-1:3"])
    }

    @Test("[RNF-CQRS-CONS-001] ADR-0078: a Saúde não espera pela refeição do diário, que também se chama `entry`, nem o contrário")
    func apartFromNutrition() async throws {
        let diary = service("entry/d-1"), client = diary.client()
        _ = try await client.commandNutrition(ContractPath.command(.nutrition, "LogFood"), body: Data("{}".utf8))
        let health: Answer = try await client.queryHealth(Self.goals, [:])
        #expect(health.value == 1)
        #expect(await diary.asked == [nil])

        let weight = service("entry/e-1"), other = weight.client()
        _ = try await other.commandHealth(ContractPath.command(.health, "RecordProgress"), body: Data("{}".utf8))
        let nutrition: Answer = try await other.queryNutrition(ContractPath.query(.nutrition, "GetFoodDiary"), [:])
        #expect(nutrition.value == 1)
        #expect(await weight.asked == [nil])
    }

    @Test("[RNF-CQRS-CONS-001] ADR-0078: HealthReadScopes é igual a codigo/contratos/health/read-scopes.json")
    func sameTableAsTheContract() throws {
        struct Table: Decodable { struct Query: Decodable { let kinds: [String] }; let queries: [String: Query] }
        var root = URL(fileURLWithPath: #filePath)
        while root.path != "/", !FileManager.default.fileExists(atPath: root.appendingPathComponent("codigo/contratos").path) { root.deleteLastPathComponent() }
        let data = try Data(contentsOf: root.appendingPathComponent("codigo/contratos/health/read-scopes.json"))
        #expect(HealthReadScopes.kinds == (try JSONDecoder().decode(Table.self, from: data)).queries.mapValues(\.kinds))
        #expect(HealthReadScopes.kinds(ofPath: FamilyContracts.getMyContextPath).isEmpty)
    }
}
