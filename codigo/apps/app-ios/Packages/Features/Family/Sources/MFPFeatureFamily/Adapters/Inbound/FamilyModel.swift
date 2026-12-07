import Observation

/// Estado imutável da tela (UDF): a UI só lê; mudanças vêm do model.
public enum FamilyState: Equatable, Sendable {
    case idle
    case loading
    case loaded([FamilyMember])
    case failed(FamilyFailure)
}

@Observable @MainActor
public final class FamilyModel {
    public private(set) var state: FamilyState = .idle
    private let listMembers: ListFamilyMembers

    public init(listMembers: ListFamilyMembers) { self.listMembers = listMembers }

    /// Evento do usuário (abrir/atualizar a tela) -> caso de uso.
    public func load() async {
        state = .loading
        do {
            state = .loaded(try await listMembers())
        } catch let failure as FamilyFailure {
            state = .failed(failure)
        } catch {
            state = .failed(.unknown)
        }
    }
}
