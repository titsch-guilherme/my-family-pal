import Foundation

public enum AppEnvironment: String, Sendable {
    case dev, prod

    public var baseURL: URL {
        switch self {
        case .dev: URL(string: "https://dev.my-family-pal.com")!
        case .prod: URL(string: "https://my-family-pal.com")!
        }
    }

    public var host: String {
        switch self {
        case .dev: "dev.my-family-pal.com"
        case .prod: "my-family-pal.com"
        }
    }
}

public struct AppConfig: Sendable, Equatable {
    public let environment: AppEnvironment
    public var baseURL: URL { environment.baseURL }
    public init(environment: AppEnvironment) { self.environment = environment }

    /// Lê `MFPEnvironment` do Info.plist do app (definido por configuração Debug/Release).
    public static func fromBundle(_ bundle: Bundle = .main) -> AppConfig {
        let raw = bundle.object(forInfoDictionaryKey: "MFPEnvironment") as? String
        return AppConfig(environment: raw.flatMap(AppEnvironment.init(rawValue:)) ?? .dev)
    }
}

/// Feature flags (ADR-0013): porta; o adaptador real (Remote Config) entra depois.
public protocol FeatureFlags: Sendable {
    func isEnabled(_ flag: String) -> Bool
}

public struct StaticFeatureFlags: FeatureFlags {
    private let enabled: Set<String>
    public init(enabled: Set<String> = []) { self.enabled = enabled }
    public func isEnabled(_ flag: String) -> Bool { enabled.contains(flag) }
}

/// Páginas legais públicas da landing, com o mesmo endereço nos dois idiomas (RN-LND-LEGAL-006).
public enum LegalPage: String, Sendable {
    case privacy, terms
    case deleteAccount = "delete-account"
}

/// Links legais do mesmo ambiente no idioma do app (RF-LND-LEGAL-001/-002): en-US sem prefixo
/// (`https://dev.my-family-pal.com/terms/`), pt-BR sob `/pt-br/`.
public struct LegalLinks: Sendable, Equatable {
    public let terms: URL
    public let privacy: URL
    /// Seção sobre dados de dependentes, alvo do aviso ao marcar "É dependente" (RN-LND-LEGAL-007).
    public let dependents: URL

    public init(environment: AppEnvironment, language: String = Locale.preferredLanguages.first ?? "en") {
        terms = Self.url(environment, .terms, language: language)
        privacy = Self.url(environment, .privacy, language: language)
        dependents = Self.url(environment, .privacy, anchor: "dependents", language: language)
    }

    public static func url(_ environment: AppEnvironment, _ page: LegalPage, anchor: String? = nil,
                           language: String = Locale.preferredLanguages.first ?? "en") -> URL {
        let prefix = language.hasPrefix("pt") ? "/pt-br" : ""
        return URL(string: "\(environment.baseURL.absoluteString)\(prefix)/\(page.rawValue)/" + (anchor.map { "#\($0)" } ?? ""))!
    }
}
