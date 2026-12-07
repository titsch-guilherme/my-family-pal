import MFPNetworking
import SwiftUI

/// Composição do módulo Family: o app injeta o `APIClient` (real) ou usa o fake.
public struct FamilyModule: Sendable {
    private let repository: any FamilyRepository

    public init(repository: any FamilyRepository) { self.repository = repository }
    public init(client: APIClient) { self.init(repository: HTTPFamilyRepository(client: client)) }
    public static func fake() -> FamilyModule { FamilyModule(repository: FakeFamilyRepository()) }

    @MainActor public func makeModel() -> FamilyModel {
        FamilyModel(listMembers: ListFamilyMembers(repository: repository))
    }

    @MainActor public func makeRootView() -> some View {
        FamilyView(model: makeModel())
    }
}
