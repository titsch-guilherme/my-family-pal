import Foundation
import Testing
import MFPContracts
import MFPNetworking
import MFPTesting
@testable import MFPFeatureFamily

@Suite struct ListFamilyMembersTests {
    @Test func putsAdminFirstThenSortsByName() async throws {
        let useCase = ListFamilyMembers(repository: FakeFamilyRepository())
        let names = try await useCase().map(\.displayName)
        #expect(names == ["Ana", "Bruno", "Clara"])
    }

    @Test func propagatesRepositoryFailure() async {
        let useCase = ListFamilyMembers(repository: FakeFamilyRepository(failure: .unavailable))
        await #expect(throws: FamilyFailure.unavailable) { try await useCase() }
    }
}

@MainActor @Suite struct FamilyModelTests {
    @Test func loadsMembersIntoState() async {
        let model = FamilyModel(listMembers: ListFamilyMembers(repository: FakeFamilyRepository()))
        #expect(model.state == .idle)
        await model.load()
        guard case .loaded(let members) = model.state else { Issue.record("esperava .loaded"); return }
        #expect(members.count == 3)
        #expect(members.first?.role == .admin)
    }

    @Test func exposesFailureState() async {
        let model = FamilyModel(listMembers: ListFamilyMembers(repository: FakeFamilyRepository(failure: .unauthorized)))
        await model.load()
        #expect(model.state == .failed(.unauthorized))
    }
}

@Suite struct HTTPFamilyRepositoryTests {
    @Test func callsQueryEndpointAndMapsDTOs() async throws {
        let body = Data(#"{"members":[{"memberId":"m1","displayName":"Ana","role":"admin"}]}"#.utf8)
        let transport = StubTransport(body: body)
        let client = APIClient(baseURL: URL(string: "https://dev.my-family-pal.com")!, transport: transport)
        let members = try await HTTPFamilyRepository(client: client).listMembers()
        #expect(members == [FamilyMember(id: "m1", displayName: "Ana", role: .admin)])
        #expect(transport.requests.first?.url?.path == "/api/family/v1/queries/ListFamilyMembers")
    }
}
