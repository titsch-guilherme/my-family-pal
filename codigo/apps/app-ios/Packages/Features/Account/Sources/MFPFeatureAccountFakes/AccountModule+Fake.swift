import MFPAuth
import MFPConfig
import MFPFeatureAccount

/// Fábrica da variante Mock (ADR-0051).
extension AccountModule {
    /// Conta em memória, igual à semente do módulo família (dev sem serviço). `persona` (testes E2E, ADR-0044):
    /// `admin` (padrão) ou `nova` (conta sem termos aceitos e sem família).
    public static func fake(session: any SessionProvider, environment: AppEnvironment, persona: String = "admin") -> AccountModule {
        AccountModule(gateway: persona == "nova" ? FakeAccountGateway(context: nil) : FakeAccountGateway(), session: session, environment: environment)
    }
}
