// swift-tools-version: 6.2
// Feature `Goals`: depende SÓ de Core. Nunca declare dependência de outra feature.
import PackageDescription

let package = Package(
    name: "MFPFeatureGoals",
    platforms: [.iOS(.v26), .macOS(.v26)],
    products: [.library(name: "MFPFeatureGoals", targets: ["MFPFeatureGoals"])],
    dependencies: [
        .package(path: "../../Core"),
        // Só nos testes: capturas de tela nativas da auditoria de desenvolvimento (ADR-0044)
        .package(url: "https://github.com/pointfreeco/swift-snapshot-testing", exact: "1.19.7"),
    ],
    targets: [
        .target(
            name: "MFPFeatureGoals",
            dependencies: [
                .product(name: "MFPCommon", package: "Core"),
                .product(name: "MFPContracts", package: "Core"),
                .product(name: "MFPNetworking", package: "Core"),
                .product(name: "MFPDesignSystem", package: "Core"),
                .product(name: "MFPNavigation", package: "Core"),
            ],
            // Cópia do catálogo de medidas (ART-MEDIDAS); um teste confere que é igual ao artefato.
            resources: [.copy("Resources/catalogo-de-medidas.json")]
        ),
        .testTarget(
            name: "MFPFeatureGoalsTests",
            dependencies: [
                "MFPFeatureGoals",
                .product(name: "MFPTesting", package: "Core"),
                .product(name: "SnapshotTesting", package: "swift-snapshot-testing"),
            ]
        ),
    ],
    swiftLanguageModes: [.v6]
)
