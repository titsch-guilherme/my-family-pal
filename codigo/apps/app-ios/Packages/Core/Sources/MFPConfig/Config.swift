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
    /// API base for local tests (the local edge or the dev API Gateway); `nil` uses the environment's own host.
    public let apiBaseOverride: URL?
    /// Base of the API calls. Legal links and invite hosts keep using `environment`.
    public var baseURL: URL { apiBaseOverride ?? environment.baseURL }
    public init(environment: AppEnvironment, apiBaseOverride: URL? = nil) {
        self.environment = environment
        self.apiBaseOverride = environment == .prod ? nil : apiBaseOverride
    }

    /// Reads `MFPEnvironment` and `MFPApiBaseURL` (empty = no override) from the app's Info.plist.
    public static func fromBundle(_ bundle: Bundle = .main) -> AppConfig {
        let raw = bundle.object(forInfoDictionaryKey: "MFPEnvironment") as? String
        let api = (bundle.object(forInfoDictionaryKey: "MFPApiBaseURL") as? String)
            .flatMap { $0.isEmpty ? nil : URL(string: $0) }
        return AppConfig(environment: raw.flatMap(AppEnvironment.init(rawValue:)) ?? .dev, apiBaseOverride: api)
    }
}

/// Feature flags (ADR-0013): port; the real adapter (Remote Config) comes later.
public protocol FeatureFlags: Sendable {
    func isEnabled(_ flag: String) -> Bool
}

public struct StaticFeatureFlags: FeatureFlags {
    private let enabled: Set<String>
    public init(enabled: Set<String> = []) { self.enabled = enabled }
    public func isEnabled(_ flag: String) -> Bool { enabled.contains(flag) }
}

/// Public legal pages of the landing, with the same address in both languages (RN-LND-LEGAL-006).
public enum LegalPage: String, Sendable {
    case privacy, terms
    case deleteAccount = "delete-account"
}

/// Legal links of the same environment in the app language (RF-LND-LEGAL-001/-002): en-US without prefix
/// (`https://dev.my-family-pal.com/terms/`), pt-BR under `/pt-br/`.
public struct LegalLinks: Sendable, Equatable {
    public let terms: URL
    public let privacy: URL
    /// Section about dependents' data, target of the notice when ticking "É dependente" (RN-LND-LEGAL-007).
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
