// swift-tools-version: 6.2
// Feature `Assistant`: depends ONLY on Core. Never declare a dependency on another feature.
import PackageDescription

let package = Package(
    name: "MFPFeatureAssistant",
    platforms: [.iOS(.v26), .macOS(.v26)],
    products: [
        .library(name: "MFPFeatureAssistant", targets: ["MFPFeatureAssistant"]),
        // Código simulado (ADR-0051): só o app MyFamilyPalMock e os testes ligam este produto.
        .library(name: "MFPFeatureAssistantFakes", targets: ["MFPFeatureAssistantFakes"]),
    ],
    dependencies: [.package(path: "../../Core")],
    targets: [
        .target(
            name: "MFPFeatureAssistant",
            dependencies: [
                .product(name: "MFPCommon", package: "Core"),
                .product(name: "MFPDesignSystem", package: "Core"),
                .product(name: "MFPNavigation", package: "Core"),
            ]
        ),
        .target(
            name: "MFPFeatureAssistantFakes",
            dependencies: [
                "MFPFeatureAssistant",
                .product(name: "MFPCommon", package: "Core"),
            ]
        ),
        .testTarget(
            name: "MFPFeatureAssistantTests",
            dependencies: ["MFPFeatureAssistant", "MFPFeatureAssistantFakes", .product(name: "MFPTesting", package: "Core")]
        ),
    ],
    swiftLanguageModes: [.v6]
)
