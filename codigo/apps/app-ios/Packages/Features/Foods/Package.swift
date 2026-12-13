// swift-tools-version: 6.2
// Feature `Foods`: depends ONLY on Core. Never declare a dependency on another feature.
import PackageDescription

let package = Package(
    name: "MFPFeatureFoods",
    platforms: [.iOS(.v26), .macOS(.v26)],
    products: [
        .library(name: "MFPFeatureFoods", targets: ["MFPFeatureFoods"]),
        // Código simulado (ADR-0051): só o app MyFamilyPalMock e os testes ligam este produto.
        .library(name: "MFPFeatureFoodsFakes", targets: ["MFPFeatureFoodsFakes"]),
    ],
    dependencies: [.package(path: "../../Core")],
    targets: [
        .target(
            name: "MFPFeatureFoods",
            dependencies: [
                .product(name: "MFPCommon", package: "Core"),
                .product(name: "MFPDesignSystem", package: "Core"),
                .product(name: "MFPNavigation", package: "Core"),
            ]
        ),
        .target(
            name: "MFPFeatureFoodsFakes",
            dependencies: [
                "MFPFeatureFoods",
                .product(name: "MFPCommon", package: "Core"),
            ]
        ),
        .testTarget(
            name: "MFPFeatureFoodsTests",
            dependencies: ["MFPFeatureFoods", "MFPFeatureFoodsFakes", .product(name: "MFPTesting", package: "Core")]
        ),
    ],
    swiftLanguageModes: [.v6]
)
