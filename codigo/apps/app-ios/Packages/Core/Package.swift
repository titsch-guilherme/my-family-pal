// swift-tools-version: 6.2
// Núcleo técnico compartilhado (módulos `core`). Não depende de nenhuma feature.
// Mínimo 6.2 por limitação do toolchain local; o projeto usa Swift 6.4.3 (.swift-version).
import PackageDescription

let package = Package(
    name: "Core",
    platforms: [.iOS(.v26), .macOS(.v26)],
    products: [
        .library(name: "MFPCommon", targets: ["MFPCommon"]),
        .library(name: "MFPContracts", targets: ["MFPContracts"]),
        .library(name: "MFPConfig", targets: ["MFPConfig"]),
        .library(name: "MFPAuth", targets: ["MFPAuth"]),
        .library(name: "MFPNetworking", targets: ["MFPNetworking"]),
        .library(name: "MFPNavigation", targets: ["MFPNavigation"]),
        .library(name: "MFPDesignSystem", targets: ["MFPDesignSystem"]),
        .library(name: "MFPStorage", targets: ["MFPStorage"]),
        .library(name: "MFPTelemetry", targets: ["MFPTelemetry"]),
        .library(name: "MFPNotifications", targets: ["MFPNotifications"]),
        .library(name: "MFPTesting", targets: ["MFPTesting"]),
        // Código simulado (ADR-0051): só o app MyFamilyPalMock e os testes ligam este produto.
        .library(name: "MFPAuthFakes", targets: ["MFPAuthFakes"]),
    ],
    targets: [
        .target(name: "MFPCommon"),
        .target(name: "MFPContracts"),
        .target(name: "MFPConfig"),
        .target(name: "MFPAuth", dependencies: ["MFPCommon"]),
        .target(name: "MFPAuthFakes", dependencies: ["MFPAuth"]),
        .target(name: "MFPNetworking", dependencies: ["MFPCommon", "MFPContracts", "MFPAuth"]),
        .target(name: "MFPNavigation"),
        // Brand fonts (ADR-0029), registered at first use by MfpFont.
        .target(name: "MFPDesignSystem", resources: [.copy("Resources/Fonts"), .copy("Resources/Licenses")]),
        .target(name: "MFPStorage", dependencies: ["MFPCommon"]),
        .target(name: "MFPTelemetry"),
        // Avisos locais (ADR-0039): fim do descanso do treino guiado.
        .target(name: "MFPNotifications"),
        .target(name: "MFPTesting", dependencies: ["MFPCommon", "MFPAuth", "MFPNetworking", "MFPContracts", "MFPNotifications"]),
        .testTarget(name: "MFPNetworkingTests", dependencies: ["MFPNetworking", "MFPTesting", "MFPContracts", "MFPAuth", "MFPCommon"]),
        .testTarget(name: "MFPNavigationTests", dependencies: ["MFPNavigation", "MFPConfig"]),
        .testTarget(name: "MFPAuthTests", dependencies: ["MFPAuth"]),
        .testTarget(name: "MFPDesignSystemTests", dependencies: ["MFPDesignSystem"]),
        .testTarget(name: "MFPTelemetryTests", dependencies: ["MFPTelemetry"]),
    ],
    swiftLanguageModes: [.v6]
)
