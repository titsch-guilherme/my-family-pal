// swift-tools-version: 6.2
// Feature `Goals`: depende SÓ de Core. Nunca declare dependência de outra feature.
import PackageDescription

let package = Package(
    name: "MFPFeatureGoals",
    platforms: [.iOS(.v26), .macOS(.v26)],
    products: [
        .library(name: "MFPFeatureGoals", targets: ["MFPFeatureGoals"]),
        // Simulated code (ADR-0051): only the MyFamilyPalMock app and the tests link this product.
        .library(name: "MFPFeatureGoalsFakes", targets: ["MFPFeatureGoalsFakes"]),
    ],
    dependencies: [
        .package(path: "../../Core"),
        // Só nos testes: capturas de tela nativas da auditoria de desenvolvimento (ADR-0044)
        .package(url: "https://github.com/pointfreeco/swift-snapshot-testing", exact: "1.19.7"),
        // Tests only: mocked layer of the SwiftUI screens, read and tapped on the Mac (DEC-291)
        .package(url: "https://github.com/nalexn/ViewInspector", exact: "0.10.5"),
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
        .target(
            name: "MFPFeatureGoalsFakes",
            dependencies: [
                "MFPFeatureGoals",
                .product(name: "MFPCommon", package: "Core"),
            ]
        ),
        .testTarget(
            name: "MFPFeatureGoalsTests",
            dependencies: [
                "MFPFeatureGoals", "MFPFeatureGoalsFakes",
                .product(name: "MFPTesting", package: "Core"),
                .product(name: "SnapshotTesting", package: "swift-snapshot-testing"),
                .product(name: "ViewInspector", package: "ViewInspector"),
            ]
        ),
    ],
    swiftLanguageModes: [.v6]
)
