// swift-tools-version: 6.2
// Feature `Assistant`: depends ONLY on Core. Never declare a dependency on another feature.
import PackageDescription

let package = Package(
    name: "MFPFeatureAssistant",
    platforms: [.iOS(.v26), .macOS(.v26)],
    products: [.library(name: "MFPFeatureAssistant", targets: ["MFPFeatureAssistant"])],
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
        .testTarget(
            name: "MFPFeatureAssistantTests",
            dependencies: ["MFPFeatureAssistant", .product(name: "MFPTesting", package: "Core")]
        ),
    ],
    swiftLanguageModes: [.v6]
)
