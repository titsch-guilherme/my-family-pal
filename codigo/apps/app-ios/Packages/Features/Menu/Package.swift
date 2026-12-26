// swift-tools-version: 6.2
// Feature `Menu`: depends ONLY on Core. Never declare a dependency on another feature.
import PackageDescription

let package = Package(
    name: "MFPFeatureMenu",
    platforms: [.iOS(.v26), .macOS(.v26)],
    products: [
        .library(name: "MFPFeatureMenu", targets: ["MFPFeatureMenu"]),
        // Código simulado (ADR-0051): só o app MyFamilyPalMock e os testes ligam este produto.
        .library(name: "MFPFeatureMenuFakes", targets: ["MFPFeatureMenuFakes"]),
    ],
    dependencies: [
        .package(path: "../../Core"),
        // Só nos testes: capturas de tela nativas da auditoria de desenvolvimento (ADR-0044)
        .package(url: "https://github.com/pointfreeco/swift-snapshot-testing", exact: "1.19.7"),
        // Só nos testes: a tela montada com o modelo e os adaptadores simulados, lida e tocada (camada mockado, DEC-291)
        .package(url: "https://github.com/nalexn/ViewInspector", exact: "0.10.5"),
    ],
    targets: [
        .target(
            name: "MFPFeatureMenu",
            dependencies: [
                .product(name: "MFPCommon", package: "Core"),
                .product(name: "MFPContracts", package: "Core"),
                .product(name: "MFPDesignSystem", package: "Core"),
                .product(name: "MFPNavigation", package: "Core"),
                .product(name: "MFPNetworking", package: "Core"),
                .product(name: "MFPStorage", package: "Core"),
            ]
        ),
        .target(
            name: "MFPFeatureMenuFakes",
            dependencies: [
                "MFPFeatureMenu",
                .product(name: "MFPCommon", package: "Core"),
                .product(name: "MFPStorage", package: "Core"),
            ]
        ),
        .testTarget(
            name: "MFPFeatureMenuTests",
            dependencies: ["MFPFeatureMenu", "MFPFeatureMenuFakes", .product(name: "MFPTesting", package: "Core"), .product(name: "SnapshotTesting", package: "swift-snapshot-testing"), .product(name: "ViewInspector", package: "ViewInspector")]
        ),
    ],
    swiftLanguageModes: [.v6]
)
