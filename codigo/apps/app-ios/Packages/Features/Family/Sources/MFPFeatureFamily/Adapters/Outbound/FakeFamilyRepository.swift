/// Adaptador fake (previews, testes e desenvolvimento sem back-end).
public struct FakeFamilyRepository: FamilyRepository {
    private let result: Result<[FamilyMember], FamilyFailure>

    public init(members: [FamilyMember] = FakeFamilyRepository.sample) { result = .success(members) }
    public init(failure: FamilyFailure) { result = .failure(failure) }

    public func listMembers() async throws -> [FamilyMember] { try result.get() }

    public static let sample: [FamilyMember] = [
        FamilyMember(id: "m2", displayName: "Bruno", role: .adult),
        FamilyMember(id: "m1", displayName: "Ana", role: .admin),
        FamilyMember(id: "m3", displayName: "Clara", role: .dependent),
    ]
}
