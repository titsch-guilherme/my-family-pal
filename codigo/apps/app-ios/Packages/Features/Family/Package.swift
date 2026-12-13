// swift-tools-version: 6.2
// Feature `Family`: depende SÓ de Core. Nunca declare dependência de outra feature.
import PackageDescription

let package = Package(
    name: "MFPFeatureFamily",
    platforms: [.iOS(.v26), .macOS(.v26)],
    products: [
        .library(name: "MFPFeatureFamily", targets: ["MFPFeatureFamily"]),
        // Código simulado (ADR-0051): só o app MyFamilyPalMock e os testes ligam este produto.
        .library(name: "MFPFeatureFamilyFakes", targets: ["MFPFeatureFamilyFakes"]),
    ],
    dependencies: [
        .package(path: "../../Core"),
        // Só nos testes: capturas de tela nativas da auditoria de desenvolvimento (ADR-0044)
        .package(url: "https://github.com/pointfreeco/swift-snapshot-testing", exact: "1.19.7"),
    ],
    targets: [
        .target(
            name: "MFPFeatureFamily",
            dependencies: [
                .product(name: "MFPCommon", package: "Core"),
                .product(name: "MFPContracts", package: "Core"),
                .product(name: "MFPNetworking", package: "Core"),
                .product(name: "MFPStorage", package: "Core"),
                .product(name: "MFPDesignSystem", package: "Core"),
                .product(name: "MFPNavigation", package: "Core"),
                .product(name: "MFPAuth", package: "Core"),
                .product(name: "MFPConfig", package: "Core"),
            ]
        ),
        .target(
            name: "MFPFeatureFamilyFakes",
            dependencies: [
                "MFPFeatureFamily",
                .product(name: "MFPCommon", package: "Core"),
                .product(name: "MFPAuth", package: "Core"),
                .product(name: "MFPConfig", package: "Core"),
                .product(name: "MFPStorage", package: "Core"),
            ]
        ),
        .testTarget(
            name: "MFPFeatureFamilyTests",
            dependencies: [
                "MFPFeatureFamily", "MFPFeatureFamilyFakes",
                .product(name: "MFPTesting", package: "Core"),
                .product(name: "MFPNetworking", package: "Core"),
                .product(name: "MFPStorage", package: "Core"),
                .product(name: "SnapshotTesting", package: "swift-snapshot-testing"),
            ]
        ),
    ],
    swiftLanguageModes: [.v6]
)
