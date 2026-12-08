import MFPDesignSystem
import SwiftUI

public struct FamilyView: View {
    private let model: FamilyModel
    public init(model: FamilyModel) { self.model = model }

    public var body: some View {
        Group {
            switch model.state {
            case .idle, .loading:
                ProgressView().frame(maxWidth: .infinity, maxHeight: .infinity)
            case .loaded(let members):
                List(members) { member in
                    HStack {
                        VStack(alignment: .leading) {
                            Text(member.displayName).font(MfpFont.title).foregroundStyle(MfpColor.textPrimary)
                            Text(Self.label(for: member.role)).font(MfpFont.caption).foregroundStyle(MfpColor.textSecondary)
                        }
                        Spacer()
                        if member.isDependent { Image(systemName: "figure.child").foregroundStyle(MfpColor.textSecondary) }
                    }
                    .listRowBackground(MfpColor.bgSurface)
                }
                .scrollContentBackground(.hidden)
            case .failed(let failure):
                VStack(spacing: MfpSpace.s3) {
                    Text(Self.message(for: failure)).font(MfpFont.body).foregroundStyle(MfpColor.dangerFg)
                    Button("Tentar de novo") { Task { await model.load() } }.buttonStyle(.mfpPrimary)
                }
                .padding(MfpSpace.s4)
                .frame(maxWidth: .infinity, maxHeight: .infinity)
            }
        }
        .background(MfpColor.bgApp)
        .navigationTitle("Família")
        .task { await model.load() }
    }

    static func label(for role: FamilyRole) -> String {
        switch role {
        case .admin: "Administrador"
        case .adult: "Adulto"
        case .dependent: "Dependente"
        }
    }

    static func message(for failure: FamilyFailure) -> String {
        switch failure {
        case .unauthorized: "Sua sessão expirou. Entre novamente."
        case .unavailable: "Sem conexão com o servidor."
        case .unknown: "Algo deu errado."
        }
    }
}
