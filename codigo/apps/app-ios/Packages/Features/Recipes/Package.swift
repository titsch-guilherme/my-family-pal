// swift-tools-version: 6.2
// Feature `Recipes`: depends ONLY on Core. Never declare a dependency on another feature.
import PackageDescription

let package = Package(
    name: "MFPFeatureRecipes",
    platforms: [.iOS(.v26), .macOS(.v26)],
    products: [.library(name: "MFPFeatureRecipes", targets: ["MFPFeatureRecipes"])],
    dependencies: [.package(path: "../../Core")],
    targets: [
        .target(
            name: "MFPFeatureRecipes",
            dependencies: [
                .product(name: "MFPCommon", package: "Core"),
                .product(name: "MFPDesignSystem", package: "Core"),
                .product(name: "MFPNavigation", package: "Core"),
            ]
        ),
        .testTarget(
            name: "MFPFeatureRecipesTests",
            dependencies: ["MFPFeatureRecipes", .product(name: "MFPTesting", package: "Core")]
        ),
    ],
    swiftLanguageModes: [.v6]
)
