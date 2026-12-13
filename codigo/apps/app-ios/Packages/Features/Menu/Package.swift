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
    dependencies: [.package(path: "../../Core")],
    targets: [
        .target(
            name: "MFPFeatureMenu",
            dependencies: [
                .product(name: "MFPCommon", package: "Core"),
                .product(name: "MFPContracts", package: "Core"),
                .product(name: "MFPDesignSystem", package: "Core"),
                .product(name: "MFPNavigation", package: "Core"),
                .product(name: "MFPNetworking", package: "Core"),
            ]
        ),
        .target(
            name: "MFPFeatureMenuFakes",
            dependencies: [
                "MFPFeatureMenu",
                .product(name: "MFPCommon", package: "Core"),
            ]
        ),
        .testTarget(
            name: "MFPFeatureMenuTests",
            dependencies: ["MFPFeatureMenu", "MFPFeatureMenuFakes", .product(name: "MFPTesting", package: "Core")]
        ),
    ],
    swiftLanguageModes: [.v6]
)
