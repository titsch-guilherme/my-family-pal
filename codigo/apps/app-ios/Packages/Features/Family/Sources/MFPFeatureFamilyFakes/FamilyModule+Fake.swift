import MFPAuth
import MFPConfig
import MFPFeatureFamily

/// Fábrica da variante Mock (ADR-0051).
extension FamilyModule {
    /// Mesma família semente do web-app e do Android (dev sem serviço). `persona` (testes E2E, ADR-0044): `admin`
    /// (padrão, Guilherme logado), `nova` (usuário ainda sem conta registrada e sem família) ou `dependente` (a Lia com a
    /// conta vinculada de dependente, RF-APP-NAV-008).
    public static func fake(session: any SessionProvider, environment: AppEnvironment, persona: String = "admin",
                            data: FamilyDataEnvironment? = nil) -> FamilyModule {
        FamilyModule(gateway: FakeFamilyGateway(currentUserId: persona == "nova" ? FakeFamilyGateway.personaNova
                                                                : persona == "dependente" ? FakeFamilyGateway.personaDependente : "u-guilherme",
                                         now: FakeFamilyGateway.prototypeClock()), session: session, environment: environment, data: data)
    }
}
