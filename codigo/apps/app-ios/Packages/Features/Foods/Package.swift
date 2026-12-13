// swift-tools-version: 6.2
// Feature `Foods`: depends ONLY on Core. Never declare a dependency on another feature.
import PackageDescription

let package = Package(
    name: "MFPFeatureFoods",
    platforms: [.iOS(.v26), .macOS(.v26)],
    products: [.library(name: "MFPFeatureFoods", targets: ["MFPFeatureFoods"])],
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
        .testTarget(
            name: "MFPFeatureFoodsTests",
            dependencies: ["MFPFeatureFoods", .product(name: "MFPTesting", package: "Core")]
        ),
    ],
    swiftLanguageModes: [.v6]
)
